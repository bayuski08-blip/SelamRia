import { NextResponse, connection } from "next/server";
import {
  ADMIN_PERMISSION_MATRIX,
  resolveAdminSession,
} from "@/lib/admin-auth";

export async function GET(req: Request) {
  await connection();
  try {
    const admin = await resolveAdminSession(req);
    if (!admin) {
      return NextResponse.json(
        {
          authenticated: false,
          admin: null,
          error: "Belum masuk sebagai tim admin.",
        },
        { status: 401 }
      );
    }

    return NextResponse.json({
      authenticated: true,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
      permissions: ADMIN_PERMISSION_MATRIX[admin.role],
    });
  } catch (err) {
    console.error("GET /api/admin/auth/me error:", err);
    return NextResponse.json(
      { error: "Gagal memeriksa sesi admin." },
      { status: 500 }
    );
  }
}
