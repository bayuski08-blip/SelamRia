"use client";

import type { RefObject } from "react";
import Link from "next/link";
import type { DiveClassPlace, MockChapter } from "@/data/dive-map";
import { isChapterPublished } from "@/data/dive-map";
import { SeaAnimalIllustration } from "@/components/dive-map/OceanIllustrations";
import { playBubbleChime, speakGuidance } from "@/lib/speech";

interface ClassChaptersHabitatProps {
  sectionRef?: RefObject<HTMLElement | null>;
  activeClass: DiveClassPlace;
  chapters: MockChapter[];
  selectedChapterId: string;
  soundOn: boolean;
  gentleNotice: string | null;
  onSelectChapter: (chapter: MockChapter) => void;
  onOpenParentMode: () => void;
  standaloneLinkHref?: string;
}

const HABITAT_SHAPES = [
  "48% 52% 44% 56% / 52% 46% 54% 48%",
  "54% 46% 50% 50% / 46% 54% 46% 54%",
  "44% 56% 52% 48% / 50% 44% 56% 50%",
  "52% 48% 46% 54% / 48% 52% 48% 52%",
  "46% 54% 56% 44% / 54% 46% 52% 48%",
  "50% 50% 44% 56% / 46% 54% 50% 50%",
];

function BloomingCoralDecor({ lit }: { lit: boolean }) {
  if (!lit) return null;
  return (
    <>
      {/* Top-left & top-right subtle sun sparkles */}
      <svg
        aria-hidden="true"
        viewBox="0 0 60 60"
        className="pointer-events-none absolute -left-2 -top-2 h-11 w-11"
      >
        <path
          d="M30 8 L34 22 L48 26 L34 30 L30 44 L26 30 L12 26 L26 22 Z"
          fill="#FFE066"
          opacity="0.92"
        />
      </svg>

      {/* Lush blooming coral blossoms around habitat base */}
      <svg
        aria-hidden="true"
        viewBox="0 0 220 74"
        className="pointer-events-none absolute -bottom-4 left-1/2 h-16 w-52 -translate-x-1/2"
      >
        <path
          d="M24 68 C22 46 14 34 20 22 C26 30 34 44 36 68 Z"
          fill="#42C8A7"
        />
        <path
          d="M196 68 C198 46 206 34 200 22 C194 30 186 44 184 68 Z"
          fill="#42C8A7"
        />
        <circle cx="38" cy="44" r="14" fill="#FF8C73" />
        <circle cx="38" cy="44" r="6" fill="#FFF3B8" />
        <circle cx="62" cy="54" r="10" fill="#FFD166" />
        <circle cx="158" cy="54" r="10" fill="#FFD166" />
        <circle cx="182" cy="44" r="14" fill="#FF7B9C" />
        <circle cx="182" cy="44" r="6" fill="#FFF3B8" />
      </svg>
    </>
  );
}

