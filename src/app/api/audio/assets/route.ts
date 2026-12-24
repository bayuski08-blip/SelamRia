import { NextResponse, connection } from "next/server";
import { ensureOriginalAudioAssets } from "@/lib/audio-storage";

export async function GET() {
  await connection();
  try {
    const storage = ensureOriginalAudioAssets();
    return NextResponse.json({
      storageReady: true,
      originalOnly: true,
      lang: "id-ID",
      directories: {
        effects: "/audio/effects",
        narrationScreens: "/audio/narration/screens",
        narrationIntip: "/audio/narration/intip",
        narrationBantu: "/audio/narration/bantu",
        narrationJurnal: "/audio/narration/jurnal",
      },
      manifestUrl: "/audio/narration/manifest.json",
      effectFiles: storage.effectFiles,
    });
  } catch (err) {
    console.error("GET /api/audio/assets error:", err);
    return NextResponse.json(
      { error: "Gagal memeriksa penyimpanan aset audio" },
      { status: 500 }
    );
  }
}
