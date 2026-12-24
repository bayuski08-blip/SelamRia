import { NextResponse, connection } from "next/server";
import { count, eq } from "drizzle-orm";
import {
  chapters,
  db,
  intipLessons,
  mediaAssets,
  questions,
} from "@/db";
import { recordAdminAudit, requireAdminRoles } from "@/lib/admin-auth";

const ALLOWED_STATUSES = new Set(["draf", "ditinjau", "terbit"]);

export async function PATCH(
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

    const body = (await req.json().catch(() => ({}))) as {
      statusTerbit?: unknown;
    };

    const nextStatus =
      typeof body.statusTerbit === "string"
        ? body.statusTerbit.trim().toLowerCase()
        : "";

    if (!ALLOWED_STATUSES.has(nextStatus)) {
      return NextResponse.json(
        {
          error:
            "statusTerbit harus bernilai 'draf', 'ditinjau', atau 'terbit'.",
        },
        { status: 400 }
      );
    }

    if (nextStatus === "terbit") {
      const [lessonCount] = await db
        .select({ value: count() })
        .from(intipLessons)
        .where(eq(intipLessons.chapterId, chapterId));
      const [questionCount] = await db
        .select({ value: count() })
        .from(questions)
        .where(eq(questions.chapterId, chapterId));
      const chapterAssets = await db
        .select()
        .from(mediaAssets)
        .where(eq(mediaAssets.chapterId, chapterId));

      if ((lessonCount?.value ?? 0) < 1 || (questionCount?.value ?? 0) < 6) {
        return NextResponse.json(
          {
            error:
              "Bab belum siap terbit: wajib memiliki minimal 1 slide Intip dan 6 soal Bantu.",
          },
          { status: 422 }
        );
      }

      const draftAssets = chapterAssets.filter((a) => a.status !== "final");
      if (chapterAssets.length === 0 || draftAssets.length > 0) {
        return NextResponse.json(
          {
            error:
              "Bab belum dapat diterbitkan sebelum seluruh aset audio dan gambar berstatus final.",
          },
          { status: 422 }
        );
      }
    }

    const now = new Date();
    const nextVersion = (chapter.versiNaskah ?? 1) + 1;
    const terbitPada =
      nextStatus === "terbit" ? chapter.terbitPada ?? now : chapter.terbitPada;

    await db
      .update(chapters)
      .set({
        statusTerbit: nextStatus,
        versiNaskah: nextVersion,
        terbitPada,
      })
      .where(eq(chapters.id, chapterId));

    await recordAdminAudit({
      adminUserId: auth.admin.id,
      actorName: auth.admin.name,
      actorRole: auth.admin.role,
      action: `Mengubah status bab "${chapter.title}" menjadi ${nextStatus} (v${nextVersion})`,
      targetType: "chapter",
      targetId: chapterId,
      details: { previousStatus: chapter.statusTerbit, nextStatus, nextVersion },
    });

    return NextResponse.json({
      ok: true,
      chapterId,
      statusTerbit: nextStatus,
      versiNaskah: nextVersion,
      terbitPada: terbitPada?.toISOString() ?? null,
    });
  } catch (err) {
    console.error("PATCH /api/admin/chapters/[chapterId]/status error:", err);
    return NextResponse.json(
      { error: "Gagal mengubah status kelengkapan bab." },
      { status: 500 }
    );
  }
}
