import { NextResponse, connection } from "next/server";
import { and, eq, isNull } from "drizzle-orm";
import { accessCodes, accessGrants, db, orders, parents, plans } from "@/db";
import { ensureCatalogSeeded } from "@/db/seed-catalog";
import { getOrderStatusDetails } from "@/lib/midtrans";
import { isParentGateUnlocked } from "@/lib/parent-gate";

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderId: string }> }
) {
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
    const { orderId } = await context.params;

    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.midtransOrderId, orderId))
      .limit(1);

    if (!order) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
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

    const [grant] = await db
      .select()
      .from(accessGrants)
      .where(eq(accessGrants.orderId, order.id))
      .limit(1);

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

    const statusDetails = getOrderStatusDetails(order.status);

    return NextResponse.json({
      order: {
        orderId: order.midtransOrderId,
        planId: order.planId,
        planName: plan?.name ?? order.planId,
        priceLabel:
          plan?.priceLabel ?? `Rp${order.amountIdr.toLocaleString("id-ID")}`,
        durationDays: plan?.durationDays ?? 30,
        email: parent?.email ?? "",
        status: statusDetails.key,
        statusLabel: statusDetails.label,
        statusSummary: statusDetails.shortMeaning,
        statusGuidance: statusDetails.nextStepText,
        rawMidtransStatus: order.rawMidtransStatus,
        paymentChannel: order.paymentChannel,
        paymentDeadlineAt: order.paymentDeadlineAt,
        paidAt: order.paidAt,
        createdAt: order.createdAt,
        accessGrantActive: grant?.status === "aktif",
        accessCodeHint: activeCode?.codeHint ?? null,
      },
    });
  } catch (err) {
    console.error("GET /api/parent/orders/[orderId] error:", err);
    return NextResponse.json(
      { error: "Gagal memuat status pesanan." },
      { status: 500 }
    );
  }
}
