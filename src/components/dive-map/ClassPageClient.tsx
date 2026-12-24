"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  DIVE_CLASSES,
  isChapterPublished,
  MOCK_CHAPTERS,
  type ChapterPublishStatus,
  type DiveClassId,
  type MockChapter,
} from "@/data/dive-map";
import { OceanBackdrop } from "@/components/dive-map/OceanIllustrations";
import OceanHeader from "@/components/dive-map/OceanHeader";
import DumaNarrationStrip from "@/components/suara/DumaNarrationStrip";
import ClassChaptersHabitat from "@/components/dive-map/ClassChaptersHabitat";
import {
  applyProgressToChapters,
  useDiveLocalState,
} from "@/lib/local-progress";
import { playBubbleChime, speakGuidance } from "@/lib/speech";
import { useAutoSpeakGuidance } from "@/lib/use-auto-narration";

export default function ClassPageClient({ classId }: { classId: DiveClassId }) {
  const {
    avatarId,
    soundOn,
    reducedMotion,
    familyAccessActive,
    completedPartsByChapter,
  } = useDiveLocalState();
  const [liveChapters, setLiveChapters] = useState<MockChapter[] | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/catalog?levelId=${encodeURIComponent(classId)}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            chapters?: Array<{
              id: string;
              levelId: DiveClassId;
              sortOrder: number;
              title: string;
              themeKey?: string | null;
              characterName?: string | null;
              animalName: string;
              animalKind: MockChapter["animalKind"];
              habitatNote: string;
              voiceText: string;
              stickerLabel?: string | null;
              publishStatus?: ChapterPublishStatus;
              scriptVersion?: number;
              isFreeTrial?: boolean;
            }>;
          } | null
        ) => {
          if (!active || !data?.chapters) return;
          setLiveChapters(
            data.chapters.map((ch) => ({
              id: ch.id,
              classId: ch.levelId,
              sortOrder: ch.sortOrder,
              title: ch.title,
              themeKey: ch.themeKey ?? ch.id,
              characterName: ch.characterName ?? ch.animalName,
              animalName: ch.animalName,
              animalKind: ch.animalKind,
              habitatNote: ch.habitatNote,
              voiceText: ch.voiceText,
              isFreeTrial: Boolean(ch.isFreeTrial),
              isLockedMock: !ch.isFreeTrial,
              doneParts: 0,
              stickerLabel: ch.stickerLabel ?? null,
              publishStatus: ch.publishStatus ?? "terbit",
              scriptVersion: ch.scriptVersion ?? 1,
            }))
          );
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [classId]);

  const activeClass =
    DIVE_CLASSES.find((c) => c.id === classId) ?? DIVE_CLASSES[0];
  const chapters = applyProgressToChapters(
    (liveChapters ?? MOCK_CHAPTERS[classId] ?? MOCK_CHAPTERS.paud).sort(
      (a, b) => a.sortOrder - b.sortOrder
    ),
    completedPartsByChapter,
    familyAccessActive
  );

  const [selectedChapterId, setSelectedChapterId] = useState(chapters[0].id);
  const [gentleNotice, setGentleNotice] = useState<string | null>(null);
  const [openNotice, setOpenNotice] = useState<string | null>(null);

  useAutoSpeakGuidance(activeClass.voiceText, soundOn);

  function handleSelectChapter(ch: MockChapter) {
    const isDraft = !isChapterPublished(ch);
    playBubbleChime(soundOn, isDraft || ch.isLockedMock ? 0 : 2);
    if (isDraft) {
      const msg = `${ch.title} sedang disiapkan oleh Duma agar suaranya lengkap dan nyaman dimainkan.`;
      setGentleNotice(msg);
      setOpenNotice(null);
      speakGuidance(msg, soundOn);
      return;
    }
    if (ch.isLockedMock) {
      const msg = `${ch.title} masih beristirahat di balik kerang. Ajak orang tua membuka paket keluarga ya.`;
      setGentleNotice(msg);
      setOpenNotice(null);
      speakGuidance(msg, soundOn);
      return;
    }
    setGentleNotice(null);
    setSelectedChapterId(ch.id);
    const msg = `Membuka bab ${ch.title} bersama ${ch.animalName}.`;
    setOpenNotice(msg);
    speakGuidance(ch.voiceText, soundOn);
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
        backHref="/menyelam"
        backLabel="Peta Penyelaman"
      />

      <div className="relative z-10 mx-auto max-w-[1240px] px-3.5 pb-16 pt-6 sm:px-6">
        <DumaNarrationStrip
          screenKind="kelas"
          contextTitle={`${activeClass.ageGroup} ${activeClass.levelName}`}
          customDefaultText={activeClass.voiceText}
          soundOn={soundOn}
          reducedMotion={reducedMotion}
        />

        {openNotice && (
          <div
            role="status"
            className="sr-clay-panel mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[22px] px-5 py-4 text-[17px] font-extrabold text-[#0E7C9B]"
          >
            <span>{openNotice}</span>
            <Link
              href={`/bab/${selectedChapterId}`}
              onClick={() => playBubbleChime(soundOn, 3)}
              className="sr-tap-btn inline-flex min-h-[48px] items-center rounded-full bg-[#0E7C9B] px-5 py-2 text-[15px] font-extrabold text-white"
            >
              Buka 4 Benda Bab
            </Link>
          </div>
        )}

        <ClassChaptersHabitat
          activeClass={activeClass}
          chapters={chapters}
          selectedChapterId={selectedChapterId}
          soundOn={soundOn}
          gentleNotice={gentleNotice}
          onSelectChapter={handleSelectChapter}
          onOpenParentMode={() => {
            speakGuidance(
              "Kembali ke Peta Penyelaman untuk membuka Mode Orang Tua.",
              soundOn
            );
          }}
        />
      </div>
    </main>
  );
}
