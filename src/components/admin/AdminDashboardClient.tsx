"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ADMIN_ROLE_PROFILES,
  canAdminRoleAccess,
  type AdminRoleKey,
} from "@/data/admin-mock";
import AdminShell from "@/components/admin/AdminShell";
import { useAdminLocalState } from "@/lib/admin-local-state";

interface ServerAuditRow {
  id: string;
  actorName: string;
  actorRole: AdminRoleKey;
  action: string;
  targetType: string;
  targetId: string;
  createdAt: string;
}

export default function AdminDashboardClient() {
  const { activeRole, chapters, orders, emailLogs } = useAdminLocalState();
  const profile = ADMIN_ROLE_PROFILES[activeRole];

  const canViewContent = canAdminRoleAccess(activeRole, "materi");
  const canViewOrders = canAdminRoleAccess(activeRole, "pesanan");
  const canViewEmails = canAdminRoleAccess(activeRole, "email");

  const [serverChapterCount, setServerChapterCount] = useState<number | null>(
    null
  );
  const [serverOrderStats, setServerOrderStats] = useState<{
    paid: number;
    pending: number;
    refundEligible: number;
  } | null>(null);
  const [serverEmailCount, setServerEmailCount] = useState<number | null>(null);
  const [serverAuditLogs, setServerAuditLogs] = useState<ServerAuditRow[]>([]);

  useEffect(() => {
    let active = true;

    fetch("/api/admin/audit", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { logs?: ServerAuditRow[] } | null) => {
        if (active && data?.logs) {
          setServerAuditLogs(data.logs);
        }
      })
      .catch(() => {});

    if (canViewContent) {
      fetch("/api/admin/chapters", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { chapters?: Array<{ id: string }> } | null) => {
          if (active && data?.chapters) {
            setServerChapterCount(data.chapters.length);
          }
        })
        .catch(() => {});
    }

    if (canViewOrders) {
      fetch("/api/admin/orders", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then(
          (
            data: {
              orders?: Array<{
                status: string;
                eligibleRefundReason: string | null;
              }>;
            } | null
          ) => {
            if (active && data?.orders) {
              setServerOrderStats({
                paid: data.orders.filter((o) => o.status === "lunas").length,
                pending: data.orders.filter((o) => o.status === "menunggu")
                  .length,
                refundEligible: data.orders.filter(
                  (o) =>
                    o.status === "lunas" && o.eligibleRefundReason !== null
                ).length,
              });
            }
          }
        )
        .catch(() => {});
    }

    if (canViewEmails) {
      fetch("/api/admin/emails", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { total?: number } | null) => {
          if (active && typeof data?.total === "number") {
            setServerEmailCount(data.total);
          }
        })
        .catch(() => {});
    }

    return () => {
      active = false;
    };
  }, [canViewContent, canViewOrders, canViewEmails]);

  const paidOrdersCount =
    serverOrderStats?.paid ?? orders.filter((o) => o.status === "lunas").length;
  const pendingOrdersCount =
    serverOrderStats?.pending ??
    orders.filter((o) => o.status === "menunggu").length;
  const refundEligibleCount =
    serverOrderStats?.refundEligible ??
    orders.filter((o) => o.status === "lunas" && o.eligibleRefundReason !== null)
      .length;

  return (
    <AdminShell activeSection="beranda">
      <div className="space-y-6">
        <section className="rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#E4F1F8] pb-5">
            <div>
              <span className="inline-flex rounded-full bg-[#CBEBF6] px-3.5 py-1 text-[12px] font-extrabold uppercase tracking-wider text-[#0E2F44]">
                Ruang Kerja Operasional · {profile.roleLabel}
              </span>
              <h1 className="sr-display mt-2 text-[28px] font-extrabold text-[#0E2F44] sm:text-[34px]">
                Halo, {profile.name}
              </h1>
              <p className="mt-1 text-[15px] font-semibold text-[#4A6B80]">
                {profile.allowedSummary}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeRole === "pemilik" && (
                <>
                  <Link
                    href="/admin/akses"
                    className="inline-flex min-h-[40px] items-center rounded-full bg-[#0E7C9B] px-4 py-2 text-[13px] font-extrabold text-white hover:bg-[#0B6680]"
                  >
                    Kelola Akses Orang Tua
                  </Link>
                  <Link
                    href="/admin/akun"
                    className="inline-flex min-h-[40px] items-center rounded-full border-2 border-[#C6DEEB] bg-[#F2F8FB] px-4 py-2 text-[13px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]"
                  >
                    Tim Admin
                  </Link>
                </>
              )}
              <div className="rounded-[18px] bg-[#E8FBF4] px-4 py-2.5 text-[13px] font-extrabold text-[#0E4A36]">
                Prinsip Privasi: 0 Data Pribadi Anak
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {canViewContent && (
              <div className="rounded-[22px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5">
                <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#0E7C9B]">
                  Materi Kurikulum
                </span>
                <strong className="sr-display mt-1 block text-[32px] font-extrabold text-[#0E2F44]">
                  {serverChapterCount ?? chapters.length} Bab
                </strong>
                <p className="mt-1 text-[13px] font-bold text-[#4A6B80]">
                  Tersebar di PAUD, TK A, dan TK B (masing-masing 9 bab dengan bank soal bervariasi).
                </p>
              </div>
            )}

            {canViewOrders && (
              <>
                <div className="rounded-[22px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5">
                  <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#2BA699]">
                    Pesanan Lunas
                  </span>
                  <strong className="sr-display mt-1 block text-[32px] font-extrabold text-[#0E2F44]">
                    {paidOrdersCount} Pesanan
                  </strong>
                  <p className="mt-1 text-[13px] font-bold text-[#4A6B80]">
                    {pendingOrdersCount} menunggu pembayaran · data pembeli tanpa PII anak.
                  </p>
                </div>

                <div className="rounded-[22px] border-2 border-[#F2A03D] bg-[#FFF8EB] p-5">
                  <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#8A4E04]">
                    Butuh Penanganan Dukungan
                  </span>
                  <strong className="sr-display mt-1 block text-[32px] font-extrabold text-[#3A2000]">
                    {refundEligibleCount} Kasus
                  </strong>
                  <p className="mt-1 text-[13px] font-bold text-[#5C3607]">
                    Pembayaran ganda atau akses gagal aktif (berhak pengembalian penuh).
                  </p>
                </div>
              </>
            )}

            {canViewEmails && (
              <div className="rounded-[22px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5">
                <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#0E7C9B]">
                  Riwayat Email Otomatis
                </span>
                <strong className="sr-display mt-1 block text-[32px] font-extrabold text-[#0E2F44]">
                  {serverEmailCount ?? emailLogs.length} Terkirim
                </strong>
                <p className="mt-1 text-[13px] font-bold text-[#4A6B80]">
                  Konfirmasi, kode akses, dan pengingat masa akses ke email orang tua.
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 shadow-sm sm:p-7">
          <h2 className="sr-display text-[22px] font-extrabold text-[#0E2F44]">
            Matriks Tiga Peran Admin SelamRia
          </h2>
          <p className="mt-1 text-[14px] font-semibold text-[#4A6B80]">
            Pembagian tugas tegas untuk melindungi data pembeli sekaligus menjaga kualitas materi anak.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {(["pemilik", "editor_materi", "dukungan"] as const).map((key) => {
              const item = ADMIN_ROLE_PROFILES[key];
              const isCurrent = key === activeRole;
              return (
                <div
                  key={key}
                  className={`rounded-[20px] border-2 p-4 ${
                    isCurrent
                      ? "border-[#0E7C9B] bg-[#E4F1F8]/70"
                      : "border-[#C6DEEB] bg-[#F2F8FB]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="sr-display text-[19px] font-extrabold text-[#0E2F44]">
                      {item.roleLabel}
                    </strong>
                    {isCurrent && (
                      <span className="rounded-full bg-[#0E7C9B] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                        Aktif
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-[13px] font-bold text-[#0E4A36]">
                    Boleh: {item.allowedSummary}
                  </p>
                  <p className="mt-2 text-[13px] font-bold text-[#8A4E04]">
                    Tidak boleh: {item.forbiddenSummary}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 shadow-sm sm:p-7">
          <h2 className="sr-display text-[20px] font-extrabold text-[#0E2F44]">
            Catatan Aktivitas Terakhir (Audit Server)
          </h2>
          <ul className="mt-4 space-y-2.5">
            {serverAuditLogs.slice(0, 8).map((log) => (
              <li
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-[16px] bg-[#F2F8FB] px-4 py-3 text-[14px]"
              >
                <div>
                  <strong className="font-extrabold text-[#0E2F44]">
                    {log.actorName}
                  </strong>{" "}
                  <span className="font-semibold text-[#4A6B80]">
                    ({ADMIN_ROLE_PROFILES[log.actorRole]?.roleLabel ?? log.actorRole}) —{" "}
                    {log.action}
                  </span>
                </div>
                <span className="rounded-full bg-white px-3 py-0.5 text-[12px] font-extrabold text-[#0E7C9B]">
                  {log.targetType}:{log.targetId}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </AdminShell>
  );
}
