export type SoundEffectId =
  | "bubble_tap"
  | "bubble_advance"
  | "ripple_try_again"
  | "shell_sparkle"
  | "coral_praise"
  | "syllable_pop"
  | "word_bloom"
  | "dive_splash";

export interface OriginalSoundEffectSpec {
  id: SoundEffectId;
  title: string;
  mood: "tenang" | "positif" | "perayaan";
  description: string;
  notesHz: number[];
  noteDurationSec: number;
  stepGapSec: number;
  peakGain: number;
  glideFactor?: number;
  isOriginal: true;
  noFailureTone: true;
}

/**
 * Original, gentle SelamRia Web Audio sound effects catalog.
 * All effects use pure sine waves in calm pentatonic / major intervals —
 * zero harsh buzzers, zero failure tones, zero third-party character mimics.
 */
export const ORIGINAL_SOUND_EFFECTS: Record<
  SoundEffectId,
  OriginalSoundEffectSpec
> = {
  bubble_tap: {
    id: "bubble_tap",
    title: "Gelembung Ketuk",
    mood: "tenang",
    description:
      "Bunyi gelembung air lembut saat anak mengetuk tombol atau memilih hewan laut.",
    notesHz: [460],
    noteDurationSec: 0.17,
    stepGapSec: 0.17,
    peakGain: 0.075,
    glideFactor: 1.45,
    isOriginal: true,
    noFailureTone: true,
  },
  bubble_advance: {
    id: "bubble_advance",
    title: "Gelembung Maju",
    mood: "positif",
    description:
      "Dua nada naik ringan saat anak berpindah ke langkah atau layar berikutnya.",
    notesHz: [493.88, 587.33],
    noteDurationSec: 0.14,
    stepGapSec: 0.08,
    peakGain: 0.07,
    isOriginal: true,
    noFailureTone: true,
  },
  ripple_try_again: {
    id: "ripple_try_again",
    title: "Riak Ajak Coba Lagi",
    mood: "tenang",
    description:
      "Riak air hangat yang ramah sebagai ajakan mencoba lagi dengan tenang — bukan suara salah.",
    notesHz: [392.0, 440.0],
    noteDurationSec: 0.18,
    stepGapSec: 0.09,
    peakGain: 0.055,
    isOriginal: true,
    noFailureTone: true,
  },
  shell_sparkle: {
    id: "shell_sparkle",
    title: "Kilau Kerang Stiker",
    mood: "perayaan",
    description:
      "Arpeggio tiga nada lembut C5–E5–G5 saat stiker atau kenangan Jurnal dibuka.",
    notesHz: [523.25, 659.25, 783.99],
    noteDurationSec: 0.19,
    stepGapSec: 0.08,
    peakGain: 0.075,
    isOriginal: true,
    noFailureTone: true,
  },
  coral_praise: {
    id: "coral_praise",
    title: "Pujian Taman Karang",
    mood: "perayaan",
    description:
      "Melodi hangat empat nada saat anak berhasil membantu sahabat laut di Bantu.",
    notesHz: [440.0, 523.25, 659.25, 783.99],
    noteDurationSec: 0.17,
    stepGapSec: 0.075,
    peakGain: 0.075,
    isOriginal: true,
    noFailureTone: true,
  },
  syllable_pop: {
    id: "syllable_pop",
    title: "Gelembung Suku Kata",
    mood: "positif",
    description:
      "Ketukan gelembung jernih saat anak menyentuh satu kartu suku kata di Laut Biru.",
    notesHz: [523.25],
    noteDurationSec: 0.12,
    stepGapSec: 0.12,
    peakGain: 0.065,
    glideFactor: 1.25,
    isOriginal: true,
    noFailureTone: true,
  },
  word_bloom: {
    id: "word_bloom",
    title: "Kembang Kata Tersusun",
    mood: "perayaan",
    description:
      "Paduan nada naik yang lembut ketika suku kata tersusun menjadi kata utuh.",
    notesHz: [523.25, 587.33, 659.25, 783.99, 1046.5],
    noteDurationSec: 0.16,
    stepGapSec: 0.065,
    peakGain: 0.075,
    isOriginal: true,
    noFailureTone: true,
  },
  dive_splash: {
    id: "dive_splash",
    title: "Cebur Mulai Menyelam",
    mood: "positif",
    description:
      "Riak air ceria saat anak menekan tombol Mulai menyelam bersama Duma.",
    notesHz: [392.0, 493.88, 587.33],
    noteDurationSec: 0.16,
    stepGapSec: 0.075,
    peakGain: 0.07,
    isOriginal: true,
    noFailureTone: true,
  },
};

export const ORIGINAL_SOUND_EFFECT_LIST: OriginalSoundEffectSpec[] =
  Object.values(ORIGINAL_SOUND_EFFECTS);
