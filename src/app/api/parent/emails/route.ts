import { NextResponse, connection } from "next/server";
import { desc, eq } from "drizzle-orm";
import { db, emailLogs, parents } from "@/db";
import { isParentGateUnlocked } from "@/lib/parent-gate";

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

    const url = new URL(request.url);
    const email = url.searchParams.get("email")?.trim().toLowerCase();

    if (email) {
      const [parent] = await db
        .select()
        .from(parents)
        .where(eq(parents.email, email))
        .limit(1);

      if (!parent) {
        return NextResponse.json({ email, logs: [] });
      }

      const logs = await db
        .select()
        .from(emailLogs)
        .where(eq(emailLogs.parentId, parent.id))
        .orderBy(desc(emailLogs.sentAt))
        .limit(20);

      return NextResponse.json({ email, logs });
    }

    const recentLogs = await db
      .select()
      .from(emailLogs)
      .orderBy(desc(emailLogs.sentAt))
      .limit(20);

    return NextResponse.json({ logs: recentLogs });
  } catch (err) {
    console.error("GET /api/parent/emails error:", err);
    return NextResponse.json(
      { error: "Gagal memuat log email orang tua." },
      { status: 500 }
    );
  }
}
