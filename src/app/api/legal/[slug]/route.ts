import { NextResponse, connection } from "next/server";
import { eq } from "drizzle-orm";
import { db, legalDocuments } from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  await connection();
  try {
    await ensureCatalogSeeded();
    const { slug } = await context.params;
    const [doc] = await db
      .select()
      .from(legalDocuments)
      .where(eq(legalDocuments.slug, slug))
      .limit(1);

    if (!doc) {
      return NextResponse.json(
        { error: "Dokumen legal tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      document: {
        id: doc.id,
        slug: doc.slug,
        title: doc.title,
        version: doc.version,
        bodyMarkdown: doc.bodyMarkdown,
        effectiveAt: doc.effectiveAt.toISOString(),
        status: doc.status,
        updatedAt: doc.updatedAt.toISOString(),
      },
    });
  } catch (err) {
    console.error("GET /api/legal/[slug] error:", err);
    return NextResponse.json(
      { error: "Gagal memuat dokumen legal." },
      { status: 500 }
    );
  }
}
