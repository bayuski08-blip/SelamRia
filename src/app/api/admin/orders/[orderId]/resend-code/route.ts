import { NextResponse, connection } from "next/server";
import { requireAdminRoles } from "@/lib/admin-auth";
import { resendAccessCodeByAdmin } from "@/lib/admin-support";

export async function POST(
  req: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik", "dukungan"], req);
    if (!auth.ok) return auth.response;

    const { orderId } = await context.params;
    const result = await resendAccessCodeByAdmin(orderId, auth.admin);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({
      ...result,
      message: `Kode akses baru (${result.codeHint}) dikirim ke ${result.parentEmail} dan kode sebelumnya dinonaktifkan.`,
    });
  } catch (err) {
    console.error("POST /api/admin/orders/[orderId]/resend-code error:", err);
    return NextResponse.json(
      { error: "Gagal mengirim ulang kode akses keluarga." },
      { status: 500 }
    );
  }
}
