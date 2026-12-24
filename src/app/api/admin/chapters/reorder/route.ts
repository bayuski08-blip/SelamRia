import { NextResponse, connection } from "next/server";
import { and, eq } from "drizzle-orm";
import { chapters, db } from "@/db";
import { recordAdminAudit, requireAdminRoles } from "@/lib/admin-auth";

export async function PATCH(req: Request) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik", "editor_materi"], req);
    if (!auth.ok) return auth.response;

    const body = (await req.json().catch(() => ({}))) as {
      levelId?: unknown;
      chapterIds?: unknown;
    };

    const levelId = typeof body.levelId === "string" ? body.levelId.trim() : "";
    const chapterIds = Array.isArray(body.chapterIds)
      ? body.chapterIds.filter((id): id is string => typeof id === "string")
      : [];

    if (!levelId || chapterIds.length === 0) {
      return NextResponse.json(
        { error: "levelId dan daftar chapterIds wajib diisi." },
        { status: 400 }
      );
    }

    const existingRows = await db
      .select({ id: chapters.id })
      .from(chapters)
      .where(eq(chapters.levelId, levelId));
    const validIds = new Set(existingRows.map((r) => r.id));

    for (const id of chapterIds) {
      if (!validIds.has(id)) {
        return NextResponse.json(
          { error: `Bab ${id} tidak berada pada jenjang ${levelId}.` },
          { status: 400 }
        );
      }
    }

    db.transaction((tx) => {
      chapterIds.forEach((chapterId, index) => {
        tx.update(chapters)
          .set({ sortOrder: index + 1 })
          .where(and(eq(chapters.id, chapterId), eq(chapters.levelId, levelId)))
          .run();
      });
    });

    await recordAdminAudit({
      adminUserId: auth.admin.id,
      actorName: auth.admin.name,
      actorRole: auth.admin.role,
      action: `Mengubah urutan ${chapterIds.length} bab di jenjang ${levelId}`,
      targetType: "chapter",
      targetId: levelId,
      details: { chapterIds },
    });

    return NextResponse.json({
      ok: true,
      levelId,
      chapterIds,
    });
  } catch (err) {
    console.error("PATCH /api/admin/chapters/reorder error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui urutan bab." },
      { status: 500 }
    );
  }
}
