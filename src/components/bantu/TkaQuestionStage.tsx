"use client";

import type { BantuOption, BantuQuestion } from "@/data/bantu-questions";
import { SeaAnimalIllustration } from "@/components/dive-map/OceanIllustrations";
import { playBubbleChime, speakGuidance } from "@/lib/speech";

interface TkaQuestionStageProps {
  question: BantuQuestion;
  tappedIds: string[];
  softNudgeOptionId: string | null;
  solvedCurrent: boolean;
  soundOn: boolean;
  reducedMotion: boolean;
  onTapOption: (opt: BantuOption) => void;
  onResetOrder: () => void;
}

export default function TkaQuestionStage({
  question,
  tappedIds,
  softNudgeOptionId,
  solvedCurrent,
  soundOn,
  reducedMotion,
  onTapOption,
  onResetOrder,
}: TkaQuestionStageProps) {
  if (question.type === "urutkan") {
    const slotCount = (question.targetOrderIds ?? question.options.map((o) => o.id))
      .length;

    return (
      <div className="mt-6">
        {/* Visual 3-slot ordering sequence bar */}
        <div className="mb-5 rounded-[24px] bg-[#F2F8FB] p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[14px] font-extrabold text-[#4A6B80]">
              Urutan yang kamu pilih:
            </span>
            {tappedIds.length > 0 && !solvedCurrent && (
              <button
                type="button"
                onClick={onResetOrder}
                className="sr-tap-btn min-h-[48px] cursor-pointer rounded-full border-2 border-[#C6DEEB] bg-white px-4 py-1.5 text-[14px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]"
              >
                Susun Ulang
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {Array.from({ length: slotCount }, (_, idx) => {
              const placedId = tappedIds[idx];
              const placedOpt = question.options.find((o) => o.id === placedId);
              return (
                <div
                  key={idx}
                  className="flex min-h-[112px] flex-col items-center justify-center rounded-[20px] border-3 p-2.5 text-center transition-all"
                  style={{
                    background: placedOpt ? "#FFF8E4" : "#FFFFFF",
                    borderColor: placedOpt ? "#F2A03D" : "#C6DEEB",
                    borderStyle: placedOpt ? "solid" : "dashed",
                  }}
                >
                  {placedOpt ? (
                    <>
                      <SeaAnimalIllustration
                        kind={placedOpt.animalKind}
                        size={Math.round(56 * (placedOpt.sizeScale ?? 1))}
                      />
                      <span className="mt-1 text-[14px] font-extrabold text-[#0E2F44]">
                        {idx + 1}. {placedOpt.label}
                      </span>
                    </>
                  ) : (
                    <span className="sr-display text-[22px] font-extrabold text-[#8FA9BA]">
                      {idx + 1}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Size-scaled sea options */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {question.options.map((opt) => {
            const orderStep = tappedIds.indexOf(opt.id) + 1;
            const isPicked = orderStep > 0;
            const isNudged = softNudgeOptionId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onTapOption(opt)}
                aria-pressed={isPicked}
                className={`sr-tap-btn relative flex min-h-[172px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[26px] border-3 p-4 text-center transition ${
                  isNudged && !reducedMotion ? "sr-bounce-pop" : ""
                }`}
                style={{
                  background: isPicked
                    ? "#FFF8E4"
                    : isNudged
                    ? "#F2FAFD"
                    : "#FFFFFF",
                  borderColor: isPicked
                    ? "#F2A03D"
                    : isNudged
                    ? "#88CDE2"
                    : "#C6DEEB",
                }}
              >
                {isPicked && (
                  <span className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F2A03D] text-[18px] font-extrabold text-[#3A2000]">
                    {orderStep}
                  </span>
                )}
                <div className="flex h-28 items-center justify-center">
                  <SeaAnimalIllustration
                    kind={opt.animalKind}
                    size={Math.round(80 * (opt.sizeScale ?? 1))}
                  />
                </div>
                <strong className="sr-display text-[22px] font-extrabold text-[#0E2F44]">
                  {opt.label}
                </strong>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // pilih_jawaban: Voice-enabled answer choice cards
  return (
    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {question.options.map((opt) => {
        const isCorrectSolved = solvedCurrent && opt.isCorrect;
        const isNudged = softNudgeOptionId === opt.id;
        return (
          <div
            key={opt.id}
            className={`flex flex-col rounded-[26px] border-3 p-3 transition ${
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
                aria-label={`Dengar pilihan ${opt.label}`}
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
              className="sr-tap-btn flex min-h-[144px] flex-1 cursor-pointer flex-col items-center justify-center gap-3 rounded-[20px] p-3 text-center"
            >
              <SeaAnimalIllustration kind={opt.animalKind} size={90} />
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
