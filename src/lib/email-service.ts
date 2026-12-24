import crypto from "node:crypto";
import { and, eq } from "drizzle-orm";
import { db, emailJobs, emailLogs } from "@/db";

export type ParentEmailKind =
  | "konfirmasi"
  | "kode_akses"
  | "kirim_ulang_kode"
  | "pengingat_masa_akses"
  | "masa_akses_berakhir";

interface SendEmailInput {
  parentId: string;
  orderRecordId?: string;
  toEmail: string;
  kind: ParentEmailKind;
  subject: string;
  htmlBody: string;
  textBody: string;
  safeLogPreview: string;
}

export interface SendEmailResult {
  emailJobId: string;
  emailLogId: string;
  provider: "resend" | "local_log";
  deliveryStatus: "terkirim" | "gagal" | "simulasi_lokal";
  skippedDuplicate?: boolean;
}

function getFromEmail(): string {
  return process.env.EMAIL_FROM?.trim() || "SelamRia <halo@selamria.com>";
}

function assertValidParentEmail(rawEmail: string): string {
  const normalized = rawEmail.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw new Error("Alamat email orang tua tidak valid untuk pengiriman email.");
  }
  return normalized;
}

async function deliverAndLogParentEmail(
  input: SendEmailInput
): Promise<SendEmailResult> {
  const toEmail = assertValidParentEmail(input.toEmail);
  const emailJobId = `emjob_${crypto.randomUUID()}`;
  const now = new Date();

  // Persist job in email_jobs queue before calling provider
  await db.insert(emailJobs).values({
    id: emailJobId,
    parentId: input.parentId,
    orderId: input.orderRecordId ?? null,
    kind: input.kind,
    toEmail,
    subject: input.subject,
    htmlBody: input.htmlBody,
    textBody: input.textBody,
    status: "antre",
    attempts: 0,
    scheduledAt: now,
  });

  const resendKey = process.env.RESEND_API_KEY?.trim();
  let provider: "resend" | "local_log" = "local_log";
  let deliveryStatus: "terkirim" | "gagal" | "simulasi_lokal" =
    "simulasi_lokal";
  let jobStatus: "antre" | "terkirim" | "gagal" = "terkirim";
  let providerMessageId: string | null = null;
  let errorText: string | null = null;

  if (resendKey) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: getFromEmail(),
          to: [toEmail],
          subject: input.subject,
          html: input.htmlBody,
          text: input.textBody,
        }),
      });
      if (response.ok) {
        const resJson = (await response.json().catch(() => ({}))) as {
          id?: string;
        };
        provider = "resend";
        deliveryStatus = "terkirim";
        jobStatus = "terkirim";
        providerMessageId = resJson.id ?? null;
      } else {
        const errBody = await response.text().catch(() => "");
        provider = "resend";
        deliveryStatus = "gagal";
        jobStatus = "gagal";
        errorText = `Resend HTTP ${response.status}: ${errBody.slice(0, 200)}`;
      }
    } catch (err) {
      provider = "resend";
      deliveryStatus = "gagal";
      jobStatus = "gagal";
      errorText = err instanceof Error ? err.message : "Network error";
    }
  } else {
    providerMessageId = `local-${emailJobId}`;
  }

  await db
    .update(emailJobs)
    .set({
      status: jobStatus,
      attempts: 1,
      providerMessageId,
      sentAt: jobStatus === "terkirim" ? new Date() : null,
      error: errorText,
    })
    .where(eq(emailJobs.id, emailJobId));

  const emailLogId = crypto.randomUUID();
  await db.insert(emailLogs).values({
    id: emailLogId,
    parentId: input.parentId,
    orderId: input.orderRecordId ?? null,
    emailJobId,
    recipientEmail: toEmail,
    kind: input.kind,
    subject: input.subject,
    previewText: input.safeLogPreview,
    deliveryStatus,
  });

  return { emailJobId, emailLogId, provider, deliveryStatus };
}

