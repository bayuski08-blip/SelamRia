"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { DiveClassPlace, MockChapter } from "@/data/dive-map";
import { getJurnalEntryForChapter } from "@/data/jurnal-entries";
import {
  DumaMascot,
  OceanBackdrop,
  SeaAnimalIllustration,
} from "@/components/dive-map/OceanIllustrations";
import OceanHeader from "@/components/dive-map/OceanHeader";
import DengarLagiButton from "@/components/suara/DengarLagiButton";
import DumaNarrationStrip from "@/components/suara/DumaNarrationStrip";
import ParentGateInviteCard from "@/components/jurnal/ParentGateInviteCard";
import {
  markChapterCompleted,
  setLocalSoundOn,
  useDiveLocalState,
} from "@/lib/local-progress";
import {
  playBubbleChime,
  playStickerSparkleChime,
  speakGuidance,
  useSpeechStatus,
} from "@/lib/speech";
import { useAutoSpeakGuidance } from "@/lib/use-auto-narration";

interface JurnalPageClientProps {
  diveClass: DiveClassPlace;
  chapter: MockChapter;
}

export default function JurnalPageClient({
  diveClass,
  chapter,
}: JurnalPageClientProps) {
  const {
    avatarId,
    soundOn,
    reducedMotion,
    familyAccessActive,
    completedPartsByChapter,
  } = useDiveLocalState();
  const isChapterLocked = chapter.isLockedMock && !familyAccessActive;
  const { isSpeaking } = useSpeechStatus();
  const defaultEntry = getJurnalEntryForChapter(chapter);
  const [liveEntry, setLiveEntry] = useState(defaultEntry);
  const entry = liveEntry;
  const [stickerPopped, setStickerPopped] = useState(false);
  const [stickerReacted, setStickerReacted] = useState(false);
  const [animalPopped, setAnimalPopped] = useState(false);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/chapters/${encodeURIComponent(chapter.id)}/jurnal`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (typeof data.recordedAudioUrl === "string") {
          setRecordedAudioUrl(data.recordedAudioUrl);
        }
        if (data.entry && typeof data.entry.stickerTitle === "string") {
          setLiveEntry((prev) => ({
            ...prev,
            stickerTitle: data.entry.stickerTitle,
            stickerNote: data.entry.stickerNote || prev.stickerNote,
            stickerVoice: data.entry.stickerVoice || prev.stickerVoice,
            animalKind: (data.entry.animalKind || prev.animalKind) as typeof prev.animalKind,
            animalName: data.entry.animalName || prev.animalName,
            animalMemory: data.entry.animalMemory || prev.animalMemory,
            animalVoice: data.entry.animalVoice || prev.animalVoice,
            dumaPraiseTitle: data.entry.dumaPraiseTitle || prev.dumaPraiseTitle,
            dumaPraiseText: data.entry.dumaPraiseText || prev.dumaPraiseText,
            dumaPraiseVoice: data.entry.dumaPraiseVoice || prev.dumaPraiseVoice,
            accentColor: data.entry.accentColor || prev.accentColor,
            softBg: data.entry.softBg || prev.softBg,
          }));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [chapter.id]);

  const completedParts = completedPartsByChapter[chapter.id];
  const bantuDone = Boolean(completedParts?.includes("bantu"));
  const jurnalDone = Boolean(completedParts?.includes("jurnal"));
  const hasEarnedSticker =
    jurnalDone || bantuDone || chapter.doneParts >= 4;

  useEffect(() => {
    if (!isChapterLocked && bantuDone && !jurnalDone) {
      markChapterCompleted(chapter.id);
      void fetch(
        `/api/chapters/${encodeURIComponent(chapter.id)}/jurnal/complete`,
        { method: "POST" }
      ).catch(() => {});
    }
  }, [bantuDone, chapter.id, isChapterLocked, jurnalDone]);

  const { markSpoken } = useAutoSpeakGuidance(entry.dumaPraiseVoice, soundOn, {
    disabled: isChapterLocked,
    delayMs: 260,
    audioUrl: recordedAudioUrl,
  });

  function handleReplayPraise() {
    if (!soundOn) {
      setLocalSoundOn(true);
    }
    markSpoken();
    playStickerSparkleChime(true);
    speakGuidance(
      entry.dumaPraiseVoice,
      true,
      { onStart: markSpoken },
      recordedAudioUrl
    );
  }

  function handleTapSticker() {
    markChapterCompleted(chapter.id);
    void fetch(
      `/api/chapters/${encodeURIComponent(chapter.id)}/jurnal/complete`,
      { method: "POST" }
    ).catch(() => {});
    setStickerPopped(true);
    setStickerReacted(true);
    window.setTimeout(() => setStickerPopped(false), 450);
    playStickerSparkleChime(soundOn);
    speakGuidance(entry.stickerVoice, soundOn);
  }

  function handleTapAnimal() {
    setAnimalPopped(true);
    window.setTimeout(() => setAnimalPopped(false), 450);
    playBubbleChime(soundOn, 2);
    speakGuidance(entry.animalVoice, soundOn);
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
        backHref={`/bab/${chapter.id}`}
        backLabel="Halaman Bab"
      />

      <div className="relative z-10 mx-auto max-w-[1160px] px-3.5 pb-16 pt-5 sm:px-6 sm:pt-8">
        <DumaNarrationStrip
          screenKind="jurnal"
          contextTitle={chapter.title}
          customDefaultText={entry.dumaPraiseVoice}
          soundOn={soundOn}
          reducedMotion={reducedMotion}
        />

        {isChapterLocked ? (
          <section className="sr-clay-panel mt-6 rounded-[32px] p-6 text-center sm:p-10">
            <span className="inline-flex rounded-full bg-[#FDE7C6] px-4 py-1 text-[14px] font-extrabold text-[#3A2000]">
              Beristirahat di Balik Kerang
            </span>
            <h1 className="sr-display mt-3 text-[30px] font-extrabold text-[#0E2F44]">
              {chapter.title}
            </h1>
            <p className="mx-auto mt-2 max-w-xl text-[17px] font-bold text-[#4A6B80]">
              Buku Kerang Jurnal bab ini menunggu akses keluarga dari orang tua.
            </p>
            <Link
              href="/menyelam"
              onClick={() => playBubbleChime(soundOn, 1)}
              className="sr-tap-btn mt-6 inline-flex min-h-[64px] items-center rounded-full bg-[#0E7C9B] px-7 py-3 text-[17px] font-extrabold text-white"
            >
              Kembali ke Peta Penyelaman
            </Link>
          </section>
        ) : (
          <>
            {/* Page header */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="sr-wood-sign rounded-[20px] p-1.5">
                <div className="sr-plaque rounded-[14px] px-4 py-2">
                  <span className="text-[13px] font-extrabold uppercase tracking-wider text-[#0E7C9B]">
                    Jurnal (Buku Kerang) · {diveClass.ageGroup}{" "}
                    {diveClass.levelName}
                  </span>
                  <h1 className="sr-display text-[24px] font-extrabold leading-tight text-[#0E2F44] sm:text-[30px]">
                    {chapter.title}
                  </h1>
                </div>
              </div>

              <span className="rounded-full border-2 border-white/80 bg-white/92 px-4 py-2 text-[14px] font-extrabold text-[#0E2F44]">
                Kenangan Belajar · Tanpa Skor
              </span>
            </div>

            {/* Main 2-column memory showcase: Sticker + Known Animal */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Sticker card */}
              <section
                aria-labelledby="jurnal-sticker-title"
                className="sr-clay-panel flex flex-col items-center rounded-[32px] p-6 text-center sm:p-8"
              >
                <span className="rounded-full bg-[#FDE7C6] px-4 py-1 text-[14px] font-extrabold text-[#3A2000]">
                  {hasEarnedSticker
                    ? "Stiker Tersimpan di Buku Kerang!"
                    : "Sentuh Stiker untuk Menyimpan"}
                </span>

                <div className="relative mt-5">
                  {/* Clay sparkle accents on sticker tap */}
                  {stickerReacted && !reducedMotion && (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 240 240"
                      className="pointer-events-none absolute -inset-4 h-[240px] w-[240px]"
                    >
                      <circle cx="24" cy="48" r="8" fill="#FFE066" />
                      <circle cx="216" cy="54" r="9" fill="#FF967A" />
                      <circle cx="26" cy="192" r="7" fill="#5FD9D0" />
                      <circle cx="214" cy="188" r="8" fill="#FFE066" />
                    </svg>
                  )}

                  <button
                    type="button"
                    onClick={handleTapSticker}
                    aria-label={`${entry.stickerTitle}. Ketuk untuk mendengar suara stiker`}
                    className={`sr-tap-btn relative flex h-52 w-52 cursor-pointer flex-col items-center justify-center rounded-full border-4 border-dashed border-[#D9821E] shadow-[0_14px_28px_-12px_rgba(242,160,61,0.7)] transition ${
                      stickerPopped && !reducedMotion ? "sr-bounce-pop" : ""
                    }`}
                    style={{
                      background:
                        "radial-gradient(circle at 35% 30%, #FFFDF5 0%, #FFE7A3 75%, #F9CB63 100%)",
                    }}
                  >
                    <div className={reducedMotion ? "" : "sr-bob"}>
                      <SeaAnimalIllustration kind={entry.animalKind} size={118} />
                    </div>
                  </button>
                </div>

                <h2
                  id="jurnal-sticker-title"
                  className="sr-display mt-5 text-[28px] font-extrabold text-[#0E2F44]"
                >
                  {entry.stickerTitle}
                </h2>
                <p className="mt-1 max-w-md text-[16px] font-bold text-[#4A6B80]">
                  {entry.stickerNote}
                </p>

                <button
                  type="button"
                  onClick={handleTapSticker}
                  className="sr-tap-btn mt-4 inline-flex min-h-[64px] cursor-pointer items-center gap-2.5 rounded-full border-2 border-[#F2A03D] bg-[#FFF8E4] px-6 py-3 text-[16px] font-extrabold text-[#3A2000] hover:bg-[#FDE7C6]"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M11 5L6 9H3V15H6L11 19V5Z" fill="currentColor" />
                    <path
                      d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span>Dengar suara stiker</span>
                </button>
              </section>

              {/* Known animal card */}
              <section
                aria-labelledby="jurnal-animal-title"
                className="sr-clay-panel flex flex-col items-center rounded-[32px] p-6 text-center sm:p-8"
              >
                <span className="rounded-full bg-[#CBEBF6] px-4 py-1 text-[14px] font-extrabold text-[#0E5066]">
                  Hewan Laut yang Kamu Kenal
                </span>

                <button
                  type="button"
                  onClick={handleTapAnimal}
                  aria-label={`${entry.animalName}. Ketuk untuk mendengar namanya`}
                  className={`sr-tap-btn mt-5 flex h-52 w-52 cursor-pointer items-center justify-center rounded-[34px] border-4 border-white shadow-md hover:scale-[1.02] ${
                    animalPopped && !reducedMotion ? "sr-bounce-pop" : ""
                  }`}
                  style={{ background: entry.softBg }}
                >
                  <SeaAnimalIllustration kind={entry.animalKind} size={142} />
                </button>

                <div className="sr-wood-sign mt-5 rounded-[18px] p-1.5">
                  <div className="sr-plaque rounded-[12px] px-6 py-2">
                    <h2
                      id="jurnal-animal-title"
                      className="sr-display text-[26px] font-extrabold text-[#0E2F44]"
                    >
                      {entry.animalName}
                    </h2>
                  </div>
                </div>
                <p className="mt-3 max-w-md text-[16px] font-bold text-[#4A6B80]">
                  {entry.animalMemory}
                </p>

                <button
                  type="button"
                  onClick={handleTapAnimal}
                  className="sr-tap-btn mt-4 inline-flex min-h-[64px] cursor-pointer items-center gap-2.5 rounded-full border-2 border-[#0E7C9B]/35 bg-[#E4F1F8] px-6 py-3 text-[16px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B] hover:bg-[#CBEBF6]"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M11 5L6 9H3V15H6L11 19V5Z" fill="currentColor" />
                    <path
                      d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span>Dengar nama hewan</span>
                </button>
              </section>
            </div>

            {/* Warm Duma Praise Panel */}
            <section
              aria-labelledby="jurnal-praise-title"
              className="sr-clay-panel mt-6 flex flex-col items-center gap-5 rounded-[32px] p-6 sm:flex-row sm:p-8"
              style={{
                background:
                  "linear-gradient(165deg, #FFFDF8 0%, #E7F7FC 75%, #CBEBF6 100%)",
              }}
            >
              <DumaMascot size={155} />
              <div className="flex-1 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <span className="inline-flex rounded-full bg-[#2BA699] px-3.5 py-1 text-[13px] font-extrabold text-white">
                    Pujian Duma
                  </span>
                  {soundOn && isSpeaking && (
                    <span
                      role="status"
                      className="inline-flex items-center gap-2 rounded-full bg-[#FDE7C6] px-3.5 py-1 text-[13px] font-extrabold text-[#3A2000]"
                    >
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full bg-[#F2A03D]"
                      />
                      Duma memuji…
                    </span>
                  )}
                </div>
                <h2
                  id="jurnal-praise-title"
                  className="sr-display mt-2 text-[28px] font-extrabold leading-tight text-[#0E2F44]"
                >
                  {entry.dumaPraiseTitle}
                </h2>
                <p className="mt-1.5 text-[17px] font-bold text-[#375A70]">
                  {entry.dumaPraiseText}
                </p>
              </div>

              <DengarLagiButton
                soundOn={soundOn}
                onReplay={handleReplayPraise}
                ariaLabel="Dengar lagi pujian Duma"
                size="lg"
              />
            </section>

            {/* Parent invitation ONLY after free-trial (Coba) chapter */}
            {chapter.isFreeTrial && <ParentGateInviteCard soundOn={soundOn} />}

            {/* Footer actions: Return to Map with voice guide + mark chapter complete */}
            <div className="mt-7 flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/menyelam"
                  onClick={() => {
                    markChapterCompleted(chapter.id);
                    playBubbleChime(soundOn, 3);
                    speakGuidance(
                      `Bab ${chapter.title} sudah selesai! Hewannya sekarang menyala dan karangnya mekar di peta.`,
                      soundOn
                    );
                  }}
                  className="sr-tap-btn inline-flex min-h-[72px] items-center justify-center gap-3 rounded-full bg-[#0E7C9B] px-8 py-3.5 text-[21px] font-extrabold text-white shadow-[0_7px_0_-2px_#08556B]"
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M15 18L9 12L15 6"
                      stroke="currentColor"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="sr-display">Kembali ke peta</span>
                </Link>

                <button
                  type="button"
                  aria-label="Dengar penjelasan tombol Kembali ke peta"
                  onClick={() => {
                    playBubbleChime(soundOn, 1);
                    speakGuidance(
                      "Ketuk Kembali ke peta untuk melihat hewan laut menyala dan karang mekar, atau memilih bab lainnya.",
                      soundOn
                    );
                  }}
                  className="sr-icon-btn inline-flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center self-center rounded-full border-2 border-white/85 bg-white text-[#0E2F44] shadow-sm hover:border-[#0E7C9B] hover:bg-[#CBEBF6]"
                >
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path d="M11 5L6 9H3V15H6L11 19V5Z" fill="currentColor" />
                    <path
                      d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </div>

              <Link
                href={`/kelas/${diveClass.id}`}
                onClick={() => {
                  markChapterCompleted(chapter.id);
                  playBubbleChime(soundOn, 2);
                }}
                className="sr-tap-btn inline-flex min-h-[64px] items-center justify-center rounded-full border-2 border-white/85 bg-white/95 px-6 py-3 text-[17px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]"
              >
                Lihat Bab di {diveClass.levelName}
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
