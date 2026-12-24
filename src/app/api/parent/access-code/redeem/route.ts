import { NextResponse, connection } from "next/server";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import {
  attachFamilyAccessCookie,
  redeemParentAccessCode,
  resolveDeviceFamilyAccess,
} from "@/lib/access-grant";
import { isParentGateUnlocked } from "@/lib/parent-gate";
import { attachSessionCookie, resolveSessionKey } from "@/lib/session-cookie";

function isValidParentIdentifier(raw: string): boolean {
  const val = raw.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || /^[a-z0-9._-]{2,40}$/i.test(val);
}

export async function GET() {
  await connection();
  try {
    await ensureCatalogSeeded();
    const access = await resolveDeviceFamilyAccess();
    return NextResponse.json({
      familyAccessActive: access.familyAccessActive,
      endsAt: access.endsAt,
      allChaptersUnlocked: access.familyAccessActive,
      noChildPii: true,
    });
  } catch (err) {
    console.error("GET /api/parent/access-code/redeem error:", err);
    return NextResponse.json(
      { error: "Gagal memeriksa status akses perangkat." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  await connection();
  try {
    const unlocked = await isParentGateUnlocked();
    if (!unlocked) {
      return NextResponse.json(
        {
          error: "Gerbang Orang Tua wajib diselesaikan terlebih dahulu.",
          requiresParentGate: true,
        },
        { status: 403 }
      );
    }

    await ensureCatalogSeeded();
    const body = (await request.json().catch(() => null)) as {
      email?: string;
      username?: string;
      accessCode?: string;
    } | null;

    const identifier = (body?.email ?? body?.username ?? "").trim();
    const accessCode = body?.accessCode?.trim() ?? "";

    if (!isValidParentIdentifier(identifier) || !accessCode) {
      return NextResponse.json(
        { error: "Email atau username orang tua dan kode akses wajib diisi." },
        { status: 400 }
      );
    }

    const { sessionKey, isNew } = await resolveSessionKey(true);
    const result = await redeemParentAccessCode({
      email: identifier,
      accessCode,
      sessionKey,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    const res = NextResponse.json({
      redeemed: true,
      familyAccessActive: true,
      allChaptersUnlocked: true,
      email: result.email,
      endsAt: result.endsAt,
      message: "Akses keluarga aktif! Seluruh 18 bab PAUD, TK A, dan TK B siap dimainkan tanpa data anak.",
    });

    attachSessionCookie(res, sessionKey, isNew);
    return attachFamilyAccessCookie(res, result.parentId, result.endsAt);
  } catch (err) {
    console.error("POST /api/parent/access-code/redeem error:", err);
    return NextResponse.json(
      { error: "Gagal menukar kode akses perangkat baru." },
      { status: 500 }
    );
  }
}