export async function retryEmailJobById(
  emailJobId: string
): Promise<
  | {
      ok: true;
      emailJobId: string;
      status: "terkirim" | "gagal";
      providerMessageId: string | null;
      error: string | null;
    }
  | { ok: false; status: number; error: string }
> {
  const [job] = await db
    .select()
    .from(emailJobs)
    .where(eq(emailJobs.id, emailJobId))
    .limit(1);

  if (!job) {
    return {
      ok: false,
      status: 404,
      error: "Antrean email tidak ditemukan.",
    };
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  let nextStatus: "terkirim" | "gagal" = "terkirim";
  let deliveryStatus: "terkirim" | "gagal" | "simulasi_lokal" =
    "simulasi_lokal";
  let providerMessageId = job.providerMessageId;
  let errorText: string | null = null;

  if (resendKey) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: getFromEmail(),
          to: [job.toEmail],
          subject: job.subject,
          html: job.htmlBody,
          text: job.textBody,
        }),
      });
      if (response.ok) {
        const resJson = (await response.json().catch(() => ({}))) as {
          id?: string;
        };
        nextStatus = "terkirim";
        deliveryStatus = "terkirim";
        providerMessageId = resJson.id ?? providerMessageId;
      } else {
        const errBody = await response.text().catch(() => "");
        nextStatus = "gagal";
        deliveryStatus = "gagal";
        errorText = `Resend HTTP ${response.status}: ${errBody.slice(0, 200)}`;
      }
    } catch (err) {
      nextStatus = "gagal";
      deliveryStatus = "gagal";
      errorText = err instanceof Error ? err.message : "Network error";
    }
  }

  await db
    .update(emailJobs)
    .set({
      status: nextStatus,
      attempts: (job.attempts ?? 0) + 1,
      providerMessageId,
      sentAt: nextStatus === "terkirim" ? new Date() : job.sentAt,
      error: errorText,
    })
    .where(eq(emailJobs.id, job.id));

  await db.insert(emailLogs).values({
    id: crypto.randomUUID(),
    parentId: job.parentId,
    orderId: job.orderId,
    emailJobId: job.id,
    recipientEmail: job.toEmail,
    kind: job.kind,
    subject: job.subject,
    previewText: `[Kirim ulang antrean] ${job.subject}`,
    deliveryStatus,
  });

  return {
    ok: true,
    emailJobId: job.id,
    status: nextStatus,
    providerMessageId,
    error: errorText,
  };
}

export async function sendOrderConfirmationEmail(input: {
  parentId: string;
  orderRecordId?: string;
  toEmail: string;
  orderId: string;
  planName: string;
  priceLabel: string;
  durationDays: number;
}): Promise<SendEmailResult> {
  if (input.orderRecordId) {
    const [existing] = await db
      .select({ id: emailLogs.id, deliveryStatus: emailLogs.deliveryStatus })
      .from(emailLogs)
      .where(
        and(
          eq(emailLogs.orderId, input.orderRecordId),
          eq(emailLogs.kind, "konfirmasi")
        )
      )
      .limit(1);
    if (existing) {
      return {
        emailJobId: existing.id,
        emailLogId: existing.id,
        provider: existing.deliveryStatus === "terkirim" ? "resend" : "local_log",
        deliveryStatus: existing.deliveryStatus as "terkirim" | "simulasi_lokal",
        skippedDuplicate: true,
      };
    }
  }

  const subject = `Konfirmasi Pembelian SelamRia (${input.orderId})`;
  const htmlBody = `
    <div style="font-family: Nunito, Arial, sans-serif; color: #0E2F44; max-width: 560px; margin: 0 auto;">
      <h2 style="color: #0E7C9B;">Terima kasih, Ayah &amp; Bunda!</h2>
      <p>Pembayaran untuk <strong>Paket ${input.planName}</strong> (${input.priceLabel}, ${input.durationDays} hari) dengan nomor pesanan <strong>${input.orderId}</strong> telah berstatus <strong>Lunas</strong>.</p>
      <p>Seluruh 27 bab PAUD, TK A, dan TK B kini aktif untuk keluarga. Tidak ada perpanjangan otomatis diam-diam setelah masa akses selesai.</p>
      <p style="font-size: 14px; color: #4A6B80;">Email ini hanya dikirim ke alamat orang tua terdaftar tanpa data pribadi anak.</p>
    </div>
  `.trim();
  const textBody = `Terima kasih! Pembayaran Paket ${input.planName} (${input.priceLabel}, ${input.durationDays} hari) untuk pesanan ${input.orderId} sudah Lunas.`;

  return deliverAndLogParentEmail({
    parentId: input.parentId,
    orderRecordId: input.orderRecordId,
    toEmail: input.toEmail,
    kind: "konfirmasi",
    subject,
    htmlBody,
    textBody,
    safeLogPreview: `Konfirmasi Lunas ${input.orderId} (Paket ${input.planName}, ${input.priceLabel})`,
  });
}

