import crypto from "node:crypto";
import { and, desc, eq, isNull, ne, or } from "drizzle-orm";
import {
  accessCodes,
  accessGrants,
  db,
  orders,
  parents,
  plans,
  refundRequests,
} from "@/db";
import {
  activateAccessGrantIdempotently,
  generatePlainAccessCode,
  hashAccessCode,
  revokeAccessGrantForOrder,
} from "@/lib/access-grant";
import { recordAdminAudit, type AuthenticatedAdmin } from "@/lib/admin-auth";
import {
  sendOrderConfirmationAndCodeEmail,
  sendResentAccessCodeEmail,
} from "@/lib/email-service";

export async function findOrderWithParentAndPlan(orderIdOrMidtransId: string) {
  const [row] = await db
    .select({
      order: orders,
      parentEmail: parents.email,
      planName: plans.name,
      durationDays: plans.durationDays,
      priceLabel: plans.priceLabel,
    })
    .from(orders)
    .innerJoin(parents, eq(orders.parentId, parents.id))
    .innerJoin(plans, eq(orders.planId, plans.id))
    .where(
      or(
        eq(orders.id, orderIdOrMidtransId),
        eq(orders.midtransOrderId, orderIdOrMidtransId)
      )
    )
    .limit(1);

  return row ?? null;
}

export async function appendOrderSupportNote(
  orderId: string,
  existingNotesJson: string | null,
  newNote: string
): Promise<string[]> {
  let notes: string[] = [];
  if (existingNotesJson) {
    try {
      const parsed = JSON.parse(existingNotesJson);
      if (Array.isArray(parsed)) {
        notes = parsed.filter((n): n is string => typeof n === "string");
      }
    } catch {
      notes = [];
    }
  }
  const updated = [...notes, newNote];
  await db
    .update(orders)
    .set({
      supportNotesJson: JSON.stringify(updated),
      updatedAt: new Date(),
    })
    .where(eq(orders.id, orderId));
  return updated;
}

export async function resendAccessCodeByAdmin(
  orderIdOrMidtransId: string,
  admin: AuthenticatedAdmin
): Promise<
  | {
      ok: true;
      orderId: string;
      parentEmail: string;
      codeHint: string;
      deliveryStatus: string;
      endsAt: string;
      supportNotes: string[];
    }
  | { ok: false; status: number; error: string }
