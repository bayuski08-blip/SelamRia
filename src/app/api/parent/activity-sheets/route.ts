import { NextResponse, connection } from "next/server";
import { asc, eq } from "drizzle-orm";
import { activitySheets, db } from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import { isParentGateUnlocked } from "@/lib/parent-gate";

export async function GET(request: Request) {
  await connection();
  try {
    const unlocked = await isParentGateUnlocked();
    if (!unlocked) {
      return NextResponse.json(
        {
          error:
            "Gerbang Orang Tua wajib diselesaikan sebelum mengakses lembar aktivitas.",
          requiresParentGate: true,
        },
        { status: 403 }
      );
    }

    await ensureCatalogSeeded();
    const url = new URL(request.url);
    const levelId = url.searchParams.get("levelId")?.trim();

    const rows = levelId
      ? await db
          .select()
          .from(activitySheets)
          .where(eq(activitySheets.levelId, levelId))
          .orderBy(asc(activitySheets.sortOrder))
      : await db
          .select()
          .from(activitySheets)
          .orderBy(asc(activitySheets.sortOrder));

    const sheets = rows.map((row) => ({
      id: row.id,
      title: row.title,
      category: row.category,
      levelId: row.levelId,
      levelLabel: row.levelLabel,
      animalKind: row.animalKind,
      summary: row.summary,
      parentTip: row.parentTip,
      promptItems: (() => {
        try {
          return JSON.parse(row.promptsJson) as string[];
        } catch {
          return [];
        }
      })(),
      downloadUrl: row.downloadUrl,
      printUrl: row.printUrl,
    }));

    return NextResponse.json({
      sheets,
      total: sheets.length,
      originalOnly: true,
      noChildPii: true,
    });
  } catch (err) {
    console.error("GET /api/parent/activity-sheets error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar lembar aktivitas cetak." },
      { status: 500 }
    );
  }
}
