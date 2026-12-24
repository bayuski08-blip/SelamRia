import { NextResponse, connection } from "next/server";
import {
  attachParentGateCookie,
  clearParentGateCookie,
  isParentGateUnlocked,
  issueParentChallenge,
  verifyParentChallenge,
} from "@/lib/parent-gate";

export async function GET() {
  await connection();
  const unlocked = await isParentGateUnlocked();
  const challenge = issueParentChallenge();
  return NextResponse.json({
    unlocked,
    ...challenge,
  });
}

export async function POST(request: Request) {
  await connection();
  const body = (await request.json().catch(() => null)) as {
    challengeToken?: string;
    answer?: string;
  } | null;

  const challengeToken = body?.challengeToken?.trim() ?? "";
  const answer = body?.answer?.trim() ?? "";

  if (!challengeToken || !answer) {
    const fresh = issueParentChallenge();
    return NextResponse.json(
      {
        unlocked: false,
        error: "Silakan isi jawaban pertanyaan orang tua terlebih dahulu.",
        ...fresh,
      },
      { status: 400 }
    );
  }

  const valid = verifyParentChallenge(challengeToken, answer);
  if (!valid) {
    const fresh = issueParentChallenge();
    return NextResponse.json(
      {
        unlocked: false,
        error: "Jawaban belum sesuai atau soal sudah kedaluwarsa. Coba soal baru ya.",
        ...fresh,
      },
      { status: 403 }
    );
  }

  const res = NextResponse.json({
    unlocked: true,
    expiresInSeconds: 1800,
    message: "Gerbang Orang Tua terbuka.",
  });
  return attachParentGateCookie(res);
}

export async function DELETE() {
  await connection();
  const res = NextResponse.json({
    unlocked: false,
    message: "Gerbang Orang Tua dikunci kembali.",
  });
  return clearParentGateCookie(res);
}
