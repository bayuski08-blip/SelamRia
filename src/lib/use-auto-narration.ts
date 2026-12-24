"use client";

import { useEffect, useRef, useState } from "react";
import { speakGuidance, stopGuidance } from "@/lib/speech";

interface UseAutoSpeakOptions {
  disabled?: boolean;
  delayMs?: number;
  audioUrl?: string | null;
}

/**
 * Automatically narrates guidance when a child screen opens or its active prompt changes.
 * Falls back cleanly to playing on the very first tap if browser autoplay is blocked.
 */
export function useAutoSpeakGuidance(
  text: string,
  soundOn: boolean,
  options?: UseAutoSpeakOptions
) {
  const disabled = Boolean(options?.disabled);
  const delayMs = options?.delayMs ?? 240;
  const audioUrl = options?.audioUrl ?? null;
  const [needsTapToSpeak, setNeedsTapToSpeak] = useState(false);
  const hasSpokenOnceRef = useRef(false);

  useEffect(() => {
    if (disabled) return;
    if (!soundOn) {
      stopGuidance();
      return;
    }

    const timer = window.setTimeout(() => {
      speakGuidance(
        text,
        true,
        {
          onStart: () => {
            hasSpokenOnceRef.current = true;
            setNeedsTapToSpeak(false);
          },
          onBlockedOrUnavailable: () => {
            if (!hasSpokenOnceRef.current) {
              setNeedsTapToSpeak(true);
            }
          },
        },
        audioUrl
      );
    }, delayMs);

    function handleFirstTap() {
      if (hasSpokenOnceRef.current) return;
      speakGuidance(
        text,
        true,
        {
          onStart: () => {
            hasSpokenOnceRef.current = true;
            setNeedsTapToSpeak(false);
          },
        },
        audioUrl
      );
      window.removeEventListener("pointerdown", handleFirstTap);
    }

    window.addEventListener("pointerdown", handleFirstTap, { once: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", handleFirstTap);
    };
  }, [audioUrl, delayMs, disabled, soundOn, text]);

  useEffect(() => {
    return () => stopGuidance();
  }, []);

  function markSpoken() {
    hasSpokenOnceRef.current = true;
    setNeedsTapToSpeak(false);
  }

  return {
    needsTapToSpeak: soundOn && needsTapToSpeak,
    markSpoken,
  };
}
