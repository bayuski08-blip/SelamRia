"use client";

import { useSyncExternalStore } from "react";
import {
  ORIGINAL_SOUND_EFFECTS,
  type SoundEffectId,
} from "@/data/sound-effects";

let sharedAudioCtx: AudioContext | null = null;
let sharedRecordedAudio: HTMLAudioElement | null = null;

interface SpeechStoreState {
  isSpeaking: boolean;
  lastSpokenText: string;
  lastAudioUrl: string | null;
  activeScreenLabel: string;
  cueKind: "narration" | "praise" | "retry" | "idle";
  autoplayBlocked: boolean;
  lastSoundEffectTitle: string | null;
}

let speechState: SpeechStoreState = {
  isSpeaking: false,
  lastSpokenText:
    "Hai, aku Duma! Pilih kelasmu ya, lalu kita menyelam bersama!",
  lastAudioUrl: null,
  activeScreenLabel: "Beranda & Peta Penyelaman",
  cueKind: "narration",
  autoplayBlocked: false,
  lastSoundEffectTitle: null,
};

let mockSpeakTimer: ReturnType<typeof setTimeout> | null = null;

const listeners = new Set<() => void>();

function notifySpeechListeners() {
  for (const fn of listeners) fn();
}

function setSpeechState(patch: Partial<SpeechStoreState>) {
  speechState = { ...speechState, ...patch };
  notifySpeechListeners();
}

function subscribeSpeech(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useSpeechStatus(): SpeechStoreState {
  return useSyncExternalStore(
    subscribeSpeech,
    () => speechState,
    () => speechState
  );
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/**
 * Plays an original, gentle, zero-penalty SelamRia sound effect from the catalog.
 */
export function playOriginalSoundEffect(
  effectId: SoundEffectId,
  enabled: boolean,
  pitchOffset = 0
): void {
  const spec = ORIGINAL_SOUND_EFFECTS[effectId];
  setSpeechState({ lastSoundEffectTitle: spec.title });
  if (!enabled || typeof window === "undefined") return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const pitchMultiplier = Math.pow(2, (pitchOffset * 1.5) / 12);
    spec.notesHz.forEach((baseFreq, idx) => {
      const start = ctx.currentTime + idx * spec.stepGapSec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const freq = baseFreq * pitchMultiplier;

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      if (spec.glideFactor) {
        osc.frequency.exponentialRampToValueAtTime(
          freq * spec.glideFactor,
          start + spec.noteDurationSec * 0.8
        );
      }

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(spec.peakGain, start + 0.028);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        start + spec.noteDurationSec
      );

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + spec.noteDurationSec + 0.02);
    });
  } catch {
    // Ignore audio context errors on restricted browsers
  }
}

/**
 * Plays a gentle underwater bubble chime for tactile child feedback.
 */
export function playBubbleChime(enabled: boolean, pitchOffset = 0): void {
  playOriginalSoundEffect("bubble_tap", enabled, pitchOffset);
}

export function playSoftNavChime(
  enabled: boolean,
  variant: "back" | "forward" | "select" = "select"
): void {
  if (variant === "forward") {
    playOriginalSoundEffect("bubble_advance", enabled);
    return;
  }
  playOriginalSoundEffect("bubble_tap", enabled, variant === "back" ? 0 : 1);
}

/**
 * Plays a soft warm water ripple tone (never a buzzer/failure sound)
 * to gently invite the child to try again.
 */
export function playGentleWaveChime(enabled: boolean): void {
  playOriginalSoundEffect("ripple_try_again", enabled);
}

/**
 * Plays a gentle 3-note underwater sparkle arpeggio when tapping a sticker.
 */
export function playStickerSparkleChime(enabled: boolean): void {
  playOriginalSoundEffect("shell_sparkle", enabled);
}

export interface SpeakCallbacks {
  onStart?: () => void;
  onEnd?: () => void;
  onBlockedOrUnavailable?: () => void;
}

export function syncScreenMockNarration(
  text: string,
  screenLabel: string
): void {
  if (
    speechState.activeScreenLabel === screenLabel &&
    speechState.lastSpokenText === text
  ) {
    return;
  }
  setSpeechState({
    activeScreenLabel: screenLabel,
    lastSpokenText: text,
    cueKind: "narration",
  });
}

/**
 * Plays recorded human voice audio first when `audioUrl` is provided,
 * falling back to Web Speech API only when no recorded audio exists or fails to load,
 * while always updating the visible narration caption so child screens stay readable.
 */
