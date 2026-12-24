import { NextResponse, connection } from "next/server";
import { eq } from "drizzle-orm";
import { db, questions } from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import { buildGentleChimeWav } from "@/lib/wav-audio";

export async function GET(
  _request: Request,
  context: { params: Promise<{ questionId: string }> }
) {
  await connection();
  try {
    await ensureCatalogSeeded();
    const { questionId } = await context.params;

    const [question] = await db
      .select({ id: questions.id })
      .from(questions)
      .where(eq(questions.id, questionId))
      .limit(1);

    const wav = buildGentleChimeWav(question?.id ?? questionId);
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
    console.error("GET /api/audio/bantu/[questionId] error:", err);
    return NextResponse.json(
      { error: "Gagal memuat audio soal Bantu" },
      { status: 500 }
    );
  }
}
