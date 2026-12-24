import { NextResponse, connection } from "next/server";
import { and, eq } from "drizzle-orm";
import {
  chapterPartProgress,
  chapters,
  childProgress,
  db,
} from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import { attachSessionCookie, resolveSessionKey } from "@/lib/session-cookie";

const VALID_PARTS = new Set(["intip", "utak-atik", "bantu", "jurnal"]);

export async function GET() {
  await connection();
  try {
    await ensureCatalogSeeded();
    const { sessionKey, isNew } = await resolveSessionKey(false);

    if (isNew) {
      return NextResponse.json({
        completedPartsByChapter: {},
        completedChapters: [],
      });
    }

    const partRows = await db
      .select()
      .from(chapterPartProgress)
      .where(eq(chapterPartProgress.sessionKey, sessionKey));

    const chapterRows = await db
      .select()
      .from(childProgress)
      .where(eq(childProgress.sessionKey, sessionKey));

    const completedPartsByChapter: Record<string, string[]> = {};
    for (const row of partRows) {
      const list = completedPartsByChapter[row.chapterId] ?? [];
      if (!list.includes(row.partKind)) {
        list.push(row.partKind);
      }
      completedPartsByChapter[row.chapterId] = list;
    }

    return NextResponse.json({
      completedPartsByChapter,
      completedChapters: chapterRows.map((row) => ({
        chapterId: row.chapterId,
        levelId: row.levelId,
        sticker: row.sticker,
        completedAt: row.completedAt,
      })),
    });
  } catch (err) {
    console.error("GET /api/progress error:", err);
    return NextResponse.json(
      { error: "Gagal memuat progres belajar" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  await connection();
  try {
    await ensureCatalogSeeded();
    const body = (await request.json().catch(() => null)) as {
      chapterId?: string;
      partKind?: string;
      markChapterDone?: boolean;
    } | null;

    const chapterId = body?.chapterId?.trim();
    const partKind = body?.partKind?.trim();
    const markChapterDone = Boolean(body?.markChapterDone);

    if (!chapterId) {
      return NextResponse.json(
        { error: "chapterId wajib diisi" },
        { status: 400 }
      );
    }

    if (partKind && !VALID_PARTS.has(partKind)) {
      return NextResponse.json(
        { error: "partKind tidak valid" },
        { status: 400 }
      );
    }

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
    const partsToMark = markChapterDone
      ? ["intip", "utak-atik", "bantu", "jurnal"]
      : partKind
      ? [partKind]
      : [];

    for (const kind of partsToMark) {
      await db
        .insert(chapterPartProgress)
        .values({
          id: `${sessionKey}:${chapter.id}:${kind}`,
          parentId: null,
          sessionKey,
          chapterId: chapter.id,
          partKind: kind,
        })
        .onConflictDoNothing();
    }

    const currentParts = await db
      .select()
      .from(chapterPartProgress)
      .where(
        and(
          eq(chapterPartProgress.sessionKey, sessionKey),
          eq(chapterPartProgress.chapterId, chapter.id)
        )
      );

    const isAllFourDone =
      markChapterDone || currentParts.length >= 4 || partKind === "jurnal";

    if (isAllFourDone) {
      await db
        .insert(childProgress)
        .values({
          id: `${sessionKey}:${chapter.id}`,
          parentId: null,
          sessionKey,
          levelId: chapter.levelId,
          chapterId: chapter.id,
          sticker: chapter.stickerLabel,
        })
        .onConflictDoNothing();
    }

    const res = NextResponse.json({
      chapterId: chapter.id,
      completedParts: currentParts.map((p) => p.partKind),
      chapterCompleted: isAllFourDone,
      sticker: isAllFourDone ? chapter.stickerLabel : null,
    });

    return attachSessionCookie(res, sessionKey, isNew);
  } catch (err) {
    console.error("POST /api/progress error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan progres belajar" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  await connection();
  try {
    const { sessionKey, isNew } = await resolveSessionKey(false);
    if (!isNew) {
      await db
        .delete(chapterPartProgress)
        .where(eq(chapterPartProgress.sessionKey, sessionKey));
      await db
        .delete(childProgress)
        .where(eq(childProgress.sessionKey, sessionKey));
    }

    return NextResponse.json({ reset: true });
  } catch (err) {
    console.error("DELETE /api/progress error:", err);
    return NextResponse.json(
      { error: "Gagal mengatur ulang progres" },
      { status: 500 }
    );
  }
}
