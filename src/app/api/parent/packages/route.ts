import { NextResponse, connection } from "next/server";
import { asc, count } from "drizzle-orm";
import { chapters, db, levels, plans } from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import { isParentGateUnlocked } from "@/lib/parent-gate";
import { PURCHASE_POLICY_RULES } from "@/data/parent-area";

export async function GET() {
  await connection();
  try {
    const unlocked = await isParentGateUnlocked();
    if (!unlocked) {
      return NextResponse.json(
        {
          error:
            "Gerbang Orang Tua wajib diselesaikan sebelum melihat paket keluarga.",
          requiresParentGate: true,
          gateEndpoint: "/api/parent/gate",
        },
        { status: 403 }
      );
    }

    await ensureCatalogSeeded();
    const [levelRow] = await db.select({ value: count() }).from(levels);
    const [chapterRow] = await db.select({ value: count() }).from(chapters);
    const planRows = await db
      .select()
      .from(plans)
      .orderBy(asc(plans.sortOrder));

    const formattedPlans = planRows.map((row) => ({
      id: row.id,
      name: row.name,
      durationDays: row.durationDays,
      durationLabel: row.durationLabel,
      priceIdr: row.priceIdr,
      priceLabel: row.priceLabel,
      priceFormatted: row.priceLabel,
      coverageLabel: row.coverageLabel,
      badgeText: row.badgeText ?? undefined,
      highlights: (() => {
        try {
          return JSON.parse(row.highlightsJson) as string[];
        } catch {
          return [];
        }
      })(),
      isFreeTrial: row.isFreeTrial,
    }));

    return NextResponse.json({
      unlocked: true,
      plans: formattedPlans,
      packages: formattedPlans.filter((p) => !p.isFreeTrial),
      accessOverview: {
        totalLevels: levelRow?.value ?? 3,
        totalChapters: chapterRow?.value ?? 18,
        noAds: true,
        noChildPii: true,
      },
      policy: PURCHASE_POLICY_RULES,
      policyNote:
        "Tidak ada pengembalian dana bila pembeli berubah pikiran (pembayaran ganda dan akses gagal aktif tetap dikembalikan penuh).",
    });
  } catch (err) {
    console.error("GET /api/parent/packages error:", err);
    return NextResponse.json(
      { error: "Gagal memuat paket akses keluarga" },
      { status: 500 }
    );
  }
}
