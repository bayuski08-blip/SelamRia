import { NextResponse, connection } from "next/server";
import { requireAdminRoles } from "@/lib/admin-auth";
import { reactivateAccessByAdmin } from "@/lib/admin-support";

export async function POST(
  req: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik", "dukungan"], req);
    if (!auth.ok) return auth.response;

    const { orderId } = await context.params;
    const result = await reactivateAccessByAdmin(orderId, auth.admin);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({
      ...result,
      message: `Akses keluarga untuk ${result.orderId} kembali aktif hingga ${result.endsAt.slice(0, 10)}.`,
    });
  } catch (err) {
    console.error(
      "POST /api/admin/orders/[orderId]/reactivate-access error:",
      err
    );
    return NextResponse.json(
      { error: "Gagal mengaktifkan kembali akses keluarga." },
      { status: 500 }
    );
  }
}
