import crypto from "node:crypto";
import { NextResponse, connection } from "next/server";
import { desc, eq } from "drizzle-orm";
import { consents, db, legalDocuments, orders, parents, plans } from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import {
  createMidtransSnapTransaction,
  getOrderStatusDetails,
} from "@/lib/midtrans";
import { isParentGateUnlocked } from "@/lib/parent-gate";
import { attachSessionCookie, resolveSessionKey } from "@/lib/session-cookie";
import { PURCHASE_POLICY_RULES } from "@/data/parent-area";

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export async function GET(request: Request) {
  await connection();
  try {
    const unlocked = await isParentGateUnlocked();
    if (!unlocked) {
      return NextResponse.json(
        {
          error: "Gerbang Orang Tua wajib diselesaikan terlebih dahulu.",
          requiresParentGate: true,
        },
        { status: 403 }
      );
    }

    await ensureCatalogSeeded();
    const url = new URL(request.url);
    const orderIdParam = url.searchParams.get("orderId")?.trim();
    const { sessionKey, isNew } = await resolveSessionKey(false);

    if (orderIdParam) {
      const [order] = await db
        .select()
        .from(orders)
        .where(eq(orders.midtransOrderId, orderIdParam))
        .limit(1);

      if (!order) {
        return NextResponse.json(
          { error: "Pesanan tidak ditemukan" },
          { status: 404 }
        );
      }

      const [plan] = await db
        .select()
        .from(plans)
        .where(eq(plans.id, order.planId))
        .limit(1);

      const [parent] = await db
        .select()
        .from(parents)
        .where(eq(parents.id, order.parentId))
        .limit(1);

      const statusDetails = getOrderStatusDetails(order.status);

      return NextResponse.json({
        order: {
          orderId: order.midtransOrderId,
          planId: order.planId,
          planName: plan?.name ?? order.planId,
          priceLabel: plan?.priceLabel ?? `Rp${order.amountIdr.toLocaleString("id-ID")}`,
          durationDays: plan?.durationDays ?? 30,
          email: parent?.email ?? "",
          status: statusDetails.key,
          statusLabel: statusDetails.label,
          statusSummary: statusDetails.shortMeaning,
          statusGuidance: statusDetails.nextStepText,
          amountIdr: order.amountIdr,
          snapToken: order.snapToken,
          redirectUrl: order.redirectUrl,
          paymentDeadlineAt: order.paymentDeadlineAt,
          paidAt: order.paidAt,
          createdAt: order.createdAt,
        },
      });
    }

    if (isNew) {
      return NextResponse.json({ orders: [] });
    }

    const sessionOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.sessionKey, sessionKey))
      .orderBy(desc(orders.createdAt))
      .limit(20);

    return NextResponse.json({ orders: sessionOrders });
  } catch (err) {
    console.error("GET /api/parent/orders error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar pesanan" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  await connection();
  try {
    const unlocked = await isParentGateUnlocked();
    if (!unlocked) {
      return NextResponse.json(
        {
          error:
            "Gerbang Orang Tua wajib diselesaikan sebelum membuat pesanan.",
          requiresParentGate: true,
        },
        { status: 403 }
      );
    }

    await ensureCatalogSeeded();
    const body = (await request.json().catch(() => null)) as {
      planId?: string;
      email?: string;
      policyAccepted?: boolean;
      policyVersion?: string;
    } | null;

    const planId = body?.planId?.trim() ?? "";
    const email = body?.email?.trim().toLowerCase() ?? "";
    const policyAccepted = body?.policyAccepted === true;

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Alamat email orang tua wajib valid." },
        { status: 400 }
      );
    }

    if (!policyAccepted) {
      return NextResponse.json(
        {
          error:
            "Mohon setujui aturan tanpa pengembalian dana bila berubah pikiran terlebih dahulu.",
        },
        { status: 400 }
      );
    }

    const [plan] = await db
      .select()
      .from(plans)
      .where(eq(plans.id, planId))
      .limit(1);

    if (!plan || plan.isFreeTrial || plan.priceIdr <= 0) {
      return NextResponse.json(
        { error: "Paket berbayar tidak ditemukan atau tidak valid." },
        { status: 400 }
      );
    }

    // Find or create parent record (privacy-first: only parent email, never child PII)
    let [parent] = await db
      .select()
      .from(parents)
      .where(eq(parents.email, email))
      .limit(1);

    if (!parent) {
      const parentId = crypto.randomUUID();
      await db.insert(parents).values({
        id: parentId,
        email,
      });
      [parent] = await db
        .select()
        .from(parents)
        .where(eq(parents.id, parentId))
        .limit(1);
    }

    // Record explicit versioned consents referencing legalDocuments before creating Midtrans transaction
    const activeLegalDocs = await db
      .select()
      .from(legalDocuments)
      .where(eq(legalDocuments.status, "berlaku"));

    const privasiDoc = activeLegalDocs.find((d) => d.slug === "privasi");
    const syaratDoc = activeLegalDocs.find((d) => d.slug === "syarat");
    const paymentDoc = activeLegalDocs.find((d) => d.slug === "pembayaran");

    await db.insert(consents).values({
      id: crypto.randomUUID(),
      parentId: parent.id,
      legalDocumentId: paymentDoc?.id ?? null,
      type: "no_refund_policy",
      version:
        body?.policyVersion?.trim() ||
        paymentDoc?.version ||
        PURCHASE_POLICY_RULES.version,
    });

    if (privasiDoc) {
      await db.insert(consents).values({
        id: crypto.randomUUID(),
        parentId: parent.id,
        legalDocumentId: privasiDoc.id,
        type: "privasi",
        version: privasiDoc.version,
      });
    }

    if (syaratDoc) {
      await db.insert(consents).values({
        id: crypto.randomUUID(),
        parentId: parent.id,
        legalDocumentId: syaratDoc.id,
        type: "syarat",
        version: syaratDoc.version,
      });
    }

    const { sessionKey, isNew } = await resolveSessionKey(true);
    const now = new Date();
    const deadline = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const orderUuid = crypto.randomUUID();
    const midtransOrderId = `SLR-${Date.now().toString(36).toUpperCase()}-${crypto
      .randomBytes(2)
      .toString("hex")
      .toUpperCase()}`;

    const midtransRes = await createMidtransSnapTransaction({
      orderId: midtransOrderId,
      grossAmountIdr: plan.priceIdr,
      planId: plan.id,
      planName: plan.name,
      parentEmail: email,
    });

    await db.insert(orders).values({
      id: orderUuid,
      parentId: parent.id,
      planId: plan.id,
      sessionKey,
      midtransOrderId,
      snapToken: midtransRes.snapToken,
      redirectUrl: midtransRes.redirectUrl,
      status: "menunggu",
      amountIdr: plan.priceIdr,
      paymentMode: "produksi",
      paymentDeadlineAt: deadline,
      createdAt: now,
      updatedAt: now,
    });

    const res = NextResponse.json({
      order: {
        id: orderUuid,
        orderId: midtransOrderId,
        planId: plan.id,
        planName: plan.name,
        priceLabel: plan.priceLabel,
        durationDays: plan.durationDays,
        email,
        status: "menunggu",
        amountIdr: plan.priceIdr,
        createdAtIso: now.toISOString(),
        paymentDeadlineIso: deadline.toISOString(),
      },
      midtrans: midtransRes,
    });

    return attachSessionCookie(res, sessionKey, isNew);
  } catch (err) {
    console.error("POST /api/parent/orders error:", err);
    return NextResponse.json(
      { error: "Gagal membuat transaksi pembayaran Midtrans" },
      { status: 500 }
    );
  }
}
