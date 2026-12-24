import { NextResponse, connection } from "next/server";
import { asc, eq, inArray } from "drizzle-orm";
import {
  chapters,
  db,
  intipLessons,
  jurnalEntries,
  questionOptions,
  questions,
} from "@/db";
import { recordAdminAudit, requireAdminRoles } from "@/lib/admin-auth";

export async function GET(
  req: Request,
  context: { params: Promise<{ chapterId: string }> }
) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik", "editor_materi"], req);
    if (!auth.ok) return auth.response;

    const { chapterId } = await context.params;
    const [chapter] = await db
      .select()
      .from(chapters)
      .where(eq(chapters.id, chapterId))
      .limit(1);

    if (!chapter) {
      return NextResponse.json(
        { error: "Bab tidak ditemukan." },
        { status: 404 }
      );
    }

    const lessons = await db
      .select()
      .from(intipLessons)
      .where(eq(intipLessons.chapterId, chapterId))
      .orderBy(asc(intipLessons.sortOrder));

    const questionRows = await db
      .select()
      .from(questions)
      .where(eq(questions.chapterId, chapterId))
      .orderBy(asc(questions.sortOrder));

    const questionIds = questionRows.map((q) => q.id);
    const optionRows =
      questionIds.length > 0
        ? await db
            .select()
            .from(questionOptions)
            .where(inArray(questionOptions.questionId, questionIds))
            .orderBy(asc(questionOptions.sortOrder))
        : [];

    const optionsByQuestion = new Map<string, typeof optionRows>();
    for (const opt of optionRows) {
      const list = optionsByQuestion.get(opt.questionId) ?? [];
      list.push(opt);
      optionsByQuestion.set(opt.questionId, list);
    }

    const [jurnal] = await db
      .select()
      .from(jurnalEntries)
      .where(eq(jurnalEntries.chapterId, chapterId))
      .limit(1);

    return NextResponse.json({
      chapter,
      intipSlides: lessons,
      questions: questionRows.map((q) => ({
        ...q,
        options: optionsByQuestion.get(q.id) ?? [],
      })),
      jurnalEntry: jurnal ?? null,
    });
  } catch (err) {
    console.error("GET /api/admin/chapters/[chapterId] error:", err);
    return NextResponse.json(
      { error: "Gagal memuat detail materi bab." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ chapterId: string }> }
) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik", "editor_materi"], req);
    if (!auth.ok) return auth.response;

    const { chapterId } = await context.params;
    const [existing] = await db
      .select()
      .from(chapters)
      .where(eq(chapters.id, chapterId))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "Bab tidak ditemukan." },
        { status: 404 }
      );
    }

    const body = (await req.json().catch(() => ({}))) as {
      title?: unknown;
      animalName?: unknown;
      animalKind?: unknown;
      habitatNote?: unknown;
      voiceText?: unknown;
      stickerLabel?: unknown;
      isFreeTrial?: unknown;
    };

    const nextValues = {
      title:
        typeof body.title === "string" && body.title.trim()
          ? body.title.trim()
          : existing.title,
      animalName:
        typeof body.animalName === "string" && body.animalName.trim()
          ? body.animalName.trim()
          : existing.animalName,
      animalKind:
        typeof body.animalKind === "string" && body.animalKind.trim()
          ? body.animalKind.trim()
          : existing.animalKind,
      habitatNote:
        typeof body.habitatNote === "string" && body.habitatNote.trim()
          ? body.habitatNote.trim()
          : existing.habitatNote,
      voiceText:
        typeof body.voiceText === "string" && body.voiceText.trim()
          ? body.voiceText.trim()
          : existing.voiceText,
      stickerLabel:
        typeof body.stickerLabel === "string" && body.stickerLabel.trim()
          ? body.stickerLabel.trim()
          : existing.stickerLabel,
      isFreeTrial:
        typeof body.isFreeTrial === "boolean"
          ? body.isFreeTrial
          : existing.isFreeTrial,
    };

    await db
      .update(chapters)
      .set(nextValues)
      .where(eq(chapters.id, chapterId));

    await recordAdminAudit({
      adminUserId: auth.admin.id,
      actorName: auth.admin.name,
      actorRole: auth.admin.role,
      action: `Memperbarui metadata bab "${nextValues.title}"`,
      targetType: "chapter",
      targetId: chapterId,
    });

    return NextResponse.json({
      ok: true,
      chapter: { ...existing, ...nextValues },
    });
  } catch (err) {
    console.error("PATCH /api/admin/chapters/[chapterId] error:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan metadata bab." },
      { status: 500 }
    );
  }
}
