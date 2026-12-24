import crypto from "node:crypto";
import { NextResponse, connection } from "next/server";
import { eq } from "drizzle-orm";
import {
  chapters,
  db,
  intipLessons,
  questionOptions,
  questions,
  utakAtikItems,
  utakAtikSets,
} from "@/db";
import { recordAdminAudit, requireAdminRoles } from "@/lib/admin-auth";
import { recomputeSingleChapterReadiness } from "@/lib/chapter-readiness";

interface IncomingIntipSlide {
  id?: string;
  settingKey?: string | null;
  title: string;
  shortLine: string;
  narration: string;
  audioUrl?: string | null;
  badge?: string;
  animalKind?: string;
  accentColor?: string;
  backdropGradient?: string;
}

interface IncomingQuestionOption {
  id?: string;
  label: string;
  animalKind?: string;
  imageUrl?: string | null;
  sizeScale?: string | number | null;
  syllable?: string | null;
  isCorrect: boolean;
}

interface IncomingQuestion {
  id?: string;
  type: string;
  topic?: string | null;
  difficulty?: number | null;
  isActive?: boolean;
  isBackup?: boolean;
  variantGroup?: string | null;
  helpedAnimal?: string;
  helpedAnimalName?: string;
  shortPrompt: string;
  voicePrompt: string;
  promptAudioUrl?: string | null;
  praiseFeedback: string;
  gentleRetryFeedback: string;
  targetCount?: number | null;
  targetSyllables?: string[] | null;
  targetOrderIds?: string[] | null;
  options: IncomingQuestionOption[];
}

interface IncomingUtakAtik {
  introNarration: string;
  shortPrompt: string;
  zones: Array<{
    id: string;
    title: string;
    hint: string;
    bgGradient: string;
    borderColor: string;
  }>;
  items: Array<{
    id?: string;
    label: string;
    kind: string;
    colorTag: string;
    sizeScale?: number;
    pitchOffset?: number;
    voiceReaction: string;
    initialZoneId?: string;
  }>;
}

