import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const PARENT_GATE_COOKIE = "selamria_parent_gate";

export interface ParentGateChallenge {
  id: string;
  question: string;
  answer: string;
}

export const PARENT_GATE_CHALLENGES: ParentGateChallenge[] = [
  { id: "g1", question: "Berapa hasil 7 × 6 ?", answer: "42" },
  { id: "g2", question: "Berapa hasil 8 × 9 ?", answer: "72" },
  { id: "g3", question: "Berapa hasil 6 × 8 ?", answer: "48" },
  { id: "g4", question: "Berapa hasil 9 × 7 ?", answer: "63" },
  { id: "g5", question: "Berapa hasil 8 × 7 ?", answer: "56" },
  { id: "g6", question: "Berapa hasil 9 × 6 ?", answer: "54" },
];

export interface FamilyPackageTier {
  id: string;
  name: string;
  durationDays: number;
  durationLabel: string;
  priceIdr: number;
  priceFormatted: string;
  summary: string;
}

export const FAMILY_PACKAGES: FamilyPackageTier[] = [
  {
    id: "bulanan",
    name: "Bulanan",
    durationDays: 30,
    durationLabel: "30 hari",
    priceIdr: 29000,
    priceFormatted: "Rp29.000",
    summary: "Akses penuh 18 bab PAUD, TK A, dan TK B selama 30 hari.",
  },
  {
    id: "semester",
    name: "Semester",
    durationDays: 180,
    durationLabel: "180 hari",
    priceIdr: 129000,
    priceFormatted: "Rp129.000",
    summary: "Pendampingan belajar tenang satu semester penuh (180 hari).",
  },
  {
    id: "tahunan",
    name: "Tahunan",
    durationDays: 365,
    durationLabel: "365 hari",
    priceIdr: 219000,
    priceFormatted: "Rp219.000",
    summary: "Akses keluarga sepanjang tahun untuk semua 3 jenjang laut.",
  },
];

function getGateSecret(): string {
  return (
    process.env.PARENT_GATE_SECRET ??
    process.env.SESSION_SECRET ??
    "selamria-local-parent-gate-key"
  );
}

function signPayload(payloadBase64: string): string {
  return crypto
    .createHmac("sha256", getGateSecret())
    .update(payloadBase64)
    .digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function issueParentChallenge(): {
  challengeToken: string;
  question: string;
  expiresInSeconds: number;
} {
  const challenge =
    PARENT_GATE_CHALLENGES[
      crypto.randomInt(0, PARENT_GATE_CHALLENGES.length)
    ];
  const expiresAt = Date.now() + 10 * 60 * 1000;
  const payload = Buffer.from(
    JSON.stringify({ id: challenge.id, exp: expiresAt })
  ).toString("base64url");
  const sig = signPayload(payload);
  return {
    challengeToken: `${payload}.${sig}`,
    question: challenge.question,
    expiresInSeconds: 600,
  };
}

export function verifyParentChallenge(
  challengeToken: string,
  submittedAnswer: string
): boolean {
  const parts = challengeToken.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = signPayload(payload);
  if (!safeEqual(sig, expectedSig)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { id?: string; exp?: number };
    if (!parsed.id || !parsed.exp || Date.now() > parsed.exp) {
      return false;
    }
    const found = PARENT_GATE_CHALLENGES.find((c) => c.id === parsed.id);
    if (!found) return false;
    return submittedAnswer.trim() === found.answer;
  } catch {
    return false;
  }
}

export function createParentGatePassToken(): string {
  const expiresAt = Date.now() + 30 * 60 * 1000;
  const payload = Buffer.from(
    JSON.stringify({ role: "parent_verified", exp: expiresAt })
  ).toString("base64url");
  const sig = signPayload(payload);
  return `${payload}.${sig}`;
}

export function verifyParentGatePassToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = signPayload(payload);
  if (!safeEqual(sig, expectedSig)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { role?: string; exp?: number };
    return (
      parsed.role === "parent_verified" &&
      typeof parsed.exp === "number" &&
      Date.now() <= parsed.exp
    );
  } catch {
    return false;
  }
}

export async function isParentGateUnlocked(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(PARENT_GATE_COOKIE)?.value;
  return verifyParentGatePassToken(token);
}

export function attachParentGateCookie(res: NextResponse): NextResponse {
  const token = createParentGatePassToken();
  res.cookies.set(PARENT_GATE_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 30 * 60,
  });
  return res;
}

export function clearParentGateCookie(res: NextResponse): NextResponse {
  res.cookies.set(PARENT_GATE_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
