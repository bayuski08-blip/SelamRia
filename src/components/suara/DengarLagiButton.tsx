"use client";

import { setLocalSoundOn } from "@/lib/local-progress";
import {
  playBubbleChime,
  replayLastGuidance,
  speakGuidance,
  useSpeechStatus,
} from "@/lib/speech";

interface DengarLagiButtonProps {
  soundOn: boolean;
  textToSpeak?: string;
  onReplay?: () => void;
  ariaLabel?: string;
  label?: string;
  size?: "md" | "lg";
  className?: string;
}

/**
 * Reusable >= 64px child-friendly replay button ("Dengar lagi").
 * Always stays clickable even while speaking (restarts from the beginning) or when muted (turns sound back on),
 * without reloading or navigating away from the current screen.
 */
export default function DengarLagiButton({
  soundOn,
  textToSpeak,
  onReplay,
  ariaLabel = "Dengar lagi instruksi suara",
  label = "Dengar lagi",
  size = "md",
  className = "",
}: DengarLagiButtonProps) {
  const { isSpeaking } = useSpeechStatus();

  function handleClick() {
    if (!soundOn) {
      setLocalSoundOn(true);
    }
    if (onReplay) {
      onReplay();
      return;
    }
    if (textToSpeak) {
      playBubbleChime(true, 1);
      speakGuidance(textToSpeak, true);
      return;
    }
    replayLastGuidance(true);
  }

  const sizeClass =
    size === "lg"
      ? "min-h-[72px] min-w-[64px] px-7 py-3.5 text-[19px]"
      : "min-h-[56px] sm:min-h-[64px] min-w-[64px] px-5 py-2.5 sm:py-3 text-[16px] sm:text-[17px]";

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={ariaLabel}
      data-speaking={soundOn && isSpeaking ? "true" : "false"}
      className={`sr-tap-btn inline-flex shrink-0 cursor-pointer items-center justify-center gap-3 rounded-full border-3 border-[#0E7C9B] bg-white font-extrabold text-[#0E2F44] shadow-[0_6px_0_-2px_rgba(14,124,155,0.35)] transition-colors hover:bg-[#CBEBF6] ${sizeClass} ${className}`}
    >
      <span
        aria-hidden="true"
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0E7C9B] text-white sm:h-10 sm:w-10"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M11 5L6 9H3V15H6L11 19V5Z" fill="currentColor" />
          <path
            d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5M18.5 6C20.8 8.8 20.8 15.2 18.5 18"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="sr-display whitespace-nowrap">{label}</span>
    </button>
  );
}
