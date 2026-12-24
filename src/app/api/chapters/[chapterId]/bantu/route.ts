import { NextResponse, connection } from "next/server";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import {
  chapters,
  db,
  levels,
  mediaAssets,
  questionOptions,
  questions,
} from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";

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

    const chapterCondition = levelFilter
      ? and(eq(chapters.id, chapterId), eq(chapters.levelId, levelFilter))
      : eq(chapters.id, chapterId);

    const [chapter] = await db
      .select()
      .from(chapters)
      .where(chapterCondition)
      .limit(1);

    if (!chapter) {
      return NextResponse.json(
        { error: "Bab untuk jenjang tersebut tidak ditemukan" },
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

    return NextResponse.json({
      level: level ?? null,
      chapter: {
        id: chapter.id,
        levelId: chapter.levelId,
        title: chapter.title,
        isFreeTrial: chapter.isFreeTrial,
      },
      recordedAudioUrl: isUploadedHumanAudio ? uploadedBantuAudio!.url : null,
      questions: questionRows.map((q) => ({
        id: q.id,
        sortOrder: q.sortOrder,
        type: q.type,
        helpedAnimal: q.helpedAnimal,
        helpedAnimalName: q.helpedAnimalName,
        shortPrompt: q.shortPrompt,
        voicePrompt: q.voicePrompt,
        promptAudioUrl: q.promptAudioUrl,
        praiseFeedback: q.praiseFeedback,
        gentleRetryFeedback: q.gentleRetryFeedback,
        targetCount: q.targetCount,
        targetSyllables: safeParseStringArray(q.targetSyllablesJson),
        targetOrderIds: safeParseStringArray(q.targetOrderIdsJson),
        options: (optionsByQuestion.get(q.id) ?? []).map((opt) => ({
          id: opt.id,
          label: opt.label,
          animalKind: opt.animalKind,
          imageUrl: opt.imageUrl,
          sizeScale: opt.sizeScale ? Number(opt.sizeScale) : undefined,
          syllable: opt.syllable ?? undefined,
          isCorrect: opt.isCorrect,
        })),
      })),
    });
  } catch (err) {
    console.error("GET /api/chapters/[chapterId]/bantu error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar soal Bantu" },
      { status: 500 }
    );
  }
}
