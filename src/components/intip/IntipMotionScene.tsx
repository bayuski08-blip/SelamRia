"use client";

import { useState } from "react";
import type { IntipSlide } from "@/data/intip-lessons";
import { SeaAnimalIllustration } from "@/components/dive-map/OceanIllustrations";
import { playBubbleChime } from "@/lib/speech";

interface IntipMotionSceneProps {
  slide: IntipSlide;
  reducedMotion: boolean;
  soundOn: boolean;
  onSceneTap?: () => void;
}

/**
 * Lightweight clay-style animated stage for Intip slides.
 * Automatically stops all floating/swaying motion when reducedMotion is active.
 */
export default function IntipMotionScene({
  slide,
  reducedMotion,
  soundOn,
  onSceneTap,
}: IntipMotionSceneProps) {
  const [tapPop, setTapPop] = useState(false);

  function handleTap() {
    playBubbleChime(soundOn, 2);
    if (!reducedMotion) {
      setTapPop(true);
      window.setTimeout(() => setTapPop(false), 430);
    }
    onSceneTap?.();
  }

  return (
    <div
      className="relative overflow-hidden rounded-[26px] border-2 border-white p-6 text-center sm:p-10"
      style={{ background: slide.backdropGradient }}
    >
      {/* Gentle sunbeam & ambient bubbles (hidden animation when reducedMotion is on) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-8 left-1/4 h-64 w-32 -rotate-12 ${
          reducedMotion ? "opacity-35" : "sr-sunray-pulse"
        }`}
        style={{
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0) 100%)",
        }}
      />

      {!reducedMotion && (
        <>
          <span
            aria-hidden="true"
            className="sr-bubble pointer-events-none absolute left-8 top-10 h-6 w-6 rounded-full border-2 border-white/80 bg-white/30"
          />
          <span
            aria-hidden="true"
            className="sr-bubble pointer-events-none absolute right-10 top-14 h-5 w-5 rounded-full border-2 border-white/80 bg-white/25"
            style={{ animationDelay: "1.3s" }}
          />
        </>
      )}

      {/* Swaying bottom lamun accents */}
      <svg
        aria-hidden="true"
        viewBox="0 0 80 120"
        className={`pointer-events-none absolute bottom-0 left-3 h-28 w-16 opacity-65 ${
          reducedMotion ? "" : "sr-sway"
        }`}
      >
        <path
          d="M28 120 C20 88 40 62 28 30 C22 14 34 6 42 18 C48 34 36 66 44 120 Z"
          fill="#35B396"
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 80 120"
        className={`pointer-events-none absolute bottom-0 right-3 h-28 w-16 opacity-65 ${
          reducedMotion ? "" : "sr-sway"
        }`}
        style={{ animationDelay: "1.1s" }}
      >
        <path
          d="M46 120 C54 88 34 62 46 30 C52 14 40 6 32 18 C26 34 38 66 30 120 Z"
          fill="#2CA085"
        />
      </svg>

      {/* Interactive animal stage (>= 64px tap target) */}
      <div className="relative z-10 flex flex-col items-center">
        <button
          type="button"
          onClick={handleTap}
          aria-label={`${slide.title}. Ketuk untuk menyapa`}
          className={`sr-tap-btn flex h-44 w-44 cursor-pointer items-center justify-center rounded-full border-4 border-white/90 bg-white/80 shadow-md sm:h-52 sm:w-52 ${
            reducedMotion ? "" : "sr-intip-glide"
          } ${tapPop && !reducedMotion ? "sr-bounce-pop" : ""}`}
        >
          <SeaAnimalIllustration kind={slide.animalKind} size={150} />
        </button>

        {reducedMotion && (
          <span className="mt-2 rounded-full bg-white/85 px-3 py-0.5 text-[12px] font-extrabold text-[#4A6B80]">
            Mode Gerak Tenang Aktif
          </span>
        )}

        <h2
          id="intip-slide-title"
          className="sr-display mt-5 text-[28px] font-extrabold leading-tight text-[#0E2F44] sm:text-[36px]"
        >
          {slide.title}
        </h2>

        <p className="mt-2 max-w-lg rounded-[18px] bg-white/94 px-5 py-2.5 text-[18px] font-bold text-[#0E2F44] shadow-sm sm:text-[20px]">
          {slide.shortLine}
        </p>
      </div>
    </div>
  );
}
