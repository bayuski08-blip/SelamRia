import { NextResponse, connection } from "next/server";
import { eq } from "drizzle-orm";
import { chapters, db, jurnalEntries } from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import { buildJurnalCueWav } from "@/lib/wav-audio";

type JurnalAudioKind = "praise" | "animal" | "sticker";

function parseAudioKind(raw: string | null): JurnalAudioKind {
  if (raw === "animal" || raw === "sticker") {
    return raw;
  }
  return "praise";
}

export async function GET(
  request: Request,
  context: { params: Promise<{ chapterId: string }> }
) {
  await connection();
  try {
    await ensureCatalogSeeded();
    const { chapterId } = await context.params;
    const url = new URL(request.url);
    const kind = parseAudioKind(url.searchParams.get("kind"));
    const format = url.searchParams.get("format");

    const [chapter] = await db
      .select({ id: chapters.id, title: chapters.title })
      .from(chapters)
      .where(eq(chapters.id, chapterId))
      .limit(1);

    if (!chapter) {
      return NextResponse.json(
        { error: "Bab tidak ditemukan" },
        { status: 404 }
      );
    }

    const [entry] = await db
      .select()
      .from(jurnalEntries)
      .where(eq(jurnalEntries.chapterId, chapter.id))
      .limit(1);

    const voiceText =
      kind === "animal"
        ? entry?.animalVoice ?? `Ini sahabat lautmu di bab ${chapter.title}!`
        : kind === "sticker"
        ? entry?.stickerVoice ?? `Selamat! Kamu mendapat stiker baru di ${chapter.title}!`
        : entry?.dumaPraiseVoice ?? `Wah, hebat! Kamu sudah menyelesaikan bab ${chapter.title}!`;

    if (format === "json") {
      return NextResponse.json({
        chapterId: chapter.id,
        kind,
        voiceText,
        audioUrl: `/api/audio/jurnal/${encodeURIComponent(chapter.id)}?kind=${kind}`,
        lang: "id-ID",
      });
    }

    const wav = buildJurnalCueWav(chapter.id, kind);
    return new NextResponse(new Uint8Array(wav), {
      status: 200,
      headers: {
        "Content-Type": "audio/wav",
        "Content-Length": String(wav.length),
        "Cache-Control": "public, max-age=3600",
        "X-SelamRia-Narration-Lang": "id-ID",
        "X-SelamRia-Jurnal-Kind": kind,
      },
    });
  } catch (err) {
    console.error("GET /api/audio/jurnal/[chapterId] error:", err);
    return NextResponse.json(
      { error: "Gagal memuat audio Jurnal" },
      { status: 500 }
    );
  }
}
