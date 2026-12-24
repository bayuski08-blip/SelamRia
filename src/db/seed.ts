import { count } from "drizzle-orm";
import {
  activitySheets,
  adminAuditLogs,
  adminUsers,
  chapterParts,
  chapters,
  db,
  intipLessons,
  jurnalEntries,
  legalDocuments,
  levels,
  mediaAssets,
  plans,
  questionOptions,
  questions,
} from "./index";
import { runCatalogSeed } from "./seed-catalog";

async function main() {
  await runCatalogSeed();

  const [levelCount] = await db.select({ value: count() }).from(levels);
  const [chapterCount] = await db.select({ value: count() }).from(chapters);
  const [partCount] = await db.select({ value: count() }).from(chapterParts);
  const [intipCount] = await db.select({ value: count() }).from(intipLessons);
  const [questionCount] = await db.select({ value: count() }).from(questions);
  const [optionCount] = await db
    .select({ value: count() })
    .from(questionOptions);
  const [jurnalCount] = await db.select({ value: count() }).from(jurnalEntries);
  const [planCount] = await db.select({ value: count() }).from(plans);
  const [sheetCount] = await db.select({ value: count() }).from(activitySheets);
  const [adminCount] = await db.select({ value: count() }).from(adminUsers);
  const [auditCount] = await db.select({ value: count() }).from(adminAuditLogs);
  const [legalCount] = await db.select({ value: count() }).from(legalDocuments);
  const [mediaCount] = await db.select({ value: count() }).from(mediaAssets);

  console.log(
    `Seed selesai: ${levelCount.value} jenjang, ${chapterCount.value} bab, ${partCount.value} bagian bab, ${intipCount.value} materi Intip, ${questionCount.value} soal Bantu (${optionCount.value} opsi), ${jurnalCount.value} entri Jurnal, ${planCount.value} paket keluarga, ${sheetCount.value} lembar aktivitas, ${adminCount.value} akun admin, ${legalCount.value} dokumen legal, ${mediaCount.value} aset media, ${auditCount.value} log audit.`
  );
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed gagal:", err);
    process.exit(1);
  });