export async function sendAccessCodeEmail(input: {
  parentId: string;
  orderRecordId?: string;
  toEmail: string;
  orderId: string;
  planName: string;
  durationDays: number;
  accessCode: string;
}): Promise<SendEmailResult> {
  if (input.orderRecordId) {
    const [existing] = await db
      .select({ id: emailLogs.id, deliveryStatus: emailLogs.deliveryStatus })
      .from(emailLogs)
      .where(
        and(
          eq(emailLogs.orderId, input.orderRecordId),
          eq(emailLogs.kind, "kode_akses")
        )
      )
      .limit(1);
    if (existing) {
      return {
        emailJobId: existing.id,
        emailLogId: existing.id,
        provider: existing.deliveryStatus === "terkirim" ? "resend" : "local_log",
        deliveryStatus: existing.deliveryStatus as "terkirim" | "simulasi_lokal",
        skippedDuplicate: true,
      };
    }
  }

  const maskedCode = `${input.accessCode.slice(0, 6)}••••`;
  const subject = `Kode Akses Keluarga SelamRia (${input.orderId})`;
  const htmlBody = `
    <div style="font-family: Nunito, Arial, sans-serif; color: #0E2F44; max-width: 560px; margin: 0 auto;">
      <h2 style="color: #0E7C9B;">Kode Akses Keluarga Anda Sudah Aktif</h2>
      <p>Gunakan email orang tua ini dan kode berikut melalui Gerbang Orang Tua untuk membuka seluruh bab belajar (${input.durationDays} hari, Paket ${input.planName}):</p>
      <div style="background: #E4F1F8; border: 2px solid #0E7C9B; border-radius: 16px; padding: 16px; text-align: center; margin: 18px 0;">
        <div style="font-size: 13px; font-weight: bold; color: #4A6B80;">KODE AKSES KELUARGA</div>
        <div style="font-size: 28px; font-weight: 800; letter-spacing: 3px; color: #0E2F44; margin-top: 6px;">${input.accessCode}</div>
      </div>
      <p style="font-size: 14px; color: #4A6B80;">Simpan kode ini untuk masuk di perangkat keluarga lainnya. Kami tidak pernah meminta data pribadi anak.</p>
    </div>
  `.trim();
  const textBody = `Kode akses keluarga SelamRia Anda untuk pesanan ${input.orderId} (Paket ${input.planName}): ${input.accessCode}.`;

  return deliverAndLogParentEmail({
    parentId: input.parentId,
    orderRecordId: input.orderRecordId,
    toEmail: input.toEmail,
    kind: "kode_akses",
    subject,
    htmlBody,
    textBody,
    safeLogPreview: `Kode akses ${maskedCode} untuk pesanan ${input.orderId} (Paket ${input.planName})`,
  });
}

