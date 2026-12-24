"use client";

import { useState, type RefObject } from "react";
import Link from "next/link";
import {
  CHAPTER_OBJECTS,
  type ChapterPartKind,
  type DiveClassPlace,
  type MockChapter,
} from "@/data/dive-map";
import {
  ChapterObjectIllustration,
  SeaAnimalIllustration,
} from "@/components/dive-map/OceanIllustrations";
import { playBubbleChime, speakGuidance } from "@/lib/speech";

interface ChapterFourObjectsProps {
  sectionRef?: RefObject<HTMLElement | null>;
  activeClass: DiveClassPlace;
  activeChapter: MockChapter;
  completedParts?: ChapterPartKind[];
  selectedPart: ChapterPartKind;
  soundOn: boolean;
  startedNotice: string | null;
  onSelectPart: (kind: ChapterPartKind, voiceText: string) => void;
  onStartChapter: () => void;
  standaloneHref?: string;
}

const PART_PREVIEW_COPY: Record<
  ChapterPartKind,
  { heading: string; description: string; actionLabel: string }
> = {
  intip: {
    heading: "Teropong Intip — Pengenalan Cerita",
    description:
      "Lihat hewan laut bergerak pelan dan dengarkan cerita pengenalan yang ramah dari Duma.",
    actionLabel: "Mulai Intip",
  },
  "utak-atik": {
    heading: "Peti Mainan Utak-atik — Eksplorasi Bebas",
    description:
      "Sentuh, geser, dan coba sesuka hati tanpa ada jawaban salah atau pengurangan poin.",
    actionLabel: "Buka Peti Mainan",
  },
  bantu: {
    heading: "Jaring Penolong Bantu — 6 Tugas Seru",
    description:
      "Bantu sahabat laut menyelesaikan enam tugas ringan bersama Duma dengan suara pemandu.",
    actionLabel: "Mulai Bantu",
  },
  jurnal: {
    heading: "Buku Kerang Jurnal — Stiker & Pujian",
    description:
      "Kumpulkan stiker hewan laut lucu dan dengarkan pujian hangat dari Duma setelah belajar.",
    actionLabel: "Buka Buku Kerang",
  },
};

