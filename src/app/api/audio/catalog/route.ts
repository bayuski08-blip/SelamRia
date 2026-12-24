import { NextResponse, connection } from "next/server";
import { asc, count } from "drizzle-orm";
import {
  chapterParts,
  db,
  intipLessons,
  jurnalEntries,
  questions,
} from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import { SCREEN_MOCK_NARRATIONS } from "@/data/mock-narration";
import { ORIGINAL_SOUND_EFFECT_LIST } from "@/data/sound-effects";

export async function GET(request: Request) {
  await connection();
  try {
    await ensureCatalogSeeded();
    const url = new URL(request.url);
    const kindFilter = url.searchParams.get("kind");

    const screens = Object.values(SCREEN_MOCK_NARRATIONS).map((screen) => ({
      ...screen,
      narrationLang: "id-ID",
      replayButtonMinSizePx: 64,
    }));

    const soundEffects = ORIGINAL_SOUND_EFFECT_LIST.map((fx) => ({
      id: fx.id,
      title: fx.title,
      mood: fx.mood,
      description: fx.description,
      notesHz: fx.notesHz,
      noteDurationSec: fx.noteDurationSec,
      stepGapSec: fx.stepGapSec,
      peakGain: fx.peakGain,
      glideFactor: fx.glideFactor ?? null,
      isOriginal: fx.isOriginal,
      noFailureTone: fx.noFailureTone,
      audioUrl: `/api/audio/effects/${fx.id}`,
      staticFileUrl: `/audio/effects/${fx.id}.wav`,
    }));

    const [partCount] = await db.select({ value: count() }).from(chapterParts);
    const [intipCount] = await db.select({ value: count() }).from(intipLessons);
    const [questionCount] = await db.select({ value: count() }).from(questions);
    const [jurnalCount] = await db.select({ value: count() }).from(jurnalEntries);

    const samplePartAudio = await db
      .select({
        id: chapterParts.id,
        chapterId: chapterParts.chapterId,
        kind: chapterParts.kind,
        title: chapterParts.title,
        voiceText: chapterParts.voiceText,
        audioUrl: chapterParts.audioUrl,
      })
      .from(chapterParts)
      .orderBy(asc(chapterParts.chapterId), asc(chapterParts.sortOrder))
      .limit(12);

    const payload = {
      lang: "id-ID",
      policy: {
        allInstructionsVoiced: true,
        noFailureSoundOrBuzzers: true,
        originalContentOnly: true,
      },
      summary: {
        screenCount: screens.length,
        soundEffectCount: soundEffects.length,
        chapterPartAudioCount: partCount?.value ?? 0,
        intipLessonAudioCount: intipCount?.value ?? 0,
        bantuQuestionAudioCount: questionCount?.value ?? 0,
        jurnalEntryAudioCount: jurnalCount?.value ?? 0,
      },
      ...(kindFilter === "effects"
        ? { soundEffects }
        : kindFilter === "narrations"
        ? { screens, chapterPartNarrations: samplePartAudio }
        : {
            screens,
            soundEffects,
            chapterPartNarrations: samplePartAudio,
          }),
    };

    return NextResponse.json(payload);
  } catch (err) {
    console.error("GET /api/audio/catalog error:", err);
    return NextResponse.json(
      { error: "Gagal memuat katalog narasi dan efek suara" },
      { status: 500 }
    );
  }
}
