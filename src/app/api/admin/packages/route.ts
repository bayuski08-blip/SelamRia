import { NextResponse, connection } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db, plans } from "@/db";
import { recordAdminAudit, requireAdminRoles } from "@/lib/admin-auth";

function formatRupiahLabel(amountIdr: number): string {
  return `Rp${new Intl.NumberFormat("id-ID").format(amountIdr)}`;
}

export async function GET(req: Request) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik"], req);
    if (!auth.ok) return auth.response;

    const rows = await db.select().from(plans).orderBy(asc(plans.sortOrder));
    return NextResponse.json({
      packages: rows.map((row) => ({
        id: row.id,
        name: row.name,
        durationDays: row.durationDays,
        durationLabel: row.durationLabel,
        priceIdr: row.priceIdr,
        priceLabel: row.priceLabel,
        coverageLabel: row.coverageLabel,
        badgeText: row.badgeText,
        isFreeTrial: row.isFreeTrial,
      })),
    });
  } catch (err) {
    console.error("GET /api/admin/packages error:", err);
    return NextResponse.json(
      { error: "Gagal memuat pengaturan harga paket." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik"], req);
    if (!auth.ok) return auth.response;

    const body = (await req.json().catch(() => ({}))) as {
      planId?: unknown;
      priceIdr?: unknown;
      badgeText?: unknown;
    };

    const planId = typeof body.planId === "string" ? body.planId.trim() : "";
    const priceIdr =
      typeof body.priceIdr === "number" ? Math.round(body.priceIdr) : NaN;

    if (!planId || !Number.isFinite(priceIdr) || priceIdr < 0) {
      return NextResponse.json(
        { error: "planId dan priceIdr (>= 0) wajib diisi." },
        { status: 400 }
      );
    }

    const [existing] = await db
      .select()
      .from(plans)
      .where(eq(plans.id, planId))
      .limit(1);

    if (!existing) {
      return NextResponse.json(
        { error: "Paket tidak ditemukan." },
        { status: 404 }
      );
    }

    if (existing.isFreeTrial && priceIdr !== 0) {
      return NextResponse.json(
        { error: "Paket Coba gratis harus tetap bernilai Rp0." },
        { status: 400 }
      );
    }

    const nextPriceLabel = existing.isFreeTrial
      ? "Gratis"
      : formatRupiahLabel(priceIdr);
    const nextBadge =
      typeof body.badgeText === "string"
        ? body.badgeText.trim() || null
        : existing.badgeText;

    await db
      .update(plans)
      .set({
        priceIdr,
        priceLabel: nextPriceLabel,
        badgeText: nextBadge,
      })
      .where(eq(plans.id, planId));

    await recordAdminAudit({
      adminUserId: auth.admin.id,
      actorName: auth.admin.name,
      actorRole: auth.admin.role,
      action: `Mengubah harga paket ${existing.name} menjadi ${nextPriceLabel}`,
      targetType: "plan",
      targetId: planId,
      details: { previousPriceIdr: existing.priceIdr, nextPriceIdr: priceIdr },
    });

    return NextResponse.json({
      ok: true,
      planId,
      priceIdr,
      priceLabel: nextPriceLabel,
      badgeText: nextBadge,
    });
  } catch (err) {
    console.error("PATCH /api/admin/packages error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui harga paket." },
      { status: 500 }
    );
  }
}
