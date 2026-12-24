import crypto from "node:crypto";
import { NextResponse, connection } from "next/server";
import { asc, eq } from "drizzle-orm";
import {
  chapterParts,
  chapters,
  db,
  intipLessons,
  jurnalEntries,
  levels,
  questions,
  utakAtikItems,
  utakAtikSets,
} from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import { recordAdminAudit, requireAdminRoles } from "@/lib/admin-auth";
import {
  computeAndPersistAllChapterReadiness,
  recomputeSingleChapterReadiness,
} from "@/lib/chapter-readiness";

export async function GET(req: Request) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik", "editor_materi"], req);
    if (!auth.ok) return auth.response;

    await ensureCatalogSeeded();
    const readinessMap = await computeAndPersistAllChapterReadiness();

    const levelRows = await db
      .select()
      .from(levels)
      .orderBy(asc(levels.sortOrder));
    const chapterRows = await db
      .select()
      .from(chapters)
      .orderBy(asc(chapters.levelId), asc(chapters.sortOrder));
    const lessonRows = await db
      .select({ id: intipLessons.id, chapterId: intipLessons.chapterId })
      .from(intipLessons);
    const questionRows = await db
      .select({
        id: questions.id,
        chapterId: questions.chapterId,
        isBackup: questions.isBackup,
      })
      .from(questions);

    const lessonCountByChapter = new Map<string, number>();
    for (const l of lessonRows) {
      lessonCountByChapter.set(
        l.chapterId,
        (lessonCountByChapter.get(l.chapterId) ?? 0) + 1
      );
    }

    const questionCountByChapter = new Map<string, number>();
    for (const q of questionRows) {
      questionCountByChapter.set(
        q.chapterId,
        (questionCountByChapter.get(q.chapterId) ?? 0) + 1
      );
    }

    return NextResponse.json({
      levels: levelRows.map((lvl) => ({
        id: lvl.id,
        name: lvl.name,
        ageGroup: lvl.ageGroup,
        ageRange: lvl.ageRange,
        placeTitle: lvl.placeTitle,
        sortOrder: lvl.sortOrder,
      })),
      chapters: chapterRows.map((ch) => {
        const readiness = readinessMap.get(ch.id) ?? {
          hasIntip: false,
          hasUtakAtik: false,
          activeQuestionCount: 0,
          backupQuestionCount: 0,
          hasIllustration: false,
          hasAudio: false,
          hasJurnal: false,
          isReady: false,
        };
        return {
          id: ch.id,
          levelId: ch.levelId,
          title: ch.title,
          themeKey: ch.themeKey,
          characterName: ch.characterName,
          animalName: ch.animalName,
          animalKind: ch.animalKind,
          habitatNote: ch.habitatNote,
          voiceText: ch.voiceText,
          stickerLabel: ch.stickerLabel,
          isFreeTrial: ch.isFreeTrial,
          sortOrder: ch.sortOrder,
          statusTerbit: ch.statusTerbit,
          versiNaskah: ch.versiNaskah,
          intipSlideCount: lessonCountByChapter.get(ch.id) ?? 0,
          bantuQuestionCount: questionCountByChapter.get(ch.id) ?? 0,
          activeQuestionCount: readiness.activeQuestionCount,
          backupQuestionCount: readiness.backupQuestionCount,
          readiness,
        };
      }),
    });
  } catch (err) {
    console.error("GET /api/admin/chapters error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar bab materi." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik", "editor_materi"], req);
    if (!auth.ok) return auth.response;

    const body = (await req.json().catch(() => ({}))) as {
      id?: unknown;
      levelId?: unknown;
      title?: unknown;
      themeKey?: unknown;
      characterName?: unknown;
      animalName?: unknown;
      animalKind?: unknown;
      habitatNote?: unknown;
      voiceText?: unknown;
      stickerLabel?: unknown;
      isFreeTrial?: unknown;
    };

    const levelId = typeof body.levelId === "string" ? body.levelId.trim() : "";
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const animalName =
      typeof body.animalName === "string" ? body.animalName.trim() : "";
    const themeKey =
      typeof body.themeKey === "string" && body.themeKey.trim()
        ? body.themeKey.trim()
        : null;
    const characterName =
      typeof body.characterName === "string" && body.characterName.trim()
        ? body.characterName.trim()
        : animalName;
    const animalKind =
      typeof body.animalKind === "string" && body.animalKind.trim()
        ? body.animalKind.trim()
        : "ikan";

    if (!levelId || !title || !animalName) {
      return NextResponse.json(
        { error: "levelId, title, dan animalName wajib diisi." },
        { status: 400 }
      );
    }

    const [levelRow] = await db
      .select({ id: levels.id })
      .from(levels)
      .where(eq(levels.id, levelId))
      .limit(1);

    if (!levelRow) {
      return NextResponse.json(
        { error: "Jenjang tidak ditemukan." },
        { status: 404 }
      );
    }

    const existingInLevel = await db
      .select({ id: chapters.id, sortOrder: chapters.sortOrder })
      .from(chapters)
      .where(eq(chapters.levelId, levelId));

    const maxSort = existingInLevel.reduce(
      (max, c) => (c.sortOrder > max ? c.sortOrder : max),
      0
    );

    const slugBase = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32);
    const chapterId =
      typeof body.id === "string" && body.id.trim()
        ? body.id.trim()
        : `${levelId}-${slugBase || "bab"}-${crypto.randomBytes(2).toString("hex")}`;

    const habitatNote =
      typeof body.habitatNote === "string" && body.habitatNote.trim()
        ? body.habitatNote.trim()
        : `Petualangan laut lembut bersama ${animalName}.`;
    const voiceText =
      typeof body.voiceText === "string" && body.voiceText.trim()
        ? body.voiceText.trim()
        : `Yuk kenalan dengan ${animalName} di ${title}!`;
    const stickerLabel =
      typeof body.stickerLabel === "string" && body.stickerLabel.trim()
        ? body.stickerLabel.trim()
        : `Sahabat ${animalName}`;
    const isFreeTrial = Boolean(body.isFreeTrial);

    db.transaction((tx) => {
      tx.insert(chapters)
        .values({
          id: chapterId,
          levelId,
          title,
          themeKey: themeKey ?? chapterId,
          characterName,
          animalName,
          animalKind,
          habitatNote,
          voiceText,
          stickerLabel,
          isFreeTrial,
          statusTerbit: "draf",
          sortOrder: maxSort + 1,
        })
        .run();

      const utakSetId = `utak-${chapterId}`;
      tx.insert(utakAtikSets)
        .values({
          id: utakSetId,
          chapterId,
          introNarration: `Ayo bermain bebas bersama ${animalName} di ${habitatNote}!`,
          shortPrompt: `Sentuh dan kelompokkan teman laut bersama ${animalName}.`,
          zonesJson: JSON.stringify([
            {
              id: "zone-a",
              title: "Kelompok Kiri",
              hint: "Area pertama",
              bgGradient: "linear-gradient(180deg, #FFFFFF 0%, #CBEBF6 100%)",
              borderColor: "#0E7C9B",
            },
            {
              id: "zone-b",
              title: "Kelompok Kanan",
              hint: "Area kedua",
              bgGradient: "linear-gradient(180deg, #FFFDF4 0%, #FDE7C6 100%)",
              borderColor: "#F2A03D",
            },
          ]),
        })
        .run();

      tx.insert(utakAtikItems)
        .values([
          {
            id: `${chapterId}-toy-1`,
            setId: utakSetId,
            label: animalName,
            kind: animalKind,
            colorTag: "Tokoh Utama",
            groupLabel: "Tokoh Utama",
            sizeScale: "1",
            pitchOffset: 1,
            voiceReaction: `Halo! Aku ${animalName}!`,
            initialZoneId: "tray",
            sortOrder: 1,
          },
          {
            id: `${chapterId}-toy-2`,
            setId: utakSetId,
            label: "Bintang Laut",
            kind: "bintang-laut",
            colorTag: "Sahabat",
            groupLabel: "Sahabat",
            sizeScale: "0.95",
            pitchOffset: 2,
            voiceReaction: "Kilau! Aku Bintang Laut!",
            initialZoneId: "tray",
            sortOrder: 2,
          },
        ])
        .run();

      const defaultParts = [
        {
          kind: "intip",
          title: "Intip",
          objectName: "Teropong Gelembung",
          subtitle: `Lihat cerita singkat ${animalName}`,
          voiceText: `Yuk intip cerita ${animalName}!`,
          sortOrder: 1,
        },
        {
          kind: "utak-atik",
          title: "Utak-atik",
          objectName: "Kerang Pasir",
          subtitle: `Coba pelan-pelan bersama ${animalName}`,
          voiceText: `Ayo utak-atik bersama ${animalName}!`,
          sortOrder: 2,
        },
        {
          kind: "bantu",
          title: "Bantu",
          objectName: "Lentera Laut",
          subtitle: `Bantu ${animalName} dengan senang`,
          voiceText: `Mari bantu ${animalName}!`,
          sortOrder: 3,
        },
        {
          kind: "jurnal",
          title: "Jurnal",
          objectName: "Buku Kerang",
          subtitle: `Koleksi stiker ${stickerLabel}`,
          voiceText: `Lihat stiker baru dari ${animalName}!`,
          sortOrder: 4,
        },
      ];

      for (const p of defaultParts) {
        tx.insert(chapterParts)
          .values({
            id: `${chapterId}-${p.kind}`,
            chapterId,
            kind: p.kind,
            title: p.title,
            objectName: p.objectName,
            subtitle: p.subtitle,
            audioUrl: null,
            voiceText: p.voiceText,
            sortOrder: p.sortOrder,
          })
          .run();
      }

      tx.insert(jurnalEntries)
        .values({
          id: `jurnal-${chapterId}`,
          chapterId,
          stickerTitle: stickerLabel,
          stickerNote: `Kenang-kenangan lembut dari ${title} bersama ${animalName}.`,
          stickerVoice: `Selamat! Stiker ${stickerLabel} masuk ke Jurnal Lautmu!`,
          animalKind,
          animalName,
          animalMemory: `${animalName} berterima kasih sudah bermain bersama di ${habitatNote}.`,
          animalVoice: `Terima kasih teman kecilku! Sampai jumpa lagi bersama ${animalName}!`,
          animalAudioUrl: null,
          dumaPraiseTitle: `Hebat di ${title}!`,
          dumaPraiseText: `Kamu belajar dengan tenang bersama ${animalName}. Duma bangga padamu!`,
          dumaPraiseVoice: `Hebat sekali! Kamu menyelesaikan bab ${title} bersama ${animalName} dengan ceria!`,
          praiseAudioUrl: null,
          accentColor: "#0E7C9B",
          softBg: "#E3F6FC",
        })
        .run();
    });

    const readiness = await recomputeSingleChapterReadiness(chapterId);

    await recordAdminAudit({
      adminUserId: auth.admin.id,
      actorName: auth.admin.name,
      actorRole: auth.admin.role,
      action: `Menambahkan bab baru "${title}" di jenjang ${levelId}`,
      targetType: "chapter",
      targetId: chapterId,
      details: { levelId, sortOrder: maxSort + 1 },
    });

    return NextResponse.json(
      {
        ok: true,
        chapter: {
          id: chapterId,
          levelId,
          title,
          themeKey: themeKey ?? chapterId,
          characterName,
          animalName,
          animalKind,
          habitatNote,
          voiceText,
          stickerLabel,
          isFreeTrial,
          statusTerbit: "draf",
          sortOrder: maxSort + 1,
          readiness,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/chapters error:", err);
    return NextResponse.json(
      { error: "Gagal menambahkan bab materi." },
      { status: 500 }
    );
  }
}
