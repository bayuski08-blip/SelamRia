import { NextResponse, connection } from "next/server";
import { eq } from "drizzle-orm";
import { db, legalDocuments } from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";

export async function GET() {
  await connection();
  try {
    await ensureCatalogSeeded();
    const docs = await db
      .select()
      .from(legalDocuments)
      .where(eq(legalDocuments.status, "berlaku"));

    return NextResponse.json({
      documents: docs.map((d) => ({
        id: d.id,
        slug: d.slug,
        title: d.title,
        version: d.version,
        effectiveAt: d.effectiveAt.toISOString(),
        status: d.status,
      })),
    });
  } catch (err) {
    console.error("GET /api/legal error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar dokumen legal." },
      { status: 500 }
    );
  }
}
