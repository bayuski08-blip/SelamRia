import { NextResponse, connection } from "next/server";
import { desc, inArray } from "drizzle-orm";
import { adminAuditLogs, db } from "@/db";
import { requireAdminRoles } from "@/lib/admin-auth";

const CURRICULUM_TARGET_TYPES = [
  "chapter",
  "question",
  "intip_lesson",
  "media_asset",
  "system",
];

const SUPPORT_TARGET_TYPES = ["order", "access_code", "refund", "email_log"];

export async function GET(req: Request) {
  await connection();
  try {
    const auth = await requireAdminRoles(
      ["pemilik", "editor_materi", "dukungan"],
      req
    );
    if (!auth.ok) return auth.response;

    const rows =
      auth.admin.role === "editor_materi"
        ? await db
            .select()
            .from(adminAuditLogs)
            .where(inArray(adminAuditLogs.targetType, CURRICULUM_TARGET_TYPES))
            .orderBy(desc(adminAuditLogs.createdAt))
            .limit(50)
        : auth.admin.role === "dukungan"
          ? await db
              .select()
              .from(adminAuditLogs)
              .where(inArray(adminAuditLogs.targetType, SUPPORT_TARGET_TYPES))
              .orderBy(desc(adminAuditLogs.createdAt))
              .limit(50)
          : await db
              .select()
              .from(adminAuditLogs)
              .orderBy(desc(adminAuditLogs.createdAt))
              .limit(100);

    return NextResponse.json({
      role: auth.admin.role,
      logs: rows.map((row) => ({
        id: row.id,
        actorName: row.actorName,
        actorRole: row.actorRole,
        action: row.action,
        targetType: row.targetType,
        targetId: row.targetId,
        details: (() => {
          try {
            return JSON.parse(row.detailsJson) as Record<string, unknown>;
          } catch {
            return {};
          }
        })(),
        createdAt: row.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error("GET /api/admin/audit error:", err);
    return NextResponse.json(
      { error: "Gagal memuat riwayat audit admin." },
      { status: 500 }
    );
  }
}
