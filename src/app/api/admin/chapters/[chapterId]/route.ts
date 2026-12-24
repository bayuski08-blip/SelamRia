import { NextResponse, connection } from "next/server";
import { asc, eq, inArray } from "drizzle-orm";
import {
  chapters,
  db,
  intipLessons,
  jurnalEntries,
  questionOptions,
  questions,
  utakAtikItems,
  utakAtikSets,
} from "@/db";
import { recordAdminAudit, requireAdminRoles } from "@/lib/admin-auth";
import { recomputeSingleChapterReadiness } from "@/lib/chapter-readiness";

function safeParseJsonArray(raw: string | null): string[] | undefined {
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

    const lessons = await db
      .select()
      .from(intipLessons)
      .where(eq(intipLessons.chapterId, chapterId))
      .orderBy(asc(intipLessons.sortOrder));

    const questionRows = await db
      .select()
      .from(questions)
      .where(eq(questions.chapterId, chapterId))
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

    const [utakSet] = await db
      .select()
      .from(utakAtikSets)
      .where(eq(utakAtikSets.chapterId, chapterId))
      .limit(1);

    let utakAtik: {
      introNarration: string;
      shortPrompt: string;
      zones: unknown[];
      items: Array<{
        id: string;
        label: string;
        kind: string;
        colorTag: string;
        sizeScale: number;
        pitchOffset: number;
        voiceReaction: string;
        initialZoneId: string;
      }>;
    } | null = null;

    if (utakSet) {
      const itemRows = await db
        .select()
        .from(utakAtikItems)
        .where(eq(utakAtikItems.setId, utakSet.id))
        .orderBy(asc(utakAtikItems.sortOrder));
      let zones: unknown[] = [];
      try {
        zones = JSON.parse(utakSet.zonesJson) as unknown[];
      } catch {
        zones = [];
      }
      utakAtik = {
        introNarration: utakSet.introNarration,
        shortPrompt: utakSet.shortPrompt,
        zones,
        items: itemRows.map((it) => ({
          id: it.id,
          label: it.label,
          kind: it.kind,
          colorTag: it.colorTag,
          sizeScale: Number(it.sizeScale) || 1,
          pitchOffset: it.pitchOffset,
          voiceReaction: it.voiceReaction,
          initialZoneId: it.initialZoneId,
        })),
      };
    }

    const [jurnal] = await db
      .select()
      .from(jurnalEntries)
      .where(eq(jurnalEntries.chapterId, chapterId))
      .limit(1);

    const readiness = await recomputeSingleChapterReadiness(chapterId);

    return NextResponse.json({
      chapter,
      intipSlides: lessons,
      utakAtik,
      questions: questionRows.map((q) => ({
        ...q,
        targetSyllables: safeParseJsonArray(q.targetSyllablesJson),
        targetOrderIds: safeParseJsonArray(q.targetOrderIdsJson),
        options: optionsByQuestion.get(q.id) ?? [],
      })),
      jurnalEntry: jurnal ?? null,
      readiness,
    });
  } catch (err) {
    console.error("GET /api/admin/chapters/[chapterId] error:", err);
    return NextResponse.json(
      { error: "Gagal memuat detail materi bab." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ chapterId: string }> }
) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik", "editor_materi"], req);
    if (!auth.ok) return auth.response;

    const { chapterId } = await context.params;
    const [existing] = await db
      .select()
      .from(chapters)
      .where(eq(chapters.id, chapterId))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "Bab tidak ditemukan." },
        { status: 404 }
      );
    }

    const body = (await req.json().catch(() => ({}))) as {
      title?: unknown;
      themeKey?: unknown;
      characterName?: unknown;
      animalName?: unknown;
      animalKind?: unknown;
      habitatNote?: unknown;
      voiceText?: unknown;
      stickerLabel?: unknown;
      isFreeTrial?: unknown;
    };

    const nextValues = {
      title:
        typeof body.title === "string" && body.title.trim()
          ? body.title.trim()
          : existing.title,
      themeKey:
        typeof body.themeKey === "string" && body.themeKey.trim()
          ? body.themeKey.trim()
          : existing.themeKey,
      characterName:
        typeof body.characterName === "string" && body.characterName.trim()
          ? body.characterName.trim()
          : existing.characterName,
      animalName:
        typeof body.animalName === "string" && body.animalName.trim()
          ? body.animalName.trim()
          : existing.animalName,
      animalKind:
        typeof body.animalKind === "string" && body.animalKind.trim()
          ? body.animalKind.trim()
          : existing.animalKind,
      habitatNote:
        typeof body.habitatNote === "string" && body.habitatNote.trim()
          ? body.habitatNote.trim()
          : existing.habitatNote,
      voiceText:
        typeof body.voiceText === "string" && body.voiceText.trim()
          ? body.voiceText.trim()
          : existing.voiceText,
      stickerLabel:
        typeof body.stickerLabel === "string" && body.stickerLabel.trim()
          ? body.stickerLabel.trim()
          : existing.stickerLabel,
      isFreeTrial:
        typeof body.isFreeTrial === "boolean"
          ? body.isFreeTrial
          : existing.isFreeTrial,
    };

    await db
      .update(chapters)
      .set(nextValues)
      .where(eq(chapters.id, chapterId));

    await recordAdminAudit({
      adminUserId: auth.admin.id,
      actorName: auth.admin.name,
      actorRole: auth.admin.role,
      action: `Memperbarui metadata bab "${nextValues.title}"`,
      targetType: "chapter",
      targetId: chapterId,
    });

    return NextResponse.json({
      ok: true,
      chapter: { ...existing, ...nextValues },
    });
  } catch (err) {
    console.error("PATCH /api/admin/chapters/[chapterId] error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan metadata bab." },
      { status: 500 }
    );
  }
}
