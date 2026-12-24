"use client";

import { useEffect } from "react";
import {
  buildChildScreenNarration,
  type ChildScreenKind,
} from "@/data/mock-narration";
import DengarLagiButton from "@/components/suara/DengarLagiButton";
import {
  syncScreenMockNarration,
  useSpeechStatus,
} from "@/lib/speech";

interface DumaNarrationStripProps {
  screenKind: ChildScreenKind;
  contextTitle?: string;
  customDefaultText?: string;
  soundOn: boolean;
  reducedMotion: boolean;
}

export default function DumaNarrationStrip({
  screenKind,
  contextTitle,
  customDefaultText,
  soundOn,
  reducedMotion,
}: DumaNarrationStripProps) {
  const { isSpeaking, lastSpokenText, activeScreenLabel, autoplayBlocked } =
    useSpeechStatus();
  const baseNarration = buildChildScreenNarration(screenKind, contextTitle);
  const effectiveDefault = customDefaultText ?? baseNarration.defaultVoiceText;

  useEffect(() => {
    syncScreenMockNarration(effectiveDefault, baseNarration.screenLabel);
  }, [baseNarration.screenLabel, effectiveDefault]);

  const activeText =
    activeScreenLabel === baseNarration.screenLabel
      ? lastSpokenText
      : effectiveDefault;

  return (
    <aside
      aria-label="Narasi suara pemandu Duma"
      className="sr-clay-panel mb-5 flex flex-col gap-3.5 rounded-[24px] border-2 border-[#C6DEEB] p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5 sm:py-3.5"
      style={{
        background:
          "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(228,241,248,0.96) 100%)",
      }}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center sm:gap-3.5">
        <span
          aria-hidden="true"
          className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full sm:mt-0 sm:h-11 sm:w-11 ${
            soundOn
              ? "bg-[#0E7C9B] text-white"
              : "bg-[#E4F1F8] text-[#4A6B80]"
          }`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M11 5L6 9H3V15H6L11 19V5Z" fill="currentColor" />
            {soundOn ? (
              <path
                d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5M18.5 6C20.8 8.8 20.8 15.2 18.5 18"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            ) : (
              <path
                d="M16 9L21 15M21 9L16 15"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            )}
          </svg>
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0E7C9B] sm:text-[12px]">
              Narasi Duma · {baseNarration.screenLabel}
            </span>
            <span
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-extrabold sm:text-[12px] ${
                soundOn && isSpeaking
                  ? "bg-[#FDE7C6] text-[#3A2000]"
                  : soundOn
                  ? "bg-[#CBEBF6] text-[#0E2F44]"
                  : "bg-[#E4F1F8] text-[#4A6B80]"
              }`}
            >
              {soundOn && isSpeaking && (
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 shrink-0 rounded-full bg-[#F2A03D] ${
                    reducedMotion ? "" : "animate-pulse"
                  }`}
                />
              )}
              {!soundOn
                ? "Suara dimatikan"
                : isSpeaking
                ? "Sedang membacakan"
                : autoplayBlocked
                ? "Ketuk layar untuk dengar"
                : "Siap membacakan"}
            </span>
          </div>
          <p className="mt-1.5 text-[15px] font-bold leading-relaxed text-[#0E2F44] sm:mt-1 sm:text-[16px] sm:leading-snug">
            “{activeText}”
          </p>
        </div>
      </div>

      <DengarLagiButton
        soundOn={soundOn}
        textToSpeak={activeText}
        ariaLabel={`Dengar lagi panduan ${baseNarration.screenLabel}`}
        className="w-full sm:w-auto"
      />
    </aside>
  );
}
