import { NextResponse, connection } from "next/server";
import { count } from "drizzle-orm";
import { adminUsers, chapters, db, levels, plans } from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";

export async function GET() {
  await connection();
  try {
    await ensureCatalogSeeded();
    const [levelCount] = await db.select({ value: count() }).from(levels);
    const [chapterCount] = await db.select({ value: count() }).from(chapters);
    const [planCount] = await db.select({ value: count() }).from(plans);
    const [adminCount] = await db.select({ value: count() }).from(adminUsers);

    return NextResponse.json({
      ok: true,
      status: "healthy",
      database: "sqlite",
      levels: levelCount.value,
      chapters: chapterCount.value,
      plans: planCount.value,
      admins: adminCount.value,
    });
  } catch (err) {
    console.error("GET /api/health error:", err);
    return NextResponse.json(
      {
        ok: false,
        status: "unhealthy",
        error: err instanceof Error ? err.message : "Database check failed",
      },
      { status: 503 }
    );
  }
}
