import crypto from "node:crypto";
import { NextResponse, connection } from "next/server";
import { eq } from "drizzle-orm";
import { db, orders, parents, paymentEvents, plans } from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import {
  getOrderStatusDetails,
  mapMidtransStatusToSelamRia,
  verifyMidtransWebhookSignature,
} from "@/lib/midtrans";
import {
  activateAccessGrantIdempotently,
  revokeAccessGrantForOrder,
} from "@/lib/access-grant";
import { sendOrderConfirmationAndCodeEmail } from "@/lib/email-service";

export async function POST(request: Request) {
  await connection();
  try {
    await ensureCatalogSeeded();
    const payload = (await request.json().catch(() => null)) as {
      order_id?: string;
      status_code?: string;
      gross_amount?: string | number;
      signature_key?: string;
      transaction_status?: string;
      fraud_status?: string;
      transaction_id?: string;
      payment_type?: string;
    } | null;

    if (!payload?.order_id || !payload.transaction_status) {
      return NextResponse.json(
        { error: "Payload notifikasi Midtrans tidak lengkap." },
        { status: 400 }
      );
    }

    const orderId = payload.order_id.trim();
    const statusCode = String(payload.status_code ?? "200");
    const grossAmount = String(payload.gross_amount ?? "0");
    const signatureKey = String(payload.signature_key ?? "");

    const signatureOk = verifyMidtransWebhookSignature({
      orderId,
      statusCode,
      grossAmount,
      signatureKey,
    });

    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.midtransOrderId, orderId))
      .limit(1);

    if (order) {
      await db.insert(paymentEvents).values({
        id: `pevt_${crypto.randomUUID()}`,
        orderId: order.id,
        source: "webhook",
        transactionStatus: payload.transaction_status,
        grossAmount: Math.round(Number(grossAmount) || 0),
        signatureValid: signatureOk,
        rawPayload: JSON.stringify(payload),
      });
    }

    if (!signatureOk) {
      return NextResponse.json(
        { error: "Tanda tangan webhook Midtrans tidak valid." },
        { status: 401 }
      );
    }

    if (!order) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    const numericGross = Math.round(Number(grossAmount));
    if (
      !Number.isNaN(numericGross) &&
      numericGross > 0 &&
      numericGross !== order.amountIdr
    ) {
      return NextResponse.json(
        { error: "Nominal pembayaran tidak cocok dengan nilai pesanan." },
        { status: 400 }
      );
    }

    const mappedStatus = mapMidtransStatusToSelamRia(
      payload.transaction_status,
      payload.fraud_status
    );
    const statusDetails = getOrderStatusDetails(mappedStatus);
    const now = new Date();

    await db
      .update(orders)
      .set({
        status: mappedStatus,
        rawMidtransStatus: payload.transaction_status,
        midtransTransactionId:
          payload.transaction_id ?? order.midtransTransactionId,
        paymentChannel: payload.payment_type ?? order.paymentChannel,
        paidAt: mappedStatus === "lunas" ? order.paidAt ?? now : order.paidAt,
        updatedAt: now,
      })
      .where(eq(orders.id, order.id));

    let activation: {
      alreadyActivated: boolean;
      grantId: string;
      plainAccessCode: string | null;
      codeHint: string | null;
    } | null = null;

    let emailSent = false;
    let emailDeliveryStatus: string | null = null;

    if (mappedStatus === "lunas") {
      const [plan] = await db
        .select()
        .from(plans)
        .where(eq(plans.id, order.planId))
        .limit(1);

      activation = await activateAccessGrantIdempotently({
        parentId: order.parentId,
        orderId: order.id,
        durationDays: plan?.durationDays ?? 30,
      });

      if (!activation.alreadyActivated && activation.plainAccessCode) {
        const [parent] = await db
          .select()
          .from(parents)
          .where(eq(parents.id, order.parentId))
          .limit(1);

        if (parent?.email) {
          const sent = await sendOrderConfirmationAndCodeEmail({
            parentId: parent.id,
            orderRecordId: order.id,
            toEmail: parent.email,
            orderId: order.midtransOrderId,
            planName: plan?.name ?? order.planId,
            priceLabel:
              plan?.priceLabel ?? `Rp${order.amountIdr.toLocaleString("id-ID")}`,
            durationDays: plan?.durationDays ?? 30,
            accessCode: activation.plainAccessCode,
          });
          emailSent = true;
          emailDeliveryStatus = sent.deliveryStatus;
        }
      }
    } else if (mappedStatus === "dikembalikan") {
      await revokeAccessGrantForOrder(order.id);
    }

    return NextResponse.json({
      received: true,
      orderId: order.midtransOrderId,
      status: mappedStatus,
      statusLabel: statusDetails.label,
      statusSummary: statusDetails.shortMeaning,
      nextStepText: statusDetails.nextStepText,
      alreadyActivated: activation?.alreadyActivated ?? false,
      accessCode: activation?.plainAccessCode ?? undefined,
      codeHint: activation?.codeHint ?? undefined,
      emailSent,
      emailDeliveryStatus,
    });
  } catch (err) {
    console.error("POST /api/webhooks/midtrans error:", err);
    return NextResponse.json(
      { error: "Gagal memproses notifikasi status pembayaran Midtrans." },
      { status: 500 }
    );
  }
}