export async function sendOrderConfirmationAndCodeEmail(input: {
  parentId: string;
  orderRecordId?: string;
  toEmail: string;
  orderId: string;
  planName: string;
  priceLabel: string;
  durationDays: number;
  accessCode: string;
}): Promise<SendEmailResult> {
  const confirmationResult = await sendOrderConfirmationEmail({
    parentId: input.parentId,
    orderRecordId: input.orderRecordId,
    toEmail: input.toEmail,
    orderId: input.orderId,
    planName: input.planName,
    priceLabel: input.priceLabel,
    durationDays: input.durationDays,
  });

  const codeResult = await sendAccessCodeEmail({
    parentId: input.parentId,
    orderRecordId: input.orderRecordId,
    toEmail: input.toEmail,
    orderId: input.orderId,
    planName: input.planName,
    durationDays: input.durationDays,
    accessCode: input.accessCode,
  });

  return {
    emailJobId: codeResult.emailJobId || confirmationResult.emailJobId,
    emailLogId: codeResult.emailLogId || confirmationResult.emailLogId,
    provider: codeResult.provider,
    deliveryStatus: codeResult.deliveryStatus,
    skippedDuplicate:
      confirmationResult.skippedDuplicate && codeResult.skippedDuplicate,
  };
}

export async function sendResentAccessCodeEmail(input: {
  parentId: string;
  orderRecordId?: string;
  toEmail: string;
  accessCode: string;
}): Promise<SendEmailResult> {
  const subject = "Kode Akses Baru SelamRia untuk Perangkat Keluarga";
  const htmlBody = `
    <div style="font-family: Nunito, Arial, sans-serif; color: #0E2F44; max-width: 560px; margin: 0 auto;">
      <h2 style="color: #0E7C9B;">Kode Akses Baru Anda Sudah Siap</h2>
      <p>Sesuai permintaan Ayah &amp; Bunda, berikut adalah kode akses terbaru untuk masuk di perangkat baru. Kode akses sebelumnya otomatis dinonaktifkan.</p>
      <div style="background: #FDE7C6; border: 2px solid #F2A03D; border-radius: 16px; padding: 16px; text-align: center; margin: 18px 0;">
        <div style="font-size: 13px; font-weight: bold; color: #3A2000;">KODE AKSES BARU</div>
        <div style="font-size: 28px; font-weight: 800; letter-spacing: 3px; color: #0E2F44; margin-top: 6px;">${input.accessCode}</div>
      </div>
      <p style="font-size: 14px; color: #4A6B80;">Salam hangat, Tim SelamRia (halo@selamria.com)</p>
    </div>
  `.trim();

  const textBody = `Kode akses SelamRia terbaru Anda: ${input.accessCode}. Kode sebelumnya tidak berlaku lagi.`;

  const maskedCode = `${input.accessCode.slice(0, 6)}••••`;
  return deliverAndLogParentEmail({
    parentId: input.parentId,
    orderRecordId: input.orderRecordId,
    toEmail: input.toEmail,
    kind: "kirim_ulang_kode",
    subject,
    htmlBody,
    textBody,
    safeLogPreview: `Kirim ulang kode akses baru (${maskedCode}); kode lama dicabut.`,
  });
}

