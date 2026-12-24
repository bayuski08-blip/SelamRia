import { NextResponse, connection } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db, refundRequests } from "@/db";
import { requireAdminRoles } from "@/lib/admin-auth";
import {
  findOrderWithParentAndPlan,
  processRefundByAdmin,
} from "@/lib/admin-support";

export async function GET(
  req: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik", "dukungan"], req);
    if (!auth.ok) return auth.response;

    const { orderId } = await context.params;
    const record = await findOrderWithParentAndPlan(orderId);
    if (!record) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    const rows = await db
      .select()
      .from(refundRequests)
      .where(eq(refundRequests.orderId, record.order.id))
      .orderBy(desc(refundRequests.processedAt));

    return NextResponse.json({
      orderId: record.order.midtransOrderId,
      orderStatus: record.order.status,
      eligibleRefundReason: record.order.eligibleRefundReason,
      allowedCases: ["pembayaran_ganda", "akses_gagal_aktif"],
      refunds: rows.map((r) => ({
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
    console.error("GET /api/admin/orders/[orderId]/refund error:", err);
    return NextResponse.json(
      { error: "Gagal memuat riwayat pengembalian dana." },
      { status: 500 }
    );
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik", "dukungan"], req);
    if (!auth.ok) return auth.response;

    const { orderId } = await context.params;
    const body = (await req.json().catch(() => ({}))) as {
      requestedCase?: unknown;
      caseType?: unknown;
      reasonNote?: unknown;
    };

    const requestedCase =
      typeof body.requestedCase === "string"
        ? body.requestedCase
        : typeof body.caseType === "string"
          ? body.caseType
          : "";
    const reasonNote =
      typeof body.reasonNote === "string" ? body.reasonNote : "";

    if (!requestedCase) {
      return NextResponse.json(
        {
          error:
            "requestedCase wajib diisi ('pembayaran_ganda' atau 'akses_gagal_aktif').",
        },
        { status: 400 }
      );
    }

    const result = await processRefundByAdmin({
      orderIdOrMidtransId: orderId,
      requestedCase,
      reasonNote,
      admin: auth.admin,
    });

    if (!result.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: result.error,
          rejectedRefundId: result.rejectedRefundId ?? null,
        },
        { status: result.status }
      );
    }

    return NextResponse.json({
      ...result,
      message: `Pengembalian dana untuk ${result.orderId} disetujui dan diproses oleh ${result.processedByName}. Status pesanan sekarang Dikembalikan.`,
    });
  } catch (err) {
    console.error("POST /api/admin/orders/[orderId]/refund error:", err);
    return NextResponse.json(
      { error: "Gagal memproses validasi pengembalian dana." },
      { status: 500 }
    );
  }
}
