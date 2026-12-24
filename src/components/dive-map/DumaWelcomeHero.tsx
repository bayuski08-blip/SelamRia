"use client";

import { useEffect, useRef, useState } from "react";
import { DumaMascot } from "@/components/dive-map/OceanIllustrations";
import DengarLagiButton from "@/components/suara/DengarLagiButton";
import { playBubbleChime, speakGuidance } from "@/lib/speech";

interface DumaWelcomeHeroProps {
  soundOn: boolean;
  onStartDive: () => void;
}

const DUMA_GREETING =
  "Hai, aku Duma! Selamat datang di SelamRia. Yuk, ketuk tombol Mulai menyelam untuk memilih kelasmu!";

export default function DumaWelcomeHero({
  soundOn,
  onStartDive,
}: DumaWelcomeHeroProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [needsFirstTap, setNeedsFirstTap] = useState(false);
  const autoSpokenRef = useRef(false);

  function triggerGreeting(withChime: boolean) {
    if (!soundOn) {
      setIsSpeaking(false);
      return;
    }
    if (withChime) {
      playBubbleChime(true, 1);
    }
    setNeedsFirstTap(false);
    speakGuidance(DUMA_GREETING, soundOn, {
      onStart: () => {
        autoSpokenRef.current = true;
        setIsSpeaking(true);
        setNeedsFirstTap(false);
      },
      onEnd: () => {
        setIsSpeaking(false);
      },
      onBlockedOrUnavailable: () => {
        setIsSpeaking(false);
        if (!autoSpokenRef.current) {
          setNeedsFirstTap(true);
        }
      },
    });
  }

  // Auto-play voice greeting on mount; if browser blocks autoplay, speak on first user gesture
  useEffect(() => {
    if (!soundOn) return;
    const timer = window.setTimeout(() => {
      triggerGreeting(false);
    }, 260);

    function handleFirstGesture() {
      if (autoSpokenRef.current) return;
      autoSpokenRef.current = true;
      triggerGreeting(false);
      window.removeEventListener("pointerdown", handleFirstGesture);
    }

    window.addEventListener("pointerdown", handleFirstGesture, { once: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", handleFirstGesture);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showSpeaking = soundOn && isSpeaking;

  return (
    <section
      aria-labelledby="duma-hero-title"
      className="relative overflow-hidden rounded-[32px] border-3 border-white/85 p-5 shadow-[0_22px_44px_-18px_rgba(14,47,68,0.4)] sm:p-8"
      style={{
        background:
          "linear-gradient(165deg, rgba(255,255,255,0.94) 0%, rgba(226,248,252,0.92) 60%, rgba(190,240,246,0.94) 100%)",
      }}
    >
      {/* Sunlit water surface shimmer bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-3 opacity-80"
        style={{
          background:
            "linear-gradient(90deg, #5FD9D0 0%, #FFF7D6 50%, #5FD9D0 100%)",
        }}
      />

      <div className="relative flex flex-col items-center gap-6 md:flex-row md:items-center md:gap-8">
        <div className="relative flex flex-col items-center">
          <DumaMascot size={220} />
          {showSpeaking && (
            <span
              role="status"
              className="mt-1 inline-flex items-center gap-2 rounded-full bg-[#FDE7C6] px-4 py-1 text-[13px] font-extrabold text-[#3A2000] shadow-sm"
            >
              <span
                aria-hidden="true"
                className="h-2.5 w-2.5 rounded-full bg-[#F2A03D]"
              />
              Duma sedang menyapa…
            </span>
          )}
        </div>

        <div className="flex-1 text-center md:text-left">
          <span className="inline-flex items-center rounded-full bg-[#CBEBF6] px-4 py-1 text-[14px] font-extrabold text-[#0E5066]">
            Permukaan Laut · Sambutan Duma
          </span>

          <h1
            id="duma-hero-title"
            className="sr-display mt-2 text-[30px] font-extrabold leading-[1.18] tracking-tight text-[#0E2F44] [text-wrap:balance] sm:text-[38px] lg:text-[44px]"
          >
            Hai, aku Duma!
          </h1>

          <div className="mt-3 inline-block max-w-xl rounded-[20px] border-2 border-[#C6DEEB] bg-white px-4 py-3 text-[17px] font-bold leading-[1.45] text-[#0E2F44] shadow-sm sm:px-5 sm:py-3.5 sm:text-[21px]">
            Pilih kelasmu ya, lalu kita menyelam bersama!
          </div>

          {needsFirstTap && soundOn && (
            <p className="mt-2.5 text-[14px] font-bold text-[#0E7C9B]">
              Ketuk &ldquo;Dengar lagi&rdquo; bila suara belum berbunyi otomatis.
            </p>
          )}

          {/* Primary big CTA + Replay button (>= 64px hit targets) */}
          <div className="mt-5 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center md:justify-start">
            <button
              type="button"
              onClick={() => {
                autoSpokenRef.current = true;
                onStartDive();
              }}
              className="sr-tap-btn inline-flex min-h-[68px] cursor-pointer items-center justify-center gap-3 rounded-full bg-[#0E7C9B] px-8 py-4 text-[22px] font-extrabold text-white shadow-[0_8px_0_-2px_#08556B]"
            >
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M12 4V17M12 17L6.5 11.5M12 17L17.5 11.5"
                  stroke="currentColor"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M5 20H19"
                  stroke="#FDE7C6"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              </svg>
              <span className="sr-display">Mulai menyelam</span>
            </button>

            <DengarLagiButton
              soundOn={soundOn}
              onReplay={() => triggerGreeting(true)}
              ariaLabel="Dengar lagi sapaan Duma"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
