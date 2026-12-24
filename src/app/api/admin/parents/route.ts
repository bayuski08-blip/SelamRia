import { NextResponse, connection } from "next/server";
import { requireAdminRoles } from "@/lib/admin-auth";
import {
  grantManualParentAccessByOwner,
  listParentAccessOverviews,
} from "@/lib/admin-parent-access";

export async function GET(req: Request) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik"], req);
    if (!auth.ok) return auth.response;

    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? "";
    const status = url.searchParams.get("status") ?? "";

    const data = await listParentAccessOverviews({ q, status });
    return NextResponse.json(data);
  } catch (err) {
    console.error("GET /api/admin/parents error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar akses orang tua." },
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
      email?: unknown;
      username?: unknown;
      durationDays?: unknown;
      planId?: unknown;
      note?: unknown;
      sendEmail?: unknown;
    };

    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const username =
      typeof body.username === "string" && body.username.trim()
        ? body.username.trim().toLowerCase()
        : undefined;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Alamat email orang tua wajib valid." },
        { status: 400 }
      );
    }

    const rawDays =
      typeof body.durationDays === "number"
        ? body.durationDays
        : Number(body.durationDays ?? 30);
    if (!Number.isFinite(rawDays) || rawDays < 1 || rawDays > 730) {
      return NextResponse.json(
        { error: "Durasi akses manual wajib antara 1 hingga 730 hari." },
        { status: 400 }
      );
    }

    const planId = typeof body.planId === "string" ? body.planId.trim() : undefined;
    const note = typeof body.note === "string" ? body.note.trim() : undefined;
    const sendEmail = body.sendEmail !== false;

    const result = await grantManualParentAccessByOwner({
      email,
      username,
      durationDays: rawDays,
      planId,
      note,
      sendEmail,
      admin: auth.admin,
    });

    return NextResponse.json(
      {
        ok: true,
        ...result,
        endsAt: result.endsAt.toISOString(),
        message: `Akses keluarga untuk ${result.email} aktif hingga ${result.endsAt.toISOString().slice(0, 10)} (${result.codeHint}).`,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/admin/parents error:", err);
    return NextResponse.json(
      { error: "Gagal mengaktifkan akses orang tua secara manual." },
      { status: 500 }
    );
  }
}
