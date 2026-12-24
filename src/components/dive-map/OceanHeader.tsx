"use client";

import { useState } from "react";
import Link from "next/link";
import { ANIMAL_AVATARS } from "@/data/dive-map";
import { SeaAnimalIllustration } from "@/components/dive-map/OceanIllustrations";
import ParentModeSheet from "@/components/suara/ParentModeSheet";
import {
  playBubbleChime,
  playSoftNavChime,
  replayLastGuidance,
  stopGuidance,
  useSpeechStatus,
} from "@/lib/speech";
import {
  setLocalReducedMotion,
  setLocalSoundOn,
} from "@/lib/local-progress";

interface OceanHeaderProps {
  avatarId: string;
  soundOn: boolean;
  reducedMotion: boolean;
  backHref?: string;
  backLabel?: string;
  onAvatarClick?: () => void;
  onOpenParent?: () => void;
}

export default function OceanHeader({
  avatarId,
  soundOn,
  reducedMotion,
  backHref,
  backLabel,
  onAvatarClick,
  onOpenParent,
}: OceanHeaderProps) {
  const { isSpeaking } = useSpeechStatus();
  const [internalParentOpen, setInternalParentOpen] = useState(false);
  const activeAvatar =
    ANIMAL_AVATARS.find((a) => a.id === avatarId) ?? ANIMAL_AVATARS[0];

  function handleToggleSound() {
    const next = !soundOn;
    setLocalSoundOn(next);
    if (!next) {
      stopGuidance();
    } else {
      playBubbleChime(true, 1);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b-2 border-white/60 bg-white/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 sm:px-6 sm:py-3">
        {/* Left: Brand or Back Link */}
        <div className="flex items-center gap-2.5">
          {backHref ? (
            <Link
              href={backHref}
              onClick={() => playSoftNavChime(soundOn, "back")}
              className="sr-tap-btn inline-flex min-h-[48px] items-center gap-2 rounded-full border-2 border-[#C6DEEB] bg-white px-4 py-2 text-[15px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B] hover:bg-[#CBEBF6]"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M15 18L9 12L15 6"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{backLabel ?? "Peta Penyelaman"}</span>
            </Link>
          ) : (
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#0E7C9B] text-white shadow-sm"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M3 14C5.5 11.5 8 11.5 10.5 14C13 16.5 15.5 16.5 18 14C19.5 12.5 20.5 12.2 21.5 12.5"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <circle cx="12" cy="7.5" r="2.6" fill="#F2A03D" />
                </svg>
              </span>
              <div>
                <strong className="sr-display block text-[20px] font-extrabold leading-none tracking-tight text-[#0E2F44] sm:text-[22px]">
                  SelamRia
                </strong>
                <span className="hidden text-[13px] font-bold text-[#4A6B80] sm:block">
                  Belajar Laut Bersama Duma
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right: Avatar, Global Replay, Sound, Reduced Motion, Parent */}
        <div className="flex flex-wrap items-center gap-2">
          {onAvatarClick ? (
            <button
              type="button"
              onClick={onAvatarClick}
              aria-label={`Avatar aktif ${activeAvatar.label}, ketuk untuk mengganti teman selam`}
              className="sr-icon-btn inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-[#C6DEEB] bg-[#E4F1F8] px-3 py-1.5 hover:border-[#0E7C9B] hover:bg-[#CBEBF6]"
            >
              <SeaAnimalIllustration kind={activeAvatar.animal} size={28} />
              <span className="hidden text-[14px] font-extrabold text-[#0E2F44] md:inline">
                {activeAvatar.label}
              </span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#C6DEEB] bg-[#E4F1F8] px-3 py-1.5">
              <SeaAnimalIllustration kind={activeAvatar.animal} size={28} />
              <span className="hidden text-[14px] font-extrabold text-[#0E2F44] md:inline">
                {activeAvatar.label}
              </span>
            </div>
          )}

          {/* Global "Dengar lagi" button */}
          <button
            type="button"
            onClick={() => {
              if (!soundOn) setLocalSoundOn(true);
              replayLastGuidance(true);
            }}
            aria-label="Dengar lagi instruksi terakhir"
            className="sr-icon-btn inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[14px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B] hover:bg-[#CBEBF6]"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3 12A9 9 0 1 0 6 5.3L3 8"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M3 3V8H8"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="hidden sm:inline">
              {isSpeaking ? "Sedang bersuara…" : "Dengar lagi"}
            </span>
          </button>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={handleToggleSound}
            aria-pressed={soundOn}
            aria-label={soundOn ? "Matikan suara Duma" : "Nyalakan suara Duma"}
            className="sr-icon-btn inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[14px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]"
            style={
              soundOn
                ? {
                    background: "var(--color-primary)",
                    borderColor: "var(--color-primary)",
                    color: "#FFFFFF",
                  }
                : undefined
            }
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path d="M11 5L6 9H3V15H6L11 19V5Z" fill="currentColor" />
              {!soundOn ? (
                <path
                  d="M16 9L21 15M21 9L16 15"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              )}
            </svg>
            <span className="hidden md:inline">
              {soundOn ? "Suara Aktif" : "Suara Mati"}
            </span>
          </button>

          {/* Reduced Motion Toggle */}
          <button
            type="button"
            onClick={() => setLocalReducedMotion(!reducedMotion)}
            aria-pressed={reducedMotion}
            aria-label={
              reducedMotion
                ? "Aktifkan gerakan lembut"
                : "Kurangi gerakan animasi"
            }
            className="sr-icon-btn inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 px-3 py-2 text-[13px] font-extrabold sm:px-3.5 sm:text-[14px]"
            style={{
              background: reducedMotion ? "#E4F1F8" : "#FFFFFF",
              borderColor: reducedMotion ? "#0E7C9B" : "#C6DEEB",
              color: "#0E2F44",
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M4 12C6.5 9.5 9.5 9.5 12 12C14.5 14.5 17.5 14.5 20 12"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              {reducedMotion && (
                <path
                  d="M4 18L20 6"
                  stroke="#0E7C9B"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              )}
            </svg>
            <span className="hidden lg:inline">
              {reducedMotion ? "Gerak Tenang" : "Kurangi Gerak"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              playSoftNavChime(soundOn, "select");
              if (onOpenParent) {
                onOpenParent();
              } else {
                setInternalParentOpen(true);
              }
            }}
            aria-label="Buka Mode Orang Tua"
            className="sr-icon-btn inline-flex cursor-pointer items-center gap-1.5 rounded-full border-2 border-[#F2A03D]/50 bg-[#FDE7C6] px-3.5 py-2 text-[14px] font-extrabold text-[#3A2000] hover:border-[#F2A03D]"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="9" cy="8" r="3.5" fill="currentColor" />
              <path
                d="M3.5 19C3.5 15.8 6 13.8 9 13.8C12 13.8 14.5 15.8 14.5 19"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <circle cx="17" cy="9.5" r="2.6" fill="currentColor" opacity="0.8" />
              <path
                d="M15.5 19C15.5 16.7 17 15.2 19.2 15.2C20.5 15.2 21.4 15.8 22 16.8"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
            <span className="hidden sm:inline">Orang Tua</span>
          </button>
        </div>
      </div>

      {!onOpenParent && (
        <ParentModeSheet
          open={internalParentOpen}
          onClose={() => setInternalParentOpen(false)}
          soundOn={soundOn}
          reducedMotion={reducedMotion}
        />
      )}
    </header>
  );
}