export function speakGuidance(
  text: string,
  enabled: boolean,
  callbacks?: SpeakCallbacks,
  audioUrl?: string | null
): void {
  const cleanUrl = audioUrl?.trim() || null;
  setSpeechState({
    lastSpokenText: text,
    lastAudioUrl: cleanUrl,
    cueKind: "narration",
  });

  if (typeof window !== "undefined" && mockSpeakTimer !== null) {
    globalThis.clearTimeout(mockSpeakTimer);
    mockSpeakTimer = null;
  }

  if (sharedRecordedAudio) {
    try {
      sharedRecordedAudio.pause();
      sharedRecordedAudio.currentTime = 0;
    } catch {
      // Ignore cleanup errors
    }
    sharedRecordedAudio = null;
  }

  if (!enabled || typeof window === "undefined") {
    setSpeechState({ isSpeaking: false, cueKind: "idle", autoplayBlocked: false });
    callbacks?.onEnd?.();
    return;
  }

  const runSpeechFallback = () => {
    if (!("speechSynthesis" in window)) {
      setSpeechState({ isSpeaking: true, autoplayBlocked: false });
      callbacks?.onStart?.();
      mockSpeakTimer = globalThis.setTimeout(() => {
        setSpeechState({ isSpeaking: false });
        callbacks?.onEnd?.();
      }, 1800);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "id-ID";
      utterance.rate = 0.92;
      utterance.pitch = 1.15;

      let started = false;
      utterance.onstart = () => {
        started = true;
        setSpeechState({ isSpeaking: true, autoplayBlocked: false });
        callbacks?.onStart?.();
      };
      utterance.onend = () => {
        setSpeechState({ isSpeaking: false });
        callbacks?.onEnd?.();
      };
      utterance.onerror = () => {
        setSpeechState({ isSpeaking: false });
        callbacks?.onEnd?.();
        if (!started) {
          setSpeechState({ autoplayBlocked: true });
          callbacks?.onBlockedOrUnavailable?.();
        }
      };

      window.speechSynthesis.speak(utterance);

      window.setTimeout(() => {
        if (!started && !window.speechSynthesis.speaking) {
          setSpeechState({ autoplayBlocked: true });
          callbacks?.onBlockedOrUnavailable?.();
        }
      }, 350);
    } catch {
      setSpeechState({ isSpeaking: false, autoplayBlocked: true });
      callbacks?.onBlockedOrUnavailable?.();
    }
  };

  if (cleanUrl && typeof Audio !== "undefined") {
    try {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      const audio = new Audio(cleanUrl);
      sharedRecordedAudio = audio;
      audio.onplaying = () => {
        setSpeechState({ isSpeaking: true, autoplayBlocked: false });
        callbacks?.onStart?.();
      };
      audio.onended = () => {
        if (sharedRecordedAudio === audio) sharedRecordedAudio = null;
        setSpeechState({ isSpeaking: false });
        callbacks?.onEnd?.();
      };
      audio.onerror = () => {
        if (sharedRecordedAudio === audio) sharedRecordedAudio = null;
        runSpeechFallback();
      };
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch((err: unknown) => {
          const isAutoplayBlocked =
            err instanceof Error && err.name === "NotAllowedError";
          if (sharedRecordedAudio === audio) sharedRecordedAudio = null;
          if (isAutoplayBlocked) {
            setSpeechState({ isSpeaking: false, autoplayBlocked: true });
            callbacks?.onBlockedOrUnavailable?.();
          } else {
            runSpeechFallback();
          }
        });
      }
      return;
    } catch {
      runSpeechFallback();
      return;
    }
  }

  runSpeechFallback();
}

export function replayLastGuidance(enabled: boolean): void {
  playBubbleChime(enabled, 1);
  speakGuidance(
    speechState.lastSpokenText,
    enabled,
    undefined,
    speechState.lastAudioUrl
  );
}

/**
 * Pronounces a single Indonesian syllable clearly at a slightly slower pace
 * paired with a gentle syllable bubble sound effect.
 */
export function speakSyllableSound(syllable: string, enabled: boolean): void {
  const clean = syllable.trim();
  if (!clean) return;
  playOriginalSoundEffect("syllable_pop", enabled);
  const spoken = clean.toLowerCase();
  setSpeechState({ lastSpokenText: `Bunyi suku kata: ${clean}`, cueKind: "narration" });

  if (!enabled || typeof window === "undefined") return;
  if (!("speechSynthesis" in window)) {
    speakGuidance(spoken, enabled);
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(spoken);
    utterance.lang = "id-ID";
    utterance.rate = 0.82;
    utterance.pitch = 1.18;
    utterance.onstart = () => setSpeechState({ isSpeaking: true, autoplayBlocked: false });
    utterance.onend = () => setSpeechState({ isSpeaking: false });
    utterance.onerror = () => setSpeechState({ isSpeaking: false });
    window.speechSynthesis.speak(utterance);
  } catch {
    setSpeechState({ isSpeaking: false });
  }
}

/**
 * Celebrates a completed word formed from syllables by playing "word_bloom"
 * and speaking the complete assembled word + positive praise aloud.
 */
export function speakAssembledWordFeedback(
  word: string,
  praiseText: string | null,
  enabled: boolean
): void {
  const cleanWord = word.trim().toLowerCase();
  if (!cleanWord) return;
  playOriginalSoundEffect("word_bloom", enabled);
  const fullPhrase = praiseText
    ? `${cleanWord}! ${praiseText}`
    : `Hebat! Kata ${cleanWord}!`;
  speakGuidance(fullPhrase, enabled);
}

export function stopGuidance(): void {
  setSpeechState({ isSpeaking: false });
  if (sharedRecordedAudio) {
    try {
      sharedRecordedAudio.pause();
      sharedRecordedAudio.currentTime = 0;
    } catch {
      // Ignore audio element stop errors
    }
    sharedRecordedAudio = null;
  }
  if (typeof window === "undefined") return;
  if (!("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore cleanup errors
  }
}
