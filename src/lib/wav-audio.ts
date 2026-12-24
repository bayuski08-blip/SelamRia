import type { OriginalSoundEffectSpec } from "@/data/sound-effects";

/**
 * Generates a gentle, child-friendly 16-bit PCM WAV melody cue Buffer
 * so narration audio endpoints always serve valid static-like audio assets.
 */
function renderNotesToWav(freqs: number[], noteDurationSec: number, shift: number): Buffer {
  const sampleRate = 22050;
  const totalSamples = Math.floor(sampleRate * noteDurationSec * freqs.length);
  const dataSize = totalSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);

  // RIFF header
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  const samplesPerNote = Math.floor(sampleRate * noteDurationSec);
  for (let i = 0; i < totalSamples; i += 1) {
    const noteIdx = Math.min(freqs.length - 1, Math.floor(i / samplesPerNote));
    const localSample = i - noteIdx * samplesPerNote;
    const t = localSample / sampleRate;
    const envelope =
      Math.min(1, localSample / (sampleRate * 0.02)) *
      Math.max(0, 1 - localSample / samplesPerNote);
    const freq = freqs[noteIdx] + shift;
    const value = Math.sin(2 * Math.PI * freq * t) * envelope * 0.25;
    buffer.writeInt16LE(Math.round(value * 32767), 44 + i * 2);
  }

  return buffer;
}

function hashSeed(seedKey: string): number {
  let hash = 0;
  for (let i = 0; i < seedKey.length; i += 1) {
    hash = (hash * 31 + seedKey.charCodeAt(i)) % 997;
  }
  return hash;
}

/**
 * Generates a gentle, child-friendly 16-bit PCM WAV melody cue Buffer
 * so narration audio endpoints always serve valid static-like audio assets.
 */
export function buildGentleChimeWav(seedKey: string): Buffer {
  const shift = (hashSeed(seedKey) % 5) * 18;
  return renderNotesToWav([440, 554.37, 659.25], 0.22, shift);
}

/**
 * Generates distinct gentle WAV cues for Jurnal praise, animal sound, or sticker celebration.
 */
export function buildJurnalCueWav(
  seedKey: string,
  kind: "praise" | "animal" | "sticker"
): Buffer {
  const shift = (hashSeed(`${seedKey}:${kind}`) % 5) * 16;
  if (kind === "animal") {
    return renderNotesToWav([349.23, 440, 392, 523.25], 0.16, shift);
  }
  if (kind === "sticker") {
    return renderNotesToWav([523.25, 659.25, 783.99, 1046.5], 0.15, shift);
  }
  return renderNotesToWav([392, 493.88, 587.33, 783.99], 0.2, shift);
}

/**
 * Renders any OriginalSoundEffectSpec into a clean 16-bit mono PCM WAV Buffer
 * for static file storage in public/audio/effects/.
 */
export function buildEffectSpecWav(spec: OriginalSoundEffectSpec): Buffer {
  const sampleRate = 22050;
  const tailDuration = spec.noteDurationSec + 0.04;
  const totalSec =
    Math.max(0, spec.notesHz.length - 1) * spec.stepGapSec + tailDuration;
  const totalSamples = Math.max(1, Math.floor(sampleRate * totalSec));
  const mixed = new Float32Array(totalSamples);

  spec.notesHz.forEach((baseFreq, idx) => {
    const startSample = Math.floor(idx * spec.stepGapSec * sampleRate);
    const noteSamples = Math.floor(spec.noteDurationSec * sampleRate);
    const attackSamples = Math.max(1, Math.floor(0.025 * sampleRate));

    for (let j = 0; j < noteSamples; j += 1) {
      const targetIdx = startSample + j;
      if (targetIdx >= totalSamples) break;
      const progress = j / noteSamples;
      const t = j / sampleRate;
      const glide = spec.glideFactor
        ? 1 + (spec.glideFactor - 1) * Math.min(1, progress / 0.8)
        : 1;
      const freq = baseFreq * glide;
      const env =
        Math.min(1, j / attackSamples) * Math.max(0, 1 - progress);
      mixed[targetIdx] += Math.sin(2 * Math.PI * freq * t) * env * spec.peakGain * 2.2;
    }
  });

  const dataSize = totalSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < totalSamples; i += 1) {
    const clamped = Math.max(-0.95, Math.min(0.95, mixed[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  return buffer;
}
