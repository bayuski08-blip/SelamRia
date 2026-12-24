import { NextResponse, connection } from "next/server";
import { and, eq } from "drizzle-orm";
import {
  chapterPartProgress,
  chapters,
  childProgress,
  db,
  jurnalEntries,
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
        chapterCompleted: false,
        stickerSaved: false,
        stickerLabel: chapter.stickerLabel,
        completedAt: null,
      });
    }

    const [childRow] = await db
      .select()
      .from(childProgress)
      .where(
        and(
          eq(childProgress.sessionKey, sessionKey),
          eq(childProgress.chapterId, chapter.id)
        )
      )
      .limit(1);

    const [jurnalPart] = await db
      .select()
      .from(chapterPartProgress)
      .where(
        and(
          eq(chapterPartProgress.sessionKey, sessionKey),
          eq(chapterPartProgress.chapterId, chapter.id),
          eq(chapterPartProgress.partKind, "jurnal")
        )
      )
      .limit(1);

    return NextResponse.json({
      chapterId: chapter.id,
      chapterCompleted: Boolean(childRow) || Boolean(jurnalPart),
      stickerSaved: Boolean(childRow),
      stickerLabel: childRow?.sticker ?? chapter.stickerLabel,
      completedAt: childRow?.completedAt ?? jurnalPart?.completedAt ?? null,
    });
  } catch (err) {
    console.error("GET /api/chapters/[chapterId]/jurnal/complete error:", err);
    return NextResponse.json(
      { error: "Gagal memuat status stiker bab" },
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

    const [jurnalEntry] = await db
      .select({ stickerTitle: jurnalEntries.stickerTitle })
      .from(jurnalEntries)
      .where(eq(jurnalEntries.chapterId, chapter.id))
      .limit(1);

    const stickerTitle = jurnalEntry?.stickerTitle ?? chapter.stickerLabel;
    const { sessionKey, isNew } = await resolveSessionKey(true);

    // Ensure all 4 chapter parts + chapter sticker milestone are persisted idempotently
    for (const partKind of ["intip", "utak-atik", "bantu", "jurnal"] as const) {
      await db
        .insert(chapterPartProgress)
        .values({
          id: `${sessionKey}:${chapter.id}:${partKind}`,
          parentId: null,
          sessionKey,
          chapterId: chapter.id,
          partKind,
        })
        .onConflictDoNothing();
    }

    await db
      .insert(childProgress)
      .values({
        id: `${sessionKey}:${chapter.id}`,
        parentId: null,
        sessionKey,
        levelId: chapter.levelId,
        chapterId: chapter.id,
        sticker: stickerTitle,
      })
      .onConflictDoNothing();

    const [savedProgress] = await db
      .select()
      .from(childProgress)
      .where(
        and(
          eq(childProgress.sessionKey, sessionKey),
          eq(childProgress.chapterId, chapter.id)
        )
      )
      .limit(1);

    const allStickers = await db
      .select({
        chapterId: childProgress.chapterId,
        sticker: childProgress.sticker,
        completedAt: childProgress.completedAt,
      })
      .from(childProgress)
      .where(eq(childProgress.sessionKey, sessionKey));

    const res = NextResponse.json({
      chapterId: chapter.id,
      levelId: chapter.levelId,
      chapterCompleted: true,
      stickerSaved: true,
      stickerLabel: savedProgress?.sticker ?? stickerTitle,
      completedAt: savedProgress?.completedAt ?? null,
      totalCollectedStickers: allStickers.length,
    });

    return attachSessionCookie(res, sessionKey, isNew);
  } catch (err) {
    console.error("POST /api/chapters/[chapterId]/jurnal/complete error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan penyelesaian bab dan stiker" },
      { status: 500 }
    );
  }
}
