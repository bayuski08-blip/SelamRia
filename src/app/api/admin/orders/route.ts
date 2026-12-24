import { NextResponse, connection } from "next/server";
import { and, desc, eq, inArray, like, or } from "drizzle-orm";
import {
  accessCodes,
  accessGrants,
  db,
  orders,
  parents,
  plans,
} from "@/db";
import { requireAdminRoles } from "@/lib/admin-auth";
import { getOrderStatusDetails } from "@/lib/midtrans";

const ALLOWED_ORDER_STATUSES = new Set([
  "menunggu",
  "lunas",
  "gagal",
  "kedaluwarsa",
  "dibatalkan",
  "dikembalikan",
]);

export async function GET(req: Request) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik", "dukungan"], req);
    if (!auth.ok) return auth.response;

    const url = new URL(req.url);
    const q = url.searchParams.get("q")?.trim().toLowerCase() ?? "";
    const statusParam = url.searchParams.get("status")?.trim() ?? "";

    const conditions = [];
    if (statusParam && statusParam !== "semua") {
      if (!ALLOWED_ORDER_STATUSES.has(statusParam)) {
        return NextResponse.json(
          { error: "Status pesanan tidak dikenal." },
          { status: 400 }
        );
      }
      conditions.push(eq(orders.status, statusParam));
    }

    if (q) {
      conditions.push(
        or(
          like(orders.id, `%${q}%`),
          like(orders.midtransOrderId, `%${q}%`),
          like(parents.email, `%${q}%`)
        )
      );
    }

    const rows = await db
      .select({
        id: orders.id,
        midtransOrderId: orders.midtransOrderId,
        parentId: orders.parentId,
        parentEmail: parents.email,
        planId: orders.planId,
        planName: plans.name,
        priceLabel: plans.priceLabel,
        durationDays: plans.durationDays,
        amountIdr: orders.amountIdr,
        status: orders.status,
        paymentChannel: orders.paymentChannel,
        eligibleRefundReason: orders.eligibleRefundReason,
        supportNotesJson: orders.supportNotesJson,
        paidAt: orders.paidAt,
        paymentDeadlineAt: orders.paymentDeadlineAt,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .innerJoin(parents, eq(orders.parentId, parents.id))
      .innerJoin(plans, eq(orders.planId, plans.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(orders.createdAt))
      .limit(100);

    const orderIds = rows.map((r) => r.id);
    const grants =
      orderIds.length > 0
        ? await db
            .select()
            .from(accessGrants)
            .where(inArray(accessGrants.orderId, orderIds))
        : [];
    const codes =
      orderIds.length > 0
        ? await db
            .select()
            .from(accessCodes)
            .where(inArray(accessCodes.orderId, orderIds))
            .orderBy(desc(accessCodes.createdAt))
        : [];

    const grantByOrder = new Map(grants.map((g) => [g.orderId, g]));
    const activeCodeByOrder = new Map<string, string | null>();
    for (const c of codes) {
      if (c.orderId && !c.revokedAt && !activeCodeByOrder.has(c.orderId)) {
        activeCodeByOrder.set(c.orderId, c.codeHint ?? null);
      }
    }

    return NextResponse.json({
      orders: rows.map((row) => {
        const grant = grantByOrder.get(row.id);
        const statusDetails = getOrderStatusDetails(row.status);
        const supportNotes = (() => {
          if (!row.supportNotesJson) return [];
          try {
            return JSON.parse(row.supportNotesJson) as string[];
          } catch {
            return [];
          }
        })();

        return {
          id: row.id,
          orderId: row.midtransOrderId,
          parentId: row.parentId,
          parentEmail: row.parentEmail,
          planId: row.planId,
          planName: row.planName,
          amountIdr: row.amountIdr,
          priceLabel: row.priceLabel,
          status: statusDetails.key,
          statusLabel: statusDetails.label,
          paymentChannel: row.paymentChannel ?? "Midtrans",
          eligibleRefundReason: row.eligibleRefundReason,
          supportNotes,
          accessGrant: grant
            ? {
                id: grant.id,
                status: grant.status,
                startsAt: grant.startsAt.toISOString(),
                endsAt: grant.endsAt.toISOString(),
              }
            : {
                id: null,
                status: "belum_aktif",
                startsAt: null,
                endsAt: null,
              },
          activeCodeHint: activeCodeByOrder.get(row.id) ?? null,
          paidAt: row.paidAt?.toISOString() ?? null,
          paymentDeadlineAt: row.paymentDeadlineAt?.toISOString() ?? null,
          createdAt: row.createdAt.toISOString(),
        };
      }),
    });
  } catch (err) {
    console.error("GET /api/admin/orders error:", err);
    return NextResponse.json(
      { error: "Gagal memuat daftar pesanan dukungan." },
      { status: 500 }
    );
  }
}