export default function ChapterFourObjects({
  sectionRef,
  activeClass,
  activeChapter,
  completedParts,
  selectedPart,
  soundOn,
  startedNotice,
  onSelectPart,
  onStartChapter,
  standaloneHref,
}: ChapterFourObjectsProps) {
  const [bouncingKind, setBouncingKind] = useState<ChapterPartKind | null>(null);
  const activePreview = PART_PREVIEW_COPY[selectedPart];
  const resolvedCompleted =
    completedParts ??
    CHAPTER_OBJECTS.slice(0, activeChapter.doneParts).map((o) => o.kind);

  function triggerBounceAndSelect(kind: ChapterPartKind, voiceText: string) {
    setBouncingKind(kind);
    window.setTimeout(() => {
      setBouncingKind((prev) => (prev === kind ? null : prev));
    }, 450);
    onSelectPart(kind, voiceText);
  }

  return (
    <section
      ref={sectionRef}
      aria-labelledby="empat-benda-title"
      className="sr-clay-panel mt-10 scroll-mt-24 rounded-[32px] p-5 sm:p-8"
    >
      {/* Chapter header */}
      <div className="flex flex-col justify-between gap-4 border-b-2 border-[#E4F1F8] pb-5 md:flex-row md:items-center">
        <div>
          <span className="inline-flex items-center rounded-full bg-[#CBEBF6] px-3.5 py-1 text-[13px] font-extrabold uppercase tracking-wider text-[#0E5066]">
            Halaman Bab · 4 Benda Besar
          </span>
          <h2
            id="empat-benda-title"
            className="sr-display mt-1.5 text-[28px] font-extrabold leading-tight text-[#0E2F44] sm:text-[34px]"
          >
            {activeChapter.title}
          </h2>
          <p className="mt-1 text-[16px] font-semibold text-[#4A6B80]">
            Ketuk benda besar di bawah ini — benda yang sudah dilalui menyala hangat.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3 rounded-[22px] bg-[#E4F1F8] px-4 py-2.5">
            <SeaAnimalIllustration kind={activeChapter.animalKind} size={54} />
            <div>
              <strong className="block text-[16px] font-extrabold text-[#0E2F44]">
                {activeChapter.animalName}
              </strong>
              <span className="text-[14px] font-bold text-[#4A6B80]">
                {activeClass.ageGroup} · {activeClass.levelName}
              </span>
            </div>
          </div>

          {standaloneHref && (
            <Link
              href={standaloneHref}
              className="sr-tap-btn inline-flex min-h-[64px] items-center rounded-full border-2 border-[#C6DEEB] bg-white px-5 py-3 text-[15px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B] hover:bg-[#CBEBF6]"
            >
              Buka Layar Bab
            </Link>
          )}
        </div>
      </div>

      {/* 4 Large tactile objects (glow when completed, bounce on tap, no tiny status checklist) */}
      <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {CHAPTER_OBJECTS.map((obj) => {
          const lit = resolvedCompleted.includes(obj.kind);
          const isPicked = selectedPart === obj.kind;
          const isBouncing = bouncingKind === obj.kind;

          return (
            <div
              key={obj.kind}
              className={`relative flex flex-col rounded-[28px] border-3 p-4 transition ${
                isBouncing ? "sr-bounce-pop" : ""
              }`}
              style={{
                background: lit
                  ? "radial-gradient(circle at 50% 25%, #FFFDF2 0%, #FFEBA8 85%, #FCD977 100%)"
                  : isPicked
                  ? "radial-gradient(circle at 50% 25%, #FFFFFF 0%, #D4F1FA 100%)"
                  : "#F2F8FB",
                borderColor: isPicked
                  ? "#0E7C9B"
                  : lit
                  ? "#F2A03D"
                  : "#C6DEEB",
                boxShadow: lit
                  ? "0 0 28px rgba(255, 214, 102, 0.7), 0 10px 0 -3px rgba(217, 152, 42, 0.45)"
                  : isPicked
                  ? "0 10px 0 -3px #0E7C9B"
                  : "0 6px 14px -8px rgba(14,47,68,0.22)",
              }}
            >
              {/* Top row: subtle glow badge + dedicated speaker button */}
              <div className="flex items-center justify-between gap-2">
                {lit ? (
                  <span className="rounded-full bg-[#F2A03D] px-3 py-1 text-[12px] font-extrabold text-[#3A2000]">
                    Menyala
                  </span>
                ) : (
                  <span className="rounded-full bg-white/90 px-3 py-1 text-[12px] font-extrabold text-[#4A6B80]">
                    {obj.objectName}
                  </span>
                )}

                <button
                  type="button"
                  aria-label={`Dengar penjelasan ${obj.title} (${obj.objectName})`}
                  onClick={() => {
                    playBubbleChime(soundOn, 2);
                    speakGuidance(obj.voiceText, soundOn);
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

              {/* Large object button (>= 64px hit target) */}
              <button
                type="button"
                aria-pressed={isPicked}
                onClick={() => triggerBounceAndSelect(obj.kind, obj.voiceText)}
                className="sr-object-tile mt-2 flex flex-1 cursor-pointer flex-col items-center justify-center rounded-[22px] px-3 py-4 text-center"
              >
                <div className={lit ? "sr-bob" : ""}>
                  <ChapterObjectIllustration
                    kind={obj.kind}
                    lit={lit || isPicked}
                  />
                </div>
                <strong className="sr-display mt-3 text-[25px] font-extrabold leading-tight text-[#0E2F44]">
                  {obj.title}
                </strong>
                <span className="mt-0.5 text-[14px] font-extrabold text-[#0E7C9B]">
                  {obj.objectName}
                </span>
                <span className="mt-1.5 text-[14px] font-semibold text-[#375A70]">
                  {obj.subtitle}
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Interactive Part Preview + Summary CTA */}
      <div className="mt-7 flex flex-col items-start justify-between gap-5 rounded-[24px] border-2 border-[#C6DEEB] bg-[#E4F1F8] p-5 md:flex-row md:items-center">
        <div className="flex-1">
          <span className="text-[13px] font-extrabold uppercase tracking-wider text-[#4A6B80]">
            Kamu akan masuk
          </span>
          <p className="sr-display mt-1 text-[24px] font-extrabold text-[#0E2F44]">
            {activePreview.heading}
          </p>
          <p className="mt-1 text-[16px] font-semibold text-[#375A70]">
            {activePreview.description}
          </p>
          {startedNotice && (
            <p
              role="status"
              className="mt-3 rounded-[16px] border-2 border-[#0E7C9B]/30 bg-white px-4 py-3 text-[15px] font-extrabold text-[#0E7C9B]"
            >
              {startedNotice}
            </p>
          )}
        </div>

        {selectedPart === "intip" ||
        selectedPart === "utak-atik" ||
        selectedPart === "bantu" ||
        selectedPart === "jurnal" ? (
          <div className="flex w-full flex-col gap-2.5 sm:flex-row md:w-auto">
            <Link
              href={`/bab/${activeChapter.id}/${selectedPart}`}
              onClick={() => onStartChapter()}
              className="sr-tap-btn inline-flex min-h-[68px] w-full shrink-0 items-center justify-center gap-3 rounded-full bg-[#0E7C9B] px-9 py-4 text-[21px] font-extrabold text-white shadow-[0_8px_0_-2px_#08556B] md:w-auto"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M7 5L19 12L7 19V5Z" fill="currentColor" />
              </svg>
              <span className="sr-display">{activePreview.actionLabel}</span>
            </Link>
          </div>
        ) : (
          <button
            type="button"
            onClick={onStartChapter}
            className="sr-tap-btn inline-flex min-h-[68px] w-full shrink-0 cursor-pointer items-center justify-center gap-3 rounded-full bg-[#0E7C9B] px-9 py-4 text-[21px] font-extrabold text-white shadow-[0_8px_0_-2px_#08556B] md:w-auto"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M7 5L19 12L7 19V5Z" fill="currentColor" />
            </svg>
            <span className="sr-display">{activePreview.actionLabel}</span>
          </button>
        )}
      </div>
    </section>
  );
}
