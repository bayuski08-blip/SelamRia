import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export const SELAMRIA_SESSION_COOKIE = "selamria_session";

export async function resolveSessionKey(createIfMissing: boolean): Promise<{
  sessionKey: string;
  isNew: boolean;
}> {
  const store = await cookies();
  const existing = store.get(SELAMRIA_SESSION_COOKIE)?.value;
  if (existing && existing.length >= 8) {
    return { sessionKey: existing, isNew: false };
  }
  return {
    sessionKey: crypto.randomUUID(),
    isNew: createIfMissing,
  };
}

export function attachSessionCookie(
  res: NextResponse,
  sessionKey: string,
  shouldSet: boolean
): NextResponse {
  if (!shouldSet) return res;
  res.cookies.set(SELAMRIA_SESSION_COOKIE, sessionKey, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return res;
}
