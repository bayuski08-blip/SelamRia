import crypto from "node:crypto";
import { eq } from "drizzle-orm";
import {
  chapterReadinessChecks,
  chapters,
  db,
  intipLessons,
  jurnalEntries,
  mediaAssets,
  questions,
  utakAtikItems,
  utakAtikSets,
} from "@/db";

export interface ChapterReadinessStatus {
  hasIntip: boolean;
  hasUtakAtik: boolean;
  activeQuestionCount: number;
  backupQuestionCount: number;
  hasIllustration: boolean;
  hasAudio: boolean;
  hasJurnal: boolean;
  isReady: boolean;
}

/**
 * Computes readiness for every chapter in SQLite and upserts snapshots into
 * `chapter_readiness_checks` for the Admin 27-chapter dashboard (C2).
 */
export async function computeAndPersistAllChapterReadiness(): Promise<
  Map<string, ChapterReadinessStatus>
> {
  const [
    chapterRows,
    lessonRows,
    utakSetRows,
    utakItemRows,
    questionRows,
    assetRows,
    jurnalRows,
  ] = await Promise.all([
    db.select({ id: chapters.id }).from(chapters),
    db.select({ chapterId: intipLessons.chapterId }).from(intipLessons),
    db.select({ id: utakAtikSets.id, chapterId: utakAtikSets.chapterId }).from(utakAtikSets),
    db.select({ setId: utakAtikItems.setId }).from(utakAtikItems),
    db
      .select({
        chapterId: questions.chapterId,
        isBackup: questions.isBackup,
        isActive: questions.isActive,
      })
      .from(questions),
    db
      .select({
        chapterId: mediaAssets.chapterId,
        jenis: mediaAssets.jenis,
        status: mediaAssets.status,
      })
      .from(mediaAssets),
    db.select({ chapterId: jurnalEntries.chapterId }).from(jurnalEntries),
  ]);

  const lessonCountByCh = new Map<string, number>();
  for (const row of lessonRows) {
    lessonCountByCh.set(row.chapterId, (lessonCountByCh.get(row.chapterId) ?? 0) + 1);
  }

  const itemCountBySet = new Map<string, number>();
  for (const it of utakItemRows) {
    itemCountBySet.set(it.setId, (itemCountBySet.get(it.setId) ?? 0) + 1);
  }

  const utakReadyByCh = new Map<string, boolean>();
  for (const s of utakSetRows) {
    if ((itemCountBySet.get(s.id) ?? 0) >= 2) {
      utakReadyByCh.set(s.chapterId, true);
    }
  }

  const activeQByCh = new Map<string, number>();
  const backupQByCh = new Map<string, number>();
  for (const q of questionRows) {
    if (q.isBackup) {
      backupQByCh.set(q.chapterId, (backupQByCh.get(q.chapterId) ?? 0) + 1);
    } else if (q.isActive !== false) {
      activeQByCh.set(q.chapterId, (activeQByCh.get(q.chapterId) ?? 0) + 1);
    }
  }

  const hasImgByCh = new Map<string, boolean>();
  const hasAudioByCh = new Map<string, boolean>();
  const hasDraftAssetByCh = new Map<string, boolean>();
  for (const ast of assetRows) {
    if (ast.status !== "final") {
      hasDraftAssetByCh.set(ast.chapterId, true);
      continue;
    }
    if (ast.jenis === "gambar") hasImgByCh.set(ast.chapterId, true);
    if (ast.jenis === "audio") hasAudioByCh.set(ast.chapterId, true);
  }

  const jurnalByCh = new Set(jurnalRows.map((j) => j.chapterId));
  const result = new Map<string, ChapterReadinessStatus>();
  const now = new Date();

  for (const ch of chapterRows) {
    const hasIntip = (lessonCountByCh.get(ch.id) ?? 0) >= 1;
    const hasUtakAtik = Boolean(utakReadyByCh.get(ch.id));
    const activeQuestionCount = activeQByCh.get(ch.id) ?? 0;
    const backupQuestionCount = backupQByCh.get(ch.id) ?? 0;
    const hasDraftAsset = Boolean(hasDraftAssetByCh.get(ch.id));
    const hasIllustration = !hasDraftAsset && Boolean(hasImgByCh.get(ch.id));
    const hasAudio = !hasDraftAsset && Boolean(hasAudioByCh.get(ch.id));
    const hasJurnal = jurnalByCh.has(ch.id);

    const isReady =
      hasIntip &&
      hasUtakAtik &&
      activeQuestionCount >= 6 &&
      backupQuestionCount >= 4 &&
      hasIllustration &&
      hasAudio &&
      hasJurnal;

    const status: ChapterReadinessStatus = {
      hasIntip,
      hasUtakAtik,
      activeQuestionCount,
      backupQuestionCount,
      hasIllustration,
      hasAudio,
      hasJurnal,
      isReady,
    };
    result.set(ch.id, status);

    await db
      .insert(chapterReadinessChecks)
      .values({
        id: `chk-${ch.id}`,
        chapterId: ch.id,
        ...status,
        checkedAt: now,
      })
      .onConflictDoUpdate({
        target: chapterReadinessChecks.chapterId,
        set: {
          ...status,
          checkedAt: now,
        },
      });
  }

  return result;
}

