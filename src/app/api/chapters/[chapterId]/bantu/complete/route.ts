import { NextResponse, connection } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import {
  chapterPartProgress,
  chapters,
  childProgress,
  db,
  questionProgress,
  questions,
} from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import { attachSessionCookie, resolveSessionKey } from "@/lib/session-cookie";

export async function GET(
  _request: Request,
  context: { params: Promise<{ chapterId: string }> }
) {
  await connection();
  try {
    await ensureCatalogSeeded();
    const { chapterId } = await context.params;

    const [chapter] = await db
      .select()
      .from(chapters)
      .where(eq(chapters.id, chapterId))
      .limit(1);

    if (!chapter) {
      return NextResponse.json(
        { error: "Bab tidak ditemukan" },
        { status: 404 }
      );
    }

    const { sessionKey, isNew } = await resolveSessionKey(false);
    if (isNew) {
      return NextResponse.json({
        chapterId: chapter.id,
        bantuCompleted: false,
        jurnalUnlocked: false,
        jurnalHref: `/bab/${chapter.id}/jurnal`,
        stickerLabel: chapter.stickerLabel,
      });
    }

    const parts = await db
      .select()
      .from(chapterPartProgress)
      .where(
        and(
          eq(chapterPartProgress.sessionKey, sessionKey),
          eq(chapterPartProgress.chapterId, chapter.id)
        )
      );

    const [stickerRow] = await db
      .select()
      .from(childProgress)
      .where(
        and(
          eq(childProgress.sessionKey, sessionKey),
          eq(childProgress.chapterId, chapter.id)
        )
      )
      .limit(1);

    const bantuCompleted = parts.some((p) => p.partKind === "bantu");
    const jurnalCompleted = parts.some((p) => p.partKind === "jurnal");

    return NextResponse.json({
      chapterId: chapter.id,
      bantuCompleted,
      jurnalCompleted,
      jurnalUnlocked: bantuCompleted || jurnalCompleted,
      jurnalHref: `/bab/${chapter.id}/jurnal`,
      stickerLabel: stickerRow?.sticker ?? chapter.stickerLabel,
    });
  } catch (err) {
    console.error("GET /api/chapters/[chapterId]/bantu/complete error:", err);
    return NextResponse.json(
      { error: "Gagal memeriksa status penyelesaian Bantu" },
      { status: 500 }
    );
  }
}

export async function POST(
  _request: Request,
  context: { params: Promise<{ chapterId: string }> }
) {
  await connection();
  try {
    await ensureCatalogSeeded();
    const { chapterId } = await context.params;

    const [chapter] = await db
      .select()
      .from(chapters)
      .where(eq(chapters.id, chapterId))
      .limit(1);

    if (!chapter) {
      return NextResponse.json(
        { error: "Bab tidak ditemukan" },
        { status: 404 }
      );
    }

    const { sessionKey, isNew } = await resolveSessionKey(true);

    const chapterQuestions = await db
      .select({
        id: questions.id,
        helpedAnimalName: questions.helpedAnimalName,
      })
      .from(questions)
      .where(eq(questions.chapterId, chapter.id))
      .orderBy(asc(questions.sortOrder));

    // Mark Bantu part completed in chapterPartProgress
    await db
      .insert(chapterPartProgress)
      .values({
        id: `${sessionKey}:${chapter.id}:bantu`,
        parentId: null,
        sessionKey,
        chapterId: chapter.id,
        partKind: "bantu",
      })
      .onConflictDoNothing();

    const solvedRows = await db
      .select({ questionId: questionProgress.questionId })
      .from(questionProgress)
      .where(
        and(
          eq(questionProgress.sessionKey, sessionKey),
          eq(questionProgress.chapterId, chapter.id)
        )
      );

    const parts = await db
      .select({ partKind: chapterPartProgress.partKind })
      .from(chapterPartProgress)
      .where(
        and(
          eq(chapterPartProgress.sessionKey, sessionKey),
          eq(chapterPartProgress.chapterId, chapter.id)
        )
      );

    const res = NextResponse.json({
      chapterId: chapter.id,
      bantuCompleted: true,
      jurnalUnlocked: true,
      jurnalHref: `/bab/${chapter.id}/jurnal`,
      stickerLabel: chapter.stickerLabel,
      solvedCount: solvedRows.length,
      totalQuestions: chapterQuestions.length,
      completedParts: parts.map((p) => p.partKind),
      handoffMessage: `Semua tantangan di bab ${chapter.title} selesai! Duma mengajakmu membuka Buku Kerang Jurnal.`,
    });

    return attachSessionCookie(res, sessionKey, isNew);
  } catch (err) {
    console.error("POST /api/chapters/[chapterId]/bantu/complete error:", err);
    return NextResponse.json(
      { error: "Gagal menyelesaikan sesi Bantu menuju Jurnal" },
      { status: 500 }
    );
  }
}
