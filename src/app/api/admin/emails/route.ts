import { NextResponse, connection } from "next/server";
import { and, desc, eq, like, or } from "drizzle-orm";
import { db, emailJobs, emailLogs, orders } from "@/db";
import { requireAdminRoles } from "@/lib/admin-auth";

const KIND_LABELS: Record<string, string> = {
  konfirmasi: "Konfirmasi Pembelian",
  kode_akses: "Kode Akses Keluarga",
  kirim_ulang_kode: "Kirim Ulang Kode Akses",
  pengingat_masa_akses: "Pengingat Masa Akses",
  masa_akses_berakhir: "Masa Akses Berakhir",
};

const VALID_EMAIL_KINDS = new Set(Object.keys(KIND_LABELS));

export async function GET(req: Request) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik", "dukungan"], req);
    if (!auth.ok) return auth.response;

    const url = new URL(req.url);
    const kindParam = url.searchParams.get("kind")?.trim() ?? "";
    const q = url.searchParams.get("q")?.trim().toLowerCase() ?? "";
    const rawLimit = Number(url.searchParams.get("limit") ?? "50");
    const limit = Number.isFinite(rawLimit)
      ? Math.max(1, Math.min(200, Math.round(rawLimit)))
      : 50;

    const conditions = [];
    if (kindParam && kindParam !== "semua") {
      if (!VALID_EMAIL_KINDS.has(kindParam)) {
        return NextResponse.json(
          { error: "Jenis email tidak dikenal." },
          { status: 400 }
        );
      }
      conditions.push(eq(emailLogs.kind, kindParam));
    }

    if (q) {
      conditions.push(
        or(
          like(emailLogs.recipientEmail, `%${q}%`),
          like(emailLogs.subject, `%${q}%`),
          like(emailLogs.previewText, `%${q}%`)
        )
      );
    }

    const rows = await db
      .select({
        id: emailLogs.id,
        parentId: emailLogs.parentId,
        orderId: emailLogs.orderId,
        emailJobId: emailLogs.emailJobId,
        midtransOrderId: orders.midtransOrderId,
        recipientEmail: emailLogs.recipientEmail,
        kind: emailLogs.kind,
        subject: emailLogs.subject,
        previewText: emailLogs.previewText,
        deliveryStatus: emailLogs.deliveryStatus,
        sentAt: emailLogs.sentAt,
      })
      .from(emailLogs)
      .leftJoin(orders, eq(emailLogs.orderId, orders.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(emailLogs.sentAt))
      .limit(limit);

    const jobRows = await db
      .select({
        id: emailJobs.id,
        orderId: emailJobs.orderId,
        kind: emailJobs.kind,
        toEmail: emailJobs.toEmail,
        subject: emailJobs.subject,
        status: emailJobs.status,
        attempts: emailJobs.attempts,
        providerMessageId: emailJobs.providerMessageId,
        error: emailJobs.error,
        scheduledAt: emailJobs.scheduledAt,
        sentAt: emailJobs.sentAt,
      })
      .from(emailJobs)
      .orderBy(desc(emailJobs.scheduledAt))
      .limit(limit);

    const allKinds = await db.select({ kind: emailLogs.kind }).from(emailLogs);
    const countsByKind = {
      konfirmasi: 0,
      kode_akses: 0,
      kirim_ulang_kode: 0,
      pengingat_masa_akses: 0,
      masa_akses_berakhir: 0,
    };
    for (const row of allKinds) {
      if (row.kind in countsByKind) {
        countsByKind[row.kind as keyof typeof countsByKind] += 1;
      }
    }

    return NextResponse.json({
      total: allKinds.length,
      countsByKind,
      emails: rows.map((row) => ({
        id: row.id,
        orderId: row.midtransOrderId ?? row.orderId ?? null,
        emailJobId: row.emailJobId ?? null,
        recipientEmail: row.recipientEmail,
        kind: row.kind,
        kindLabel: KIND_LABELS[row.kind] ?? row.kind,
        subject: row.subject,
        previewText: row.previewText,
        deliveryStatus: row.deliveryStatus,
        sentAt: row.sentAt.toISOString(),
      })),
      jobs: jobRows.map((j) => ({
        ...j,
        scheduledAt: j.scheduledAt.toISOString(),
        sentAt: j.sentAt?.toISOString() ?? null,
      })),
    });
  } catch (err) {
    console.error("GET /api/admin/emails error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar riwayat pengiriman email." },
      { status: 500 }
    );
  }
}
