"use client";

import type { BantuOption, BantuQuestion } from "@/data/bantu-questions";
import { SeaAnimalIllustration } from "@/components/dive-map/OceanIllustrations";
import { playBubbleChime, speakGuidance } from "@/lib/speech";

interface PaudQuestionStageProps {
  question: BantuQuestion;
  tappedIds: string[];
  softNudgeOptionId: string | null;
  solvedCurrent: boolean;
  soundOn: boolean;
  reducedMotion: boolean;
  onTapOption: (opt: BantuOption) => void;
}

export default function PaudQuestionStage({
  question,
  tappedIds,
  softNudgeOptionId,
  solvedCurrent,
  soundOn,
  reducedMotion,
  onTapOption,
}: PaudQuestionStageProps) {
  if (question.type === "ketuk_hitung") {
    const target = question.targetCount ?? question.options.length;

    return (
      <div className="mt-6">
        {/* Visual Counting Bubble Bar (1..target) */}
        <div
          aria-live="polite"
          className="mb-5 flex flex-wrap items-center justify-center gap-3 rounded-[22px] bg-[#F2F8FB] p-4"
        >
          {Array.from({ length: target }, (_, idx) => {
            const countNum = idx + 1;
            const lit = idx < tappedIds.length;
            return (
              <div
                key={countNum}
                className={`flex h-16 w-16 items-center justify-center rounded-full border-3 text-[24px] font-extrabold transition-all ${
                  lit && !reducedMotion ? "sr-bounce-pop" : ""
                }`}
                style={{
                  background: lit ? "#F2A03D" : "#FFFFFF",
                  borderColor: lit ? "#B96D12" : "#C6DEEB",
                  color: lit ? "#3A2000" : "#8FA9BA",
                }}
              >
                {countNum}
              </div>
            );
          })}
        </div>

        {/* Large Countable Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {question.options.map((opt) => {
            const tapOrder = tappedIds.indexOf(opt.id) + 1;
            const isCounted = tapOrder > 0;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onTapOption(opt)}
                aria-pressed={isCounted}
                aria-label={
                  isCounted
                    ? `${opt.label}, hitungan ke ${tapOrder}`
                    : `Ketuk ${opt.label} untuk menghitung`
                }
                className={`sr-tap-btn relative flex min-h-[164px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[26px] border-3 p-4 text-center transition ${
                  isCounted && !reducedMotion ? "sr-bounce-pop" : ""
                }`}
                style={{
                  background: isCounted ? "#FFF8E4" : "#FFFFFF",
                  borderColor: isCounted ? "#F2A03D" : "#C6DEEB",
                  boxShadow: isCounted
                    ? "0 8px 0 -2px rgba(242,160,61,0.45)"
                    : "0 6px 14px -8px rgba(14,47,68,0.22)",
                }}
              >
                {isCounted && (
                  <span className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F2A03D] text-[20px] font-extrabold text-[#3A2000] shadow-sm">
                    {tapOrder}
                  </span>
                )}
                <div
                  className="flex h-24 w-24 items-center justify-center rounded-full"
                  style={{
                    background: isCounted ? "#FFE7AA" : "#E4F1F8",
                  }}
                >
                  <SeaAnimalIllustration kind={opt.animalKind} size={82} />
                </div>
                <strong className="sr-display text-[20px] font-extrabold text-[#0E2F44]">
                  {isCounted ? `Hitungan ${tapOrder}` : "Ketuk Aku!"}
                </strong>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // pilih_gambar: Big visual picture cards with optional speaker helper
  return (
    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {question.options.map((opt) => {
        const isCorrectSolved = solvedCurrent && opt.isCorrect;
        const isNudged = softNudgeOptionId === opt.id;
        return (
          <div
            key={opt.id}
            className={`relative flex flex-col rounded-[26px] border-3 p-3 transition ${
              isNudged && !reducedMotion ? "sr-bounce-pop" : ""
            }`}
            style={{
              borderColor: isCorrectSolved
                ? "#2BA699"
                : isNudged
                ? "#88CDE2"
                : "#C6DEEB",
              background: isCorrectSolved
                ? "#E8FBF4"
                : isNudged
                ? "#F2FAFD"
                : "#FFFFFF",
              boxShadow: isCorrectSolved
                ? "0 8px 0 -2px rgba(43,166,153,0.45)"
                : "0 6px 14px -8px rgba(14,47,68,0.22)",
            }}
          >
            <div className="flex justify-end">
              <button
                type="button"
                aria-label={`Dengar gambar ${opt.label}`}
                onClick={() => {
                  playBubbleChime(soundOn, 1);
                  speakGuidance(opt.label, soundOn);
                }}
                className="sr-icon-btn inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border-2 border-[#C6DEEB] bg-white text-[#0E2F44] hover:border-[#0E7C9B] hover:bg-[#CBEBF6]"
              >
                <svg
                  width="18"
                  height="18"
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

            <button
              type="button"
              onClick={() => onTapOption(opt)}
              className="sr-tap-btn flex min-h-[150px] flex-1 cursor-pointer flex-col items-center justify-center gap-3 rounded-[20px] p-3 text-center"
            >
              <div
                className="flex h-28 w-28 items-center justify-center rounded-full"
                style={{
                  background: isCorrectSolved ? "#CCF3E6" : "#E4F1F8",
                }}
              >
                <SeaAnimalIllustration kind={opt.animalKind} size={96} />
              </div>
              <strong className="sr-display text-[22px] font-extrabold text-[#0E2F44]">
                {opt.label}
              </strong>
            </button>
          </div>
        );
      })}
    </div>
  );
}
