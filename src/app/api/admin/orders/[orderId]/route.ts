import { NextResponse, connection } from "next/server";
import { desc, eq, or } from "drizzle-orm";
import {
  accessCodes,
  accessGrants,
  db,
  emailLogs,
  orders,
  parents,
  plans,
  refundRequests,
} from "@/db";
import { requireAdminRoles } from "@/lib/admin-auth";
import { getOrderStatusDetails } from "@/lib/midtrans";

export async function GET(
  req: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik", "dukungan"], req);
    if (!auth.ok) return auth.response;

    const { orderId } = await context.params;
    const [row] = await db
      .select({
        id: orders.id,
        midtransOrderId: orders.midtransOrderId,
        midtransTransactionId: orders.midtransTransactionId,
        parentId: orders.parentId,
        parentEmail: parents.email,
        planId: orders.planId,
        planName: plans.name,
        durationDays: plans.durationDays,
        priceLabel: plans.priceLabel,
        amountIdr: orders.amountIdr,
        status: orders.status,
        paymentChannel: orders.paymentChannel,
        eligibleRefundReason: orders.eligibleRefundReason,
        supportNotesJson: orders.supportNotesJson,
        paidAt: orders.paidAt,
        paymentDeadlineAt: orders.paymentDeadlineAt,
        createdAt: orders.createdAt,
        updatedAt: orders.updatedAt,
      })
      .from(orders)
      .innerJoin(parents, eq(orders.parentId, parents.id))
      .innerJoin(plans, eq(orders.planId, plans.id))
      .where(or(eq(orders.id, orderId), eq(orders.midtransOrderId, orderId)))
      .limit(1);

    if (!row) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    const [grant] = await db
      .select()
      .from(accessGrants)
      .where(eq(accessGrants.orderId, row.id))
      .limit(1);

    const codeHistory = await db
      .select()
      .from(accessCodes)
      .where(eq(accessCodes.parentId, row.parentId))
      .orderBy(desc(accessCodes.createdAt))
      .limit(10);

    const emailHistory = await db
      .select()
      .from(emailLogs)
      .where(eq(emailLogs.parentId, row.parentId))
      .orderBy(desc(emailLogs.sentAt))
      .limit(15);

    const refundHistory = await db
      .select()
      .from(refundRequests)
      .where(eq(refundRequests.orderId, row.id))
      .orderBy(desc(refundRequests.processedAt));

    const statusDetails = getOrderStatusDetails(row.status);
    const supportNotes = (() => {
      if (!row.supportNotesJson) return [];
      try {
        return JSON.parse(row.supportNotesJson) as string[];
      } catch {
        return [];
      }
    })();

    return NextResponse.json({
      order: {
        id: row.id,
        orderId: row.midtransOrderId,
        midtransTransactionId: row.midtransTransactionId,
        parentId: row.parentId,
        parentEmail: row.parentEmail,
        planId: row.planId,
        planName: row.planName,
        durationDays: row.durationDays,
        priceLabel: row.priceLabel,
        amountIdr: row.amountIdr,
        status: statusDetails.key,
        statusLabel: statusDetails.label,
        statusSummary: statusDetails.shortMeaning,
        paymentChannel: row.paymentChannel ?? "Midtrans",
        eligibleRefundReason: row.eligibleRefundReason,
        supportNotes,
        paidAt: row.paidAt?.toISOString() ?? null,
        paymentDeadlineAt: row.paymentDeadlineAt?.toISOString() ?? null,
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
      },
      accessGrant: grant
        ? {
            id: grant.id,
            status: grant.status,
            startsAt: grant.startsAt.toISOString(),
            endsAt: grant.endsAt.toISOString(),
          }
        : null,
      accessCodes: codeHistory.map((c) => ({
        id: c.id,
        orderId: c.orderId,
        codeHint: c.codeHint,
        isActive: !c.revokedAt,
        createdAt: c.createdAt.toISOString(),
        revokedAt: c.revokedAt?.toISOString() ?? null,
      })),
      emailLogs: emailHistory.map((e) => ({
        id: e.id,
        recipientEmail: e.recipientEmail,
        kind: e.kind,
        subject: e.subject,
        previewText: e.previewText,
        deliveryStatus: e.deliveryStatus,
        sentAt: e.sentAt.toISOString(),
      })),
      refundHistory: refundHistory.map((r) => ({
        id: r.id,
        requestedCase: r.requestedCase,
        status: r.status,
        reasonNote: r.reasonNote,
        rejectionReason: r.rejectionReason,
        amountIdr: r.amountIdr,
        processedByName: r.processedByName,
        processedAt: r.processedAt.toISOString(),
      })),
    });
  } catch (err) {
    console.error("GET /api/admin/orders/[orderId] error:", err);
    return NextResponse.json(
      { error: "Gagal memuat detail pesanan dan akses keluarga." },
      { status: 500 }
    );
  }
}