> {
  const record = await findOrderWithParentAndPlan(orderIdOrMidtransId);
  if (!record) {
    return { ok: false, status: 404, error: "Pesanan tidak ditemukan." };
  }

  const { order, parentEmail, durationDays } = record;
  if (order.status !== "lunas") {
    return {
      ok: false,
      status: 400,
      error: "Kode akses hanya dapat dikirim ulang untuk pesanan berstatus Lunas.",
    };
  }

  const now = new Date();
  let [grant] = await db
    .select()
    .from(accessGrants)
    .where(eq(accessGrants.orderId, order.id))
    .limit(1);

  let endsAt: Date;
  if (!grant) {
    const activated = await activateAccessGrantIdempotently({
      parentId: order.parentId,
      orderId: order.id,
      durationDays,
    });
    const [freshGrant] = await db
      .select()
      .from(accessGrants)
      .where(eq(accessGrants.id, activated.grantId))
      .limit(1);
    grant = freshGrant;
    endsAt = freshGrant.endsAt;
  } else {
    endsAt =
      grant.endsAt.getTime() > now.getTime()
        ? grant.endsAt
        : new Date(
            now.getTime() + Math.max(1, durationDays) * 24 * 60 * 60 * 1000
          );
    if (grant.status !== "aktif" || grant.endsAt.getTime() <= now.getTime()) {
      await db
        .update(accessGrants)
        .set({ status: "aktif", endsAt })
        .where(eq(accessGrants.id, grant.id));
    }
  }

  // Revoke any currently active codes for this parent so only the newly issued code works
  await db
    .update(accessCodes)
    .set({ revokedAt: now })
    .where(
      and(
        eq(accessCodes.parentId, order.parentId),
        isNull(accessCodes.revokedAt)
      )
    );

  const newCode = generatePlainAccessCode();
  const codeHint = `${newCode.slice(0, 6)}••••`;

  await db.insert(accessCodes).values({
    id: crypto.randomUUID(),
    parentId: order.parentId,
    orderId: order.id,
    codeHash: hashAccessCode(newCode),
    codeHint,
    createdAt: now,
  });

  const emailRes = await sendResentAccessCodeEmail({
    parentId: order.parentId,
    orderRecordId: order.id,
    toEmail: parentEmail,
    accessCode: newCode,
  });

  const supportNotes = await appendOrderSupportNote(
    order.id,
    order.supportNotesJson,
    `[${admin.name}] Mengirim ulang kode akses baru (${codeHint}) ke ${parentEmail}; kode lama dicabut.`
  );

  await recordAdminAudit({
    adminUserId: admin.id,
    actorName: admin.name,
    actorRole: admin.role,
    action: `Mengirim ulang kode akses baru (${codeHint}) untuk pesanan ${order.midtransOrderId}`,
    targetType: "access_code",
    targetId: order.id,
    details: {
      midtransOrderId: order.midtransOrderId,
      codeHint,
      deliveryStatus: emailRes.deliveryStatus,
    },
  });

  return {
    ok: true,
    orderId: order.midtransOrderId,
    parentEmail,
    codeHint,
    deliveryStatus: emailRes.deliveryStatus,
    endsAt: endsAt.toISOString(),
    supportNotes,
  };
}

export async function reactivateAccessByAdmin(
  orderIdOrMidtransId: string,
  admin: AuthenticatedAdmin
): Promise<
  | {
      ok: true;
      orderId: string;
      parentEmail: string;
      accessGrantStatus: string;
      endsAt: string;
      codeHint: string | null;
      supportNotes: string[];
    }
  | { ok: false; status: number; error: string }
> {
  const record = await findOrderWithParentAndPlan(orderIdOrMidtransId);
  if (!record) {
    return { ok: false, status: 404, error: "Pesanan tidak ditemukan." };
  }

  const { order, parentEmail, planName, priceLabel, durationDays } = record;
  if (order.status !== "lunas") {
    return {
      ok: false,
      status: 400,
      error: "Akses keluarga hanya dapat diaktifkan untuk pesanan berstatus Lunas.",
    };
  }

  const now = new Date();
  const [existingGrant] = await db
    .select()
    .from(accessGrants)
    .where(eq(accessGrants.orderId, order.id))
    .limit(1);

  let endsAt: Date;
  let codeHint: string | null = null;

  if (!existingGrant) {
    const activated = await activateAccessGrantIdempotently({
      parentId: order.parentId,
      orderId: order.id,
      durationDays,
    });
    endsAt = new Date(
      now.getTime() + Math.max(1, durationDays) * 24 * 60 * 60 * 1000
    );
    codeHint = activated.codeHint;

    if (activated.plainAccessCode) {
      await sendOrderConfirmationAndCodeEmail({
        parentId: order.parentId,
        orderRecordId: order.id,
        toEmail: parentEmail,
        orderId: order.midtransOrderId,
        planName,
        priceLabel,
        durationDays,
        accessCode: activated.plainAccessCode,
      });
    }
  } else {
    endsAt =
      existingGrant.endsAt.getTime() > now.getTime()
        ? existingGrant.endsAt
        : new Date(
            now.getTime() + Math.max(1, durationDays) * 24 * 60 * 60 * 1000
          );

    await db
      .update(accessGrants)
      .set({ status: "aktif", endsAt })
      .where(eq(accessGrants.id, existingGrant.id));

    const [activeCode] = await db
      .select()
      .from(accessCodes)
      .where(
        and(
          eq(accessCodes.parentId, order.parentId),
          isNull(accessCodes.revokedAt)
        )
      )
      .limit(1);
    codeHint = activeCode?.codeHint ?? null;
  }

  const supportNotes = await appendOrderSupportNote(
    order.id,
    order.supportNotesJson,
    `[${admin.name}] Mengaktifkan kembali akses keluarga hingga ${endsAt.toISOString().slice(0, 10)}.`
  );

  await recordAdminAudit({
    adminUserId: admin.id,
    actorName: admin.name,
    actorRole: admin.role,
    action: `Mengaktifkan kembali akses keluarga pesanan ${order.midtransOrderId}`,
    targetType: "order",
    targetId: order.id,
    details: {
      midtransOrderId: order.midtransOrderId,
      endsAt: endsAt.toISOString(),
    },
  });

  return {
    ok: true,
    orderId: order.midtransOrderId,
    parentEmail,
    accessGrantStatus: "aktif",
    endsAt: endsAt.toISOString(),
    codeHint,
    supportNotes,
  };
}

