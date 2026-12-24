import crypto from "node:crypto";
import { and, desc, eq, inArray, isNull } from "drizzle-orm";
import {
  accessCodes,
  accessGrants,
  db,
  emailLogs,
  orders,
  parents,
  parentSettings,
  plans,
} from "@/db";
import {
  generatePlainAccessCode,
  hashAccessCode,
} from "@/lib/access-grant";
import { recordAdminAudit, type AuthenticatedAdmin } from "@/lib/admin-auth";
import { sendResentAccessCodeEmail } from "@/lib/email-service";

export type ParentAccessState = "aktif" | "berakhir" | "dicabut" | "belum_aktif";

export interface ParentAccessOverviewItem {
  parentId: string;
  username: string | null;
  email: string;
  createdAt: string;
  accessStatus: ParentAccessState;
  grantId: string | null;
  orderId: string | null;
  startsAt: string | null;
  endsAt: string | null;
  remainingDays: number | null;
  expiringSoon: boolean;
  lastReminderTag: string | null;
  activeCodeHint: string | null;
  activeCodeCreatedAt: string | null;
  totalOrders: number;
  totalPaidIdr: number;
  emailCount: number;
  linkedDevices: number;
  latestOrder: {
    midtransOrderId: string;
    planId: string;
    planName: string;
    amountIdr: number;
    status: string;
    paymentChannel: string;
    createdAt: string;
  } | null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function pickPlanIdForDuration(
  durationDays: number,
  requestedPlanId?: string | null
): "bulanan" | "semester" | "tahunan" | "coba" {
  if (
    requestedPlanId === "bulanan" ||
    requestedPlanId === "semester" ||
    requestedPlanId === "tahunan" ||
    requestedPlanId === "coba"
  ) {
    return requestedPlanId;
  }
  if (durationDays >= 300) return "tahunan";
  if (durationDays >= 120) return "semester";
  return "bulanan";
}

export function computeEffectiveGrantStatus(
  rawStatus: string | null | undefined,
  endsAt: Date | null | undefined,
  nowMs: number
): { status: ParentAccessState; remainingDays: number | null; expiringSoon: boolean } {
  if (!rawStatus || !endsAt) {
    return { status: "belum_aktif", remainingDays: null, expiringSoon: false };
  }
  if (rawStatus === "dicabut") {
    return { status: "dicabut", remainingDays: 0, expiringSoon: false };
  }
  const diffMs = endsAt.getTime() - nowMs;
  if (rawStatus !== "aktif" || diffMs <= 0) {
    return { status: "berakhir", remainingDays: 0, expiringSoon: false };
  }
  const remainingDays = Math.ceil(diffMs / DAY_MS);
  return {
    status: "aktif",
    remainingDays,
    expiringSoon: remainingDays <= 7,
  };
}

export async function listParentAccessOverviews(options?: {
  q?: string;
  status?: string;
}): Promise<{
  summary: {
    totalParents: number;
    activeCount: number;
    expiringSoonCount: number;
    expiredOrRevokedCount: number;
    noAccessCount: number;
  };
  parents: ParentAccessOverviewItem[];
}> {
  const nowMs = Date.now();
  const parentRows = await db
    .select()
    .from(parents)
    .orderBy(desc(parents.createdAt));

  if (parentRows.length === 0) {
    return {
      summary: {
        totalParents: 0,
        activeCount: 0,
        expiringSoonCount: 0,
        expiredOrRevokedCount: 0,
        noAccessCount: 0,
      },
      parents: [],
    };
  }

  const parentIds = parentRows.map((p) => p.id);

  const [grantRows, codeRows, orderRows, planRows, emailRows, settingRows] =
    await Promise.all([
      db
        .select()
        .from(accessGrants)
        .where(inArray(accessGrants.parentId, parentIds))
        .orderBy(desc(accessGrants.endsAt)),
      db
        .select()
        .from(accessCodes)
        .where(
          and(
            inArray(accessCodes.parentId, parentIds),
            isNull(accessCodes.revokedAt)
          )
        )
        .orderBy(desc(accessCodes.createdAt)),
      db
        .select()
        .from(orders)
        .where(inArray(orders.parentId, parentIds))
        .orderBy(desc(orders.createdAt)),
      db.select().from(plans),
      db
        .select({ parentId: emailLogs.parentId })
        .from(emailLogs)
        .where(inArray(emailLogs.parentId, parentIds)),
      db
        .select({ parentId: parentSettings.parentId })
        .from(parentSettings)
        .where(inArray(parentSettings.parentId, parentIds)),
    ]);

  const planNameById = new Map(planRows.map((p) => [p.id, p.name]));

  const latestGrantByParent = new Map<string, (typeof grantRows)[number]>();
  for (const g of grantRows) {
    const existing = latestGrantByParent.get(g.parentId);
    if (!existing) {
      latestGrantByParent.set(g.parentId, g);
    } else if (existing.status !== "aktif" && g.status === "aktif") {
      latestGrantByParent.set(g.parentId, g);
    }
  }

  const activeCodeByParent = new Map<string, (typeof codeRows)[number]>();
  for (const c of codeRows) {
    if (!activeCodeByParent.has(c.parentId)) {
      activeCodeByParent.set(c.parentId, c);
    }
  }

  const ordersByParent = new Map<string, (typeof orderRows)[number][]>();
  for (const o of orderRows) {
    const list = ordersByParent.get(o.parentId) ?? [];
    list.push(o);
    ordersByParent.set(o.parentId, list);
  }

  const emailCountByParent = new Map<string, number>();
  for (const e of emailRows) {
    emailCountByParent.set(
      e.parentId,
      (emailCountByParent.get(e.parentId) ?? 0) + 1
    );
  }

  const deviceCountByParent = new Map<string, number>();
  for (const s of settingRows) {
    if (s.parentId) {
      deviceCountByParent.set(
        s.parentId,
        (deviceCountByParent.get(s.parentId) ?? 0) + 1
      );
    }
  }

  const allItems: ParentAccessOverviewItem[] = parentRows.map((p) => {
    const grant = latestGrantByParent.get(p.id);
    const code = activeCodeByParent.get(p.id);
    const pOrders = ordersByParent.get(p.id) ?? [];
    const latestOrder = pOrders[0] ?? null;

    const computed = computeEffectiveGrantStatus(
      grant?.status,
      grant?.endsAt,
      nowMs
    );

    const totalPaidIdr = pOrders
      .filter((o) => o.status === "lunas")
      .reduce((acc, o) => acc + o.amountIdr, 0);

    return {
      parentId: p.id,
      username: p.username ?? null,
      email: p.email,
      createdAt: p.createdAt.toISOString(),
      accessStatus: computed.status,
      grantId: grant?.id ?? null,
      orderId: grant?.orderId ?? latestOrder?.id ?? null,
      startsAt: grant?.startsAt.toISOString() ?? null,
      endsAt: grant?.endsAt.toISOString() ?? null,
      remainingDays: computed.remainingDays,
      expiringSoon: computed.expiringSoon,
      lastReminderTag: grant?.lastReminderTag ?? null,
      activeCodeHint: code?.codeHint ?? null,
      activeCodeCreatedAt: code?.createdAt.toISOString() ?? null,
      totalOrders: pOrders.length,
      totalPaidIdr,
      emailCount: emailCountByParent.get(p.id) ?? 0,
      linkedDevices: deviceCountByParent.get(p.id) ?? 0,
      latestOrder: latestOrder
        ? {
            midtransOrderId: latestOrder.midtransOrderId,
            planId: latestOrder.planId,
            planName: planNameById.get(latestOrder.planId) ?? latestOrder.planId,
            amountIdr: latestOrder.amountIdr,
            status: latestOrder.status,
            paymentChannel: latestOrder.paymentChannel ?? "Midtrans",
            createdAt: latestOrder.createdAt.toISOString(),
          }
        : null,
    };
  });

  const summary = {
    totalParents: allItems.length,
    activeCount: allItems.filter((i) => i.accessStatus === "aktif").length,
    expiringSoonCount: allItems.filter(
      (i) => i.accessStatus === "aktif" && i.expiringSoon
    ).length,
    expiredOrRevokedCount: allItems.filter(
      (i) => i.accessStatus === "berakhir" || i.accessStatus === "dicabut"
    ).length,
    noAccessCount: allItems.filter((i) => i.accessStatus === "belum_aktif")
      .length,
  };

  const q = options?.q?.trim().toLowerCase() ?? "";
  const statusFilter = options?.status?.trim().toLowerCase() ?? "";

  const filtered = allItems.filter((item) => {
    if (statusFilter && statusFilter !== "semua") {
      if (statusFilter === "segera_berakhir") {
        if (!(item.accessStatus === "aktif" && item.expiringSoon)) return false;
      } else if (item.accessStatus !== statusFilter) {
        return false;
      }
    }
    if (q) {
      const hay = [
        item.username ?? "",
        item.email,
        item.activeCodeHint ?? "",
        item.latestOrder?.midtransOrderId ?? "",
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return { summary, parents: filtered };
}

/**
 * Grants manual/complimentary family access for a parent email (creating parent + manual order
 * + active grant + single active hashed access code), with zero child PII.
 */
export async function grantManualParentAccessByOwner(input: {
  email: string;
  username?: string;
  durationDays: number;
  planId?: string;
  note?: string;
  sendEmail: boolean;
  admin: AuthenticatedAdmin;
}): Promise<{
  parentId: string;
  username: string | null;
  email: string;
  orderId: string;
  midtransOrderId: string;
  endsAt: Date;
  plainCode: string;
  codeHint: string;
  deliveryStatus: string;
}> {
  const email = input.email.trim().toLowerCase();
  const cleanUsername = input.username?.trim().toLowerCase() || null;
  const durationDays = Math.max(1, Math.min(730, Math.round(input.durationDays)));
  const planId = pickPlanIdForDuration(durationDays, input.planId);
  const now = new Date();
  const note =
    input.note?.trim() ||
    `Akses diaktifkan manual (${durationDays} hari) oleh Pemilik ${input.admin.name}.`;

  let [parent] = await db
    .select()
    .from(parents)
    .where(eq(parents.email, email))
    .limit(1);

  if (!parent) {
    const newParentId = `par_${crypto.randomUUID()}`;
    await db.insert(parents).values({
      id: newParentId,
      username: cleanUsername,
      email,
      createdAt: now,
    });
    const [inserted] = await db
      .select()
      .from(parents)
      .where(eq(parents.id, newParentId))
      .limit(1);
    parent = inserted;
  } else if (cleanUsername && !parent.username) {
    await db
      .update(parents)
      .set({ username: cleanUsername })
      .where(eq(parents.id, parent.id));
    parent = { ...parent, username: cleanUsername };
  }

  // If parent already has an active grant, extend from its endsAt; otherwise start from now
  const [existingActiveGrant] = await db
    .select()
    .from(accessGrants)
    .where(
      and(
        eq(accessGrants.parentId, parent.id),
        eq(accessGrants.status, "aktif")
      )
    )
    .orderBy(desc(accessGrants.endsAt))
    .limit(1);

  const baseStart =
    existingActiveGrant && existingActiveGrant.endsAt.getTime() > now.getTime()
      ? existingActiveGrant.endsAt
      : now;
  const endsAt = new Date(baseStart.getTime() + durationDays * DAY_MS);

  const orderRecordId = `ord_man_${crypto.randomUUID()}`;
  const midtransOrderId = `SLR-ADM-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  await db.insert(orders).values({
    id: orderRecordId,
    parentId: parent.id,
    planId,
    midtransOrderId,
    paymentChannel: "Aktivasi Manual Pemilik",
    status: "lunas",
    amountIdr: 0,
    paymentMode: "manual_pemilik",
    supportNotesJson: JSON.stringify([note]),
    paidAt: now,
    createdAt: now,
    updatedAt: now,
  });

  if (existingActiveGrant) {
    await db
      .update(accessGrants)
      .set({
        status: "aktif",
        endsAt,
        lastReminderTag:
          endsAt.getTime() - now.getTime() > 7 * DAY_MS
            ? null
            : existingActiveGrant.lastReminderTag,
      })
      .where(eq(accessGrants.id, existingActiveGrant.id));
  } else {
    await db.insert(accessGrants).values({
      id: crypto.randomUUID(),
      parentId: parent.id,
      orderId: orderRecordId,
      startsAt: now,
      endsAt,
      status: "aktif",
    });
  }

  // Rotate older active codes so only the newest issued code works
  await db
    .update(accessCodes)
    .set({ revokedAt: now })
    .where(
      and(eq(accessCodes.parentId, parent.id), isNull(accessCodes.revokedAt))
    );

  const plainCode = generatePlainAccessCode();
  const codeHint = `${plainCode.slice(0, 6)}••••`;

  await db.insert(accessCodes).values({
    id: crypto.randomUUID(),
    parentId: parent.id,
    orderId: orderRecordId,
    codeHash: hashAccessCode(plainCode),
    codeHint,
    createdAt: now,
  });

  let deliveryStatus = "tidak_dikirim";
  if (input.sendEmail) {
    const mail = await sendResentAccessCodeEmail({
      parentId: parent.id,
      orderRecordId,
      toEmail: parent.email,
      accessCode: plainCode,
    });
    deliveryStatus = mail.deliveryStatus;
  }

  await recordAdminAudit({
    adminUserId: input.admin.id,
    actorName: input.admin.name,
    actorRole: input.admin.role,
    action: `Mengaktifkan akses manual ${durationDays} hari untuk ${parent.email} (${midtransOrderId})`,
    targetType: "parent_access",
    targetId: parent.id,
    details: { durationDays, endsAt: endsAt.toISOString(), sendEmail: input.sendEmail },
  });

  return {
    parentId: parent.id,
    username: parent.username ?? null,
    email: parent.email,
    orderId: orderRecordId,
    midtransOrderId,
    endsAt,
    plainCode,
    codeHint,
    deliveryStatus,
  };
}
