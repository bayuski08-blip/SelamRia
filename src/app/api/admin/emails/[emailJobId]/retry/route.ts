import { NextResponse, connection } from "next/server";
import { recordAdminAudit, requireAdminRoles } from "@/lib/admin-auth";
import { retryEmailJobById } from "@/lib/email-service";

export async function POST(
  req: Request,
  context: { params: Promise<{ emailJobId: string }> }
) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik", "dukungan"], req);
    if (!auth.ok) return auth.response;

    const { emailJobId } = await context.params;
    const result = await retryEmailJobById(emailJobId);
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    await recordAdminAudit({
      adminUserId: auth.admin.id,
      actorName: auth.admin.name,
      actorRole: auth.admin.role,
      action: `Mencoba ulang pengiriman email (${result.status}) untuk antrean ${emailJobId}`,
      targetType: "email_log",
      targetId: emailJobId,
      details: {
        status: result.status,
        providerMessageId: result.providerMessageId,
        error: result.error,
      },
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error("POST /api/admin/emails/[emailJobId]/retry error:", err);
    return NextResponse.json(
      { error: "Gagal mengirim ulang antrean email." },
      { status: 500 }
    );
  }
}
