"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { DiveClassPlace, MockChapter } from "@/data/dive-map";
import {
  getIntipSlidesForChapter,
  type IntipSlide,
} from "@/data/intip-lessons";
import { OceanBackdrop } from "@/components/dive-map/OceanIllustrations";
import OceanHeader from "@/components/dive-map/OceanHeader";
import DengarLagiButton from "@/components/suara/DengarLagiButton";
import DumaNarrationStrip from "@/components/suara/DumaNarrationStrip";
import IntipMotionScene from "@/components/intip/IntipMotionScene";
import IntipDumaHandoff from "@/components/intip/IntipDumaHandoff";
import {
  markChapterPartDone,
  setLocalChapterSelectedPart,
  setLocalSoundOn,
  useDiveLocalState,
} from "@/lib/local-progress";
import {
  playBubbleChime,
  speakGuidance,
  useSpeechStatus,
} from "@/lib/speech";
import { useAutoSpeakGuidance } from "@/lib/use-auto-narration";

interface IntipPageClientProps {
  diveClass: DiveClassPlace;
  chapter: MockChapter;
}

export default function IntipPageClient({
  diveClass,
  chapter,
}: IntipPageClientProps) {
  const { avatarId, soundOn, reducedMotion, familyAccessActive } =
    useDiveLocalState();
  const isChapterLocked = chapter.isLockedMock && !familyAccessActive;
  const { isSpeaking } = useSpeechStatus();
  const [slides, setSlides] = useState<IntipSlide[]>(() =>
    getIntipSlidesForChapter(chapter)
  );
  const [slideIndex, setSlideIndex] = useState(0);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/chapters/${encodeURIComponent(chapter.id)}/intip`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            recordedAudioUrl?: string | null;
            slides?: IntipSlide[];
          } | null
        ) => {
          if (!active || !data) return;
          if (data.recordedAudioUrl) {
            setRecordedAudioUrl(data.recordedAudioUrl);
          }
          if (Array.isArray(data.slides) && data.slides.length > 0) {
            setSlides(data.slides);
          }
        }
      )
      .catch(() => { });
    return () => {
      active = false;
    };
  }, [chapter.id]);

  const currentSlide = slides[slideIndex] ?? slides[0];
  const isLastSlide = slideIndex >= slides.length - 1;

  const { needsTapToSpeak, markSpoken } = useAutoSpeakGuidance(
    currentSlide.narration,
    soundOn,
    { disabled: isChapterLocked, delayMs: 220, audioUrl: recordedAudioUrl }
  );

  function syncIntipProgress(slideOrder: number, completed: boolean) {
    if (completed) {
      markChapterPartDone(chapter.id, "intip");
    }
    fetch(`/api/chapters/${chapter.id}/intip/progress`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slideOrder, completed }),
    }).catch(() => {
      // Offline/local fallback remains intact
    });
  }

  function handleSelectSlide(nextIndex: number) {
    const clamped = Math.max(0, Math.min(slides.length - 1, nextIndex));
    setSlideIndex(clamped);
    markSpoken();
    playBubbleChime(soundOn, clamped + 1);
    const completed = clamped === slides.length - 1;
    syncIntipProgress(clamped + 1, completed);
  }

  function handleReplayNarration() {
    if (!soundOn) {
      setLocalSoundOn(true);
    }
    markSpoken();
    playBubbleChime(true, 1);
    speakGuidance(currentSlide.narration, true, {
      onStart: markSpoken,
    });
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

      <div className="relative z-10 mx-auto max-w-[1100px] px-3.5 pb-16 pt-5 sm:px-6 sm:pt-8">
        <DumaNarrationStrip
          screenKind="intip"
          contextTitle={chapter.title}
          customDefaultText={currentSlide.narration}
          soundOn={soundOn}
          reducedMotion={reducedMotion}
        />

        {isChapterLocked ? (
          <section className="sr-clay-panel mt-6 rounded-[32px] p-6 text-center sm:p-10">
            <span className="inline-flex rounded-full bg-[#FDE7C6] px-4 py-1 text-[14px] font-extrabold text-[#3A2000]">
              Beristirahat di Balik Kerang
            </span>
            <h1 className="sr-display mt-3 text-[30px] font-extrabold text-[#0E2F44] sm:text-[34px]">
              {chapter.title}
            </h1>
            <p className="mx-auto mt-2 max-w-xl text-[17px] font-bold text-[#4A6B80]">
              Cerita Intip bab ini menunggu akses keluarga dari orang tua. Yuk coba dulu bab Coba Gratis bersama Duma!
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/menyelam"
                onClick={() => playBubbleChime(soundOn, 1)}
                className="sr-tap-btn inline-flex min-h-[64px] items-center rounded-full bg-[#0E7C9B] px-7 py-3 text-[17px] font-extrabold text-white"
              >
                Kembali ke Peta Penyelaman
              </Link>
            </div>
          </section>
        ) : (
          <>
            {/* Chapter & Part Title */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="sr-wood-sign rounded-[20px] p-1.5">
                <div className="sr-plaque rounded-[14px] px-4 py-2">
                  <span className="text-[13px] font-extrabold uppercase tracking-wider text-[#0E7C9B]">
                    Intip (Teropong) · {diveClass.ageGroup} {diveClass.levelName}
                  </span>
                  <h1 className="sr-display text-[24px] font-extrabold leading-tight text-[#0E2F44] sm:text-[30px]">
                    {chapter.title}
                  </h1>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {soundOn && isSpeaking && (
                  <span
                    role="status"
                    className="inline-flex items-center gap-2 rounded-full bg-[#FDE7C6] px-4 py-2 text-[14px] font-extrabold text-[#3A2000] shadow-sm"
                  >
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-full bg-[#F2A03D]"
                    />
                    Duma sedang membacakan…
                  </span>
                )}
                <span className="rounded-full border-2 border-white/80 bg-white/92 px-4 py-2 text-[14px] font-extrabold text-[#0E2F44]">
                  Tanpa Nilai · Santai
                </span>
              </div>
            </div>

            {/* Single-lesson per screen (zero scores, zero timers, gentle motion) */}
            <section
              aria-labelledby="intip-slide-title"
              className="sr-clay-panel overflow-hidden rounded-[32px] p-5 sm:p-8"
            >
              <IntipMotionScene
                slide={currentSlide}
                reducedMotion={reducedMotion}
                soundOn={soundOn}
                onSceneTap={() => speakGuidance(currentSlide.narration, soundOn)}
              />

              {/* Primary voice button + Slide navigation (>= 64px touch targets) */}
              {needsTapToSpeak && soundOn && (
                <p className="mt-4 text-center text-[15px] font-bold text-[#0E7C9B]">
                  Ketuk &ldquo;Dengar lagi&rdquo; atau gambarnya untuk memutar narasi suara.
                </p>
              )}
              <div className="mt-6 flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
                <DengarLagiButton
                  soundOn={soundOn}
                  onReplay={handleReplayNarration}
                  ariaLabel={`Dengar lagi narasi ${currentSlide.title}`}
                  size="lg"
                  className="bg-[#E4F1F8]"
                />

                <div className="flex flex-wrap items-center justify-center gap-3">
                  {slideIndex > 0 && (
                    <button
                      type="button"
                      onClick={() => handleSelectSlide(slideIndex - 1)}
                      className="sr-tap-btn inline-flex min-h-[64px] cursor-pointer items-center justify-center rounded-full border-2 border-[#C6DEEB] bg-white px-6 py-3 text-[17px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]"
                    >
                      Sebelumnya
                    </button>
                  )}

                  {!isLastSlide ? (
                    <button
                      type="button"
                      onClick={() => handleSelectSlide(slideIndex + 1)}
                      className="sr-tap-btn inline-flex min-h-[64px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0E7C9B] px-8 py-3 text-[19px] font-extrabold text-white shadow-[0_6px_0_-2px_#08556B]"
                    >
                      <span className="sr-display">Lihat berikutnya</span>
                      <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M9 6L15 12L9 18"
                          stroke="currentColor"
                          strokeWidth="2.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  ) : (
                    <Link
                      href={`/bab/${chapter.id}/utak-atik`}
                      onClick={() => {
                        markChapterPartDone(chapter.id, "intip");
                        setLocalChapterSelectedPart(chapter.id, "utak-atik");
                        playBubbleChime(soundOn, 3);
                      }}
                      className="sr-tap-btn inline-flex min-h-[64px] items-center justify-center gap-2 rounded-full bg-[#F2A03D] px-8 py-3 text-[19px] font-extrabold text-[#3A2000] shadow-[0_6px_0_-2px_#B96D12]"
                    >
                      <span className="sr-display">Lanjut ke Utak-atik</span>
                      <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M9 6L15 12L9 18"
                          stroke="currentColor"
                          strokeWidth="2.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </Link>
                  )}
                </div>
              </div>

              {/* Slide bubble dots (no scores or pressure) */}
              <div className="mt-6 flex items-center justify-center gap-3">
                {slides.map((s, idx) => {
                  const active = idx === slideIndex;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-label={`Buka pengenalan ${idx + 1}`}
                      aria-pressed={active}
                      onClick={() => handleSelectSlide(idx)}
                      className="inline-flex min-h-[44px] cursor-pointer items-center justify-center px-1"
                    >
                      <span
                        className="block h-4 rounded-full transition-all"
                        style={{
                          width: active ? "44px" : "18px",
                          background: active ? "#0E7C9B" : "#C6DEEB",
                        }}
                      />
                    </button>
                  );
                })}
              </div>

              <p className="mt-2 text-center text-[14px] font-bold text-[#4A6B80]">
                Santai saja — kamu bisa mendengarkan dan melihat gambar ini berkali-kali tanpa batas waktu.
              </p>
            </section>

            {/* Duma pointing to Utak-atik at the end of Intip */}
            {isLastSlide && (
              <IntipDumaHandoff
                chapterId={chapter.id}
                chapterTitle={chapter.title}
                soundOn={soundOn}
                onGoToUtakAtik={() => {
                  markChapterPartDone(chapter.id, "intip");
                  setLocalChapterSelectedPart(chapter.id, "utak-atik");
                  playBubbleChime(soundOn, 3);
                }}
                onGoToChapter={() => {
                  markChapterPartDone(chapter.id, "intip");
                  playBubbleChime(soundOn, 1);
                }}
              />
            )}
          </>
        )}
      </div>
    </main>
  );
}
