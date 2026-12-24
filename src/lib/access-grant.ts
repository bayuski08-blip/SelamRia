import crypto from "node:crypto";
import { and, desc, eq, isNull, or } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { accessCodes, accessGrants, db, parents, parentSettings } from "@/db";
import { sendResentAccessCodeEmail } from "@/lib/email-service";

export const FAMILY_ACCESS_COOKIE = "selamria_family_access";

export function hashAccessCode(plainCode: string): string {
  const normalized = plainCode.trim().toUpperCase();
  const pepper =
    process.env.ACCESS_CODE_PEPPER ??
    process.env.SESSION_SECRET ??
    "selamria-access-code-pepper";
  return crypto
    .createHash("sha256")
    .update(`${pepper}:${normalized}`)
    .digest("hex");
}

export function generatePlainAccessCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const pick = (len: number) =>
    Array.from(
      { length: len },
      () => alphabet[crypto.randomInt(0, alphabet.length)]
    ).join("");
  return `SLR-${pick(4)}-${pick(4)}`;
}

/**
 * Idempotently activates a family access grant for a paid order (preventing duplicate activation
 * if Midtrans delivers the same settlement webhook more than once) and issues a hashed access code
 * if one has not yet been issued for this order.
 */
export async function activateAccessGrantIdempotently(input: {
  parentId: string;
  orderId: string;
  durationDays: number;
}): Promise<{
  alreadyActivated: boolean;
  grantId: string;
  plainAccessCode: string | null;
  codeHint: string | null;
}> {
  const [existingGrant] = await db
    .select()
    .from(accessGrants)
    .where(eq(accessGrants.orderId, input.orderId))
    .limit(1);

  if (existingGrant) {
    const [existingCode] = await db
      .select()
      .from(accessCodes)
      .where(
        and(
          eq(accessCodes.parentId, input.parentId),
          isNull(accessCodes.revokedAt)
        )
      )
      .limit(1);

    return {
      alreadyActivated: true,
      grantId: existingGrant.id,
      plainAccessCode: null,
      codeHint: existingCode?.codeHint ?? null,
    };
  }

  const now = new Date();
  const endsAt = new Date(
    now.getTime() + Math.max(1, input.durationDays) * 24 * 60 * 60 * 1000
  );
  const grantId = crypto.randomUUID();

  await db
    .insert(accessGrants)
    .values({
      id: grantId,
      parentId: input.parentId,
      orderId: input.orderId,
      startsAt: now,
      endsAt,
      status: "aktif",
    })
    .onConflictDoNothing();

  // Revoke any older active codes for this parent so only the latest code remains active
  await db
    .update(accessCodes)
    .set({ revokedAt: now })
    .where(
      and(
        eq(accessCodes.parentId, input.parentId),
        isNull(accessCodes.revokedAt)
      )
    );

  const plainAccessCode = generatePlainAccessCode();
  const codeHint = `${plainAccessCode.slice(0, 6)}••••`;

  await db.insert(accessCodes).values({
    id: crypto.randomUUID(),
    parentId: input.parentId,
    orderId: input.orderId,
    codeHash: hashAccessCode(plainAccessCode),
    codeHint,
    createdAt: now,
  });

  return {
    alreadyActivated: false,
    grantId,
    plainAccessCode,
    codeHint,
  };
}

export async function revokeAccessGrantForOrder(
  orderId: string
): Promise<void> {
  await db
    .update(accessGrants)
    .set({ status: "berakhir" })
    .where(eq(accessGrants.orderId, orderId));
}

function getAccessCookieSecret(): string {
  return (
    process.env.FAMILY_ACCESS_SECRET ??
    process.env.SESSION_SECRET ??
    "selamria-family-access-key"
  );
}

function signAccessTokenPayload(payloadBase64: string): string {
  return crypto
    .createHmac("sha256", getAccessCookieSecret())
    .update(payloadBase64)
    .digest("base64url");
}

export function attachFamilyAccessCookie(
  res: NextResponse,
  parentId: string,
  endsAt: Date
): NextResponse {
  const payload = Buffer.from(
    JSON.stringify({ parentId, exp: endsAt.getTime() })
  ).toString("base64url");
  const sig = signAccessTokenPayload(payload);
  res.cookies.set(FAMILY_ACCESS_COOKIE, `${payload}.${sig}`, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: Math.max(60, Math.floor((endsAt.getTime() - Date.now()) / 1000)),
  });
  return res;
}

export async function resolveDeviceFamilyAccess(): Promise<{
  familyAccessActive: boolean;
  parentId: string | null;
  endsAt: Date | null;
}> {
  const store = await cookies();
  const token = store.get(FAMILY_ACCESS_COOKIE)?.value;
  if (!token) {
    return { familyAccessActive: false, parentId: null, endsAt: null };
  }
  const parts = token.split(".");
  if (parts.length !== 2) {
    return { familyAccessActive: false, parentId: null, endsAt: null };
  }
  const [payload, sig] = parts;
  const expectedSig = signAccessTokenPayload(payload);
  const bufA = Buffer.from(sig);
  const bufB = Buffer.from(expectedSig);
  if (bufA.length !== bufB.length || !crypto.timingSafeEqual(bufA, bufB)) {
    return { familyAccessActive: false, parentId: null, endsAt: null };
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { parentId?: string; exp?: number };
    if (!parsed.parentId || !parsed.exp || Date.now() > parsed.exp) {
      return { familyAccessActive: false, parentId: null, endsAt: null };
    }

    const [activeGrant] = await db
      .select()
      .from(accessGrants)
      .where(
        and(
          eq(accessGrants.parentId, parsed.parentId),
          eq(accessGrants.status, "aktif")
        )
      )
      .orderBy(desc(accessGrants.endsAt))
      .limit(1);

    if (!activeGrant || activeGrant.endsAt.getTime() <= Date.now()) {
      return { familyAccessActive: false, parentId: null, endsAt: null };
    }

    return {
      familyAccessActive: true,
      parentId: parsed.parentId,
      endsAt: activeGrant.endsAt,
    };
  } catch {
    return { familyAccessActive: false, parentId: null, endsAt: null };
  }
}