export async function sendAccessExpiryReminderEmail(input: {
  parentId: string;
  orderRecordId: string;
  toEmail: string;
  planName: string;
  endsAt: Date;
  daysRemaining: number;
  reminderTag?: "h7" | "h1";
}): Promise<SendEmailResult> {
  const endDateLabel = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
  }).format(input.endsAt);

  const stageLabel =
    input.reminderTag === "h1" ? "Besok (H-1)" : `${input.daysRemaining} Hari Lagi`;
  const subject = `Pengingat Tenang: Masa Akses Keluarga SelamRia Berakhir ${stageLabel}`;
  const htmlBody = `
    <div style="font-family: Nunito, Arial, sans-serif; color: #0E2F44; max-width: 560px; margin: 0 auto;">
      <h2 style="color: #0E7C9B;">Masa Akses Keluarga Akan Segera Berakhir</h2>
      <p>Halo Ayah &amp; Bunda, akses <strong>Paket ${input.planName}</strong> akan berakhir pada <strong>${endDateLabel}</strong> (${stageLabel}).</p>
      <p>SelamRia tidak pernah memperpanjang langganan atau menagih otomatis secara diam-diam. Apabila keluarga ingin melanjutkan menyelam bersama Duma, perpanjangan dapat dilakukan kapan saja di halaman Paket Orang Tua.</p>
      <p style="font-size: 14px; color: #4A6B80;">Email ini hanya dikirim ke alamat orang tua terdaftar tanpa data pribadi anak.</p>
    </div>
  `.trim();

  const textBody = `Pengingat tenang: masa akses Paket ${input.planName} berakhir pada ${endDateLabel} (${stageLabel}). Tidak ada tagihan otomatis.`;

  return deliverAndLogParentEmail({
    parentId: input.parentId,
    orderRecordId: input.orderRecordId,
    toEmail: input.toEmail,
    kind: "pengingat_masa_akses",
    subject,
    htmlBody,
    textBody,
    safeLogPreview: `Pengingat masa akses Paket ${input.planName} berakhir ${endDateLabel} (${stageLabel}).`,
  });
}

export async function sendAccessExpiredNoticeEmail(input: {
  parentId: string;
  orderRecordId: string;
  toEmail: string;
  planName: string;
  endedAt: Date;
}): Promise<SendEmailResult> {
  const [existing] = await db
    .select({ id: emailLogs.id, deliveryStatus: emailLogs.deliveryStatus })
    .from(emailLogs)
    .where(
      and(
        eq(emailLogs.orderId, input.orderRecordId),
        eq(emailLogs.kind, "masa_akses_berakhir")
      )
    )
    .limit(1);

  if (existing) {
    return {
      emailJobId: existing.id,
      emailLogId: existing.id,
      provider: existing.deliveryStatus === "terkirim" ? "resend" : "local_log",
      deliveryStatus: existing.deliveryStatus as
        | "terkirim"
        | "gagal"
        | "simulasi_lokal",
      skippedDuplicate: true,
    };
  }

  const endDateLabel = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
  }).format(input.endedAt);

  const subject = `Pemberitahuan Tenang: Masa Akses Paket ${input.planName} Telah Selesai`;
  const htmlBody = `
    <div style="font-family: Nunito, Arial, sans-serif; color: #0E2F44; max-width: 560px; margin: 0 auto;">
      <h2 style="color: #0E7C9B;">Masa Akses Keluarga Telah Berakhir</h2>
      <p>Halo Ayah &amp; Bunda, masa aktif <strong>Paket ${input.planName}</strong> telah berakhir pada <strong>${endDateLabel}</strong>.</p>
      <p>Tidak ada penagihan otomatis. Anak tetap dapat memainkan bab Coba Gratis bersama Duma kapan saja, dan orang tua dapat memperpanjang paket melalui Gerbang Orang Tua.</p>
      <p style="font-size: 14px; color: #4A6B80;">Email ini hanya dikirim ke alamat orang tua terdaftar tanpa data pribadi anak.</p>
    </div>
  `.trim();

  const textBody = `Masa akses Paket ${input.planName} telah selesai pada ${endDateLabel}. Tidak ada tagihan otomatis; bab Coba Gratis tetap tersedia.`;

  return deliverAndLogParentEmail({
    parentId: input.parentId,
    orderRecordId: input.orderRecordId,
    toEmail: input.toEmail,
    kind: "masa_akses_berakhir",
    subject,
    htmlBody,
    textBody,
    safeLogPreview: `Pemberitahuan masa akses Paket ${input.planName} berakhir pada ${endDateLabel}.`,
  });
}
