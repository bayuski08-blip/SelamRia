import { NextResponse } from "next/server";
import { connection } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { chapterParts, chapters, db, levels } from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import { resolveDeviceFamilyAccess } from "@/lib/access-grant";

export async function GET(request: Request) {
  await connection();
  try {
    await ensureCatalogSeeded();

    const { searchParams } = new URL(request.url);
    const levelFilter = searchParams.get("levelId");

    const levelRows = await db
      .select()
      .from(levels)
      .orderBy(asc(levels.sortOrder));

    const chapterRows = levelFilter
      ? await db
          .select()
          .from(chapters)
          .where(
            and(
              eq(chapters.levelId, levelFilter),
              eq(chapters.statusTerbit, "terbit")
            )
          )
          .orderBy(asc(chapters.sortOrder))
      : await db
          .select()
          .from(chapters)
          .where(eq(chapters.statusTerbit, "terbit"))
          .orderBy(asc(chapters.sortOrder));

    const partRows = await db
      .select()
      .from(chapterParts)
      .orderBy(asc(chapterParts.sortOrder));

    const partsByChapter = new Map<string, typeof partRows>();
    for (const part of partRows) {
      const list = partsByChapter.get(part.chapterId) ?? [];
      list.push(part);
      partsByChapter.set(part.chapterId, list);
    }

    const deviceAccess = await resolveDeviceFamilyAccess();

    const enrichedChapters = chapterRows.map((ch) => ({
      ...ch,
      publishStatus: ch.statusTerbit,
      scriptVersion: ch.versiNaskah,
      isPublished: ch.statusTerbit === "terbit",
      isLocked:
        ch.statusTerbit !== "terbit" ||
        (!ch.isFreeTrial && !deviceAccess.familyAccessActive),
      parts: partsByChapter.get(ch.id) ?? [],
    }));

    return NextResponse.json({
      levels: levelRows,
      chapters: enrichedChapters,
      familyAccessActive: deviceAccess.familyAccessActive,
    });
  } catch (err) {
    console.error("GET /api/catalog error:", err);
    return NextResponse.json(
      { error: "Gagal memuat katalog kelas dan bab" },
      { status: 500 }
    );
  }
}
