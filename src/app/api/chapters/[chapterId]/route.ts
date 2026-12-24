import { NextResponse, connection } from "next/server";
import { asc, eq } from "drizzle-orm";
import { chapterParts, chapters, db, levels } from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";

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

    const [level] = await db
      .select()
      .from(levels)
      .where(eq(levels.id, chapter.levelId))
      .limit(1);

    const parts = await db
      .select()
      .from(chapterParts)
      .where(eq(chapterParts.chapterId, chapter.id))
      .orderBy(asc(chapterParts.sortOrder));

    return NextResponse.json({
      level: level ?? null,
      chapter: {
        ...chapter,
        publishStatus: chapter.statusTerbit,
        scriptVersion: chapter.versiNaskah,
        isPublished: chapter.statusTerbit === "terbit",
      },
      parts,
    });
  } catch (err) {
    console.error("GET /api/chapters/[chapterId] error:", err);
    return NextResponse.json(
      { error: "Gagal memuat detail bab" },
      { status: 500 }
    );
  }
}
