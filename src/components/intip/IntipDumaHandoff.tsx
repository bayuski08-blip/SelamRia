"use client";

import Link from "next/link";
import {
  ChapterObjectIllustration,
  DumaMascot,
} from "@/components/dive-map/OceanIllustrations";
import { playBubbleChime, speakGuidance } from "@/lib/speech";

interface IntipDumaHandoffProps {
  chapterId: string;
  chapterTitle: string;
  soundOn: boolean;
  onGoToUtakAtik: () => void;
  onGoToChapter: () => void;
}

export default function IntipDumaHandoff({
  chapterId,
  chapterTitle,
  soundOn,
  onGoToUtakAtik,
  onGoToChapter,
}: IntipDumaHandoffProps) {
  const handoffVoice = `Bagus sekali! Kamu sudah selesai mengintip ${chapterTitle}. Sekarang Duma menunjuk Peti Mainan Utak-atik. Ketuk Peti Mainan untuk mencoba bebas, atau pilih bagian lain di halaman bab.`;

  return (
    <section
      aria-labelledby="intip-handoff-title"
      className="sr-clay-panel mt-7 overflow-hidden rounded-[32px] border-3 border-[#F2A03D]/70 p-5 sm:p-8"
      style={{
        background:
          "linear-gradient(165deg, #FFFDF7 0%, #FFF4D6 65%, #FDE7C6 100%)",
      }}
    >
      <div className="flex flex-col items-center gap-6 lg:flex-row lg:items-center">
        {/* Visual flow: Duma -> pointing bubbles -> Peti Mainan Utak-atik */}
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-4">
          <DumaMascot size={150} />

          <div
            aria-hidden="true"
            className="flex flex-row items-center gap-2 sm:flex-row"
          >
            <span className="h-3.5 w-3.5 rounded-full bg-[#F2A03D]/60" />
            <span className="h-4 w-4 rounded-full bg-[#F2A03D]/80" />
            <svg
              width="34"
              height="34"
              viewBox="0 0 24 24"
              fill="none"
              className="rotate-90 text-[#0E7C9B] sm:rotate-0"
            >
              <path
                d="M5 12H19M19 12L13 6M19 12L13 18"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <Link
            href={`/bab/${chapterId}/utak-atik`}
            onClick={onGoToUtakAtik}
            aria-label="Buka Peti Mainan Utak-atik"
            className="sr-tap-btn flex min-h-[120px] min-w-[140px] flex-col items-center justify-center rounded-[26px] border-3 border-[#F2A03D] bg-white px-5 py-4 text-center shadow-[0_10px_0_-2px_rgba(242,160,61,0.5)] hover:bg-[#FFF9EB]"
          >
            <div className="sr-bob">
              <ChapterObjectIllustration kind="utak-atik" lit />
            </div>
            <span className="sr-display mt-1 text-[20px] font-extrabold text-[#0E2F44]">
              Utak-atik
            </span>
            <span className="text-[13px] font-extrabold text-[#0E7C9B]">
              Peti Mainan
            </span>
          </Link>
        </div>

        {/* Message + Big action buttons (>= 64px) */}
        <div className="flex-1 text-center lg:text-left">
          <span className="inline-flex rounded-full bg-[#0E7C9B] px-3.5 py-1 text-[13px] font-extrabold text-white">
            Duma Menunjuk Bagian Berikutnya
          </span>
          <h3
            id="intip-handoff-title"
            className="sr-display mt-2 text-[26px] font-extrabold leading-tight text-[#0E2F44] sm:text-[30px]"
          >
            Yuk, mainkan Peti Mainan Utak-atik!
          </h3>
          <p className="mt-1.5 text-[16px] font-bold text-[#4A6B80]">
            Tidak ada benar atau salah — sentuh dan coba sesuka hatimu, atau pilih bagian lain di halaman bab.
          </p>

          <div className="mt-5 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap lg:justify-start">
            <Link
              href={`/bab/${chapterId}/utak-atik`}
              onClick={onGoToUtakAtik}
              className="sr-tap-btn inline-flex min-h-[68px] items-center justify-center gap-2.5 rounded-full bg-[#F2A03D] px-7 py-3.5 text-[19px] font-extrabold text-[#3A2000] shadow-[0_7px_0_-2px_#B96D12]"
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
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>

            <button
              type="button"
              onClick={() => {
                playBubbleChime(soundOn, 1);
                speakGuidance(handoffVoice, soundOn);
              }}
              className="sr-tap-btn inline-flex min-h-[64px] cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0E7C9B]/35 bg-white px-5 py-3 text-[16px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]"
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
              <span>Dengar Duma</span>
            </button>

            <Link
              href={`/bab/${chapterId}`}
              onClick={onGoToChapter}
              className="sr-tap-btn inline-flex min-h-[64px] items-center justify-center rounded-full border-2 border-[#C6DEEB] bg-white px-5 py-3 text-[16px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]"
            >
              Pilih Bagian Lain
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