function SoftShellMarker() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 15C4 9.5 7.5 5.5 12 5.5C16.5 5.5 20 9.5 20 15H4Z"
        fill="#F4A896"
      />
      <path
        d="M3 15C6 19 18 19 21 15H3Z"
        fill="#E58B76"
      />
      <path
        d="M12 6V14.5M8.5 7.5L10 14.5M15.5 7.5L14 14.5"
        stroke="#FFF6F2"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function StickerSealIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3L14.8 8.6L21 9.5L16.5 13.8L17.6 20L12 17L6.4 20L7.5 13.8L3 9.5L9.2 8.6L12 3Z"
        fill="#F2A03D"
        stroke="#B96D12"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ClassChaptersHabitat({
  sectionRef,
  activeClass,
  chapters,
  selectedChapterId,
  soundOn,
  gentleNotice,
  onSelectChapter,
  onOpenParentMode,
  standaloneLinkHref,
}: ClassChaptersHabitatProps) {
  return (
    <section
      ref={sectionRef}
      aria-labelledby="bab-kelas-title"
      className="relative mt-14 scroll-mt-24 overflow-hidden rounded-[34px] border-3 border-white/55 px-4 py-7 sm:px-8 sm:py-10"
      style={{
        background:
          "linear-gradient(180deg, rgba(20,138,176,0.72) 0%, rgba(15,92,140,0.88) 100%)",
        boxShadow: "0 24px 48px -20px rgba(8,33,56,0.5)",
      }}
    >
      {/* Header plaque + voice info */}
      <div className="relative z-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="sr-wood-sign rounded-[22px] p-2">
          <div className="sr-plaque rounded-[14px] px-5 py-3">
            <span className="text-[13px] font-extrabold uppercase tracking-wider text-[#0E7C9B]">
              {activeClass.ageGroup} ({activeClass.ageRange}) · 9 Bab Habitat Laut
            </span>
            <h2
              id="bab-kelas-title"
              className="sr-display mt-0.5 text-[26px] font-extrabold leading-tight text-[#0E2F44] sm:text-[32px]"
            >
              Sembilan Sahabat di {activeClass.levelName}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              playBubbleChime(soundOn, 1);
              speakGuidance(
                `Ini sembilan bab hewan laut di kelas ${activeClass.ageGroup} ${activeClass.levelName}. Hewan yang menyala sudah kamu selesaikan bersama Duma.`,
                soundOn
              );
            }}
            className="sr-tap-btn inline-flex min-h-[64px] cursor-pointer items-center gap-2 rounded-full border-2 border-white bg-white px-5 py-3 text-[16px] font-extrabold text-[#0E2F44] hover:bg-[#CBEBF6]"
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
                d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5M18.5 6C21 8.8 21 15.2 18.5 18"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
            <span>Dengar info kelas</span>
          </button>

          {standaloneLinkHref && (
            <Link
              href={standaloneLinkHref}
              onClick={() => playBubbleChime(soundOn, 2)}
              className="sr-tap-btn inline-flex min-h-[64px] items-center rounded-full bg-[#FDE7C6] px-5 py-3 text-[15px] font-extrabold text-[#3A2000] hover:bg-[#FAD69D]"
            >
              Buka Halaman Kelas
            </Link>
          )}
        </div>
      </div>

      {gentleNotice && (
        <div
          role="status"
          className="relative z-10 mt-5 flex flex-col items-start justify-between gap-4 rounded-[22px] border-2 border-[#F2A03D] bg-[#FFF8EB] px-5 py-4 text-[16px] font-bold text-[#3A2000] sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-3">
            <SoftShellMarker />
            <span>{gentleNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              playBubbleChime(soundOn, 1);
              onOpenParentMode();
            }}
            className="sr-tap-btn shrink-0 cursor-pointer rounded-full bg-[#F2A03D] px-5 py-2.5 text-[15px] font-extrabold text-[#3A2000]"
          >
            Buka Mode Orang Tua
          </button>
        </div>
      )}

      {/* 9 Sea Animals in their habitats connected by a winding bubble current */}
      <div className="relative z-10 mt-9">
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 1160"
          className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
          preserveAspectRatio="none"
        >
          <path
            d="M 190 130 C 440 40, 560 220, 810 130 C 920 260, 900 420, 800 540 C 560 470, 440 650, 190 560 C 80 690, 100 840, 200 970 C 440 900, 560 1080, 810 990"
            fill="none"
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="20"
            strokeLinecap="round"
          />
          <path
            d="M 190 130 C 440 40, 560 220, 810 130 C 920 260, 900 420, 800 540 C 560 470, 440 650, 190 560 C 80 690, 100 840, 200 970 C 440 900, 560 1080, 810 990"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="7"
            strokeDasharray="4 22"
            strokeLinecap="round"
          />
        </svg>

        <div className="relative grid grid-cols-1 gap-9 md:grid-cols-2 lg:grid-cols-3">
          {chapters.map((ch, idx) => {
            const selected = ch.id === selectedChapterId;
            const isCompleted = ch.doneParts >= 4;
            const isDraft = !isChapterPublished(ch);
            const isSoftLocked = isDraft || ch.isLockedMock;
            const organicRadius = HABITAT_SHAPES[idx % HABITAT_SHAPES.length];
            const staggerClass =
              idx % 2 === 1 ? "lg:translate-y-7" : "lg:-translate-y-1";

            return (
              <div
                key={ch.id}
                className={`relative flex flex-col items-center ${staggerClass}`}
              >
                {idx > 0 && (
                  <div
                    aria-hidden="true"
                    className="-mt-5 mb-3 flex flex-col items-center gap-1.5 md:hidden"
                  >
                    <span className="h-3 w-3 rounded-full bg-white/75" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/55" />
                  </div>
                )}

                <div
                  className="sr-animal-node relative flex w-full max-w-[330px] flex-col items-center p-5 text-center"
                  style={{
                    borderRadius: organicRadius,
                    background: isCompleted
                      ? "radial-gradient(circle at 50% 30%, #FFFDF2 0%, #FFE9A8 75%, #F9D276 100%)"
                      : isSoftLocked
                      ? "radial-gradient(circle at 50% 30%, #F4FAFD 0%, #D9ECF4 85%, #C1DFEC 100%)"
                      : selected
                      ? "radial-gradient(circle at 50% 30%, #FFFFFF 0%, #DAF5FC 80%, #B8E8F5 100%)"
                      : "radial-gradient(circle at 50% 30%, rgba(255,255,255,0.96) 0%, rgba(214,242,250,0.92) 85%, rgba(173,225,242,0.92) 100%)",
                    border: selected
                      ? "4px solid #F2A03D"
                      : isCompleted
                      ? "3px solid #FFE28A"
                      : isSoftLocked
                      ? "3px dashed rgba(255,255,255,0.92)"
                      : "3px solid rgba(255,255,255,0.85)",
                    boxShadow: isCompleted
                      ? "0 0 40px rgba(255, 224, 130, 0.78), 0 18px 32px -14px rgba(8,33,56,0.5)"
                      : selected
                      ? "0 0 0 6px rgba(242,160,61,0.34), 0 18px 32px -14px rgba(8,33,56,0.5)"
                      : "0 16px 28px -16px rgba(8,33,56,0.45)",
                  }}
                >
                  <BloomingCoralDecor lit={isCompleted} />

                  {/* Top soft status pill */}
                  <div className="flex w-full items-center justify-between gap-2">
                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2A03D] px-3 py-1 text-[13px] font-extrabold text-[#3A2000]">
                        <StickerSealIcon />
                        <span>Selesai · Karang Mekar</span>
                      </span>
                    ) : ch.isFreeTrial ? (
                      <span className="rounded-full bg-[#2BA699] px-3 py-1 text-[13px] font-extrabold text-white">
                        Coba Gratis
                      </span>
                    ) : isDraft ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[13px] font-extrabold text-[#375A70]">
                        <SoftShellMarker />
                        <span>Sedang disiapkan</span>
                      </span>
                    ) : isSoftLocked ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[13px] font-extrabold text-[#375A70]">
                        <SoftShellMarker />
                        <span>Di Balik Kerang</span>
                      </span>
                    ) : (
                      <span className="rounded-full bg-[#CBEBF6] px-3 py-1 text-[13px] font-extrabold text-[#0E5066]">
                        Siap Dimainkan
                      </span>
                    )}

                    <button
                      type="button"
                      aria-label={`Dengar judul bab ${ch.title}`}
                      onClick={() => {
                        playBubbleChime(soundOn, 1);
                        speakGuidance(
                          isDraft
                            ? `${ch.title} sedang disiapkan oleh Duma agar suaranya lengkap dan nyaman dimainkan.`
                            : isSoftLocked
                              ? `${ch.title}. Bab ini masih beristirahat di balik kerang sampai paket keluarga aktif.`
                              : ch.voiceText,
                          soundOn
                        );
                      }}
                      className="sr-icon-btn inline-flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-[#C6DEEB] bg-white text-[#0E2F44] hover:border-[#0E7C9B] hover:bg-[#CBEBF6]"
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

                  {/* Main full-habitat tap target (>= 64px) */}
                  <button
                    type="button"
                    aria-pressed={selected}
                    aria-label={
                      isSoftLocked
                        ? `${ch.title}, tersedia setelah akses keluarga aktif`
                        : `${ch.title}, ketuk untuk membuka bab`
                    }
                    onClick={() => onSelectChapter(ch)}
                    className="sr-tap-btn mt-2 flex w-full cursor-pointer flex-col items-center rounded-[24px] px-3 py-3 text-center"
                  >
                    <div
                      className={`relative flex h-28 w-28 items-center justify-center rounded-full ${
                        isCompleted ? "sr-bob" : ""
                      }`}
                      style={{
                        background: isCompleted
                          ? "radial-gradient(circle, rgba(255,244,179,0.95) 0%, rgba(255,214,102,0.45) 100%)"
                          : isSoftLocked
                          ? "rgba(255, 255, 255, 0.55)"
                          : "rgba(255, 255, 255, 0.72)",
                        boxShadow: isCompleted
                          ? "0 0 22px rgba(255, 212, 82, 0.8)"
                          : "none",
                      }}
                    >
                      <SeaAnimalIllustration kind={ch.animalKind} size={92} />
                      {isSoftLocked && (
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-[#FFF5EE] shadow-sm"
                        >
                          <SoftShellMarker />
                        </span>
                      )}
                    </div>

                    <span className="mt-2 text-[13px] font-extrabold uppercase tracking-wide text-[#4A6B80]">
                      Bab {ch.sortOrder} · {ch.habitatNote}
                    </span>

                    <strong className="sr-display mt-0.5 text-[23px] font-extrabold leading-tight text-[#0E2F44]">
                      {ch.title}
                    </strong>

                    {isCompleted && ch.stickerLabel && (
                      <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#F2A03D]/50 bg-white/95 px-3 py-1 text-[13px] font-extrabold text-[#3A2000] shadow-sm">
                        <StickerSealIcon />
                        <span>{ch.stickerLabel}</span>
                      </span>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
