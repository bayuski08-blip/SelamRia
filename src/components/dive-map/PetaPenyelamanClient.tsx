"use client";

import { useEffect, useRef, useState } from "react";
import {
  ANIMAL_AVATARS,
  CHAPTER_OBJECTS,
  DIVE_CLASSES,
  isChapterPublished,
  MOCK_CHAPTERS,
  type ChapterPartKind,
  type ChapterPublishStatus,
  type DiveClassId,
  type MockChapter,
} from "@/data/dive-map";
import { OceanBackdrop } from "@/components/dive-map/OceanIllustrations";
import OceanHeader from "@/components/dive-map/OceanHeader";
import ParentModeSheet from "@/components/suara/ParentModeSheet";
import DumaNarrationStrip from "@/components/suara/DumaNarrationStrip";
import DumaWelcomeHero from "@/components/dive-map/DumaWelcomeHero";
import ClassCurrentSelector from "@/components/dive-map/ClassCurrentSelector";
import AvatarPickerSection from "@/components/dive-map/AvatarPickerSection";
import ClassChaptersHabitat from "@/components/dive-map/ClassChaptersHabitat";
import ChapterFourObjects from "@/components/dive-map/ChapterFourObjects";
import {
  applyProgressToChapters,
  markChapterPartDone,
  setLocalAvatar,
  setLocalClass,
  useDiveLocalState,
} from "@/lib/local-progress";
import { playBubbleChime, speakGuidance, stopGuidance } from "@/lib/speech";

