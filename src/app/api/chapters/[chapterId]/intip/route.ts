import { NextResponse, connection } from "next/server";
import { and, asc, desc, eq } from "drizzle-orm";
import { chapters, db, intipLessons, mediaAssets } from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";

export async function GET(
  _request: Request,
  context: { params: Promise<{ chapterId: string }> }
) {
  await connection();
  try {
    await ensureCatalogSeeded();
    const { chapterId } = await context.params;

    const [chapter] = await db
      .select()
      .from(chapters)
      .where(eq(chapters.id, chapterId))
      .limit(1);

    if (!chapter || chapter.statusTerbit !== "terbit") {
      return NextResponse.json(
        { error: "Bab tidak ditemukan atau belum diterbitkan" },
        { status: 404 }
      );
    }

    const slides = await db
      .select()
      .from(intipLessons)
      .where(eq(intipLessons.chapterId, chapter.id))
      .orderBy(asc(intipLessons.sortOrder));

    const [uploadedIntipAudio] = await db
      .select()
      .from(mediaAssets)
      .where(
        and(
          eq(mediaAssets.chapterId, chapter.id),
          eq(mediaAssets.jenis, "audio"),
          eq(mediaAssets.bagian, "intip"),
          eq(mediaAssets.status, "final")
        )
      )
      .orderBy(desc(mediaAssets.versi))
      .limit(1);

    const isUploadedHumanAudio = Boolean(
      uploadedIntipAudio?.url?.startsWith("/uploads/") ||
        uploadedIntipAudio?.url?.startsWith("/api/uploads/")
    );

    return NextResponse.json({
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      recordedAudioUrl: isUploadedHumanAudio ? uploadedIntipAudio!.url : null,
      slides: slides.map((s) => ({
        id: s.id,
        sortOrder: s.sortOrder,
        title: s.title,
        shortLine: s.shortLine,
        narration: s.narration,
        audioUrl: isUploadedHumanAudio ? uploadedIntipAudio!.url : s.audioUrl,
        badge: s.badge,
        animalKind: s.animalKind,
        accentColor: s.accentColor,
        backdropGradient: s.backdropGradient,
      })),
    });
  } catch (err) {
    console.error("GET /api/chapters/[chapterId]/intip error:", err);
    return NextResponse.json(
      { error: "Gagal memuat materi Intip" },
      { status: 500 }
    );
  }
}
