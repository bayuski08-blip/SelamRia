"use client";

import { useSyncExternalStore } from "react";
import {
  ANIMAL_AVATARS,
  getAllMockChapters,
  type ChapterPartKind,
  type DiveClassId,
  type MockChapter,
} from "@/data/dive-map";

const STORAGE_KEY = "selamria.diveState.v1";
const CHANGE_EVENT = "selamria:dive-state-change";
const PART_ORDER: ChapterPartKind[] = ["intip", "utak-atik", "bantu", "jurnal"];

export interface BantuChapterProgress {
  currentIndex: number;
  solvedIds: string[];
  completed: boolean;
}

export interface DiveLocalState {
  avatarId: string;
  classId: DiveClassId;
  soundOn: boolean;
  reducedMotion: boolean;
  familyAccessActive: boolean;
  selectedPartByChapter: Record<string, ChapterPartKind>;
  completedPartsByChapter: Record<string, ChapterPartKind[]>;
  bantuProgressByChapter: Record<string, BantuChapterProgress>;
}

function buildDefaultCompletedMap(): Record<string, ChapterPartKind[]> {
  const map: Record<string, ChapterPartKind[]> = {};
  for (const ch of getAllMockChapters()) {
    map[ch.id] = PART_ORDER.slice(0, Math.max(0, Math.min(4, ch.doneParts)));
  }
  return map;
}

const DEFAULT_STATE: DiveLocalState = {
  avatarId: ANIMAL_AVATARS[0].id,
  classId: "paud",
  soundOn: true,
  reducedMotion: false,
  familyAccessActive: false,
  selectedPartByChapter: {},
  completedPartsByChapter: buildDefaultCompletedMap(),
  bantuProgressByChapter: {},
};

let cachedRaw: string | null = null;
let cachedSnapshot: DiveLocalState = DEFAULT_STATE;

function prefersOsReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function readSnapshot(): DiveLocalState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const osReduced = prefersOsReducedMotion();
      if (cachedRaw === null && cachedSnapshot.reducedMotion === osReduced) {
        return cachedSnapshot;
      }
      cachedRaw = null;
      cachedSnapshot = { ...DEFAULT_STATE, reducedMotion: osReduced };
      return cachedSnapshot;
    }
    if (raw === cachedRaw) {
      return cachedSnapshot;
    }
    const parsed = JSON.parse(raw) as Partial<DiveLocalState>;
    const normalized: DiveLocalState = {
      avatarId:
        typeof parsed.avatarId === "string" &&
        ANIMAL_AVATARS.some((a) => a.id === parsed.avatarId)
          ? parsed.avatarId
          : DEFAULT_STATE.avatarId,
      classId:
        parsed.classId === "paud" ||
        parsed.classId === "tka" ||
        parsed.classId === "tkb"
          ? parsed.classId
          : DEFAULT_STATE.classId,
      soundOn:
        typeof parsed.soundOn === "boolean"
          ? parsed.soundOn
          : DEFAULT_STATE.soundOn,
      reducedMotion:
        typeof parsed.reducedMotion === "boolean"
          ? parsed.reducedMotion
          : DEFAULT_STATE.reducedMotion,
      familyAccessActive:
        typeof parsed.familyAccessActive === "boolean"
          ? parsed.familyAccessActive
          : DEFAULT_STATE.familyAccessActive,
      selectedPartByChapter:
        parsed.selectedPartByChapter &&
        typeof parsed.selectedPartByChapter === "object"
          ? parsed.selectedPartByChapter
          : DEFAULT_STATE.selectedPartByChapter,
      completedPartsByChapter:
        parsed.completedPartsByChapter &&
        typeof parsed.completedPartsByChapter === "object"
          ? {
              ...DEFAULT_STATE.completedPartsByChapter,
              ...parsed.completedPartsByChapter,
            }
          : DEFAULT_STATE.completedPartsByChapter,
      bantuProgressByChapter:
        parsed.bantuProgressByChapter &&
        typeof parsed.bantuProgressByChapter === "object"
          ? parsed.bantuProgressByChapter
          : DEFAULT_STATE.bantuProgressByChapter,
    };
    cachedRaw = raw;
    cachedSnapshot = normalized;
    return cachedSnapshot;
  } catch {
    return DEFAULT_STATE;
  }
}

