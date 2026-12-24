"use client";

import type { RefObject } from "react";
import { DIVE_CLASSES, type DiveClassId, type DiveClassPlace } from "@/data/dive-map";
import { ClassSceneIllustration } from "@/components/dive-map/OceanIllustrations";
import { playBubbleChime, speakGuidance } from "@/lib/speech";

interface ClassCurrentSelectorProps {
  sectionRef: RefObject<HTMLElement | null>;
  selectedClassId: DiveClassId;
  soundOn: boolean;
  onSelectClass: (id: DiveClassId) => void;
  onJumpToChapters: () => void;
}

const SCENE_SURFACES: Record<
  DiveClassPlace["sceneTheme"],
  {
    organicShape: string;
    gradient: string;
    selectedBorder: string;
    glow: string;
  }
> = {
  "laguna-kerang": {
    organicShape: "42px 58px 46px 52px / 48px 42px 56px 46px",
    gradient:
      "radial-gradient(circle at 30% 25%, rgba(255,253,240,0.92) 0%, rgba(168,242,237,0.88) 58%, rgba(95,217,208,0.92) 100%)",
    selectedBorder: "#F2A03D",
    glow: "0 0 0 7px rgba(242,160,61,0.34), 0 22px 38px -14px rgba(14,47,68,0.42)",
  },
  "taman-karang": {
    organicShape: "54px 40px 56px 44px / 42px 54px 44px 52px",
    gradient:
      "radial-gradient(circle at 65% 24%, rgba(255,244,234,0.9) 0%, rgba(141,226,238,0.9) 52%, rgba(28,157,184,0.94) 100%)",
    selectedBorder: "#F2A03D",
    glow: "0 0 0 7px rgba(242,160,61,0.34), 0 22px 38px -14px rgba(14,47,68,0.45)",
  },
  "kapal-selam": {
    organicShape: "46px 54px 40px 58px / 52px 44px 54px 42px",
    gradient:
      "radial-gradient(circle at 35% 28%, rgba(173,234,255,0.85) 0%, rgba(44,149,198,0.9) 55%, rgba(15,92,140,0.96) 100%)",
    selectedBorder: "#F7BC38",
    glow: "0 0 0 7px rgba(247,188,56,0.36), 0 24px 42px -14px rgba(8,33,56,0.55)",
  },
};

function MiniDumaPointer() {
  return (
    <div
      aria-hidden="true"
      className="sr-bob inline-flex items-center gap-2 rounded-full border-2 border-white bg-[#FFF8EB] px-3.5 py-1.5 shadow-md"
    >
      <svg width="34" height="28" viewBox="0 0 60 48">
        <path
          d="M12 28 C16 14 34 8 48 16 C56 20 56 32 48 36 C36 42 12 38 12 28 Z"
          fill="#779DB5"
        />
        <path
          d="M12 28 L4 20 L4 36 Z"
          fill="#648BA3"
        />
        <path
          d="M32 14 C36 22 36 32 32 38"
          stroke="#F07B5C"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="44" cy="22" r="2.2" fill="#0E2F44" />
      </svg>
      <span className="text-[13px] font-extrabold text-[#3A2000]">
        Duma menunjuk ke sini!
      </span>
    </div>
  );
}

