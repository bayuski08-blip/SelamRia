import { NextResponse, connection } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import {
  chapterPartProgress,
  chapters,
  db,
  questionProgress,
  questions,
} from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import { attachSessionCookie, resolveSessionKey } from "@/lib/session-cookie";

async function loadChapterQuestionState(sessionKey: string, chapterId: string) {
  const chapterQuestions = await db
    .select({ id: questions.id })
    .from(questions)
    .where(eq(questions.chapterId, chapterId))
    .orderBy(asc(questions.sortOrder));

  const solvedRows = await db
    .select({ questionId: questionProgress.questionId })
    .from(questionProgress)
    .where(
      and(
        eq(questionProgress.sessionKey, sessionKey),
        eq(questionProgress.chapterId, chapterId)
      )
    );

  const [partRow] = await db
    .select({ id: chapterPartProgress.id })
    .from(chapterPartProgress)
    .where(
      and(
        eq(chapterPartProgress.sessionKey, sessionKey),
        eq(chapterPartProgress.chapterId, chapterId),
        eq(chapterPartProgress.partKind, "bantu")
      )
    )
    .limit(1);

  const solvedSet = new Set(solvedRows.map((row) => row.questionId));
  const solvedQuestionIds = chapterQuestions
    .map((q) => q.id)
    .filter((id) => solvedSet.has(id));
  const sessionTarget = Math.min(6, chapterQuestions.length);

  return {
    totalQuestions: sessionTarget,
    bankSize: chapterQuestions.length,
    solvedQuestionIds,
    completedCount: solvedQuestionIds.length,
    bantuCompleted:
      Boolean(partRow) ||
      (sessionTarget > 0 && solvedQuestionIds.length >= sessionTarget),
  };
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ chapterId: string }> }
) {
  await connection();
  try {
    await ensureCatalogSeeded();
    const { chapterId } = await context.params;

    const [chapter] = await db
      .select({ id: chapters.id })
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
      const chapterQuestions = await db
        .select({ id: questions.id })
        .from(questions)
        .where(eq(questions.chapterId, chapterId));
      return NextResponse.json({
        chapterId: chapter.id,
        totalQuestions: chapterQuestions.length,
        solvedQuestionIds: [],
        completedCount: 0,
        bantuCompleted: false,
        status: "saved_without_penalty",
      });
    }

    const state = await loadChapterQuestionState(sessionKey, chapter.id);
    return NextResponse.json({
      chapterId: chapter.id,
      ...state,
      status: "saved_without_penalty",
    });
  } catch (err) {
    console.error("GET /api/chapters/[chapterId]/bantu/progress error:", err);
    return NextResponse.json(
      { error: "Gagal memuat progres Bantu" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ chapterId: string }> }
) {
  await connection();
  try {
    await ensureCatalogSeeded();
    const { chapterId } = await context.params;

    const [chapter] = await db
      .select({ id: chapters.id })
      .from(chapters)
      .where(eq(chapters.id, chapterId))
      .limit(1);

    if (!chapter) {
      return NextResponse.json(
        { error: "Bab tidak ditemukan" },
        { status: 404 }
      );
    }

    const body = (await request.json().catch(() => null)) as {
      questionId?: string;
      completed?: boolean;
    } | null;

    const questionId = body?.questionId?.trim();
    if (!questionId) {
      return NextResponse.json(
        { error: "questionId wajib diisi" },
        { status: 400 }
      );
    }

    const [question] = await db
      .select({ id: questions.id })
      .from(questions)
      .where(
        and(eq(questions.id, questionId), eq(questions.chapterId, chapter.id))
      )
      .limit(1);

    if (!question) {
      return NextResponse.json(
        { error: "Soal tidak ditemukan pada bab ini" },
        { status: 404 }
      );
    }

    const { sessionKey, isNew } = await resolveSessionKey(true);

    // Zero-penalty save: repeated tries or gentle retries never reduce progress.
    await db
      .insert(questionProgress)
      .values({
        id: `${sessionKey}:${question.id}`,
        parentId: null,
        sessionKey,
        chapterId: chapter.id,
        questionId: question.id,
      })
      .onConflictDoNothing();

    let state = await loadChapterQuestionState(sessionKey, chapter.id);
    const shouldMarkPartDone =
      body?.completed === true ||
      (state.totalQuestions > 0 && state.completedCount >= state.totalQuestions);

    if (shouldMarkPartDone) {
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
      state = await loadChapterQuestionState(sessionKey, chapter.id);
    }

    const res = NextResponse.json({
      chapterId: chapter.id,
      questionId: question.id,
      ...state,
      status: "saved_without_penalty",
    });
    return attachSessionCookie(res, sessionKey, isNew);
  } catch (err) {
    console.error("POST /api/chapters/[chapterId]/bantu/progress error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan progres Bantu" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ chapterId: string }> }
) {
  await connection();
  try {
    await ensureCatalogSeeded();
    const { chapterId } = await context.params;
    const { sessionKey, isNew } = await resolveSessionKey(false);

    if (!isNew) {
      await db
        .delete(questionProgress)
        .where(
          and(
            eq(questionProgress.sessionKey, sessionKey),
            eq(questionProgress.chapterId, chapterId)
          )
        );
    }

    return NextResponse.json({
      chapterId,
      solvedQuestionIds: [],
      completedCount: 0,
      bantuCompleted: false,
      status: "reset_for_replay",
    });
  } catch (err) {
    console.error("DELETE /api/chapters/[chapterId]/bantu/progress error:", err);
    return NextResponse.json(
      { error: "Gagal mengulang latihan Bantu" },
      { status: 500 }
    );
  }
}