function writeState(next: DiveLocalState): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(next);
    cachedRaw = raw;
    cachedSnapshot = next;
    document.documentElement.dataset.reducedMotion = next.reducedMotion
      ? "true"
      : "false";
    window.localStorage.setItem(STORAGE_KEY, raw);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Ignore storage quota/private-mode errors
  }
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) callback();
  };
  const onLocal = () => callback();
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onLocal);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onLocal);
  };
}

export function useDiveLocalState(): DiveLocalState {
  return useSyncExternalStore(
    subscribe,
    readSnapshot,
    () => DEFAULT_STATE
  );
}

function syncParentSettingsInBackground(patch: {
  reducedMotion?: boolean;
  soundEnabled?: boolean;
  selectedLevelId?: DiveClassId;
  selectedAvatarId?: string;
}): void {
  if (typeof window === "undefined") return;
  void fetch("/api/parent/settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  }).catch(() => {
    // Keep local storage fallback intact offline
  });
}

export function setLocalAvatar(avatarId: string): void {
  const current = readSnapshot();
  writeState({ ...current, avatarId });
  syncParentSettingsInBackground({ selectedAvatarId: avatarId });
}

export function setLocalClass(classId: DiveClassId): void {
  const current = readSnapshot();
  writeState({ ...current, classId });
  syncParentSettingsInBackground({ selectedLevelId: classId });
}

export function setLocalSoundOn(soundOn: boolean): void {
  const current = readSnapshot();
  writeState({ ...current, soundOn });
  syncParentSettingsInBackground({ soundEnabled: soundOn });
}

export function setLocalReducedMotion(reducedMotion: boolean): void {
  const current = readSnapshot();
  writeState({ ...current, reducedMotion });
  syncParentSettingsInBackground({ reducedMotion });
}

export function setLocalFamilyAccessActive(familyAccessActive: boolean): void {
  const current = readSnapshot();
  writeState({ ...current, familyAccessActive });
}

export function setLocalChapterSelectedPart(
  chapterId: string,
  part: ChapterPartKind
): void {
  const current = readSnapshot();
  writeState({
    ...current,
    selectedPartByChapter: {
      ...current.selectedPartByChapter,
      [chapterId]: part,
    },
  });
}

export function markChapterPartDone(
  chapterId: string,
  part: ChapterPartKind
): void {
  const current = readSnapshot();
  const existing = current.completedPartsByChapter[chapterId] ?? [];
  if (existing.includes(part)) return;
  writeState({
    ...current,
    completedPartsByChapter: {
      ...current.completedPartsByChapter,
      [chapterId]: [...existing, part],
    },
  });
}

export function markChapterCompleted(chapterId: string): void {
  const current = readSnapshot();
  writeState({
    ...current,
    completedPartsByChapter: {
      ...current.completedPartsByChapter,
      [chapterId]: [...PART_ORDER],
    },
  });
}

export function saveBantuChapterProgress(
  chapterId: string,
  progress: BantuChapterProgress
): void {
  const current = readSnapshot();
  writeState({
    ...current,
    bantuProgressByChapter: {
      ...current.bantuProgressByChapter,
      [chapterId]: progress,
    },
  });
}

export function resetBantuChapterProgress(chapterId: string): void {
  const current = readSnapshot();
  const nextMap = { ...current.bantuProgressByChapter };
  delete nextMap[chapterId];
  writeState({
    ...current,
    bantuProgressByChapter: nextMap,
  });
}

export function resetLocalDiveProgress(): void {
  writeState({
    ...DEFAULT_STATE,
    completedPartsByChapter: buildDefaultCompletedMap(),
    bantuProgressByChapter: {},
  });
}

export function applyProgressToChapters(
  chapters: MockChapter[],
  completedMap: Record<string, ChapterPartKind[]>,
  familyAccessActive = false
): MockChapter[] {
  return chapters.map((ch) => {
    const parts = completedMap[ch.id];
    const doneParts = parts ? parts.length : ch.doneParts;
    const stickerLabel =
      doneParts >= 4
        ? ch.stickerLabel ?? `Stiker ${ch.animalName}`
        : null;
    return {
      ...ch,
      isLockedMock: familyAccessActive ? false : ch.isLockedMock,
      doneParts,
      stickerLabel,
    };
  });
}