export async function recomputeSingleChapterReadiness(
  chapterId: string
): Promise<ChapterReadinessStatus> {
  const [lessonRows, utakSetRows, questionRows, assetRows, jurnalRows] =
    await Promise.all([
      db
        .select({ id: intipLessons.id })
        .from(intipLessons)
        .where(eq(intipLessons.chapterId, chapterId)),
      db
        .select({ id: utakAtikSets.id })
        .from(utakAtikSets)
        .where(eq(utakAtikSets.chapterId, chapterId))
        .limit(1),
      db
        .select({
          isBackup: questions.isBackup,
          isActive: questions.isActive,
        })
        .from(questions)
        .where(eq(questions.chapterId, chapterId)),
      db
        .select({
          jenis: mediaAssets.jenis,
          status: mediaAssets.status,
        })
        .from(mediaAssets)
        .where(eq(mediaAssets.chapterId, chapterId)),
      db
        .select({ id: jurnalEntries.id })
        .from(jurnalEntries)
        .where(eq(jurnalEntries.chapterId, chapterId))
        .limit(1),
    ]);

  let hasUtakAtik = false;
  if (utakSetRows[0]) {
    const items = await db
      .select({ id: utakAtikItems.id })
      .from(utakAtikItems)
      .where(eq(utakAtikItems.setId, utakSetRows[0].id));
    hasUtakAtik = items.length >= 2;
  }

  const activeQuestionCount = questionRows.filter(
    (q) => !q.isBackup && q.isActive !== false
  ).length;
  const backupQuestionCount = questionRows.filter((q) => q.isBackup).length;
  const hasDraft = assetRows.some((a) => a.status !== "final");
  const hasIllustration =
    !hasDraft && assetRows.some((a) => a.jenis === "gambar" && a.status === "final");
  const hasAudio =
    !hasDraft && assetRows.some((a) => a.jenis === "audio" && a.status === "final");
  const hasIntip = lessonRows.length >= 1;
  const hasJurnal = jurnalRows.length >= 1;

  const status: ChapterReadinessStatus = {
    hasIntip,
    hasUtakAtik,
    activeQuestionCount,
    backupQuestionCount,
    hasIllustration,
    hasAudio,
    hasJurnal,
    isReady:
      hasIntip &&
      hasUtakAtik &&
      activeQuestionCount >= 6 &&
      backupQuestionCount >= 4 &&
      hasIllustration &&
      hasAudio &&
      hasJurnal,
  };

  const now = new Date();
  await db
    .insert(chapterReadinessChecks)
    .values({
      id: `chk-${chapterId}-${crypto.randomBytes(2).toString("hex")}`,
      chapterId,
      ...status,
      checkedAt: now,
    })
    .onConflictDoUpdate({
      target: chapterReadinessChecks.chapterId,
      set: {
        ...status,
        checkedAt: now,
      },
    });

  return status;
}