export async function redeemParentAccessCode(input: {
  email: string;
  accessCode: string;
  sessionKey: string;
}): Promise<
  | {
      ok: true;
      parentId: string;
      email: string;
      endsAt: Date;
    }
  | {
      ok: false;
      status: number;
      error: string;
    }
> {
  const identifier = input.email.trim().toLowerCase();
  const normalizedCode = input.accessCode.trim().toUpperCase();

  const [parent] = await db
    .select()
    .from(parents)
    .where(or(eq(parents.email, identifier), eq(parents.username, identifier)))
    .limit(1);

  if (!parent) {
    return {
      ok: false,
      status: 404,
      error: "Email atau username orang tua tidak ditemukan. Pastikan sesuai dengan data terdaftar.",
    };
  }

  const codeHash = hashAccessCode(normalizedCode);
  const [matchedCode] = await db
    .select()
    .from(accessCodes)
    .where(
      and(
        eq(accessCodes.parentId, parent.id),
        eq(accessCodes.codeHash, codeHash)
      )
    )
    .limit(1);

  if (!matchedCode) {
    return {
      ok: false,
      status: 403,
      error: "Kode akses tidak cocok untuk email ini. Silakan periksa kembali kode Anda.",
    };
  }

  if (matchedCode.revokedAt) {
    return {
      ok: false,
      status: 403,
      error: "Kode akses ini sudah dinonaktifkan karena kode baru telah dikirim. Gunakan kode terbaru dari email Anda.",
    };
  }

  const [activeGrant] = await db
    .select()
    .from(accessGrants)
    .where(
      and(
        eq(accessGrants.parentId, parent.id),
        eq(accessGrants.status, "aktif")
      )
    )
    .orderBy(desc(accessGrants.endsAt))
    .limit(1);

  if (!activeGrant || activeGrant.endsAt.getTime() <= Date.now()) {
    return {
      ok: false,
      status: 403,
      error: "Masa akses keluarga belum aktif atau sudah berakhir.",
    };
  }

  // Link this device session to the parent account in parent_settings (zero child PII)
  const [existingSetting] = await db
    .select()
    .from(parentSettings)
    .where(eq(parentSettings.sessionKey, input.sessionKey))
    .limit(1);

  if (existingSetting) {
    await db
      .update(parentSettings)
      .set({ parentId: parent.id, updatedAt: new Date() })
      .where(eq(parentSettings.sessionKey, input.sessionKey));
  } else {
    await db
      .insert(parentSettings)
      .values({
        id: input.sessionKey,
        parentId: parent.id,
        sessionKey: input.sessionKey,
      })
      .onConflictDoNothing();
  }

  return {
    ok: true,
    parentId: parent.id,
    email: parent.email,
    endsAt: activeGrant.endsAt,
  };
}

/**
 * Revokes all active access codes for the parent email, creates a fresh hashed code,
 * and sends it to the registered email via email-service.
 */
export async function rotateAndResendParentAccessCode(rawEmail: string): Promise<
  | {
      ok: true;
      email: string;
      newCode: string;
      codeHint: string;
      deliveryStatus: string;
    }
  | {
      ok: false;
      status: number;
      error: string;
    }
> {
  const identifier = rawEmail.trim().toLowerCase();
  const [parent] = await db
    .select()
    .from(parents)
    .where(or(eq(parents.email, identifier), eq(parents.username, identifier)))
    .limit(1);

  if (!parent) {
    return {
      ok: false,
      status: 404,
      error: "Email atau username orang tua tidak ditemukan di sistem kami.",
    };
  }

  const [activeGrant] = await db
    .select()
    .from(accessGrants)
    .where(
      and(
        eq(accessGrants.parentId, parent.id),
        eq(accessGrants.status, "aktif")
      )
    )
    .orderBy(desc(accessGrants.endsAt))
    .limit(1);

  if (!activeGrant || activeGrant.endsAt.getTime() <= Date.now()) {
    return {
      ok: false,
      status: 403,
      error:
        "Belum ada paket akses keluarga yang aktif untuk email ini. Silakan selesaikan pembelian paket terlebih dahulu.",
    };
  }

  const now = new Date();
  await db
    .update(accessCodes)
    .set({ revokedAt: now })
    .where(
      and(eq(accessCodes.parentId, parent.id), isNull(accessCodes.revokedAt))
    );

  const newCode = generatePlainAccessCode();
  const codeHint = `${newCode.slice(0, 6)}••••`;

  await db.insert(accessCodes).values({
    id: crypto.randomUUID(),
    parentId: parent.id,
    orderId: activeGrant.orderId,
    codeHash: hashAccessCode(newCode),
    codeHint,
    createdAt: now,
  });

  const emailResult = await sendResentAccessCodeEmail({
    parentId: parent.id,
    orderRecordId: activeGrant.orderId,
    toEmail: parent.email,
    accessCode: newCode,
  });

  return {
    ok: true,
    email: parent.email,
    newCode,
    codeHint,
    deliveryStatus: emailResult.deliveryStatus,
  };
}
