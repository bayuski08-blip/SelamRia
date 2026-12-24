import { NextResponse, connection } from "next/server";
import { eq } from "drizzle-orm";
import { adminSessions, db } from "@/db";
import {
  clearAdminSessionCookie,
  recordAdminAudit,
  resolveAdminSession,
} from "@/lib/admin-auth";

export async function POST(req: Request) {
  await connection();
  try {
    const admin = await resolveAdminSession(req);
    if (admin) {
      await db
        .update(adminSessions)
        .set({ revokedAt: new Date() })
        .where(eq(adminSessions.id, admin.sessionId));

      await recordAdminAudit({
        adminUserId: admin.id,
        actorName: admin.name,
        actorRole: admin.role,
        action: "Keluar dari sesi admin",
        targetType: "admin_session",
        targetId: admin.sessionId,
      });
    }

    const res = NextResponse.json({ authenticated: false, loggedOut: true });
    return clearAdminSessionCookie(res);
  } catch (err) {
    console.error("POST /api/admin/auth/logout error:", err);
    return NextResponse.json(
      { error: "Gagal keluar dari sesi admin." },
      { status: 500 }
    );
  }
}
