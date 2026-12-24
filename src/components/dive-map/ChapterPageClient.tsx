"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CHAPTER_OBJECTS,
  isChapterPublished,
  type ChapterPartKind,
  type DiveClassPlace,
  type MockChapter,
} from "@/data/dive-map";
import { OceanBackdrop } from "@/components/dive-map/OceanIllustrations";
import OceanHeader from "@/components/dive-map/OceanHeader";
import DumaNarrationStrip from "@/components/suara/DumaNarrationStrip";
import ChapterFourObjects from "@/components/dive-map/ChapterFourObjects";
import {
  applyProgressToChapters,
  markChapterPartDone,
  setLocalChapterSelectedPart,
  useDiveLocalState,
} from "@/lib/local-progress";
import { playBubbleChime, speakGuidance } from "@/lib/speech";
import { useAutoSpeakGuidance } from "@/lib/use-auto-narration";

export default function ChapterPageClient({
  diveClass,
  chapter,
}: {
  diveClass: DiveClassPlace;
  chapter: MockChapter;
}) {
  const {
    avatarId,
    soundOn,
    reducedMotion,
    familyAccessActive,
    selectedPartByChapter,
    completedPartsByChapter,
  } = useDiveLocalState();
  const selectedPart: ChapterPartKind =
    selectedPartByChapter[chapter.id] ?? "intip";
  const [startedNotice, setStartedNotice] = useState<string | null>(null);
  const [syncedChapter] = applyProgressToChapters(
    [chapter],
    completedPartsByChapter,
    familyAccessActive
  );
  const completedParts = completedPartsByChapter[chapter.id] ?? [];

  useAutoSpeakGuidance(
    syncedChapter.isLockedMock
      ? `${syncedChapter.title} sedang beristirahat di balik kerang. Ajak orang tua membuka paket keluarga ya.`
      : syncedChapter.voiceText,
    soundOn
  );

  function handleSelectPart(kind: ChapterPartKind, voiceText: string) {
    setLocalChapterSelectedPart(chapter.id, kind);
    setStartedNotice(null);
    playBubbleChime(soundOn, 3);
    speakGuidance(voiceText, soundOn);
  }

  function handleStartChapter() {
    markChapterPartDone(chapter.id, selectedPart);
    const obj =
      CHAPTER_OBJECTS.find((p) => p.kind === selectedPart) ??
      CHAPTER_OBJECTS[0];
    const msg = `Siap! ${obj.title} (${obj.objectName}) di bab ${chapter.title} kini menyala dan tersimpan di perangkat ini.`;
    setStartedNotice(msg);
    playBubbleChime(soundOn, 4);
    speakGuidance(msg, soundOn);
  }

  return (
    <main
      className="sr-ocean-world text-[#0E2F44]"
      data-reduced-motion={reducedMotion ? "true" : "false"}
    >
      <OceanBackdrop reducedMotion={reducedMotion} />

      <OceanHeader
        avatarId={avatarId}
        soundOn={soundOn}
        reducedMotion={reducedMotion}
        backHref={`/kelas/${diveClass.id}`}
        backLabel={`Kelas ${diveClass.ageGroup}`}
      />

      <div className="relative z-10 mx-auto max-w-[1240px] px-3.5 pb-16 pt-4 sm:px-6">
        <DumaNarrationStrip
          screenKind="bab"
          contextTitle={syncedChapter.title}
          customDefaultText={syncedChapter.voiceText}
          soundOn={soundOn}
          reducedMotion={reducedMotion}
        />

        {syncedChapter.isLockedMock || !isChapterPublished(syncedChapter) ? (
          <section className="sr-clay-panel mt-8 rounded-[32px] p-6 text-center sm:p-10">
            <span className="inline-flex rounded-full bg-[#FDE7C6] px-4 py-1 text-[14px] font-extrabold text-[#3A2000]">
              {!isChapterPublished(syncedChapter)
                ? "Sedang Disiapkan"
                : "Beristirahat di Balik Kerang"}
            </span>
            <h1 className="sr-display mt-3 text-[32px] font-extrabold text-[#0E2F44]">
              {syncedChapter.title}
            </h1>
            <p className="mx-auto mt-2 max-w-xl text-[17px] font-bold text-[#4A6B80]">
              {!isChapterPublished(syncedChapter)
                ? "Duma sedang merapikan suara manusia dan gambar bab ini agar nyaman dimainkan. Sementara itu, kamu bebas mencoba bab lain yang sudah terbit!"
                : "Sahabat laut di bab ini menunggu akses keluarga dari orang tua agar bisa bermain bersama. Sementara itu, kamu bebas mencoba bab Coba Gratis!"}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  playBubbleChime(soundOn, 1);
                  speakGuidance(
                    `${syncedChapter.title} sedang beristirahat di balik kerang. Ajak orang tua membuka paket keluarga, atau mainkan bab coba gratis dulu ya.`,
                    soundOn
                  );
                }}
                className="sr-tap-btn cursor-pointer rounded-full border-2 border-[#C6DEEB] bg-white px-6 py-3 text-[16px] font-extrabold text-[#0E2F44]"
              >
                Dengar penjelasan Duma
              </button>
              <Link
                href="/menyelam"
                onClick={() => playBubbleChime(soundOn, 1)}
                className="sr-tap-btn inline-flex items-center rounded-full bg-[#0E7C9B] px-7 py-3 text-[17px] font-extrabold text-white"
              >
                Kembali ke Peta Penyelaman
              </Link>
            </div>
          </section>
        ) : (
          <ChapterFourObjects
            activeClass={diveClass}
            activeChapter={syncedChapter}
            completedParts={completedParts}
            selectedPart={selectedPart}
            soundOn={soundOn}
            startedNotice={startedNotice}
            onSelectPart={handleSelectPart}
            onStartChapter={handleStartChapter}
          />
        )}
      </div>
    </main>
  );
}
