"use client";

import { useState } from "react";
import type { BantuOption, BantuQuestion } from "@/data/bantu-questions";
import { SeaAnimalIllustration } from "@/components/dive-map/OceanIllustrations";
import { speakAssembledWordFeedback, speakSyllableSound } from "@/lib/speech";

interface TkbQuestionStageProps {
  question: BantuQuestion;
  tappedIds: string[];
  pickedSyllables: string[];
  softNudgeOptionId: string | null;
  solvedCurrent: boolean;
  soundOn: boolean;
  reducedMotion: boolean;
  onTapOption: (opt: BantuOption) => void;
  onCheckTakeCount: () => void;
  onResetSyllables: () => void;
}

export default function TkbQuestionStage({
  question,
  tappedIds,
  pickedSyllables,
  softNudgeOptionId,
  solvedCurrent,
  soundOn,
  reducedMotion,
  onTapOption,
  onCheckTakeCount,
  onResetSyllables,
}: TkbQuestionStageProps) {
  const [lastHeardSyllable, setLastHeardSyllable] = useState<string | null>(
    null
  );

  if (question.type === "ambil_sejumlah") {
    const pickedOptions = question.options.filter((o) =>
      tappedIds.includes(o.id)
    );

    return (
      <div className="mt-6">
        {/* Jaring Penolong Collection Tray */}
        <div className="mb-5 rounded-[24px] border-3 border-dashed border-[#2BA699]/60 bg-[#EAF9F5] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="sr-display text-[19px] font-extrabold text-[#0E2F44]">
              Keranjang Jaring Penolong ({tappedIds.length} diambil)
            </span>
            <span className="text-[14px] font-bold text-[#375A70]">
              Ketuk lagi benda untuk menaruh balik
            </span>
          </div>

          <div className="mt-3 flex min-h-[76px] flex-wrap items-center justify-center gap-3 rounded-[18px] bg-white/80 p-3">
            {pickedOptions.length === 0 ? (
              <span className="text-[15px] font-bold text-[#4A6B80]">
                Belum ada yang diambil — ketuk benda di bawah ya!
              </span>
            ) : (
              pickedOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onTapOption(opt)}
                  aria-label={`Kembalikan ${opt.label}`}
                  className="sr-tap-btn inline-flex min-h-[64px] cursor-pointer items-center gap-2 rounded-[18px] border-2 border-[#2BA699] bg-white px-3.5 py-1.5"
                >
                  <SeaAnimalIllustration kind={opt.animalKind} size={46} />
                </button>
              ))
            )}
          </div>
        </div>

        {/* Selectable items */}
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
          {question.options.map((opt) => {
            const isPicked = tappedIds.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onTapOption(opt)}
                aria-pressed={isPicked}
                className="sr-tap-btn flex min-h-[140px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[24px] border-3 p-3 text-center transition"
                style={{
                  background: isPicked ? "#D7F5EA" : "#FFFFFF",
                  borderColor: isPicked ? "#2BA699" : "#C6DEEB",
                  boxShadow: isPicked
                    ? "0 7px 0 -2px rgba(43,166,153,0.45)"
                    : "none",
                }}
              >
                <SeaAnimalIllustration kind={opt.animalKind} size={74} />
                <span className="rounded-full bg-white/90 px-3 py-0.5 text-[13px] font-extrabold text-[#0E2F44]">
                  {isPicked ? "Diambil" : "Ketuk Ambil"}
                </span>
              </button>
            );
          })}
        </div>

        {!solvedCurrent && (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={onCheckTakeCount}
              className="sr-tap-btn min-h-[68px] cursor-pointer rounded-full bg-[#0E7C9B] px-9 py-3.5 text-[20px] font-extrabold text-white shadow-[0_7px_0_-2px_#08556B]"
            >
              <span className="sr-display">
                Selesai Ambil ({tappedIds.length})
              </span>
            </button>
          </div>
        )}
      </div>
    );
  }

  // susun_suku_kata: Spoken syllable cards (every tap reads syllable aloud)
  const expectedSyllables = question.targetSyllables ?? [];
  const isWordAssembled =
    expectedSyllables.length > 0 &&
    pickedSyllables.length >= expectedSyllables.length;
  const assembledWord = pickedSyllables.join("");

  function handleHearSyllable(sylText: string) {
    setLastHeardSyllable(sylText);
    speakSyllableSound(sylText, soundOn);
  }

  return (
    <div className="mt-6">
      {/* Assembled Syllable Slots */}
      <div className="mb-6 rounded-[24px] bg-[#F2F8FB] p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="text-[15px] font-extrabold text-[#4A6B80]">
            Ketuk kartu suku kata untuk mendengar bunyinya berulang kali lalu susun menjadi kata:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {lastHeardSyllable && (
              <span
                role="status"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#CBEBF6] px-3.5 py-1 text-[14px] font-extrabold text-[#0E2F44]"
              >
                Dibacakan: &ldquo;{lastHeardSyllable}&rdquo;
              </span>
            )}
            {pickedSyllables.length > 0 && !solvedCurrent && (
              <button
                type="button"
                onClick={onResetSyllables}
                className="sr-tap-btn min-h-[48px] cursor-pointer rounded-full border-2 border-[#C6DEEB] bg-white px-4 py-1.5 text-[14px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]"
              >
                Susun Ulang
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {expectedSyllables.map((syl, idx) => {
            const filled = pickedSyllables[idx];
            return (
              <button
                key={`${syl}-${idx}`}
                type="button"
                disabled={!filled}
                onClick={() => {
                  if (filled) {
                    handleHearSyllable(filled);
                  }
                }}
                aria-label={
                  filled
                    ? `Dengar ulang suku kata ${filled}`
                    : `Kotak suku kata ke-${idx + 1} kosong`
                }
                className="flex h-20 min-w-[100px] items-center justify-center rounded-[22px] border-3 px-5 text-[28px] font-extrabold transition disabled:cursor-default"
                style={{
                  background: filled ? "#FDE7C6" : "#FFFFFF",
                  borderColor: filled ? "#F2A03D" : "#C6DEEB",
                  color: filled ? "#3A2000" : "#8FA9BA",
                }}
              >
                <span className="sr-display">{filled ?? "?"}</span>
              </button>
            );
          })}
        </div>

        {isWordAssembled && (
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3 rounded-[20px] border-2 border-[#2BA699]/50 bg-[#D7F5EA] px-5 py-3.5">
            <span className="sr-display text-[24px] font-extrabold tracking-wide text-[#0E4A36]">
              Kata Tersusun: {assembledWord.toUpperCase()}
            </span>
            <button
              type="button"
              onClick={() =>
                speakAssembledWordFeedback(
                  assembledWord,
                  question.praiseFeedback,
                  soundOn
                )
              }
              aria-label={`Dengar kata ${assembledWord.toLowerCase()}`}
              className="sr-tap-btn inline-flex min-h-[64px] cursor-pointer items-center gap-2.5 rounded-full bg-[#2BA699] px-6 py-3 text-[17px] font-extrabold text-white shadow-[0_5px_0_-2px_#1A6E65]"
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
                  d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5M18.5 6C20.8 8.8 20.8 15.2 18.5 18"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
              <span className="sr-display">
                Dengar Kata &ldquo;{assembledWord}&rdquo;
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Syllable Bubble Choices with dedicated voice speaker */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {question.options.map((opt) => {
          const sylText = opt.syllable ?? opt.label;
          const isNudged = softNudgeOptionId === opt.id;
          const isUsed = pickedSyllables.includes(sylText);
          const isActiveHeard = lastHeardSyllable === sylText;
          return (
            <div
              key={opt.id}
              className={`flex flex-col rounded-[26px] border-3 p-3 transition ${
                isNudged && !reducedMotion ? "sr-bounce-pop" : ""
              }`}
              style={{
                borderColor: isUsed
                  ? "#2BA699"
                  : isActiveHeard
                  ? "#0E7C9B"
                  : isNudged
                  ? "#88CDE2"
                  : "#C6DEEB",
                background: isUsed
                  ? "#E8FBF4"
                  : isNudged
                  ? "#F2FAFD"
                  : "#FFFFFF",
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="pl-1 text-[12px] font-extrabold text-[#4A6B80]">
                  Ketuk untuk dengar
                </span>
                <button
                  type="button"
                  aria-label={`Dengar bunyi suku kata ${sylText}`}
                  onClick={() => handleHearSyllable(sylText)}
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
                onClick={() => {
                  setLastHeardSyllable(sylText);
                  onTapOption(opt);
                }}
                aria-label={`Pilih dan dengar suku kata ${sylText}`}
                className="sr-tap-btn flex min-h-[120px] flex-1 cursor-pointer flex-col items-center justify-center gap-2 rounded-[20px] p-3 text-center"
              >
                <SeaAnimalIllustration kind={opt.animalKind} size={62} />
                <strong className="sr-display text-[32px] font-extrabold tracking-wide text-[#0E2F44]">
                  {sylText}
                </strong>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
