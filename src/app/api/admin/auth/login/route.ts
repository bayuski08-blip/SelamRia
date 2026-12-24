import { NextResponse, connection } from "next/server";
import { eq, or } from "drizzle-orm";
import { adminUsers, db } from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import {
  ADMIN_LOCKOUT_MS,
  ADMIN_PERMISSION_MATRIX,
  attachAdminSessionCookie,
  createAdminSession,
  MAX_FAILED_LOGIN_ATTEMPTS,
  MIN_ADMIN_PASSWORD_LENGTH,
  recordAdminAudit,
} from "@/lib/admin-auth";
import { verifyAdminPassword } from "@/lib/admin-password";
import type { AdminRoleKey } from "@/data/admin-mock";

export async function POST(req: Request) {
  await connection();
  try {
    await ensureCatalogSeeded();
    const body = (await req.json().catch(() => ({}))) as {
      username?: unknown;
      email?: unknown;
      password?: unknown;
    };

    const identifier =
      typeof body.username === "string" && body.username.trim()
        ? body.username.trim().toLowerCase()
        : typeof body.email === "string"
          ? body.email.trim().toLowerCase()
          : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Username/email dan kata sandi admin wajib diisi." },
        { status: 400 }
      );
    }

    if (password.length < MIN_ADMIN_PASSWORD_LENGTH) {
      return NextResponse.json(
        {
          error: `Kata sandi admin minimal ${MIN_ADMIN_PASSWORD_LENGTH} karakter.`,
        },
        { status: 400 }
      );
    }

    const [user] = await db
      .select()
      .from(adminUsers)
      .where(
        or(eq(adminUsers.username, identifier), eq(adminUsers.email, identifier))
      )
      .limit(1);

    const now = new Date();

    if (!user) {
      await recordAdminAudit({
        actorName: identifier,
        actorRole: "pemilik",
        action: `Percobaan masuk admin gagal (akun tidak dikenal: ${identifier})`,
        targetType: "admin_session",
        targetId: identifier,
      });
      return NextResponse.json(
        { error: "Username atau kata sandi admin tidak cocok." },
        { status: 401 }
      );
    }

    const role = user.role as AdminRoleKey;

    if (!user.isActive) {
      await recordAdminAudit({
        adminUserId: user.id,
        actorName: user.name,
        actorRole: role,
        action: "Percobaan masuk ditolak (akun admin nonaktif)",
        targetType: "admin_session",
        targetId: user.id,
      });
      return NextResponse.json(
        { error: "Akun admin sedang dinonaktifkan oleh Pemilik." },
        { status: 403 }
      );
    }

    if (user.lockedUntil && user.lockedUntil.getTime() > now.getTime()) {
      await recordAdminAudit({
        adminUserId: user.id,
        actorName: user.name,
        actorRole: role,
        action: "Percobaan masuk ditolak (akun sedang terkunci sementara)",
        targetType: "admin_session",
        targetId: user.id,
      });
      return NextResponse.json(
        {
          error:
            "Akun dikunci sementara selama 15 menit karena 5 kali kata sandi salah berturut-turut. Silakan coba lagi nanti.",
          lockedUntil: user.lockedUntil.toISOString(),
        },
        { status: 423 }
      );
    }

    if (!verifyAdminPassword(password, user.passwordHash)) {
      const nextFailed = (user.failedLoginAttempts ?? 0) + 1;
      const shouldLock = nextFailed >= MAX_FAILED_LOGIN_ATTEMPTS;
      const lockedUntil = shouldLock
        ? new Date(now.getTime() + ADMIN_LOCKOUT_MS)
        : null;

      await db
        .update(adminUsers)
        .set({
          failedLoginAttempts: nextFailed,
          lockedUntil,
          updatedAt: now,
        })
        .where(eq(adminUsers.id, user.id));

      await recordAdminAudit({
        adminUserId: user.id,
        actorName: user.name,
        actorRole: role,
        action: shouldLock
          ? `Akun admin dikunci sementara 15 menit setelah ${nextFailed}x kata sandi salah`
          : `Percobaan masuk admin gagal (salah sandi ke-${nextFailed}/${MAX_FAILED_LOGIN_ATTEMPTS})`,
        targetType: "admin_session",
        targetId: user.id,
      });

      if (shouldLock && lockedUntil) {
        return NextResponse.json(
          {
            error:
              "Terlalu banyak percobaan gagal (5/5). Akun dikunci sementara selama 15 menit.",
            lockedUntil: lockedUntil.toISOString(),
          },
          { status: 423 }
        );
      }

      return NextResponse.json(
        {
          error: `Username atau kata sandi admin tidak cocok (sisa percobaan: ${MAX_FAILED_LOGIN_ATTEMPTS - nextFailed}).`,
        },
        { status: 401 }
      );
    }

    await db
      .update(adminUsers)
      .set({
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: now,
        updatedAt: now,
      })
      .where(eq(adminUsers.id, user.id));

    const userAgent = req.headers.get("user-agent");
    const { rawToken, expiresAt } = await createAdminSession(user.id, userAgent);

    await recordAdminAudit({
      adminUserId: user.id,
      actorName: user.name,
      actorRole: role,
      action: "Masuk ke ruang kerja admin",
      targetType: "admin_session",
      targetId: user.id,
    });

    const res = NextResponse.json({
      authenticated: true,
      admin: {
        id: user.id,
        username: user.username,
        name: user.name,
        email: user.email,
        role,
      },
      permissions: ADMIN_PERMISSION_MATRIX[role],
    });

    return attachAdminSessionCookie(res, rawToken, expiresAt);
  } catch (err) {
    console.error("POST /api/admin/auth/login error:", err);
    return NextResponse.json(
      { error: "Gagal memproses autentikasi admin." },
      { status: 500 }
    );
  }
}
