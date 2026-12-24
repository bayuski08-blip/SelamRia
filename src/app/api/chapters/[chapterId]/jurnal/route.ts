import { NextResponse, connection } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import {
  chapterPartProgress,
  chapters,
  childProgress,
  db,
  jurnalEntries,
  levels,
  mediaAssets,
} from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import { resolveSessionKey } from "@/lib/session-cookie";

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

    const [level] = await db
      .select()
      .from(levels)
      .where(eq(levels.id, chapter.levelId))
      .limit(1);

    const [entry] = await db
      .select()
      .from(jurnalEntries)
      .where(eq(jurnalEntries.chapterId, chapter.id))
      .limit(1);

    if (!entry) {
      return NextResponse.json(
        { error: "Konten Jurnal untuk bab ini belum tersedia" },
        { status: 404 }
      );
    }

    const { sessionKey, isNew } = await resolveSessionKey(false);
    let bantuCompleted = false;
    let jurnalCompleted = false;
    let completedAt: Date | null = null;
    let savedStickerLabel: string | null = null;

    if (!isNew) {
      const partRows = await db
        .select()
        .from(chapterPartProgress)
        .where(
          and(
            eq(chapterPartProgress.sessionKey, sessionKey),
            eq(chapterPartProgress.chapterId, chapter.id)
          )
        );
      bantuCompleted = partRows.some((p) => p.partKind === "bantu");
      jurnalCompleted = partRows.some((p) => p.partKind === "jurnal");

      const [childRow] = await db
        .select()
        .from(childProgress)
        .where(
          and(
            eq(childProgress.sessionKey, sessionKey),
            eq(childProgress.chapterId, chapter.id)
          )
        )
        .limit(1);

      if (childRow) {
        completedAt = childRow.completedAt;
        savedStickerLabel = childRow.sticker;
      }
    }

    const [uploadedJurnalAudio] = await db
      .select()
      .from(mediaAssets)
      .where(
        and(
          eq(mediaAssets.chapterId, chapter.id),
          eq(mediaAssets.jenis, "audio"),
          eq(mediaAssets.bagian, "jurnal"),
          eq(mediaAssets.status, "final")
        )
      )
      .orderBy(desc(mediaAssets.versi))
      .limit(1);

    const isUploadedHumanAudio = Boolean(
      uploadedJurnalAudio?.url?.startsWith("/uploads/") ||
        uploadedJurnalAudio?.url?.startsWith("/api/uploads/")
    );

    return NextResponse.json({
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      levelId: chapter.levelId,
      levelName: level?.name ?? "",
      recordedAudioUrl: isUploadedHumanAudio ? uploadedJurnalAudio!.url : null,
      ageGroup: level?.ageGroup ?? "",
      isFreeTrial: chapter.isFreeTrial,
      showParentGateInvite: chapter.isFreeTrial,
      entry: {
        id: entry.id,
        stickerTitle: entry.stickerTitle,
        stickerNote: entry.stickerNote,
        stickerVoice: entry.stickerVoice,
        animalKind: entry.animalKind,
        animalName: entry.animalName,
        animalMemory: entry.animalMemory,
        animalVoice: entry.animalVoice,
        animalAudioUrl: entry.animalAudioUrl,
        dumaPraiseTitle: entry.dumaPraiseTitle,
        dumaPraiseText: entry.dumaPraiseText,
        dumaPraiseVoice: entry.dumaPraiseVoice,
        praiseAudioUrl: entry.praiseAudioUrl,
        accentColor: entry.accentColor,
        softBg: entry.softBg,
      },
      completion: {
        bantuCompleted,
        jurnalCompleted,
        hasEarnedSticker:
          jurnalCompleted || bantuCompleted || Boolean(savedStickerLabel),
        stickerLabel: savedStickerLabel ?? entry.stickerTitle,
        completedAt,
      },
    });
  } catch (err) {
    console.error("GET /api/chapters/[chapterId]/jurnal error:", err);
    return NextResponse.json(
      { error: "Gagal memuat konten Jurnal" },
      { status: 500 }
    );
  }
}
