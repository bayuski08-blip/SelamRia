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
      className="sr-clay-panel mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[24px] border-2 border-[#C6DEEB] px-4 py-3 sm:px-5"
      style={{
        background:
          "linear-gradient(135deg, rgba(255,255,255,0.97) 0%, rgba(228,241,248,0.96) 100%)",
      }}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span
          aria-hidden="true"
          className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
            soundOn
              ? "bg-[#0E7C9B] text-white"
              : "bg-[#E4F1F8] text-[#4A6B80]"
          }`}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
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
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#0E7C9B]">
              Narasi Duma · {baseNarration.screenLabel}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12px] font-extrabold ${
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
                  className={`h-2 w-2 rounded-full bg-[#F2A03D] ${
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
          <p className="mt-0.5 text-[15px] font-bold leading-snug text-[#0E2F44] sm:text-[16px]">
            “{activeText}”
          </p>
        </div>
      </div>

      <DengarLagiButton
        soundOn={soundOn}
        textToSpeak={activeText}
        ariaLabel={`Dengar lagi panduan ${baseNarration.screenLabel}`}
      />
    </aside>
  );
}
