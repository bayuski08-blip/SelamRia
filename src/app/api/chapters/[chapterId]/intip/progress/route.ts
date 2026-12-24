import { NextResponse, connection } from "next/server";
import { and, eq } from "drizzle-orm";
import { chapterPartProgress, chapters, db } from "@/db";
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
    const { sessionKey, isNew } = await resolveSessionKey(false);

    if (isNew) {
      return NextResponse.json({
        chapterId,
        intipCompleted: false,
      });
    }

    const [row] = await db
      .select()
      .from(chapterPartProgress)
      .where(
        and(
          eq(chapterPartProgress.sessionKey, sessionKey),
          eq(chapterPartProgress.chapterId, chapterId),
          eq(chapterPartProgress.partKind, "intip")
        )
      )
      .limit(1);

    return NextResponse.json({
      chapterId,
      intipCompleted: Boolean(row),
      completedAt: row?.completedAt ?? null,
    });
  } catch (err) {
    console.error("GET /api/chapters/[chapterId]/intip/progress error:", err);
    return NextResponse.json(
      { error: "Gagal memuat progres Intip" },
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

    const body = (await request.json().catch(() => null)) as {
      completed?: boolean;
      slideOrder?: number;
    } | null;

    const markCompleted = body?.completed !== false;
    const { sessionKey, isNew } = await resolveSessionKey(true);

    if (markCompleted) {
      await db
        .insert(chapterPartProgress)
        .values({
          id: `${sessionKey}:${chapter.id}:intip`,
          parentId: null,
          sessionKey,
          chapterId: chapter.id,
          partKind: "intip",
        })
        .onConflictDoNothing();
    }

    const res = NextResponse.json({
      chapterId: chapter.id,
      intipCompleted: markCompleted,
      lastSlideOrder:
        typeof body?.slideOrder === "number" ? body.slideOrder : null,
      status: "calm_saved",
    });

    return attachSessionCookie(res, sessionKey, isNew);
  } catch (err) {
    console.error("POST /api/chapters/[chapterId]/intip/progress error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan progres Intip" },
      { status: 500 }
    );
  }
}
