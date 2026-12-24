import { NextResponse, connection } from "next/server";
import { asc, eq } from "drizzle-orm";
import {
  chapterParts,
  chapters,
  db,
  levels,
  utakAtikItems,
  utakAtikSets,
} from "@/db";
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

    const parts = await db
      .select()
      .from(chapterParts)
      .where(eq(chapterParts.chapterId, chapter.id))
      .orderBy(asc(chapterParts.sortOrder));

    const [utakSet] = await db
      .select()
      .from(utakAtikSets)
      .where(eq(utakAtikSets.chapterId, chapter.id))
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

    return NextResponse.json({
      level: level ?? null,
      chapter: {
        ...chapter,
        publishStatus: chapter.statusTerbit,
        scriptVersion: chapter.versiNaskah,
        isPublished: chapter.statusTerbit === "terbit",
      },
      parts,
      utakAtik,
    });
  } catch (err) {
    console.error("GET /api/chapters/[chapterId] error:", err);
    return NextResponse.json(
      { error: "Gagal memuat detail bab" },
      { status: 500 }
    );
  }
}
