import { NextResponse, connection } from "next/server";
import { eq } from "drizzle-orm";
import { activitySheets, db } from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import {
  buildPrintableSheetSvg,
  type ActivitySheetItem,
} from "@/data/activity-sheets";

export async function GET(
  _request: Request,
  context: { params: Promise<{ sheetId: string }> }
) {
  await connection();
  try {
    await ensureCatalogSeeded();
    const { sheetId } = await context.params;

    const [row] = await db
      .select()
      .from(activitySheets)
      .where(eq(activitySheets.id, sheetId))
      .limit(1);

    if (!row) {
      return NextResponse.json(
        { error: "Lembar aktivitas tidak ditemukan." },
        { status: 404 }
      );
    }

    const item: ActivitySheetItem = {
      id: row.id,
      title: row.title,
      category: row.category as ActivitySheetItem["category"],
      levelId: row.levelId as ActivitySheetItem["levelId"],
      levelLabel: row.levelLabel,
      animalKind: row.animalKind as ActivitySheetItem["animalKind"],
      summary: row.summary,
      parentTip: row.parentTip,
      promptItems: (() => {
        try {
          return JSON.parse(row.promptsJson) as string[];
        } catch {
          return [];
        }
      })(),
    };

    const svg = buildPrintableSheetSvg(item);
    return new NextResponse(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Content-Disposition": `attachment; filename="${row.id}.svg"`,
        "Cache-Control": "public, max-age=3600",
        "X-SelamRia-Original-Content": "true",
      },
    });
  } catch (err) {
    console.error("GET /api/parent/activity-sheets/[sheetId]/download error:", err);
    return NextResponse.json(
      { error: "Gagal mengunduh berkas lembar aktivitas." },
      { status: 500 }
    );
  }
}