export default function ClassCurrentSelector({
  sectionRef,
  selectedClassId,
  soundOn,
  onSelectClass,
  onJumpToChapters,
}: ClassCurrentSelectorProps) {
  return (
    <section
      ref={sectionRef}
      aria-labelledby="pilih-kelas-title"
      className="relative mt-12 scroll-mt-24"
    >
      {/* Driftwood title signboard */}
      <div className="mx-auto max-w-2xl text-center">
        <div className="sr-wood-sign inline-block max-w-full rounded-[20px] px-3.5 py-2.5 sm:rounded-[24px] sm:px-5 sm:py-3">
          <div className="sr-plaque rounded-[14px] px-4 py-2 sm:rounded-[16px] sm:px-6 sm:py-2.5">
            <h2
              id="pilih-kelas-title"
              className="sr-display text-[24px] font-extrabold leading-[1.2] text-[#0E2F44] [text-wrap:balance] sm:text-[32px] lg:text-[34px]"
            >
              Pilih Kelas di Jalur Arus
            </h2>
            <p className="mt-1 text-[14px] font-bold leading-snug text-[#4A6B80] sm:text-[16px]">
              Ketuk seluruh gambar tempatnya untuk masuk, atau ketuk speaker untuk mendengar
            </p>
          </div>
        </div>
      </div>

      {/* Winding current path + 3 distinct ocean places */}
      <div className="relative mt-9">
        {/* Desktop S-curve bubble stream */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 720"
          className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
          preserveAspectRatio="none"
        >
          <path
            d="M 270 110 C 660 110, 790 255, 730 355 C 670 455, 230 455, 270 610"
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="24"
            strokeLinecap="round"
          />
          <path
            d="M 270 110 C 660 110, 790 255, 730 355 C 670 455, 230 455, 270 610"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="8"
            strokeDasharray="6 24"
            strokeLinecap="round"
          />
        </svg>

        {/* Mobile vertical bubble stream */}
        <svg
          aria-hidden="true"
          viewBox="0 0 100 600"
          className="pointer-events-none absolute left-1/2 top-8 h-[88%] w-16 -translate-x-1/2 md:hidden"
          preserveAspectRatio="none"
        >
          <path
            d="M 50 0 C 85 150, 15 300, 50 450 C 75 520, 50 570, 50 600"
            fill="none"
            stroke="rgba(255,255,255,0.55)"
            strokeWidth="10"
            strokeDasharray="8 18"
            strokeLinecap="round"
          />
        </svg>

        <div className="relative flex flex-col gap-9">
          {DIVE_CLASSES.map((cls, idx) => {
            const selected = cls.id === selectedClassId;
            const visual = SCENE_SURFACES[cls.sceneTheme];
            const desktopAlign =
              idx === 1 ? "lg:self-end" : "lg:self-start";

            return (
              <div
                key={cls.id}
                className={`relative w-full md:w-[92%] md:self-center lg:w-[66%] ${desktopAlign}`}
              >
                {selected && (
                  <div className="mb-2 flex justify-center md:justify-start">
                    <MiniDumaPointer />
                  </div>
                )}

                <div
                  className="sr-scene-card relative p-3.5 sm:p-5"
                  style={{
                    borderRadius: visual.organicShape,
                    background: visual.gradient,
                    border: selected
                      ? `4px solid ${visual.selectedBorder}`
                      : "3px solid rgba(255,255,255,0.85)",
                    boxShadow: selected
                      ? visual.glow
                      : "0 16px 32px -16px rgba(14,47,68,0.4)",
                  }}
                >
                  {/* Main clickable scene button covering the whole habitat illustration & signboard */}
                  <button
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onSelectClass(cls.id)}
                    className="sr-tap-btn flex w-full cursor-pointer flex-col items-center gap-4 rounded-[24px] p-2 text-left sm:flex-row sm:items-center"
                  >
                    <div className="w-full flex-none sm:w-64">
                      <ClassSceneIllustration theme={cls.sceneTheme} />
                    </div>

                    <div className="w-full flex-1">
                      <div className="sr-wood-sign rounded-[20px] p-2">
                        <div className="sr-plaque rounded-[14px] px-4 py-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="rounded-full bg-[#FDE7C6] px-3 py-0.5 text-[14px] font-extrabold text-[#3A2000]">
                              {cls.ageGroup} · {cls.ageRange}
                            </span>
                            <span className="rounded-full bg-[#E4F1F8] px-3 py-0.5 text-[13px] font-extrabold text-[#0E5066]">
                              {cls.depthLabel}
                            </span>
                          </div>

                          <h3 className="sr-display mt-2 text-[25px] font-extrabold leading-tight text-[#0E2F44] sm:text-[30px]">
                            {cls.levelName}
                          </h3>
                          <p className="mt-1 text-[14px] font-bold leading-relaxed text-[#375A70] sm:text-[15px]">
                            {cls.placeTitle} — {cls.placeSummary}
                          </p>
                        </div>
                      </div>
                    </div>
                  </button>

                  {/* Action row: Voice speaker + Jump to chapters */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 px-1 sm:px-2">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label={`Dengar nama kelas ${cls.ageGroup} ${cls.levelName}`}
                        onClick={() => {
                          playBubbleChime(soundOn, 1);
                          speakGuidance(cls.voiceText, soundOn);
                        }}
                        className="sr-icon-btn inline-flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-white/95 text-[#0E2F44] shadow-sm hover:border-[#0E7C9B] hover:bg-[#CBEBF6]"
                      >
                        <svg
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path d="M11 5L6 9H3V15H6L11 19V5Z" fill="currentColor" />
                          <path
                            d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5M18.5 6C21 8.8 21 15.2 18.5 18"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                          />
                        </svg>
                      </button>
                      <span className="rounded-full bg-white/88 px-3.5 py-1.5 text-[14px] font-extrabold text-[#0E2F44]">
                        Dengar kelas
                      </span>
                    </div>

                    {selected ? (
                      <button
                        type="button"
                        onClick={onJumpToChapters}
                        className="sr-tap-btn inline-flex min-h-[64px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#F2A03D] px-6 py-3 text-[17px] font-extrabold text-[#3A2000] shadow-[0_6px_0_-2px_#B96D12] sm:w-auto"
                      >
                        <span>Lihat 6 Bab {cls.ageGroup}</span>
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M12 5V19M12 19L6 13M12 19L18 13"
                            stroke="currentColor"
                            strokeWidth="2.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectClass(cls.id)}
                        className="sr-tap-btn inline-flex min-h-[64px] w-full cursor-pointer items-center justify-center rounded-full bg-[#0E7C9B] px-6 py-3 text-[17px] font-extrabold text-white shadow-[0_6px_0_-2px_#08556B] sm:w-auto"
                      >
                        <span>Pilih {cls.ageGroup}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
