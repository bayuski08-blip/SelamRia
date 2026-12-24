import { Suspense } from "react";
import { connection } from "next/server";
import { asc } from "drizzle-orm";
import { db, plans } from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import { PARENT_PLANS, type ParentPlanPackage } from "@/data/parent-area";
import LandingPageClient from "@/components/landing/LandingPageClient";

async function LandingWithDbPlans() {
  await connection();
  let formattedPlans: ParentPlanPackage[] = PARENT_PLANS;

  try {
    await ensureCatalogSeeded();
    const rows = await db.select().from(plans).orderBy(asc(plans.sortOrder));
    if (rows.length >= 4) {
      formattedPlans = rows.map((row) => ({
        id: row.id as ParentPlanPackage["id"],
        name: row.name,
        durationDays: row.durationDays,
        durationLabel: row.durationLabel,
        priceIdr: row.priceIdr,
        priceLabel: row.priceLabel,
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
    }
  } catch {
    formattedPlans = PARENT_PLANS;
  }

  return <LandingPageClient plans={formattedPlans} />;
}

export default function HomePage() {
  return (
    <Suspense fallback={<LandingPageClient plans={PARENT_PLANS} />}>
      <LandingWithDbPlans />
    </Suspense>
  );
}
