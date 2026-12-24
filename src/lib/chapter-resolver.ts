import { connection } from "next/server";
import { eq } from "drizzle-orm";
import { chapters, db } from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import {
  DIVE_CLASSES,
  type ChapterPublishStatus,
  type DiveClassId,
  type DiveClassPlace,
  type MockChapter,
  type SeaAnimalKind,
  getMockChapterById,
} from "@/data/dive-map";

const VALID_ANIMALS = new Set<SeaAnimalKind>([
  "penyu",
  "ikan-badut",
  "bintang-laut",
  "kuda-laut",
  "kepiting",
  "ubur-ubur",
  "lumba-kecil",
  "gurita",
  "ikan-buntal",
  "kerang-mutiara",
  "pari-manta",
  "lobster",
  "dugong",
  "belut-pita",
  "ikan-kupukupu",
  "anjing-laut",
  "nautilus",
  "hiu-paus",
]);

function normalizeClassId(levelId: string): DiveClassId {
  if (levelId === "tka" || levelId === "tkb") return levelId;
  return "paud";
}

function normalizePublishStatus(status: string | null | undefined): ChapterPublishStatus {
  if (status === "draf" || status === "ditinjau") return status;
  return "terbit";
}

function normalizeAnimalKind(kind: string | null | undefined): SeaAnimalKind {
  if (kind && VALID_ANIMALS.has(kind as SeaAnimalKind)) {
    return kind as SeaAnimalKind;
  }
  return "penyu";
}

/**
 * Resolves a chapter and its dive class from the SQLite database for chapters
 * created dynamically from the Admin Panel (outside the static mock seed).
 */
export async function resolveDynamicChapterFromDb(
  chapterId: string,
  options?: { includeDrafts?: boolean }
): Promise<{
  diveClass: DiveClassPlace;
  chapter: MockChapter;
} | null> {
  const staticMatch = getMockChapterById(chapterId);
  if (staticMatch) return staticMatch;

  await connection();
  await ensureCatalogSeeded();

  const [row] = await db
    .select()
    .from(chapters)
    .where(eq(chapters.id, chapterId))
    .limit(1);

  if (!row) return null;
  if (!options?.includeDrafts && row.statusTerbit !== "terbit") {
    return null;
  }

  const classId = normalizeClassId(row.levelId);
  const diveClass =
    DIVE_CLASSES.find((item) => item.id === classId) ?? DIVE_CLASSES[0];

  const chapter: MockChapter = {
    id: row.id,
    classId,
    sortOrder: row.sortOrder,
    title: row.title,
    themeKey: row.themeKey || "umum",
    characterName: row.characterName || row.animalName,
    animalName: row.animalName,
    animalKind: normalizeAnimalKind(row.animalKind),
    habitatNote: row.habitatNote,
    voiceText: row.voiceText,
    isFreeTrial: row.isFreeTrial,
    isLockedMock: !row.isFreeTrial,
    doneParts: 0,
    stickerLabel: row.stickerLabel || `Stiker ${row.animalName}`,
    publishStatus: normalizePublishStatus(row.statusTerbit),
    scriptVersion: row.versiNaskah ?? 1,
  };

  return { diveClass, chapter };
}
