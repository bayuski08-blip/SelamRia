import { NextResponse, connection } from "next/server";
import { and, eq, isNull, ne } from "drizzle-orm";
import { adminSessions, adminUsers, db } from "@/db";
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

const VALID_STAFF_ROLES = new Set<AdminRoleKey>(["editor_materi", "dukungan"]);

export async function PATCH(
  req: Request,
  context: { params: Promise<{ userId: string }> }
) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik"], req);
    if (!auth.ok) return auth.response;

    const { userId } = await context.params;
    const [target] = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.id, userId))
      .limit(1);

    if (!target) {
      return NextResponse.json(
        { error: "Akun admin tidak ditemukan." },
        { status: 404 }
      );
    }

    const body = (await req.json().catch(() => ({}))) as {
      name?: unknown;
      email?: unknown;
      username?: unknown;
      role?: unknown;
      isActive?: unknown;
      unlock?: unknown;
      password?: unknown;
    };

    const isSoleOwner =
      target.role === "pemilik" || target.username === SOLE_OWNER_USERNAME;

    const updates: Partial<typeof adminUsers.$inferInsert> = {
      updatedAt: new Date(),
    };
    const changedFields: string[] = [];

    if (typeof body.name === "string") {
      const nextName = body.name.trim();
      if (!nextName) {
        return NextResponse.json(
          { error: "Nama admin tidak boleh kosong." },
          { status: 400 }
        );
      }
      if (nextName !== target.name) {
        updates.name = nextName;
        changedFields.push("nama");
      }
    }

    if (typeof body.username === "string") {
      const nextUsername = body.username.trim().toLowerCase();
      if (isSoleOwner && nextUsername !== SOLE_OWNER_USERNAME) {
        return NextResponse.json(
          {
            error: `Username akun Pemilik tunggal dikunci sebagai ${SOLE_OWNER_USERNAME}.`,
          },
          { status: 400 }
        );
      }
      if (!/^[a-z0-9._-]{3,40}$/.test(nextUsername)) {
        return NextResponse.json(
          {
            error:
              "Username hanya boleh huruf kecil, angka, titik, garis bawah, atau strip (3-40 karakter).",
          },
          { status: 400 }
        );
      }
      if (nextUsername !== target.username) {
        const [dup] = await db
          .select({ id: adminUsers.id })
          .from(adminUsers)
          .where(
            and(
              eq(adminUsers.username, nextUsername),
              ne(adminUsers.id, target.id)
            )
          )
          .limit(1);
        if (dup) {
          return NextResponse.json(
            { error: "Username sudah dipakai oleh akun admin lain." },
            { status: 409 }
          );
        }
        updates.username = nextUsername;
        changedFields.push("username");
      }
    }

    if (typeof body.email === "string") {
      const nextEmail = body.email.trim().toLowerCase();
      if (isSoleOwner && nextEmail !== SOLE_OWNER_EMAIL) {
        return NextResponse.json(
          {
            error: `Email akun Pemilik tunggal dikunci ke ${SOLE_OWNER_EMAIL}.`,
          },
          { status: 400 }
        );
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
        return NextResponse.json(
          { error: "Format email staf tidak valid." },
          { status: 400 }
        );
      }
      if (nextEmail !== target.email) {
        const [dup] = await db
          .select({ id: adminUsers.id })
          .from(adminUsers)
          .where(
            and(eq(adminUsers.email, nextEmail), ne(adminUsers.id, target.id))
          )
          .limit(1);
        if (dup) {
          return NextResponse.json(
            { error: "Email sudah dipakai oleh akun admin lain." },
            { status: 409 }
          );
        }
        updates.email = nextEmail;
        changedFields.push("email");
      }
    }

    if (typeof body.role === "string") {
      const nextRole = body.role.trim() as AdminRoleKey;
      if (isSoleOwner && nextRole !== "pemilik") {
        return NextResponse.json(
          {
            error:
              "Peran akun Pemilik utama tidak dapat diturunkan atau dialihkan.",
          },
          { status: 400 }
        );
      }
      if (!isSoleOwner && nextRole === "pemilik") {
        return NextResponse.json(
          {
            error: `Peran Pemilik hanya boleh 1 akun (${SOLE_OWNER_USERNAME} · ${SOLE_OWNER_EMAIL}).`,
          },
          { status: 400 }
        );
      }
      if (!isSoleOwner && !VALID_STAFF_ROLES.has(nextRole)) {
        return NextResponse.json(
          { error: "Peran staf harus 'editor_materi' atau 'dukungan'." },
          { status: 400 }
        );
      }
      if (nextRole !== target.role) {
        updates.role = nextRole;
        changedFields.push(`peran→${nextRole}`);
      }
    }

    let revokeSessions = false;
    if (typeof body.isActive === "boolean") {
      if (isSoleOwner && body.isActive === false) {
        return NextResponse.json(
          { error: "Akun Pemilik utama tidak dapat dinonaktifkan." },
          { status: 400 }
        );
      }
      if (body.isActive !== target.isActive) {
        updates.isActive = body.isActive;
        changedFields.push(body.isActive ? "diaktifkan" : "dinonaktifkan");
        if (!body.isActive) revokeSessions = true;
      }
    }

    if (body.unlock === true) {
      updates.failedLoginAttempts = 0;
      updates.lockedUntil = null;
      changedFields.push("buka-kunci");
    }

    if (typeof body.password === "string" && body.password.length > 0) {
      if (body.password.length < MIN_ADMIN_PASSWORD_LENGTH) {
        return NextResponse.json(
          {
            error: `Kata sandi baru wajib minimal ${MIN_ADMIN_PASSWORD_LENGTH} karakter.`,
          },
          { status: 400 }
        );
      }
      updates.passwordHash = hashAdminPassword(body.password);
      updates.failedLoginAttempts = 0;
      updates.lockedUntil = null;
      changedFields.push("reset-sandi");
      revokeSessions = true;
    }

    if (changedFields.length === 0) {
      return NextResponse.json(
        { error: "Tidak ada perubahan akun yang dikirimkan." },
        { status: 400 }
      );
    }

    await db
      .update(adminUsers)
      .set(updates)
      .where(eq(adminUsers.id, target.id));

    if (revokeSessions) {
      await db
        .update(adminSessions)
        .set({ revokedAt: new Date() })
        .where(
          target.id === auth.admin.id
            ? and(
                eq(adminSessions.adminUserId, target.id),
                ne(adminSessions.id, auth.admin.sessionId),
                isNull(adminSessions.revokedAt)
              )
            : and(
                eq(adminSessions.adminUserId, target.id),
                isNull(adminSessions.revokedAt)
              )
        );
    }

    const [updated] = await db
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
      .where(eq(adminUsers.id, target.id))
      .limit(1);

    await recordAdminAudit({
      adminUserId: auth.admin.id,
      actorName: auth.admin.name,
      actorRole: auth.admin.role,
      action: `Memperbarui akun admin ${updated?.username ?? target.id}: ${changedFields.join(", ")}`,
      targetType: "admin_user",
      targetId: target.id,
    });

    return NextResponse.json({
      ok: true,
      user: updated
        ? {
            ...updated,
            lockedUntil: updated.lockedUntil?.toISOString() ?? null,
            lastLoginAt: updated.lastLoginAt?.toISOString() ?? null,
            createdAt: updated.createdAt.toISOString(),
          }
        : null,
    });
  } catch (err) {
    console.error("PATCH /api/admin/users/[userId] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui akun admin." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ userId: string }> }
) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik"], req);
    if (!auth.ok) return auth.response;

    const { userId } = await context.params;
    const [target] = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.id, userId))
      .limit(1);

    if (!target) {
      return NextResponse.json(
        { error: "Akun admin tidak ditemukan." },
        { status: 404 }
      );
    }

    if (
      target.role === "pemilik" ||
      target.username === SOLE_OWNER_USERNAME ||
      target.id === auth.admin.id
    ) {
      return NextResponse.json(
        {
          error: `Akun Pemilik utama (${SOLE_OWNER_USERNAME}) tidak dapat dihapus.`,
        },
        { status: 400 }
      );
    }

    await db.delete(adminUsers).where(eq(adminUsers.id, target.id));

    await recordAdminAudit({
      adminUserId: auth.admin.id,
      actorName: auth.admin.name,
      actorRole: auth.admin.role,
      action: `Menghapus akun staf admin ${target.username ?? target.email} (${target.role})`,
      targetType: "admin_user",
      targetId: target.id,
    });

    return NextResponse.json({ ok: true, deletedId: target.id });
  } catch (err) {
    console.error("DELETE /api/admin/users/[userId] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus akun staf admin." },
      { status: 500 }
    );
  }
}
