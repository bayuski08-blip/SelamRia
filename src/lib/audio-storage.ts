import fs from "node:fs";
import path from "node:path";
import { SCREEN_MOCK_NARRATIONS } from "@/data/mock-narration";
import {
  ORIGINAL_SOUND_EFFECT_LIST,
  ORIGINAL_SOUND_EFFECTS,
  type SoundEffectId,
} from "@/data/sound-effects";
import { buildEffectSpecWav } from "@/lib/wav-audio";

export type AudioAssetCategory =
  | "effects"
  | "narration/screens"
  | "narration/intip"
  | "narration/bantu"
  | "narration/jurnal";

const AUDIO_ROOT = path.join(/*turbopackIgnore: true*/ process.cwd(), "public", "audio");

function sanitizeFileName(fileName: string): string | null {
  if (!fileName || fileName.includes("..") || fileName.includes("/") || fileName.includes("\\")) {
    return null;
  }
  return fileName;
}

export function getAudioStorageDirectory(category: AudioAssetCategory): string {
  return path.join(/*turbopackIgnore: true*/ AUDIO_ROOT, category);
}

/**
 * Ensures static original audio directories, manifest, and .wav effect files exist under public/audio/.
 */
export function ensureOriginalAudioAssets(): {
  rootDir: string;
  effectFiles: Array<{ id: SoundEffectId; fileName: string; publicPath: string; bytes: number }>;
  manifestPath: string;
} {
  const categories: AudioAssetCategory[] = [
    "effects",
    "narration/screens",
    "narration/intip",
    "narration/bantu",
    "narration/jurnal",
  ];

  for (const cat of categories) {
    fs.mkdirSync(getAudioStorageDirectory(cat), { recursive: true });
  }

  const effectFiles = ORIGINAL_SOUND_EFFECT_LIST.map((fx) => {
    const fileName = `${fx.id}.wav`;
    const filePath = path.join(/*turbopackIgnore: true*/ getAudioStorageDirectory("effects"), fileName);
    if (!fs.existsSync(filePath)) {
      const wav = buildEffectSpecWav(fx);
      fs.writeFileSync(filePath, wav);
    }
    const stat = fs.statSync(filePath);
    return {
      id: fx.id,
      fileName,
      publicPath: `/audio/effects/${fileName}`,
      bytes: stat.size,
    };
  });

  const manifestDir = path.join(/*turbopackIgnore: true*/ AUDIO_ROOT, "narration");
  const manifestPath = path.join(/*turbopackIgnore: true*/ manifestDir, "manifest.json");
  const manifestPayload = {
    version: 1,
    lang: "id-ID",
    originalOnly: true,
    noFailureBuzzers: true,
    directories: {
      effects: "/audio/effects",
      screens: "/audio/narration/screens",
      intip: "/audio/narration/intip",
      bantu: "/audio/narration/bantu",
      jurnal: "/audio/narration/jurnal",
    },
    effects: effectFiles,
    screens: Object.values(SCREEN_MOCK_NARRATIONS).map((screen) => ({
      screenKind: screen.screenKind,
      screenLabel: screen.screenLabel,
      expectedStaticFile: `/audio/narration/screens/${screen.screenKind}.wav`,
      defaultVoiceText: screen.defaultVoiceText,
    })),
  };

  fs.writeFileSync(manifestPath, JSON.stringify(manifestPayload, null, 2), "utf8");

  return {
    rootDir: AUDIO_ROOT,
    effectFiles,
    manifestPath,
  };
}

export function readStoredAudioFile(
  category: AudioAssetCategory,
  fileName: string
): Buffer | null {
  const safeName = sanitizeFileName(fileName);
  if (!safeName) return null;
  const fullPath = path.join(/*turbopackIgnore: true*/ getAudioStorageDirectory(category), safeName);
  if (!fs.existsSync(fullPath)) return null;
  return fs.readFileSync(fullPath);
}

export function getOrCreateEffectWav(effectId: string): Buffer | null {
  if (!(effectId in ORIGINAL_SOUND_EFFECTS)) {
    return null;
  }
  const typedId = effectId as SoundEffectId;
  const existing = readStoredAudioFile("effects", `${typedId}.wav`);
  if (existing) return existing;

  ensureOriginalAudioAssets();
  return (
    readStoredAudioFile("effects", `${typedId}.wav`) ??
    buildEffectSpecWav(ORIGINAL_SOUND_EFFECTS[typedId])
  );
}
