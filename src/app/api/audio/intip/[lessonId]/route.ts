import { NextResponse, connection } from "next/server";
import { eq } from "drizzle-orm";
import { db, intipLessons } from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import { buildGentleChimeWav } from "@/lib/wav-audio";

export async function GET(
  _request: Request,
  context: { params: Promise<{ lessonId: string }> }
) {
  await connection();
  try {
    await ensureCatalogSeeded();
    const { lessonId } = await context.params;

    const [lesson] = await db
      .select()
      .from(intipLessons)
      .where(eq(intipLessons.id, lessonId))
      .limit(1);

    const wav = buildGentleChimeWav(lesson?.id ?? lessonId);
    return new NextResponse(new Uint8Array(wav), {
      status: 200,
      headers: {
        "Content-Type": "audio/wav",
        "Content-Length": String(wav.length),
        "Cache-Control": "public, max-age=3600",
        "X-SelamRia-Narration-Lang": "id-ID",
      },
    });
  } catch (err) {
    console.error("GET /api/audio/intip/[lessonId] error:", err);
    return NextResponse.json(
      { error: "Gagal memuat aset audio narasi Intip" },
      { status: 500 }
    );
  }
}