export type BackendRefundCase =
  | "pembayaran_ganda"
  | "akses_gagal_aktif"
  | "berubah_pikiran"
  | "lainnya";

export async function processRefundByAdmin(input: {
  orderIdOrMidtransId: string;
  requestedCase: string;
  reasonNote: string;
  admin: AuthenticatedAdmin;
}): Promise<
  | {
      ok: true;
      refundId: string;
      orderId: string;
      status: "dikembalikan";
      accessGrantStatus: "berakhir";
      amountIdr: number;
      processedByName: string;
      processedAt: string;
      supportNotes: string[];
    }
  | {
      ok: false;
      status: number;
      error: string;
      rejectedRefundId?: string;
    }
> {
  const record = await findOrderWithParentAndPlan(input.orderIdOrMidtransId);
  if (!record) {
    return { ok: false, status: 404, error: "Pesanan tidak ditemukan." };
  }

  const { order } = record;
  const cleanedNote = input.reasonNote.trim();
  if (cleanedNote.length < 5) {
    return {
      ok: false,
      status: 400,
      error:
        "Catatan verifikasi dukungan minimal 5 karakter wajib diisi sebelum memproses pengembalian dana.",
    };
  }

  if (order.status === "dikembalikan") {
    return {
      ok: false,
      status: 409,
      error: "Pesanan ini sudah pernah dikembalikan sebelumnya.",
    };
  }

  if (order.status !== "lunas") {
    return {
      ok: false,
      status: 400,
      error:
        "Pengembalian dana hanya berlaku untuk pesanan yang pembayarannya berstatus Lunas.",
    };
  }

  const normalizedCase = input.requestedCase.trim();
  const isPolicyEligibleCase =
    normalizedCase === "pembayaran_ganda" ||
    normalizedCase === "akses_gagal_aktif";

  const rejectWithLog = async (
    rejectionReason: string,
    httpStatus = 422
  ): Promise<{
    ok: false;
    status: number;
    error: string;
    rejectedRefundId: string;
  }> => {
    const rejectedRefundId = `rfnd_${crypto.randomUUID()}`;
    await db.insert(refundRequests).values({
      id: rejectedRefundId,
      orderId: order.id,
      requestedCase: normalizedCase || "lainnya",
      status: "ditolak",
      reasonNote: cleanedNote,
      rejectionReason,
      amountIdr: order.amountIdr,
      processedByAdminId: input.admin.id,
      processedByName: input.admin.name,
    });

    await recordAdminAudit({
      adminUserId: input.admin.id,
      actorName: input.admin.name,
      actorRole: input.admin.role,
      action: `Menolak pengajuan pengembalian dana ${order.midtransOrderId} (${normalizedCase})`,
      targetType: "refund",
      targetId: order.id,
      details: {
        requestedCase: normalizedCase,
        rejectionReason,
        rejectedRefundId,
      },
    });

    return {
      ok: false,
      status: httpStatus,
      error: rejectionReason,
      rejectedRefundId,
    };
  };

  if (!isPolicyEligibleCase) {
    return rejectWithLog(
      "Pengembalian dana ditolak oleh kebijakan SelamRia: permintaan karena berubah pikiran atau alasan di luar gangguan teknis tidak memenuhi syarat. Hanya kasus pembayaran ganda atau akses gagal aktif yang berhak mendapat pengembalian dana."
    );
  }

  if (normalizedCase === "pembayaran_ganda") {
    const duplicateOrders = await db
      .select({ id: orders.id })
      .from(orders)
      .where(
        and(
          eq(orders.parentId, order.parentId),
          eq(orders.planId, order.planId),
          eq(orders.status, "lunas"),
          ne(orders.id, order.id)
        )
      )
      .orderBy(desc(orders.createdAt))
      .limit(1);

    const hasEvidence =
      order.eligibleRefundReason === "pembayaran_ganda" ||
      duplicateOrders.length > 0;
    if (!hasEvidence) {
      return rejectWithLog(
        "Validasi pembayaran ganda gagal: tidak ditemukan indikasi ataupun catatan transaksi Lunas ganda untuk pesanan ini."
      );
    }
  }

  if (normalizedCase === "akses_gagal_aktif") {
    const [grant] = await db
      .select()
      .from(accessGrants)
      .where(eq(accessGrants.orderId, order.id))
      .limit(1);

    const hasFailureEvidence =
      order.eligibleRefundReason === "akses_gagal_aktif" ||
      !grant ||
      grant.status !== "aktif";

    if (!hasFailureEvidence) {
      return rejectWithLog(
        "Validasi akses gagal aktif ditolak: hak akses keluarga untuk pesanan ini tercatat Aktif. Gunakan aksi kirim ulang kode akses apabila orang tua kesulitan masuk."
      );
    }
  }

  const now = new Date();
  const refundId = `rfnd_${crypto.randomUUID()}`;

  await db.insert(refundRequests).values({
    id: refundId,
    orderId: order.id,
    requestedCase: normalizedCase,
    status: "disetujui",
    reasonNote: cleanedNote,
    rejectionReason: null,
    amountIdr: order.amountIdr,
    processedByAdminId: input.admin.id,
    processedByName: input.admin.name,
    processedAt: now,
  });

  await db
    .update(orders)
    .set({ status: "dikembalikan", updatedAt: now })
    .where(eq(orders.id, order.id));

  await revokeAccessGrantForOrder(order.id);
  await db
    .update(accessCodes)
    .set({ revokedAt: now })
    .where(
      and(eq(accessCodes.orderId, order.id), isNull(accessCodes.revokedAt))
    );

  const supportNotes = await appendOrderSupportNote(
    order.id,
    order.supportNotesJson,
    `[${input.admin.name}] Pengembalian dana disetujui (${normalizedCase}: ${cleanedNote}). Status menjadi Dikembalikan dan akses dicabut.`
  );

  await recordAdminAudit({
    adminUserId: input.admin.id,
    actorName: input.admin.name,
    actorRole: input.admin.role,
    action: `Memproses pengembalian dana pesanan ${order.midtransOrderId} (${normalizedCase})`,
    targetType: "refund",
    targetId: order.id,
    details: {
      refundId,
      midtransOrderId: order.midtransOrderId,
      requestedCase: normalizedCase,
      amountIdr: order.amountIdr,
      reasonNote: cleanedNote,
    },
  });

  return {
    ok: true,
    refundId,
    orderId: order.midtransOrderId,
    status: "dikembalikan",
    accessGrantStatus: "berakhir",
    amountIdr: order.amountIdr,
    processedByName: input.admin.name,
    processedAt: now.toISOString(),
    supportNotes,
  };
}