export default function PetaPenyelamanClient() {
  const localState = useDiveLocalState();
  const {
    soundOn,
    reducedMotion,
    avatarId,
    classId,
    familyAccessActive,
    completedPartsByChapter,
  } = localState;
  const [chapterId, setChapterId] = useState<string>(MOCK_CHAPTERS.paud[0].id);
  const [selectedPart, setSelectedPart] = useState<ChapterPartKind>("intip");
  const [parentOpen, setParentOpen] = useState(false);
  const [startedNotice, setStartedNotice] = useState<string | null>(null);
  const [gentleNotice, setGentleNotice] = useState<string | null>(null);
  const [liveClassChapters, setLiveClassChapters] = useState<MockChapter[] | null>(
    null
  );

  useEffect(() => {
    let active = true;
    fetch("/api/catalog", { cache: "no-store" })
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
          setLiveClassChapters(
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
  }, []);

  const avatarSectionRef = useRef<HTMLElement | null>(null);
  const pathSectionRef = useRef<HTMLElement | null>(null);
  const chaptersSectionRef = useRef<HTMLElement | null>(null);
  const chapterEntryRef = useRef<HTMLElement | null>(null);

  const activeAvatar =
    ANIMAL_AVATARS.find((a) => a.id === avatarId) ?? ANIMAL_AVATARS[0];
  const activeClass =
    DIVE_CLASSES.find((c) => c.id === classId) ?? DIVE_CLASSES[0];
  const baseChaptersForClass = liveClassChapters
    ? liveClassChapters
        .filter((ch) => ch.classId === classId)
        .sort((a, b) => a.sortOrder - b.sortOrder)
    : MOCK_CHAPTERS[classId] ?? [];
  const chapters = applyProgressToChapters(
    baseChaptersForClass,
    completedPartsByChapter,
    familyAccessActive
  );
  const activeChapter: MockChapter =
    chapters.find((ch) => ch.id === chapterId) ?? chapters[0];
  const activeChapterCompletedParts =
    completedPartsByChapter[activeChapter.id] ?? [];

  useEffect(() => {
    return () => stopGuidance();
  }, []);

  function handleBeginDive() {
    playBubbleChime(soundOn, 2);
    speakGuidance("Ayo menyelam! Pilih tempat kelasmu di bawah ini.", soundOn);
    pathSectionRef.current?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  function handleSelectAvatar(id: string) {
    setLocalAvatar(id);
    const chosen = ANIMAL_AVATARS.find((a) => a.id === id);
    playBubbleChime(soundOn, 2);
    if (chosen) {
      speakGuidance(chosen.voiceText, soundOn);
    }
  }

  function handleSelectClass(nextClassId: DiveClassId) {
    setLocalClass(nextClassId);
    const nextChapters = MOCK_CHAPTERS[nextClassId];
    if (nextChapters?.length) {
      setChapterId(nextChapters[0].id);
    }
    setSelectedPart("intip");
    setStartedNotice(null);
    setGentleNotice(null);

    const cls = DIVE_CLASSES.find((c) => c.id === nextClassId);
    playBubbleChime(soundOn, 1);
    if (cls) {
      speakGuidance(cls.voiceText, soundOn);
    }
  }

  function handleSelectChapter(chapter: MockChapter) {
    const isDraft = !isChapterPublished(chapter);
    playBubbleChime(soundOn, isDraft || chapter.isLockedMock ? 0 : 2);
    if (isDraft) {
      const msg = `${chapter.title} sedang disiapkan oleh Duma agar suaranya lengkap dan nyaman dimainkan.`;
      setGentleNotice(msg);
      speakGuidance(msg, soundOn);
      return;
    }
    if (chapter.isLockedMock) {
      const msg = `${chapter.title} masih beristirahat di balik kerang. Ajak orang tua melihat paket keluarga untuk membukanya ya.`;
      setGentleNotice(msg);
      speakGuidance(msg, soundOn);
      return;
    }

    setGentleNotice(null);
    setStartedNotice(null);
    setChapterId(chapter.id);
    speakGuidance(chapter.voiceText, soundOn);
    chapterEntryRef.current?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "nearest",
    });
  }

  function handleSelectPart(kind: ChapterPartKind, voiceText: string) {
    setSelectedPart(kind);
    setStartedNotice(null);
    playBubbleChime(soundOn, 3);
    speakGuidance(voiceText, soundOn);
  }

  function handleStartChapter() {
    markChapterPartDone(activeChapter.id, selectedPart);
    const partObj =
      CHAPTER_OBJECTS.find((p) => p.kind === selectedPart) ?? CHAPTER_OBJECTS[0];
    const msg = `Siap! Bersama ${activeAvatar.label}, ${partObj.title} (${partObj.objectName}) di bab ${activeChapter.title} kini menyala dan tersimpan di perangkat ini.`;
    setStartedNotice(msg);
    playBubbleChime(soundOn, 4);
    speakGuidance(
      `Ayo mulai ${partObj.title}, bab ${activeChapter.title}, kelas ${activeClass.ageGroup}.`,
      soundOn
    );
  }

  return (
    <main
      className="sr-ocean-world text-[#0E2F44]"
      data-reduced-motion={reducedMotion ? "true" : "false"}
    >
      <OceanBackdrop reducedMotion={reducedMotion} />

      {/* Shared Ocean Header with Global Replay, Sound, Reduced Motion, and Parent Mode */}
      <OceanHeader
        avatarId={avatarId}
        soundOn={soundOn}
        reducedMotion={reducedMotion}
        onAvatarClick={() => {
          playBubbleChime(soundOn, 1);
          avatarSectionRef.current?.scrollIntoView({
            behavior: reducedMotion ? "auto" : "smooth",
            block: "center",
          });
        }}
        onOpenParent={() => setParentOpen(true)}
      />

      <div className="relative z-10 mx-auto max-w-[1240px] px-3.5 pb-16 pt-5 sm:px-6 sm:pt-10">
        <DumaNarrationStrip
          screenKind="beranda"
          soundOn={soundOn}
          reducedMotion={reducedMotion}
        />

        {/* 1. Layar Sambutan Duma (Permukaan Toska) */}
        <DumaWelcomeHero soundOn={soundOn} onStartDive={handleBeginDive} />

        {/* Avatar Hewan (tanpa nama / tanggal lahir / foto) */}
        <AvatarPickerSection
          sectionRef={avatarSectionRef}
          selectedAvatarId={avatarId}
          soundOn={soundOn}
          onSelectAvatar={handleSelectAvatar}
        />

        {/* 2. Jalur Arus Berkelok — Pilih Kelas */}
        <ClassCurrentSelector
          sectionRef={pathSectionRef}
          selectedClassId={classId}
          soundOn={soundOn}
          onSelectClass={handleSelectClass}
          onJumpToChapters={() => {
            playBubbleChime(soundOn, 2);
            chaptersSectionRef.current?.scrollIntoView({
              behavior: reducedMotion ? "auto" : "smooth",
              block: "start",
            });
          }}
        />

        {/* 3. Halaman Kelas — Enam Bab Hewan Laut di Habitatnya */}
        <ClassChaptersHabitat
          sectionRef={chaptersSectionRef}
          activeClass={activeClass}
          chapters={chapters}
          selectedChapterId={activeChapter.id}
          soundOn={soundOn}
          gentleNotice={gentleNotice}
          onSelectChapter={handleSelectChapter}
          onOpenParentMode={() => setParentOpen(true)}
          standaloneLinkHref={`/kelas/${activeClass.id}`}
        />

        {/* 4. Halaman Bab Empat Benda Besar + Ringkasan Mulai */}
        <ChapterFourObjects
          sectionRef={chapterEntryRef}
          activeClass={activeClass}
          activeChapter={activeChapter}
          completedParts={activeChapterCompletedParts}
          selectedPart={selectedPart}
          soundOn={soundOn}
          startedNotice={startedNotice}
          onSelectPart={handleSelectPart}
          onStartChapter={handleStartChapter}
          standaloneHref={`/bab/${activeChapter.id}`}
        />

        {/* Privacy note */}
        <p className="mx-auto mt-8 max-w-2xl rounded-full bg-[#0A446B]/65 px-5 py-2.5 text-center text-[14px] font-bold text-white/95">
          Tanpa iklan, tanpa obrolan, tanpa batas waktu, dan tanpa mengumpulkan data pribadi anak.
        </p>
      </div>

      {/* Mode Orang Tua Dialog (shared sheet with Kurangi Gerakan setting) */}
      <ParentModeSheet
        open={parentOpen}
        onClose={() => setParentOpen(false)}
        soundOn={soundOn}
        reducedMotion={reducedMotion}
        onAfterReset={() => {
          setStartedNotice(null);
          setGentleNotice(null);
        }}
      />
    </main>
  );
}
