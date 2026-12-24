import crypto from "node:crypto";
import { NextResponse, connection } from "next/server";
import { and, desc, eq, isNull } from "drizzle-orm";
import { accessCodes, accessGrants, db, parents } from "@/db";
import {
  generatePlainAccessCode,
  hashAccessCode,
} from "@/lib/access-grant";
import { recordAdminAudit, requireAdminRoles } from "@/lib/admin-auth";
import { grantManualParentAccessByOwner } from "@/lib/admin-parent-access";
import { sendResentAccessCodeEmail } from "@/lib/email-service";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function PATCH(
  req: Request,
  context: { params: Promise<{ parentId: string }> }
) {
  await connection();
  try {
    const auth = await requireAdminRoles(["pemilik"], req);
    if (!auth.ok) return auth.response;

    const { parentId } = await context.params;
    const [parent] = await db
      .select()
      .from(parents)
      .where(eq(parents.id, parentId))
      .limit(1);

    if (!parent) {
      return NextResponse.json(
        { error: "Akun orang tua tidak ditemukan." },
        { status: 404 }
      );
    }

    const body = (await req.json().catch(() => ({}))) as {
      action?: unknown;
      extendDays?: unknown;
      endsAtIso?: unknown;
      sendEmail?: unknown;
      note?: unknown;
    };

    const action = typeof body.action === "string" ? body.action.trim() : "";
    const note = typeof body.note === "string" ? body.note.trim() : "";
    const now = new Date();

    const [latestGrant] = await db
      .select()
      .from(accessGrants)
      .where(eq(accessGrants.parentId, parent.id))
      .orderBy(desc(accessGrants.endsAt))
      .limit(1);

    if (action === "extend") {
      const days =
        typeof body.extendDays === "number"
          ? body.extendDays
          : Number(body.extendDays ?? 30);
      if (!Number.isFinite(days) || days < 1 || days > 730) {
        return NextResponse.json(
          { error: "Jumlah hari perpanjangan wajib antara 1 hingga 730 hari." },
          { status: 400 }
        );
      }

      if (!latestGrant) {
        const created = await grantManualParentAccessByOwner({
          email: parent.email,
          durationDays: Math.round(days),
          note: note || `Akses diaktifkan (+${Math.round(days)} hari) oleh Pemilik ${auth.admin.name}.`,
          sendEmail: body.sendEmail === true,
          admin: auth.admin,
        });
        return NextResponse.json({
          ok: true,
          action: "extend",
          parentId: parent.id,
          email: parent.email,
          endsAt: created.endsAt.toISOString(),
          plainCode: created.plainCode,
          codeHint: created.codeHint,
          message: `Akses ${parent.email} diaktifkan ${Math.round(days)} hari (kode ${created.codeHint}).`,
        });
      }

      const baseTime =
        latestGrant.status === "aktif" && latestGrant.endsAt.getTime() > now.getTime()
          ? latestGrant.endsAt.getTime()
          : now.getTime();
      const nextEndsAt = new Date(baseTime + Math.round(days) * DAY_MS);

      await db
        .update(accessGrants)
        .set({
          status: "aktif",
          endsAt: nextEndsAt,
          lastReminderTag:
            nextEndsAt.getTime() - now.getTime() > 7 * DAY_MS
              ? null
              : latestGrant.lastReminderTag,
        })
        .where(eq(accessGrants.id, latestGrant.id));

      await recordAdminAudit({
        adminUserId: auth.admin.id,
        actorName: auth.admin.name,
        actorRole: auth.admin.role,
        action: `Memperpanjang akses ${parent.email} +${Math.round(days)} hari (hingga ${nextEndsAt.toISOString().slice(0, 10)})`,
        targetType: "parent_access",
        targetId: parent.id,
        details: { grantId: latestGrant.id, extendDays: Math.round(days), note },
      });

      return NextResponse.json({
        ok: true,
        action: "extend",
        parentId: parent.id,
        email: parent.email,
        endsAt: nextEndsAt.toISOString(),
        message: `Masa akses ${parent.email} diperpanjang +${Math.round(days)} hari hingga ${nextEndsAt.toISOString().slice(0, 10)}.`,
      });
    }

    if (action === "set_expiry") {
      const endsAtIso =
        typeof body.endsAtIso === "string" ? body.endsAtIso.trim() : "";
      const parsedDate = new Date(endsAtIso);
      if (!endsAtIso || Number.isNaN(parsedDate.getTime())) {
        return NextResponse.json(
          { error: "Format tanggal berakhir akses tidak valid." },
          { status: 400 }
        );
      }
      if (!latestGrant) {
        return NextResponse.json(
          {
            error:
              "Orang tua ini belum memiliki akses sama sekali. Gunakan tombol Aktifkan Manual terlebih dahulu.",
          },
          { status: 400 }
        );
      }

      const nextStatus =
        parsedDate.getTime() > now.getTime() ? "aktif" : "berakhir";
      await db
        .update(accessGrants)
        .set({
          endsAt: parsedDate,
          status: nextStatus,
          lastReminderTag:
            parsedDate.getTime() - now.getTime() > 7 * DAY_MS
              ? null
              : latestGrant.lastReminderTag,
        })
        .where(eq(accessGrants.id, latestGrant.id));

      await recordAdminAudit({
        adminUserId: auth.admin.id,
        actorName: auth.admin.name,
        actorRole: auth.admin.role,
        action: `Mengatur tanggal akhir akses ${parent.email} ke ${parsedDate.toISOString().slice(0, 10)} (${nextStatus})`,
        targetType: "parent_access",
        targetId: parent.id,
        details: { grantId: latestGrant.id, endsAt: parsedDate.toISOString(), note },
      });

      return NextResponse.json({
        ok: true,
        action: "set_expiry",
        parentId: parent.id,
        email: parent.email,
        status: nextStatus,
        endsAt: parsedDate.toISOString(),
        message: `Masa berakhir akses ${parent.email} diatur ke ${parsedDate.toISOString().slice(0, 10)}.`,
      });
    }

    if (action === "issue_code") {
      if (
        !latestGrant ||
        latestGrant.status !== "aktif" ||
        latestGrant.endsAt.getTime() <= now.getTime()
      ) {
        return NextResponse.json(
          {
            error:
              "Masa akses keluarga belum aktif atau sudah berakhir. Perpanjang atau aktifkan akses terlebih dahulu sebelum menerbitkan kode baru.",
          },
          { status: 400 }
        );
      }

      await db
        .update(accessCodes)
        .set({ revokedAt: now })
        .where(
          and(
            eq(accessCodes.parentId, parent.id),
            isNull(accessCodes.revokedAt)
          )
        );

      const plainCode = generatePlainAccessCode();
      const codeHint = `${plainCode.slice(0, 6)}••••`;

      await db.insert(accessCodes).values({
        id: crypto.randomUUID(),
        parentId: parent.id,
        orderId: latestGrant.orderId,
        codeHash: hashAccessCode(plainCode),
        codeHint,
        createdAt: now,
      });

      let deliveryStatus = "tidak_dikirim";
      if (body.sendEmail !== false) {
        const mail = await sendResentAccessCodeEmail({
          parentId: parent.id,
          orderRecordId: latestGrant.orderId,
          toEmail: parent.email,
          accessCode: plainCode,
        });
        deliveryStatus = mail.deliveryStatus;
      }

      await recordAdminAudit({
        adminUserId: auth.admin.id,
        actorName: auth.admin.name,
        actorRole: auth.admin.role,
        action: `Menerbitkan kode akses baru (${codeHint}) untuk ${parent.email}`,
        targetType: "access_code",
        targetId: parent.id,
        details: { codeHint, deliveryStatus, note },
      });

      return NextResponse.json({
        ok: true,
        action: "issue_code",
        parentId: parent.id,
        email: parent.email,
        plainCode,
        codeHint,
        deliveryStatus,
        message: `Kode baru (${codeHint}) diterbitkan untuk ${parent.email}; kode lama otomatis hangus.`,
      });
    }

    if (action === "revoke") {
      if (!latestGrant) {
        return NextResponse.json(
          { error: "Orang tua ini tidak memiliki akses aktif untuk dicabut." },
          { status: 400 }
        );
      }

      await db
        .update(accessGrants)
        .set({ status: "dicabut" })
        .where(eq(accessGrants.parentId, parent.id));

      await db
        .update(accessCodes)
        .set({ revokedAt: now })
        .where(
          and(
            eq(accessCodes.parentId, parent.id),
            isNull(accessCodes.revokedAt)
          )
        );

      await recordAdminAudit({
        adminUserId: auth.admin.id,
        actorName: auth.admin.name,
        actorRole: auth.admin.role,
        action: `Mencabut akses keluarga & menonaktifkan kode akses untuk ${parent.email}`,
        targetType: "parent_access",
        targetId: parent.id,
        details: { grantId: latestGrant.id, note },
      });

      return NextResponse.json({
        ok: true,
        action: "revoke",
        parentId: parent.id,
        email: parent.email,
        message: `Akses keluarga & semua kode masuk untuk ${parent.email} telah dicabut segera.`,
      });
    }

    return NextResponse.json(
      {
        error:
          "Aksi tidak dikenal. Gunakan 'extend', 'set_expiry', 'issue_code', atau 'revoke'.",
      },
      { status: 400 }
    );
  } catch (err) {
    console.error("PATCH /api/admin/parents/[parentId] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui akses orang tua." },
      { status: 500 }
    );
  }
}
