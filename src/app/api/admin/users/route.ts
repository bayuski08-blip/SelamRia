import crypto from "node:crypto";
import { NextResponse, connection } from "next/server";
import { asc, eq, or } from "drizzle-orm";
import { adminUsers, db } from "@/db";
import {
  MIN_ADMIN_PASSWORD_LENGTH,
  recordAdminAudit,
  requireAdminRoles,
} from "@/lib/admin-auth";
import { hashAdminPassword } from "@/lib/admin-password";
import {
  SOLE_OWNER_EMAIL,
  SOLE_OWNER_USERNAME,
  type AdminRoleKey,
} from "@/data/admin-mock";

const VALID_CREATABLE_ROLES = new Set<AdminRoleKey>([
  "editor_materi",
  "dukungan",
]);

export async function GET(req: Request) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik"], req);
    if (!auth.ok) return auth.response;

    const users = await db
      .select({
        id: adminUsers.id,
        username: adminUsers.username,
        name: adminUsers.name,
        email: adminUsers.email,
        role: adminUsers.role,
        isActive: adminUsers.isActive,
        failedLoginAttempts: adminUsers.failedLoginAttempts,
        lockedUntil: adminUsers.lockedUntil,
        lastLoginAt: adminUsers.lastLoginAt,
        createdAt: adminUsers.createdAt,
      })
      .from(adminUsers)
      .orderBy(asc(adminUsers.createdAt));

    return NextResponse.json({
      soleOwner: {
        username: SOLE_OWNER_USERNAME,
        email: SOLE_OWNER_EMAIL,
      },
      users: users.map((u) => ({
        ...u,
        lockedUntil: u.lockedUntil?.toISOString() ?? null,
        lastLoginAt: u.lastLoginAt?.toISOString() ?? null,
        createdAt: u.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error("GET /api/admin/users error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar akun admin." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik"], req);
    if (!auth.ok) return auth.response;

    const body = (await req.json().catch(() => ({}))) as {
      username?: unknown;
      name?: unknown;
      email?: unknown;
      role?: unknown;
      password?: unknown;
    };

    const username =
      typeof body.username === "string"
        ? body.username.trim().toLowerCase()
        : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const role =
      typeof body.role === "string" ? (body.role.trim() as AdminRoleKey) : null;
    const password = typeof body.password === "string" ? body.password : "";

    if (role === "pemilik") {
      return NextResponse.json(
        {
          error: `Peran Pemilik hanya boleh dimiliki oleh 1 akun utama (${SOLE_OWNER_USERNAME} · ${SOLE_OWNER_EMAIL}).`,
        },
        { status: 400 }
      );
    }

    if (!username || !name || !email || !role || !VALID_CREATABLE_ROLES.has(role)) {
      return NextResponse.json(
        {
          error:
            "username, name, email, dan role ('editor_materi' | 'dukungan') wajib valid.",
        },
        { status: 400 }
      );
    }

    if (!/^[a-z0-9._-]{3,40}$/.test(username)) {
      return NextResponse.json(
        {
          error:
            "Username hanya boleh huruf kecil, angka, titik, garis bawah, atau strip (3-40 karakter).",
        },
        { status: 400 }
      );
    }

    if (password.length < MIN_ADMIN_PASSWORD_LENGTH) {
      return NextResponse.json(
        {
          error: `Kata sandi admin wajib minimal ${MIN_ADMIN_PASSWORD_LENGTH} karakter.`,
        },
        { status: 400 }
      );
    }

    const [conflict] = await db
      .select({ id: adminUsers.id })
      .from(adminUsers)
      .where(
        or(eq(adminUsers.username, username), eq(adminUsers.email, email))
      )
      .limit(1);

    if (conflict) {
      return NextResponse.json(
        { error: "Username atau email sudah digunakan oleh akun admin lain." },
        { status: 409 }
      );
    }

    const id = `adm_${crypto.randomUUID()}`;
    await db.insert(adminUsers).values({
      id,
      username,
      name,
      email,
      role,
      passwordHash: hashAdminPassword(password),
      isActive: true,
    });

    await recordAdminAudit({
      adminUserId: auth.admin.id,
      actorName: auth.admin.name,
      actorRole: auth.admin.role,
      action: `Membuat akun admin baru ${username} (${role})`,
      targetType: "admin_user",
      targetId: id,
    });

    return NextResponse.json(
      {
        ok: true,
        user: { id, username, name, email, role, isActive: true },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/users error:", err);
    return NextResponse.json(
      { error: "Gagal membuat akun admin baru." },
      { status: 500 }
    );
  }
}
