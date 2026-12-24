import { NextResponse, connection } from "next/server";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import { rotateAndResendParentAccessCode } from "@/lib/access-grant";
import { isParentGateUnlocked } from "@/lib/parent-gate";

function isValidParentIdentifier(raw: string): boolean {
  const val = raw.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || /^[a-z0-9._-]{2,40}$/i.test(val);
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
    } | null;

    const identifier = (body?.email ?? body?.username ?? "").trim();
    if (!isValidParentIdentifier(identifier)) {
      return NextResponse.json(
        { error: "Masukkan email atau username orang tua yang valid." },
        { status: 400 }
      );
    }

    const result = await rotateAndResendParentAccessCode(identifier);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({
      resent: true,
      email: result.email,
      accessCode: result.newCode,
      codeHint: result.codeHint,
      previousCodesRevoked: true,
      deliveryStatus: result.deliveryStatus,
      message: `Kode akses baru telah dikirim ke ${result.email}. Kode lama sudah dinonaktifkan dan tidak dapat digunakan lagi.`,
    });
  } catch (err) {
    console.error("POST /api/parent/access-code/resend error:", err);
    return NextResponse.json(
      { error: "Gagal mengirim ulang kode akses." },
      { status: 500 }
    );
  }
}
