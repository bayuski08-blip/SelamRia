import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { and, eq, gt, isNull } from "drizzle-orm";
import { adminAuditLogs, adminSessions, adminUsers, db } from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import type { AdminRoleKey } from "@/data/admin-mock";

export const SELAMRIA_ADMIN_COOKIE = "selamria_admin_session";
const ADMIN_SESSION_TTL_HOURS = 8;
export const ADMIN_IDLE_TIMEOUT_MS = ADMIN_SESSION_TTL_HOURS * 60 * 60 * 1000;
export const MIN_ADMIN_PASSWORD_LENGTH = 8;
export const MAX_FAILED_LOGIN_ATTEMPTS = 5;
export const ADMIN_LOCKOUT_MS = 15 * 60 * 1000;

export interface AuthenticatedAdmin {
  id: string;
  name: string;
  email: string;
  role: AdminRoleKey;
  sessionId: string;
}

export const ADMIN_PERMISSION_MATRIX: Record<AdminRoleKey, string[]> = {
  pemilik: [
    "materi:read",
    "materi:write",
    "orders:read",
    "access:support",
    "refund:process",
    "emails:read",
    "emails:trigger",
    "packages:write",
    "audit:read",
  ],
  editor_materi: ["materi:read", "materi:write", "audit:read_curriculum"],
  dukungan: [
    "orders:read",
    "access:support",
    "refund:process",
    "emails:read",
    "emails:trigger",
    "audit:read_support",
  ],
};

export function hashAdminSessionToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export async function createAdminSession(
  adminUserId: string,
  userAgent?: string | null
): Promise<{
  rawToken: string;
  sessionId: string;
  expiresAt: Date;
}> {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashAdminSessionToken(rawToken);
  const sessionId = `admsess_${crypto.randomUUID()}`;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + ADMIN_IDLE_TIMEOUT_MS);

  await db.insert(adminSessions).values({
    id: sessionId,
    adminUserId,
    tokenHash,
    expiresAt,
    lastActiveAt: now,
    userAgent: userAgent ? userAgent.slice(0, 240) : null,
  });

  return { rawToken, sessionId, expiresAt };
}

export function attachAdminSessionCookie(
  res: NextResponse,
  rawToken: string,
  expiresAt: Date
): NextResponse {
  res.cookies.set(SELAMRIA_ADMIN_COOKIE, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
  return res;
}

export function clearAdminSessionCookie(res: NextResponse): NextResponse {
  res.cookies.set(SELAMRIA_ADMIN_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}

export async function recordAdminAudit(params: {
  adminUserId?: string | null;
  actorName: string;
  actorRole: AdminRoleKey;
  action: string;
  targetType: string;
  targetId: string;
  details?: Record<string, unknown>;
}): Promise<void> {
  await db.insert(adminAuditLogs).values({
    id: `aud_${crypto.randomUUID()}`,
    adminUserId: params.adminUserId ?? null,
    actorName: params.actorName,
    actorRole: params.actorRole,
    action: params.action,
    targetType: params.targetType,
    targetId: params.targetId,
    detailsJson: JSON.stringify(params.details ?? {}),
  });
}

function isValidAdminRole(role: string): role is AdminRoleKey {
  return (
    role === "pemilik" || role === "editor_materi" || role === "dukungan"
  );
}

export async function resolveAdminSession(
  req?: Request
): Promise<AuthenticatedAdmin | null> {
  await ensureCatalogSeeded();

  let rawToken: string | undefined;

  if (req) {
    const authHeader = req.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      rawToken = authHeader.slice(7).trim();
    }
  }

  if (!rawToken) {
    const store = await cookies();
    rawToken = store.get(SELAMRIA_ADMIN_COOKIE)?.value;
  }

  if (!rawToken || rawToken.length < 16) {
    return null;
  }

  const tokenHash = hashAdminSessionToken(rawToken);
  const now = new Date();

  const rows = await db
    .select({
      sessionId: adminSessions.id,
      lastActiveAt: adminSessions.lastActiveAt,
      createdAt: adminSessions.createdAt,
      userId: adminUsers.id,
      name: adminUsers.name,
      email: adminUsers.email,
      role: adminUsers.role,
      isActive: adminUsers.isActive,
    })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminSessions.adminUserId, adminUsers.id))
    .where(
      and(
        eq(adminSessions.tokenHash, tokenHash),
        isNull(adminSessions.revokedAt),
        gt(adminSessions.expiresAt, now)
      )
    )
    .limit(1);

  const match = rows[0];
  if (!match || !match.isActive || !isValidAdminRole(match.role)) {
    return null;
  }

  const lastSeen = match.lastActiveAt ?? match.createdAt;
  if (now.getTime() - lastSeen.getTime() > ADMIN_IDLE_TIMEOUT_MS) {
    await db
      .update(adminSessions)
      .set({ revokedAt: now })
      .where(eq(adminSessions.id, match.sessionId));
    return null;
  }

  await db
    .update(adminSessions)
    .set({
      lastActiveAt: now,
      expiresAt: new Date(now.getTime() + ADMIN_IDLE_TIMEOUT_MS),
    })
    .where(eq(adminSessions.id, match.sessionId));

  return {
    id: match.userId,
    name: match.name,
    email: match.email,
    role: match.role,
    sessionId: match.sessionId,
  };
}

export async function requireAdminRoles(
  allowedRoles: AdminRoleKey[],
  req?: Request
): Promise<
  | { ok: true; admin: AuthenticatedAdmin }
  | { ok: false; response: NextResponse }
> {
  const admin = await resolveAdminSession(req);
  if (!admin) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: "Sesi admin tidak valid atau belum masuk.",
          requiresAdminAuth: true,
        },
        { status: 401 }
      ),
    };
  }

  if (!allowedRoles.includes(admin.role)) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: `Peran '${admin.role}' tidak memiliki izin untuk mengakses endpoint ini.`,
          currentRole: admin.role,
          allowedRoles,
        },
        { status: 403 }
      ),
    };
  }

  return { ok: true, admin };
}
