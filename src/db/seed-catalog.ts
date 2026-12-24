import { asc, eq } from "drizzle-orm";
import {
  CHAPTER_OBJECTS,
  DIVE_CLASSES,
  getAllMockChapters,
} from "@/data/dive-map";
import { getIntipSlidesForChapter } from "@/data/intip-lessons";
import { getBantuQuestionsForChapter } from "@/data/bantu-questions";
import { getJurnalEntryForChapter } from "@/data/jurnal-entries";
import { getUtakAtikConfigForChapter } from "@/data/utak-atik-sandbox";
import { PARENT_PLANS } from "@/data/parent-area";
import { ACTIVITY_SHEETS } from "@/data/activity-sheets";
import { ADMIN_ROLE_PROFILES } from "@/data/admin-mock";
import { LEGAL_DOCUMENTS } from "@/data/legal-documents";
import {
  accessCodes,
  accessGrants,
  activitySheets,
  adminAuditLogs,
  adminUsers,
  chapterParts,
  chapterReadinessChecks,
  chapters,
  db,
  intipLessons,
  jurnalEntries,
  legalDocuments,
  levels,
  mediaAssets,
  orders,
  parents,
  plans,
  questionOptions,
  questions,
  utakAtikItems,
  utakAtikSets,
} from "@/db";
import { hashAccessCode } from "@/lib/access-grant";
import { hashAdminPassword } from "@/lib/admin-password";
import { computeAndPersistAllChapterReadiness } from "@/lib/chapter-readiness";

let seededPromise: Promise<void> | null = null;

/**
 * Ensures the 3 curriculum levels, 18 chapters, and 72 chapter parts exist in SQLite.
 * Idempotent: safe to call before catalog queries.
 */
export async function ensureCatalogSeeded(): Promise<void> {
  if (!seededPromise) {
    seededPromise = runCatalogSeed().catch((err) => {
      seededPromise = null;
      throw err;
    });
  }
  return seededPromise;
}