export async function PUT(
  req: Request,
  context: { params: Promise<{ chapterId: string }> }
) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik", "editor_materi"], req);
    if (!auth.ok) return auth.response;

    const { chapterId } = await context.params;
    const [chapter] = await db
      .select()
      .from(chapters)
      .where(eq(chapters.id, chapterId))
      .limit(1);

    if (!chapter) {
      return NextResponse.json(
        { error: "Bab tidak ditemukan." },
        { status: 404 }
      );
    }

    const body = (await req.json().catch(() => ({}))) as {
      intipSlides?: IncomingIntipSlide[];
      questions?: IncomingQuestion[];
      utakAtik?: IncomingUtakAtik;
    };

    const hasSlides = Array.isArray(body.intipSlides);
    const hasQuestions = Array.isArray(body.questions);
    const hasUtakAtik = Boolean(
      body.utakAtik && Array.isArray(body.utakAtik.items)
    );

    if (!hasSlides && !hasQuestions && !hasUtakAtik) {
      return NextResponse.json(
        {
          error:
            "Kirim minimal intipSlides, utakAtik, atau questions untuk diperbarui.",
        },
        { status: 400 }
      );
    }

    if (hasQuestions) {
      for (let i = 0; i < body.questions!.length; i += 1) {
        const q = body.questions![i];
        if (!q.shortPrompt?.trim() || !q.voicePrompt?.trim()) {
          return NextResponse.json(
            { error: `Soal ke-${i + 1} wajib memiliki shortPrompt dan voicePrompt.` },
            { status: 400 }
          );
        }
        if (!Array.isArray(q.options) || q.options.length < 2) {
          return NextResponse.json(
            { error: `Soal ke-${i + 1} minimal memiliki 2 pilihan jawaban.` },
            { status: 400 }
          );
        }
      }
    }

    let savedSlideCount = 0;
    let savedQuestionCount = 0;
    let savedUtakCount = 0;

    db.transaction((tx) => {
      if (hasSlides && body.intipSlides) {
        const slides = body.intipSlides;
        savedSlideCount = slides.length;
        tx.delete(intipLessons)
          .where(eq(intipLessons.chapterId, chapterId))
          .run();

        slides.forEach((slide, idx) => {
          const slideId =
            slide.id?.trim() ||
            `${chapterId}-slide-${idx + 1}-${crypto.randomBytes(2).toString("hex")}`;
          tx.insert(intipLessons)
            .values({
              id: slideId,
              chapterId,
              sortOrder: idx + 1,
              settingKey: slide.settingKey?.trim() || chapter.themeKey || chapterId,
              title: slide.title.trim(),
              shortLine: slide.shortLine.trim(),
              narration: slide.narration.trim(),
              audioUrl: slide.audioUrl ?? null,
              badge: slide.badge?.trim() || `Kenalan ${idx + 1} dari ${slides.length}`,
              animalKind: slide.animalKind?.trim() || chapter.animalKind,
              accentColor: slide.accentColor?.trim() || "#0E7C9B",
              backdropGradient:
                slide.backdropGradient?.trim() ||
                "linear-gradient(135deg, #E4F1F8 0%, #FFFFFF 100%)",
            })
            .run();
        });
      }

      if (hasUtakAtik && body.utakAtik) {
        const utak = body.utakAtik;
        savedUtakCount = utak.items.length;
        const setId = `utak-${chapterId}`;

        const [existingSet] = tx
          .select({ id: utakAtikSets.id })
          .from(utakAtikSets)
          .where(eq(utakAtikSets.chapterId, chapterId))
          .limit(1)
          .all();

        const targetSetId = existingSet?.id ?? setId;
        if (existingSet) {
          tx.update(utakAtikSets)
            .set({
              introNarration: utak.introNarration.trim(),
              shortPrompt: utak.shortPrompt.trim(),
              zonesJson: JSON.stringify(utak.zones),
              updatedAt: new Date(),
            })
            .where(eq(utakAtikSets.id, targetSetId))
            .run();
        } else {
          tx.insert(utakAtikSets)
            .values({
              id: targetSetId,
              chapterId,
              introNarration: utak.introNarration.trim(),
              shortPrompt: utak.shortPrompt.trim(),
              zonesJson: JSON.stringify(utak.zones),
            })
            .run();
        }

        tx.delete(utakAtikItems)
          .where(eq(utakAtikItems.setId, targetSetId))
          .run();

        utak.items.forEach((item, idx) => {
          tx.insert(utakAtikItems)
            .values({
              id:
                item.id?.trim() ||
                `${chapterId}-toy-${idx + 1}-${crypto.randomBytes(2).toString("hex")}`,
              setId: targetSetId,
              label: item.label.trim(),
              kind: item.kind.trim() || chapter.animalKind,
              colorTag: item.colorTag.trim() || "Sahabat",
              groupLabel: item.colorTag.trim() || "Sahabat",
              sizeScale: String(item.sizeScale ?? 1),
              pitchOffset: item.pitchOffset ?? idx + 1,
              voiceReaction: item.voiceReaction.trim() || item.label.trim(),
              initialZoneId: item.initialZoneId ?? "tray",
              sortOrder: idx + 1,
            })
            .run();
        });
      }

      if (hasQuestions && body.questions) {
        const incomingQuestions = body.questions;
        savedQuestionCount = incomingQuestions.length;

        const existingQuestions = tx
          .select({ id: questions.id })
          .from(questions)
          .where(eq(questions.chapterId, chapterId))
          .all();

        existingQuestions.forEach((eqRow, idx) => {
          tx.update(questions)
            .set({ sortOrder: 1000 + idx })
            .where(eq(questions.id, eqRow.id))
            .run();
        });

        const retainedQuestionIds = new Set<string>();

        incomingQuestions.forEach((q, idx) => {
          const qId =
            q.id?.trim() ||
            `${chapterId}-q${idx + 1}-${crypto.randomBytes(2).toString("hex")}`;
          retainedQuestionIds.add(qId);

          const isExisting = existingQuestions.some((row) => row.id === qId);
          const isBackup = Boolean(q.isBackup);
          const isActive =
            typeof q.isActive === "boolean" ? q.isActive : !isBackup;
          const difficulty =
            q.difficulty === 2 || q.difficulty === 3 ? q.difficulty : 1;

          const qValues = {
            chapterId,
            sortOrder: idx + 1,
            type: q.type || "pilih_gambar",
            topic: q.topic?.trim() || chapter.themeKey || chapterId,
            difficulty,
            isActive,
            isBackup,
            variantGroup: q.variantGroup?.trim() || `group-${idx + 1}`,
            helpedAnimal: q.helpedAnimal?.trim() || chapter.animalKind,
            helpedAnimalName: q.helpedAnimalName?.trim() || chapter.animalName,
            shortPrompt: q.shortPrompt.trim(),
            voicePrompt: q.voicePrompt.trim(),
            promptAudioUrl: q.promptAudioUrl ?? null,
            praiseFeedback:
              q.praiseFeedback?.trim() || "Wah, hebat sekali! Terima kasih ya!",
            gentleRetryFeedback:
              q.gentleRetryFeedback?.trim() ||
              "Yuk coba perhatikan lagi pelan-pelan ya.",
            targetCount: q.targetCount ?? null,
            targetSyllablesJson: q.targetSyllables
              ? JSON.stringify(q.targetSyllables)
              : null,
            targetOrderIdsJson: q.targetOrderIds
              ? JSON.stringify(q.targetOrderIds)
              : null,
          };

          if (isExisting) {
            tx.update(questions).set(qValues).where(eq(questions.id, qId)).run();
          } else {
            tx.insert(questions).values({ id: qId, ...qValues }).run();
          }

          tx.delete(questionOptions)
            .where(eq(questionOptions.questionId, qId))
            .run();

          q.options.forEach((opt, optIdx) => {
            tx.insert(questionOptions)
              .values({
                id:
                  opt.id?.trim() ||
                  `${qId}-opt-${optIdx + 1}-${crypto.randomBytes(2).toString("hex")}`,
                questionId: qId,
                label: opt.label.trim(),
                animalKind: opt.animalKind?.trim() || chapter.animalKind,
                imageUrl: opt.imageUrl ?? null,
                sizeScale:
                  opt.sizeScale !== undefined && opt.sizeScale !== null
                    ? String(opt.sizeScale)
                    : null,
                syllable: opt.syllable ?? null,
                sortOrder: optIdx + 1,
                isCorrect: Boolean(opt.isCorrect),
              })
              .run();
          });
        });

        for (const existingRow of existingQuestions) {
          if (!retainedQuestionIds.has(existingRow.id)) {
            tx.delete(questions).where(eq(questions.id, existingRow.id)).run();
          }
        }
      }
    });

    const readiness = await recomputeSingleChapterReadiness(chapterId);

    await recordAdminAudit({
      adminUserId: auth.admin.id,
      actorName: auth.admin.name,
      actorRole: auth.admin.role,
      action: `Menyimpan materi bab "${chapter.title}" (${savedQuestionCount} soal, ${savedSlideCount} slide, ${savedUtakCount} objek utak-atik)`,
      targetType: hasQuestions
        ? "question"
        : hasUtakAtik
          ? "utak_atik"
          : "intip_lesson",
      targetId: chapterId,
      details: { savedSlideCount, savedQuestionCount, savedUtakCount },
    });

    return NextResponse.json({
      ok: true,
      chapterId,
      savedSlideCount,
      savedQuestionCount,
      savedUtakCount,
      readiness,
    });
  } catch (err) {
    console.error("PUT /api/admin/chapters/[chapterId]/content error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan soal, pilihan jawaban, atau media bab." },
      { status: 500 }
    );
  }
}
