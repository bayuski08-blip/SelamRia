import { NextResponse, connection } from "next/server";
import { getOrCreateEffectWav } from "@/lib/audio-storage";

export async function GET(
  _request: Request,
  context: { params: Promise<{ effectId: string }> }
) {
  await connection();
  try {
    const { effectId } = await context.params;
    const wav = getOrCreateEffectWav(effectId);

    if (!wav) {
      return NextResponse.json(
        { error: "Efek suara tidak ditemukan" },
        { status: 404 }
      );
    }

    return new NextResponse(new Uint8Array(wav), {
      status: 200,
      headers: {
        "Content-Type": "audio/wav",
        "Content-Length": String(wav.length),
        "Cache-Control": "public, max-age=86400",
        "X-SelamRia-Audio-Original": "true",
      },
    });
  } catch (err) {
    console.error("GET /api/audio/effects/[effectId] error:", err);
    return NextResponse.json(
      { error: "Gagal memuat berkas efek suara" },
      { status: 500 }
    );
  }
}