export async function runCatalogSeed(): Promise<void> {
  const existingLevels = await db
    .select({ id: levels.id })
    .from(levels)
    .orderBy(asc(levels.sortOrder));

  if (existingLevels.length >= 3) {
    const existingChapters = await db.select({ id: chapters.id }).from(chapters);
    const existingLessons = await db
      .select({ id: intipLessons.id })
      .from(intipLessons);
    const existingQuestions = await db
      .select({ id: questions.id })
      .from(questions);
    const existingJurnal = await db
      .select({ id: jurnalEntries.id })
      .from(jurnalEntries);
    const existingPlans = await db.select({ id: plans.id }).from(plans);
    const existingSheets = await db
      .select({ id: activitySheets.id })
      .from(activitySheets);
    const existingAdmins = await db
      .select({ id: adminUsers.id, username: adminUsers.username })
      .from(adminUsers);
    const existingLegal = await db
      .select({ id: legalDocuments.id })
      .from(legalDocuments);
    const existingMedia = await db
      .select({ id: mediaAssets.id })
      .from(mediaAssets);
    const existingUtakSets = await db
      .select({ id: utakAtikSets.id })
      .from(utakAtikSets);
    const existingReadiness = await db
      .select({ id: chapterReadinessChecks.id })
      .from(chapterReadinessChecks);
    const existingDemoViny = await db
      .select({ id: parents.id, username: parents.username })
      .from(parents)
      .where(eq(parents.email, "vinykusbinawati26@gmail.com"))
      .limit(1);
    if (
      existingChapters.length >= 27 &&
      existingLessons.length >= 81 &&
      existingQuestions.length >= 270 &&
      existingJurnal.length >= 27 &&
      existingUtakSets.length >= 27 &&
      existingReadiness.length >= 27 &&
      existingPlans.length >= 4 &&
      existingSheets.length >= 6 &&
      existingAdmins.length >= 3 &&
      existingAdmins.every((a) => Boolean(a.username)) &&
      existingLegal.length >= 4 &&
      existingMedia.length >= 54 &&
      existingDemoViny.length >= 1 &&
      Boolean(existingDemoViny[0]?.username)
    ) {
      return;
    }
  }

  for (let i = 0; i < DIVE_CLASSES.length; i += 1) {
    const cls = DIVE_CLASSES[i];
    await db
      .insert(levels)
      .values({
        id: cls.id,
        name: cls.levelName,
        ageGroup: cls.ageGroup,
        ageRange: cls.ageRange,
        placeTitle: cls.placeTitle,
        placeSummary: cls.placeSummary,
        depthLabel: cls.depthLabel,
        sceneTheme: cls.sceneTheme,
        voiceText: cls.voiceText,
        sortOrder: i + 1,
      })
      .onConflictDoNothing();
  }

  const allChapters = getAllMockChapters();
  for (const ch of allChapters) {
    await db
      .insert(chapters)
      .values({
        id: ch.id,
        levelId: ch.classId,
        title: ch.title,
        themeKey: ch.themeKey,
        characterName: ch.characterName,
        animalName: ch.animalName,
        animalKind: ch.animalKind,
        habitatNote: ch.habitatNote,
        voiceText: ch.voiceText,
        stickerLabel: ch.stickerLabel ?? `Stiker ${ch.animalName}`,
        isFreeTrial: ch.isFreeTrial,
        sortOrder: ch.sortOrder,
      })
      .onConflictDoNothing();

    // Ensure Plan 3 themeKey/characterName exist on previously seeded 18 chapters
    await db
      .update(chapters)
      .set({
        themeKey: ch.themeKey,
        characterName: ch.characterName,
      })
      .where(eq(chapters.id, ch.id));

    for (let pIdx = 0; pIdx < CHAPTER_OBJECTS.length; pIdx += 1) {
      const part = CHAPTER_OBJECTS[pIdx];
      const audioUrl =
        part.kind === "intip"
          ? `/api/audio/intip/${ch.id}-slide-1`
          : part.kind === "bantu"
          ? `/api/audio/bantu/${ch.id}-q1`
          : null;
      await db
        .insert(chapterParts)
        .values({
          id: `${ch.id}:${part.kind}`,
          chapterId: ch.id,
          kind: part.kind,
          title: part.title,
          objectName: part.objectName,
          subtitle: part.subtitle,
          audioUrl,
          voiceText: part.voiceText,
          sortOrder: pIdx + 1,
        })
        .onConflictDoNothing();
    }

    const slides = getIntipSlidesForChapter(ch);
    for (let sIdx = 0; sIdx < slides.length; sIdx += 1) {
      const slide = slides[sIdx];
      await db
        .insert(intipLessons)
        .values({
          id: slide.id,
          chapterId: ch.id,
          sortOrder: sIdx + 1,
          settingKey: slide.settingKey,
          title: slide.title,
          shortLine: slide.shortLine,
          narration: slide.narration,
          audioUrl: `/api/audio/intip/${slide.id}`,
          badge: slide.badge,
          animalKind: slide.animalKind,
          accentColor: slide.accentColor,
          backdropGradient: slide.backdropGradient,
        })
        .onConflictDoNothing();
    }

    // Seed chapter-specific Utak-atik grouping sandbox (Plan 3 A4)
    const utakCfg = getUtakAtikConfigForChapter(ch);
    const utakSetId = `utak-${ch.id}`;
    await db
      .insert(utakAtikSets)
      .values({
        id: utakSetId,
        chapterId: ch.id,
        introNarration: utakCfg.introNarration,
        shortPrompt: utakCfg.shortPrompt,
        zonesJson: JSON.stringify(utakCfg.zones),
      })
      .onConflictDoNothing();

    const existingSetItems = await db
      .select({ id: utakAtikItems.id })
      .from(utakAtikItems)
      .where(eq(utakAtikItems.setId, utakSetId));
    if (existingSetItems.length === 0) {
      for (let uIdx = 0; uIdx < utakCfg.items.length; uIdx += 1) {
        const item = utakCfg.items[uIdx];
        await db
          .insert(utakAtikItems)
          .values({
            id: item.id,
            setId: utakSetId,
            label: item.label,
            kind: item.kind,
            colorTag: item.colorTag,
            groupLabel: item.colorTag,
            sizeScale: String(item.sizeScale),
            pitchOffset: item.pitchOffset,
            voiceReaction: item.voiceReaction,
            initialZoneId: item.initialZoneId,
            sortOrder: uIdx + 1,
          })
          .onConflictDoNothing();
      }
    }

    const bantuList = getBantuQuestionsForChapter(ch);
    for (const q of bantuList) {
      const mappedOrderIds = q.targetOrderIds?.map((oid) => `${q.id}:${oid}`);
      const [existingQ] = await db
        .select({ id: questions.id, topic: questions.topic })
        .from(questions)
        .where(eq(questions.id, q.id))
        .limit(1);

      if (!existingQ) {
        await db
          .insert(questions)
          .values({
            id: q.id,
            chapterId: ch.id,
            sortOrder: q.sortOrder,
            type: q.type,
            topic: q.topic,
            difficulty: q.difficulty,
            isActive: q.isActive,
            isBackup: q.isBackup,
            variantGroup: q.variantGroup,
            helpedAnimal: q.helpedAnimal,
            helpedAnimalName: q.helpedAnimalName,
            shortPrompt: q.shortPrompt,
            voicePrompt: q.voicePrompt,
            promptAudioUrl: `/api/audio/bantu/${q.id}`,
            praiseFeedback: q.praiseFeedback,
            gentleRetryFeedback: q.gentleRetryFeedback,
            targetCount: q.targetCount ?? null,
            targetSyllablesJson: q.targetSyllables
              ? JSON.stringify(q.targetSyllables)
              : null,
            targetOrderIdsJson: mappedOrderIds
              ? JSON.stringify(mappedOrderIds)
              : null,
          })
          .onConflictDoNothing();

        for (let oIdx = 0; oIdx < q.options.length; oIdx += 1) {
          const opt = q.options[oIdx];
          await db
            .insert(questionOptions)
            .values({
              id: `${q.id}:${opt.id}`,
              questionId: q.id,
              label: opt.label,
              animalKind: opt.animalKind,
              imageUrl: null,
              sizeScale: opt.sizeScale ? String(opt.sizeScale) : null,
              syllable: opt.syllable ?? null,
              sortOrder: oIdx + 1,
              isCorrect: opt.isCorrect,
            })
            .onConflictDoNothing();
        }
      } else if (!existingQ.topic) {
        // Backfill Plan 3 metadata + varied chapter-specific question copy onto pre-Plan-3 rows
        await db
          .update(questions)
          .set({
            type: q.type,
            topic: q.topic,
            difficulty: q.difficulty,
            isActive: q.isActive,
            isBackup: q.isBackup,
            variantGroup: q.variantGroup,
            helpedAnimal: q.helpedAnimal,
            helpedAnimalName: q.helpedAnimalName,
            shortPrompt: q.shortPrompt,
            voicePrompt: q.voicePrompt,
            praiseFeedback: q.praiseFeedback,
            gentleRetryFeedback: q.gentleRetryFeedback,
            targetCount: q.targetCount ?? null,
            targetSyllablesJson: q.targetSyllables
              ? JSON.stringify(q.targetSyllables)
              : null,
            targetOrderIdsJson: mappedOrderIds
              ? JSON.stringify(mappedOrderIds)
              : null,
          })
          .where(eq(questions.id, q.id));

        await db
          .delete(questionOptions)
          .where(eq(questionOptions.questionId, q.id));

        for (let oIdx = 0; oIdx < q.options.length; oIdx += 1) {
          const opt = q.options[oIdx];
          await db
            .insert(questionOptions)
            .values({
              id: `${q.id}:${opt.id}`,
              questionId: q.id,
              label: opt.label,
              animalKind: opt.animalKind,
              imageUrl: null,
              sizeScale: opt.sizeScale ? String(opt.sizeScale) : null,
              syllable: opt.syllable ?? null,
              sortOrder: oIdx + 1,
              isCorrect: opt.isCorrect,
            })
            .onConflictDoNothing();
        }
      }
    }

    const jurnal = getJurnalEntryForChapter(ch);
    await db
      .insert(jurnalEntries)
      .values({
        id: `jurnal-${ch.id}`,
        chapterId: ch.id,
        stickerTitle: jurnal.stickerTitle,
        stickerNote: jurnal.stickerNote,
        stickerVoice: jurnal.stickerVoice,
        animalKind: jurnal.animalKind,
        animalName: jurnal.animalName,
        animalMemory: jurnal.animalMemory,
        animalVoice: jurnal.animalVoice,
        animalAudioUrl: `/api/audio/jurnal/${ch.id}?kind=animal`,
        dumaPraiseTitle: jurnal.dumaPraiseTitle,
        dumaPraiseText: jurnal.dumaPraiseText,
        dumaPraiseVoice: jurnal.dumaPraiseVoice,
        praiseAudioUrl: `/api/audio/jurnal/${ch.id}?kind=praise`,
        accentColor: jurnal.accentColor,
        softBg: jurnal.softBg,
      })
      .onConflictDoNothing();
  }

  // Ensure the 4 family plans exist in SQLite (Coba, Bulanan, Semester, Tahunan)
  for (let pIdx = 0; pIdx < PARENT_PLANS.length; pIdx += 1) {
    const p = PARENT_PLANS[pIdx];
    await db
      .insert(plans)
      .values({
        id: p.id,
        name: p.name,
        durationDays: p.durationDays,
        durationLabel: p.durationLabel,
        priceIdr: p.priceIdr,
        priceLabel: p.priceLabel,
        coverageLabel: p.coverageLabel,
        badgeText: p.badgeText ?? null,
        highlightsJson: JSON.stringify(p.highlights),
        isFreeTrial: p.isFreeTrial,
        sortOrder: pIdx + 1,
      })
      .onConflictDoNothing();
  }

  // Ensure the 6 printable activity sheets exist in SQLite
  for (let sIdx = 0; sIdx < ACTIVITY_SHEETS.length; sIdx += 1) {
    const s = ACTIVITY_SHEETS[sIdx];
    await db
      .insert(activitySheets)
      .values({
        id: s.id,
        title: s.title,
        category: s.category,
        levelId: s.levelId,
        levelLabel: s.levelLabel,
        animalKind: s.animalKind,
        summary: s.summary,
        parentTip: s.parentTip,
        promptsJson: JSON.stringify(s.promptItems),
        downloadUrl: `/api/parent/activity-sheets/${s.id}/download`,
        printUrl: `/orang-tua/lembar-aktivitas/${s.id}`,
        sortOrder: sIdx + 1,
      })
      .onConflictDoNothing();
  }

  // Ensure existing seeded intip/bantu/jurnal chapter_parts have audioUrl populated
  const allParts = await db.select().from(chapterParts);
  for (const part of allParts) {
    if (part.kind === "intip" && !part.audioUrl) {
      await db
        .update(chapterParts)
        .set({ audioUrl: `/api/audio/intip/${part.chapterId}-1` })
        .where(eq(chapterParts.id, part.id));
    }
    if (part.kind === "bantu" && !part.audioUrl) {
      await db
        .update(chapterParts)
        .set({ audioUrl: `/api/audio/bantu/${part.chapterId}-q1` })
        .where(eq(chapterParts.id, part.id));
    }
    if (part.kind === "jurnal" && !part.audioUrl) {
      await db
        .update(chapterParts)
        .set({ audioUrl: `/api/audio/jurnal/${part.chapterId}?kind=praise` })
        .where(eq(chapterParts.id, part.id));
    }
  }

  // Ensure the 3 admin staff roles exist in SQLite (Pemilik, Editor Materi, Dukungan)
  const defaultPasswords: Record<string, string> = {
    pemilik: process.env.ADMIN_SEED_PASSWORD_PEMILIK ?? "T34m1tb4l1!",
    editor_materi:
      process.env.ADMIN_SEED_PASSWORD_EDITOR ?? "selamria-editor-2026",
    dukungan:
      process.env.ADMIN_SEED_PASSWORD_DUKUNGAN ?? "selamria-dukungan-2026",
  };
  const defaultUsernames: Record<string, string> = {
    pemilik: "bayust",
    editor_materi: "raka.editor",
    dukungan: "sinta.dukungan",
  };

  for (const profile of Object.values(ADMIN_ROLE_PROFILES)) {
    const username = defaultUsernames[profile.role] ?? profile.id;
    await db
      .insert(adminUsers)
      .values({
        id: profile.id,
        username,
        name: profile.name,
        email: profile.email,
        role: profile.role,
        passwordHash: hashAdminPassword(defaultPasswords[profile.role]),
        isActive: true,
      })
      .onConflictDoNothing();

    await db
      .update(adminUsers)
      .set({
        username,
        name: profile.name,
        email: profile.email,
      })
      .where(eq(adminUsers.id, profile.id));
  }

  // Ensure the 4 versioned legal documents exist in SQLite
  for (const doc of LEGAL_DOCUMENTS) {
    const bodyMd = [
      `# ${doc.title}`,
      "",
      doc.summary,
      "",
      ...doc.sections.flatMap((sec) => [
        `## ${sec.heading}`,
        sec.body,
        ...(sec.bullets?.map((b) => `- ${b}`) ?? []),
        "",
      ]),
      doc.disclaimerNote ?? "",
    ]
      .filter(Boolean)
      .join("\n");

    await db
      .insert(legalDocuments)
      .values({
        id: doc.id,
        slug: doc.slug,
        title: doc.title,
        version: doc.version,
        bodyMarkdown: bodyMd,
        effectiveAt: new Date(doc.effectiveDateIso),
        status: "berlaku",
      })
      .onConflictDoNothing();
  }

  // Ensure initial media asset metadata exists for all 18 chapters (audio + illustration)
  const seededChapters = await db.select().from(chapters);
  for (const ch of seededChapters) {
    await db
      .insert(mediaAssets)
      .values({
        id: `ast-${ch.id}-audio-intip`,
        chapterId: ch.id,
        jenis: "audio",
        bagian: "intip",
        kunci: `${ch.id}-intip-narasi`,
        url: `/api/audio/intip/${ch.id}-1`,
        durasiMs: 3200,
        ukuranBytes: 24576,
        checksum: `sha256-${ch.id}-audio-v1`,
        status: "final",
        versi: 1,
        uploadedByAdminId: ADMIN_ROLE_PROFILES.editor_materi.id,
      })
      .onConflictDoNothing();

    await db
      .insert(mediaAssets)
      .values({
        id: `ast-${ch.id}-gambar-utama`,
        chapterId: ch.id,
        jenis: "gambar",
        bagian: "umum",
        kunci: `${ch.id}-ilustrasi-natural`,
        url: `/bab/${ch.id}`,
        durasiMs: null,
        ukuranBytes: 18400,
        checksum: `sha256-${ch.id}-svg-v1`,
        status: "final",
        versi: 1,
        uploadedByAdminId: ADMIN_ROLE_PROFILES.editor_materi.id,
      })
      .onConflictDoNothing();
  }

  await db
    .insert(adminAuditLogs)
    .values({
      id: "aud-seed-init",
      adminUserId: ADMIN_ROLE_PROFILES.pemilik.id,
      actorName: ADMIN_ROLE_PROFILES.pemilik.name,
      actorRole: ADMIN_ROLE_PROFILES.pemilik.role,
      action: "Inisialisasi akun tim admin & audit sistem tanpa data pribadi anak",
      targetType: "system",
      targetId: "selamria-admin",
      detailsJson: JSON.stringify({ rolesSeeded: ["pemilik", "editor_materi", "dukungan"] }),
    })
    .onConflictDoNothing();

  // Ensure the full-demo parent account exists (username: viny, email: vinykusbinawati26@gmail.com)
  const demoParentEmail = "vinykusbinawati26@gmail.com";
  const demoParentUsername = "viny";
  const demoAccessCode = "SLR-VINY-2026";
  const [existingDemoParent] = await db
    .select()
    .from(parents)
    .where(eq(parents.email, demoParentEmail))
    .limit(1);

  if (!existingDemoParent) {
    const now = new Date();
    const demoParentId = "par-demo-viny";
    const demoOrderId = "ord-demo-viny";
    const demoGrantId = "grant-demo-viny";
    const demoEndsAt = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

    await db
      .insert(parents)
      .values({
        id: demoParentId,
        username: demoParentUsername,
        email: demoParentEmail,
        createdAt: now,
      })
      .onConflictDoNothing();

    await db
      .insert(orders)
      .values({
        id: demoOrderId,
        parentId: demoParentId,
        planId: "tahunan",
        midtransOrderId: "SLR-DEMO-VINY",
        paymentChannel: "Aktivasi Demo Penuh",
        status: "lunas",
        amountIdr: 0,
        paymentMode: "demo_penuh",
        supportNotesJson: JSON.stringify([
          "Akun orang tua full demo (@viny) — seluruh 18 bab terbuka 365 hari.",
        ]),
        paidAt: now,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoNothing();

    await db
      .insert(accessGrants)
      .values({
        id: demoGrantId,
        parentId: demoParentId,
        orderId: demoOrderId,
        startsAt: now,
        endsAt: demoEndsAt,
        status: "aktif",
      })
      .onConflictDoNothing();

    await db
      .insert(accessCodes)
      .values({
        id: "code-demo-viny",
        parentId: demoParentId,
        orderId: demoOrderId,
        codeHash: hashAccessCode(demoAccessCode),
        codeHint: "SLR-VI••••",
        createdAt: now,
      })
      .onConflictDoNothing();
  } else if (!existingDemoParent.username) {
    await db
      .update(parents)
      .set({ username: demoParentUsername })
      .where(eq(parents.id, existingDemoParent.id));
  }

  // Recompute readiness snapshot across all 27 chapters (Plan 3 C2)
  await computeAndPersistAllChapterReadiness();
}
