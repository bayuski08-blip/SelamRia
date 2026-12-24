import { and, eq, gt, lt, lte } from "drizzle-orm";
import { accessGrants, db, orders, parents, plans } from "@/db";
import { recordAdminAudit, type AuthenticatedAdmin } from "@/lib/admin-auth";
import {
  sendAccessExpiredNoticeEmail,
  sendAccessExpiryReminderEmail,
} from "@/lib/email-service";

export interface ExpiryReminderCandidate {
  grantId: string;
  orderId: string;
  midtransOrderId: string;
  parentId: string;
  parentEmail: string;
  planName: string;
  endsAt: string;
  daysRemaining: number;
  lastReminderTag: string | null;
  nextReminderTag: "h7" | "h1";
  alreadyReminded: boolean;
}

export async function listExpiringAccessCandidates(
  windowDays = 7
): Promise<ExpiryReminderCandidate[]> {
  const safeDays = Math.max(1, Math.min(30, Math.round(windowDays)));
  const now = new Date();
  const horizon = new Date(now.getTime() + safeDays * 24 * 60 * 60 * 1000);

  const rows = await db
    .select({
      grantId: accessGrants.id,
      lastReminderTag: accessGrants.lastReminderTag,
      orderId: orders.id,
      midtransOrderId: orders.midtransOrderId,
      parentId: parents.id,
      parentEmail: parents.email,
      planName: plans.name,
      endsAt: accessGrants.endsAt,
    })
    .from(accessGrants)
    .innerJoin(orders, eq(accessGrants.orderId, orders.id))
    .innerJoin(parents, eq(accessGrants.parentId, parents.id))
    .innerJoin(plans, eq(orders.planId, plans.id))
    .where(
      and(
        eq(accessGrants.status, "aktif"),
        eq(orders.status, "lunas"),
        gt(accessGrants.endsAt, now),
        lte(accessGrants.endsAt, horizon)
      )
    );

  return rows.map((row) => {
    const msLeft = row.endsAt.getTime() - now.getTime();
    const daysRemaining = Math.max(1, Math.ceil(msLeft / (24 * 60 * 60 * 1000)));
    const nextReminderTag: "h7" | "h1" = daysRemaining <= 1 ? "h1" : "h7";
    const alreadyReminded =
      row.lastReminderTag === nextReminderTag ||
      (nextReminderTag === "h7" && row.lastReminderTag === "h1");

    return {
      grantId: row.grantId,
      orderId: row.orderId,
      midtransOrderId: row.midtransOrderId,
      parentId: row.parentId,
      parentEmail: row.parentEmail,
      planName: row.planName,
      endsAt: row.endsAt.toISOString(),
      daysRemaining,
      lastReminderTag: row.lastReminderTag,
      nextReminderTag,
      alreadyReminded,
    };
  });
}

export interface ExpiryReminderSweepResult {
  checkedAt: string;
  windowDays: number;
  expiredMarkedCount: number;
  expiredNotifiedCount: number;
  candidatesCount: number;
  sentCount: number;
  skippedAlreadyReminded: number;
  deliveries: Array<{
    orderId: string;
    recipientEmail: string;
    deliveryStatus: string;
    emailLogId: string;
    tag: string;
  }>;
}

export async function runAccessExpiryReminderSweep(options?: {
  windowDays?: number;
  triggeredByAdmin?: AuthenticatedAdmin | null;
}): Promise<ExpiryReminderSweepResult> {
  const windowDays = Math.max(
    1,
    Math.min(30, Math.round(options?.windowDays ?? 7))
  );
  const now = new Date();

  const expiredRows = await db
    .select({
      grantId: accessGrants.id,
      endsAt: accessGrants.endsAt,
      orderId: orders.id,
      midtransOrderId: orders.midtransOrderId,
      parentId: parents.id,
      parentEmail: parents.email,
      planName: plans.name,
    })
    .from(accessGrants)
    .innerJoin(orders, eq(accessGrants.orderId, orders.id))
    .innerJoin(parents, eq(accessGrants.parentId, parents.id))
    .innerJoin(plans, eq(orders.planId, plans.id))
    .where(
      and(eq(accessGrants.status, "aktif"), lt(accessGrants.endsAt, now))
    );

  const deliveries: ExpiryReminderSweepResult["deliveries"] = [];
  let expiredNotifiedCount = 0;

  for (const expired of expiredRows) {
    await db
      .update(accessGrants)
      .set({ status: "berakhir", lastReminderTag: "expired" })
      .where(eq(accessGrants.id, expired.grantId));

    const res = await sendAccessExpiredNoticeEmail({
      parentId: expired.parentId,
      orderRecordId: expired.orderId,
      toEmail: expired.parentEmail,
      planName: expired.planName,
      endedAt: expired.endsAt,
    });

    if (!res.skippedDuplicate) {
      expiredNotifiedCount += 1;
      deliveries.push({
        orderId: expired.midtransOrderId,
        recipientEmail: expired.parentEmail,
        deliveryStatus: res.deliveryStatus,
        emailLogId: res.emailLogId,
        tag: "expired",
      });
    }
  }

  const candidates = await listExpiringAccessCandidates(windowDays);
  let sentCount = 0;
  let skippedAlreadyReminded = 0;

  for (const candidate of candidates) {
    if (candidate.alreadyReminded) {
      skippedAlreadyReminded += 1;
      continue;
    }

    const res = await sendAccessExpiryReminderEmail({
      parentId: candidate.parentId,
      orderRecordId: candidate.orderId,
      toEmail: candidate.parentEmail,
      planName: candidate.planName,
      endsAt: new Date(candidate.endsAt),
      daysRemaining: candidate.daysRemaining,
      reminderTag: candidate.nextReminderTag,
    });

    await db
      .update(accessGrants)
      .set({ lastReminderTag: candidate.nextReminderTag })
      .where(eq(accessGrants.id, candidate.grantId));

    if (res.skippedDuplicate) {
      skippedAlreadyReminded += 1;
    } else {
      sentCount += 1;
      deliveries.push({
        orderId: candidate.midtransOrderId,
        recipientEmail: candidate.parentEmail,
        deliveryStatus: res.deliveryStatus,
        emailLogId: res.emailLogId,
        tag: candidate.nextReminderTag,
      });
    }
  }

  if (options?.triggeredByAdmin) {
    await recordAdminAudit({
      adminUserId: options.triggeredByAdmin.id,
      actorName: options.triggeredByAdmin.name,
      actorRole: options.triggeredByAdmin.role,
      action: `Menjalankan penjadwal pengingat masa akses (${sentCount} pengingat, ${expiredNotifiedCount} selesai)`,
      targetType: "email_log",
      targetId: "scheduler-pengingat",
      details: {
        windowDays,
        sentCount,
        expiredNotifiedCount,
        skippedAlreadyReminded,
        expiredMarkedCount: expiredRows.length,
      },
    });
  }

  return {
    checkedAt: now.toISOString(),
    windowDays,
    expiredMarkedCount: expiredRows.length,
    expiredNotifiedCount,
    candidatesCount: candidates.length,
    sentCount,
    skippedAlreadyReminded,
    deliveries,
  };
}
