import { NextResponse, connection } from "next/server";
import { requireAdminRoles } from "@/lib/admin-auth";
import {
  listExpiringAccessCandidates,
  runAccessExpiryReminderSweep,
} from "@/lib/expiry-reminder-scheduler";

function isValidCronSecret(req: Request): boolean {
  const configured = process.env.CRON_SECRET?.trim();
  if (!configured) return false;
  const authHeader = req.headers.get("authorization");
  if (authHeader === `Bearer ${configured}`) return true;
  const headerSecret = req.headers.get("x-cron-secret");
  return headerSecret === configured;
}

export async function GET(req: Request) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik", "dukungan"], req);
    if (!auth.ok) return auth.response;

    const url = new URL(req.url);
    const windowDays = Number(url.searchParams.get("windowDays") ?? "3");
    const candidates = await listExpiringAccessCandidates(
      Number.isFinite(windowDays) ? windowDays : 3
    );

    return NextResponse.json({
      windowDays: Number.isFinite(windowDays) ? windowDays : 3,
      candidates,
    });
  } catch (err) {
    console.error("GET /api/admin/emails/reminders/run error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar akses mendekati berakhir." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  await connection();
  try {
    const cronAuthorized = isValidCronSecret(req);
    let adminActor = null;

    if (!cronAuthorized) {
      const auth = await requireAdminRoles(["pemilik", "dukungan"], req);
      if (!auth.ok) return auth.response;
      adminActor = auth.admin;
    }

    const body = (await req.json().catch(() => ({}))) as {
      windowDays?: unknown;
    };
    const windowDays =
      typeof body.windowDays === "number" && Number.isFinite(body.windowDays)
        ? body.windowDays
        : 3;

    const result = await runAccessExpiryReminderSweep({
      windowDays,
      triggeredByAdmin: adminActor,
    });

    return NextResponse.json({
      ok: true,
      ...result,
    });
  } catch (err) {
    console.error("POST /api/admin/emails/reminders/run error:", err);
    return NextResponse.json(
      { error: "Gagal menjalankan penjadwal pengingat masa akses." },
      { status: 500 }
    );
  }
}
