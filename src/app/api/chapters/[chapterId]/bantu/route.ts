import crypto from "node:crypto";
import { NextResponse, connection } from "next/server";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import {
  chapters,
  db,
  levels,
  mediaAssets,
  questionOptions,
  questions,
  questionServings,
} from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import {
  pickVariedSessionQuestions,
  type BantuQuestion,
  type BantuQuestionType,
} from "@/data/bantu-questions";
import type { SeaAnimalKind } from "@/data/dive-map";
import { attachSessionCookie, resolveSessionKey } from "@/lib/session-cookie";

function safeParseStringArray(raw: string | null): string[] | undefined {
  if (!raw) return undefined;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : undefined;
  } catch {
    return undefined;
  }
}

export async function GET(
  request: Request,
  context: { params: Promise<{ chapterId: string }> }
) {
  await connection();
  try {
    await ensureCatalogSeeded();
    const { chapterId } = await context.params;
    const { searchParams } = new URL(request.url);
    const levelFilter = searchParams.get("levelId")?.trim();
    const includeFullBank = searchParams.get("bank") === "all";

    const chapterCondition = levelFilter
      ? and(eq(chapters.id, chapterId), eq(chapters.levelId, levelFilter))
      : eq(chapters.id, chapterId);

    const [chapter] = await db
      .select()
      .from(chapters)
      .where(chapterCondition)
      .limit(1);

    if (!chapter || chapter.statusTerbit !== "terbit") {
      return NextResponse.json(
        { error: "Bab tidak ditemukan atau belum diterbitkan" },
        { status: 404 }
      );
    }

    const [level] = await db
      .select()
      .from(levels)
      .where(eq(levels.id, chapter.levelId))
      .limit(1);

    const questionRows = await db
      .select()
      .from(questions)
      .where(eq(questions.chapterId, chapter.id))
      .orderBy(asc(questions.sortOrder));

    const questionIds = questionRows.map((q) => q.id);
    const optionRows =
      questionIds.length > 0
        ? await db
            .select()
            .from(questionOptions)
            .where(inArray(questionOptions.questionId, questionIds))
            .orderBy(asc(questionOptions.sortOrder))
        : [];

    const optionsByQuestion = new Map<string, typeof optionRows>();
    for (const opt of optionRows) {
      const list = optionsByQuestion.get(opt.questionId) ?? [];
      list.push(opt);
      optionsByQuestion.set(opt.questionId, list);
    }

    const bank: BantuQuestion[] = questionRows.map((q) => ({
      id: q.id,
      sortOrder: q.sortOrder,
      type: q.type as BantuQuestionType,
      topic: q.topic ?? chapter.themeKey ?? chapter.id,
      difficulty:
        q.difficulty === 2 || q.difficulty === 3 ? q.difficulty : 1,
      isActive: q.isActive,
      isBackup: q.isBackup,
      variantGroup: q.variantGroup ?? `group-${q.sortOrder}`,
      helpedAnimal: q.helpedAnimal as SeaAnimalKind,
      helpedAnimalName: q.helpedAnimalName,
      shortPrompt: q.shortPrompt,
      voicePrompt: q.voicePrompt,
      praiseFeedback: q.praiseFeedback,
      gentleRetryFeedback: q.gentleRetryFeedback,
      targetCount: q.targetCount ?? undefined,
      targetSyllables: safeParseStringArray(q.targetSyllablesJson),
      targetOrderIds: safeParseStringArray(q.targetOrderIdsJson),
      options: (optionsByQuestion.get(q.id) ?? []).map((opt) => ({
        id: opt.id,
        label: opt.label,
        animalKind: opt.animalKind as SeaAnimalKind,
        imageUrl: opt.imageUrl ?? undefined,
        sizeScale: opt.sizeScale ? Number(opt.sizeScale) : undefined,
        syllable: opt.syllable ?? undefined,
        isCorrect: opt.isCorrect,
      })),
    }));

    const { sessionKey, isNew } = await resolveSessionKey(true);
    let selectedQuestions: BantuQuestion[];

    if (includeFullBank) {
      selectedQuestions = bank;
    } else {
      // Fetch recently served questions for this device session + chapter so repeat visits vary
      const recentWindow = Math.max(6, bank.length - 4);
      const recentRows = await db
        .select({ questionId: questionServings.questionId })
        .from(questionServings)
        .where(
          and(
            eq(questionServings.sessionKey, sessionKey),
            eq(questionServings.chapterId, chapter.id)
          )
        )
        .orderBy(desc(questionServings.servedAt))
        .limit(recentWindow);

      const recentIds = recentRows.map((r) => r.questionId);
      selectedQuestions = pickVariedSessionQuestions(bank, recentIds, 6);

      // Persist served question IDs for anti-memorization rotation (no child PII)
      const now = new Date();
      for (const picked of selectedQuestions) {
        await db.insert(questionServings).values({
          id: `srv_${crypto.randomUUID()}`,
          sessionKey,
          chapterId: chapter.id,
          questionId: picked.id,
          servedAt: now,
        });
      }
    }

    const [uploadedBantuAudio] = await db
      .select()
      .from(mediaAssets)
      .where(
        and(
          eq(mediaAssets.chapterId, chapter.id),
          eq(mediaAssets.jenis, "audio"),
          eq(mediaAssets.bagian, "bantu"),
          eq(mediaAssets.status, "final")
        )
      )
      .orderBy(desc(mediaAssets.versi))
      .limit(1);

    const isUploadedHumanAudio = Boolean(
      uploadedBantuAudio?.url?.startsWith("/uploads/") ||
        uploadedBantuAudio?.url?.startsWith("/api/uploads/")
    );

    const res = NextResponse.json({
      level: level ?? null,
      chapter: {
        id: chapter.id,
        levelId: chapter.levelId,
        title: chapter.title,
        isFreeTrial: chapter.isFreeTrial,
      },
      bankSize: bank.length,
      sessionSize: selectedQuestions.length,
      recordedAudioUrl: isUploadedHumanAudio ? uploadedBantuAudio!.url : null,
      questions: selectedQuestions.map((q) => ({
        ...q,
        promptAudioUrl: `/api/audio/bantu/${q.id}`,
      })),
    });

    return attachSessionCookie(res, sessionKey, isNew);
  } catch (err) {
    console.error("GET /api/chapters/[chapterId]/bantu error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar soal Bantu" },
      { status: 500 }
    );
  }
}
