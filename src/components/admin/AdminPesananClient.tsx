"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ADMIN_ROLE_PROFILES,
  type AdminMockOrderRow,
} from "@/data/admin-mock";
import {
  ORDER_STATUS_LIST,
  ORDER_STATUS_PRESENTATIONS,
  type OrderStatusKey,
} from "@/data/parent-area";
import AdminShell from "@/components/admin/AdminShell";
import {
  processSupportRefund,
  reactivateOrderAccessBySupport,
  resendOrderAccessCodeBySupport,
  useAdminLocalState,
  validateRefundEligibility,
  type RefundCaseOption,
  type SupportActionResult,
} from "@/lib/admin-local-state";

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function AdminPesananClient() {
  const { activeRole, orders: fallbackOrders } = useAdminLocalState();
  const profile = ADMIN_ROLE_PROFILES[activeRole];

  const [serverOrders, setServerOrders] = useState<AdminMockOrderRow[] | null>(
    null
  );
  const orders = serverOrders ?? fallbackOrders;

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"semua" | OrderStatusKey>(
    "semua"
  );
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    orders[0]?.orderId ?? ""
  );
  const [supportFeedback, setSupportFeedback] = useState<{
    orderId: string;
    result: SupportActionResult;
  } | null>(null);
  const [refundCase, setRefundCase] =
    useState<RefundCaseOption>("pembayaran_ganda");
  const [refundNote, setRefundNote] = useState("");
  const [pendingRefundConfirm, setPendingRefundConfirm] = useState(false);
  const [refundFeedback, setRefundFeedback] = useState<{
    orderId: string;
    result: SupportActionResult;
  } | null>(null);

  async function refreshOrdersFromServer() {
    try {
      const res = await fetch("/api/admin/orders", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        orders?: Array<{
          id: string;
          orderId: string;
          parentEmail: string;
          planId: "bulanan" | "semester" | "tahunan";
          planName: string;
          amountIdr: number;
          priceLabel: string;
          status: OrderStatusKey;
          paymentChannel: string;
          createdAt: string;
          accessGrant?: {
            status: "aktif" | "berakhir" | "belum_aktif";
            endsAt: string | null;
          };
          activeCodeHint: string | null;
          eligibleRefundReason: "pembayaran_ganda" | "akses_gagal_aktif" | null;
          supportNotes: string[];
        }>;
      };
      if (data.orders) {
        setServerOrders(
          data.orders.map((o) => ({
            orderId: o.orderId,
            parentEmail: o.parentEmail,
            planId: o.planId,
            planName: o.planName,
            amountIdr: o.amountIdr,
            priceLabel: o.priceLabel,
            status: o.status,
            paymentChannel: o.paymentChannel,
            createdAtIso: o.createdAt,
            accessGrantStatus: o.accessGrant?.status ?? "belum_aktif",
            accessEndsAtIso: o.accessGrant?.endsAt ?? null,
            activeCodeHint: o.activeCodeHint,
            eligibleRefundReason: o.eligibleRefundReason,
            supportNotes: o.supportNotes ?? [],
          }))
        );
      }
    } catch {
      // Keep fallback state if server unavailable
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/orders", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            orders?: Array<{
              id: string;
              orderId: string;
              parentEmail: string;
              planId: "bulanan" | "semester" | "tahunan";
              planName: string;
              amountIdr: number;
              priceLabel: string;
              status: OrderStatusKey;
              paymentChannel: string;
              createdAt: string;
              accessGrant?: {
                status: "aktif" | "berakhir" | "belum_aktif";
                endsAt: string | null;
              };
              activeCodeHint: string | null;
              eligibleRefundReason:
                | "pembayaran_ganda"
                | "akses_gagal_aktif"
                | null;
              supportNotes: string[];
            }>;
          } | null
        ) => {
          if (!active || !data?.orders) return;
          setServerOrders(
            data.orders.map((o) => ({
              orderId: o.orderId,
              parentEmail: o.parentEmail,
              planId: o.planId,
              planName: o.planName,
              amountIdr: o.amountIdr,
              priceLabel: o.priceLabel,
              status: o.status,
              paymentChannel: o.paymentChannel,
              createdAtIso: o.createdAt,
              accessGrantStatus: o.accessGrant?.status ?? "belum_aktif",
              accessEndsAtIso: o.accessGrant?.endsAt ?? null,
              activeCodeHint: o.activeCodeHint,
              eligibleRefundReason: o.eligibleRefundReason,
              supportNotes: o.supportNotes ?? [],
            }))
          );
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const filteredOrders = orders.filter((ord) => {
    const matchesStatus =
      statusFilter === "semua" || ord.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      ord.orderId.toLowerCase().includes(q) ||
      ord.parentEmail.toLowerCase().includes(q) ||
      ord.planName.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const activeOrder =
    orders.find((o) => o.orderId === selectedOrderId) ??
    filteredOrders[0] ??
    orders[0];

  return (
    <AdminShell activeSection="pesanan">
      <div className="space-y-6">
        <section className="rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#E4F1F8] pb-5">
            <div>
              <span className="inline-flex rounded-full bg-[#FDE7C6] px-3.5 py-1 text-[12px] font-extrabold uppercase tracking-wider text-[#3A2000]">
                Area Dukungan · {profile.roleLabel}
              </span>
              <h1 className="sr-display mt-2 text-[28px] font-extrabold text-[#0E2F44] sm:text-[34px]">
                Daftar &amp; Detail Pesanan Dukungan
              </h1>
              <p className="mt-1 text-[15px] font-semibold text-[#4A6B80]">
                Cari pesanan orang tua berdasarkan nomor pesanan atau email, cek masa akses keluarga, tanpa opsi mengubah harga paket atau isi materi.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeRole === "pemilik" && (
                <Link
                  href="/admin/akses"
                  className="inline-flex min-h-[38px] items-center rounded-full bg-[#0E7C9B] px-4 py-1.5 text-[13px] font-extrabold text-white hover:bg-[#0B6680]"
                >
                  Kelola Akses Orang Tua →
                </Link>
              )}
              <div className="rounded-[16px] bg-[#E4F1F8] px-4 py-2 text-[13px] font-extrabold text-[#0E2F44]">
                Harga &amp; Materi: Hanya Baca
              </div>
            </div>
          </div>

          {/* Search & 6-Status Filter */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nomor pesanan (SLR-...) atau email orang tua…"
              aria-label="Cari pesanan atau email orang tua"
              className="min-h-[46px] flex-1 rounded-[16px] border-2 border-[#C6DEEB] bg-[#F2F8FB] px-4 py-2 text-[15px] font-bold text-[#0E2F44] outline-none focus:border-[#0E7C9B] focus:bg-white"
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setStatusFilter("semua")}
              aria-pressed={statusFilter === "semua"}
              className={`min-h-[38px] cursor-pointer rounded-full border-2 px-3.5 py-1 text-[13px] font-extrabold ${
                statusFilter === "semua"
                  ? "border-[#0E7C9B] bg-[#0E7C9B] text-white"
                  : "border-[#C6DEEB] bg-[#F2F8FB] text-[#0E2F44]"
              }`}
            >
              Semua ({orders.length})
            </button>
            {ORDER_STATUS_LIST.map((st) => {
              const count = orders.filter((o) => o.status === st.key).length;
              const active = statusFilter === st.key;
              return (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => setStatusFilter(st.key)}
                  aria-pressed={active}
                  className={`min-h-[38px] cursor-pointer rounded-full border-2 px-3.5 py-1 text-[13px] font-extrabold ${
                    active
                      ? "border-[#0E7C9B] bg-[#0E7C9B] text-white"
                      : "border-[#C6DEEB] bg-white text-[#0E2F44] hover:border-[#0E7C9B]"
                  }`}
                >
                  {st.label} ({count})
                </button>
              );
            })}
          </div>

          {/* 2-Column List + Order Detail */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_1fr]">
            <div className="space-y-2.5">
              {filteredOrders.length === 0 ? (
                <div className="rounded-[20px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-6 text-center text-[15px] font-bold text-[#4A6B80]">
                  Tidak ada pesanan yang cocok dengan pencarian Anda.
                </div>
              ) : (
                filteredOrders.map((ord) => {
                  const st = ORDER_STATUS_PRESENTATIONS[ord.status];
                  const isSelected = activeOrder?.orderId === ord.orderId;
                  return (
                    <button
                      key={ord.orderId}
                      type="button"
                      onClick={() => setSelectedOrderId(ord.orderId)}
                      className={`w-full cursor-pointer rounded-[20px] border-2 p-4 text-left transition ${
                        isSelected
                          ? "border-[#0E7C9B] bg-[#E4F1F8]/70 shadow-sm"
                          : "border-[#C6DEEB] bg-[#F2F8FB] hover:border-[#0E7C9B]"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <strong className="sr-display text-[18px] font-extrabold text-[#0E2F44]">
                          {ord.orderId}
                        </strong>
                        <span
                          className="rounded-full px-3 py-0.5 text-[12px] font-extrabold"
                          style={{
                            background: st.badgeBg,
                            color: st.badgeText,
                          }}
                        >
                          {st.label}
                        </span>
                      </div>
                      <p className="mt-1 text-[14px] font-bold text-[#0E2F44]">
                        {ord.parentEmail}
                      </p>
                      <p className="mt-0.5 text-[13px] font-semibold text-[#4A6B80]">
                        Paket {ord.planName} ({ord.priceLabel}) · {ord.paymentChannel}
                      </p>
                    </button>
                  );
                })
              )}
            </div>

            {activeOrder && (
              <aside
                aria-label="Detail pesanan dan akses keluarga"
                className="rounded-[24px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5"
              >
                {(() => {
                  const st = ORDER_STATUS_PRESENTATIONS[activeOrder.status];
                  return (
                    <>
                      <div className="flex items-start justify-between gap-2 border-b border-[#C6DEEB] pb-4">
                        <div>
                          <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#0E7C9B]">
                            Detail Pesanan
                          </span>
                          <h2 className="sr-display text-[24px] font-extrabold text-[#0E2F44]">
                            {activeOrder.orderId}
                          </h2>
                        </div>
                        <span
                          className="rounded-full px-3.5 py-1 text-[13px] font-extrabold"
                          style={{
                            background: st.badgeBg,
                            color: st.badgeText,
                          }}
                        >
                          {st.label}
                        </span>
                      </div>

                      <dl className="mt-4 space-y-2.5 text-[14px]">
                        <div className="flex justify-between gap-3">
                          <dt className="font-bold text-[#4A6B80]">
                            Email Orang Tua
                          </dt>
                          <dd className="font-extrabold text-[#0E2F44]">
                            {activeOrder.parentEmail}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="font-bold text-[#4A6B80]">Paket</dt>
                          <dd className="font-extrabold text-[#0E2F44]">
                            {activeOrder.planName} ({activeOrder.priceLabel})
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="font-bold text-[#4A6B80]">
                            Kanal Bayar
                          </dt>
                          <dd className="font-extrabold text-[#0E2F44]">
                            {activeOrder.paymentChannel}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="font-bold text-[#4A6B80]">
                            Dibuat Pada
                          </dt>
                          <dd className="font-bold text-[#0E2F44]">
                            {formatDate(activeOrder.createdAtIso)}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="font-bold text-[#4A6B80]">
                            Status Akses
                          </dt>
                          <dd className="font-extrabold text-[#0E4A36]">
                            {activeOrder.accessGrantStatus === "aktif"
                              ? `Aktif s/d ${formatDate(
                                  activeOrder.accessEndsAtIso
                                )}`
                              : activeOrder.accessGrantStatus === "berakhir"
                              ? "Berakhir / Dicabut"
                              : "Belum Aktif"}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="font-bold text-[#4A6B80]">
                            Petunjuk Kode Akses
                          </dt>
                          <dd className="font-mono font-extrabold text-[#0E2F44]">
                            {activeOrder.activeCodeHint ?? "—"}
                          </dd>
                        </div>
                      </dl>

                      <div className="mt-4 rounded-[16px] bg-white p-3.5">
                        <strong className="block text-[13px] font-extrabold text-[#0E2F44]">
                          Catatan Penanganan ({activeOrder.supportNotes.length})
                        </strong>
                        <ul className="mt-1.5 space-y-1 text-[13px] font-semibold text-[#4A6B80]">
                          {activeOrder.supportNotes.map((note, idx) => (
                            <li key={`${activeOrder.orderId}-note-${idx}`}>
                              • {note}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-4 rounded-[16px] border-2 border-[#C6DEEB] bg-white p-4">
                        <strong className="block text-[14px] font-extrabold text-[#0E2F44]">
                          Aksi Bantuan Akses
                        </strong>
                        <p className="mt-0.5 text-[12px] font-semibold text-[#4A6B80]">
                          Kirim ulang kode baru ke email orang tua terdaftar (kode lama otomatis hangus) atau aktifkan kembali akses yang tertunda.
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={activeOrder.status !== "lunas"}
                            onClick={async () => {
                              if (serverOrders) {
                                try {
                                  const res = await fetch(
                                    `/api/admin/orders/${encodeURIComponent(activeOrder.orderId)}/resend-code`,
                                    { method: "POST" }
                                  );
                                  const data = (await res.json().catch(() => ({}))) as {
                                    ok?: boolean;
                                    message?: string;
                                    error?: string;
                                    codeHint?: string;
                                  };
                                  setSupportFeedback({
                                    orderId: activeOrder.orderId,
                                    result: {
                                      ok: Boolean(res.ok && data.ok),
                                      message:
                                        data.message ??
                                        data.error ??
                                        "Gagal mengirim ulang kode akses.",
                                      codeHint: data.codeHint,
                                    },
                                  });
                                  if (res.ok) await refreshOrdersFromServer();
                                  return;
                                } catch {
                                  // Fall back below only if offline
                                }
                              }
                              const res = resendOrderAccessCodeBySupport(
                                activeOrder.orderId,
                                profile.name,
                                activeRole
                              );
                              setSupportFeedback({
                                orderId: activeOrder.orderId,
                                result: res,
                              });
                            }}
                            className="min-h-[42px] rounded-full bg-[#0E7C9B] px-4 py-2 text-[13px] font-extrabold text-white transition hover:bg-[#0B6680] disabled:cursor-not-allowed disabled:bg-[#C6DEEB] disabled:text-[#4A6B80]"
                          >
                            Kirim Ulang Kode Akses
                          </button>

                          {activeOrder.status === "lunas" &&
                            activeOrder.accessGrantStatus !== "aktif" && (
                              <button
                                type="button"
                                onClick={async () => {
                                  if (serverOrders) {
                                    try {
                                      const res = await fetch(
                                        `/api/admin/orders/${encodeURIComponent(activeOrder.orderId)}/reactivate-access`,
                                        { method: "POST" }
                                      );
                                      const data = (await res.json().catch(() => ({}))) as {
                                        ok?: boolean;
                                        message?: string;
                                        error?: string;
                                        codeHint?: string;
                                      };
                                      setSupportFeedback({
                                        orderId: activeOrder.orderId,
                                        result: {
                                          ok: Boolean(res.ok && data.ok),
                                          message:
                                            data.message ??
                                            data.error ??
                                            "Gagal mengaktifkan kembali akses.",
                                          codeHint: data.codeHint,
                                        },
                                      });
                                      if (res.ok) await refreshOrdersFromServer();
                                      return;
                                    } catch {
                                      // Fall back below only if offline
                                    }
                                  }
                                  const res = reactivateOrderAccessBySupport(
                                    activeOrder.orderId,
                                    profile.name,
                                    activeRole
                                  );
                                  setSupportFeedback({
                                    orderId: activeOrder.orderId,
                                    result: res,
                                  });
                                }}
                                className="min-h-[42px] rounded-full border-2 border-[#0E7C9B] bg-[#E4F1F8] px-4 py-2 text-[13px] font-extrabold text-[#0E2F44] transition hover:bg-[#CBE5F3]"
                              >
                                Aktifkan Kembali Akses
                              </button>
                            )}
                        </div>

                        {activeOrder.status !== "lunas" && (
                          <p className="mt-2 text-[12px] font-bold text-[#9A3412]">
                            Pesanan berstatus{" "}
                            {ORDER_STATUS_PRESENTATIONS[activeOrder.status].label}
                            — kode akses hanya diterbitkan untuk pesanan Lunas.
                          </p>
                        )}

                        {supportFeedback &&
                          supportFeedback.orderId === activeOrder.orderId && (
                            <div
                              role="status"
                              className={`mt-3 rounded-[14px] p-3 text-[13px] font-bold ${
                                supportFeedback.result.ok
                                  ? "bg-[#DCFCE7] text-[#14532D]"
                                  : "bg-[#FEE2E2] text-[#7F1D1D]"
                              }`}
                            >
                              <p>{supportFeedback.result.message}</p>
                              {supportFeedback.result.issuedCode && (
                                <p className="mt-1.5 font-mono text-[13px] font-extrabold">
                                  Kode baru terbit:{" "}
                                  {supportFeedback.result.issuedCode}
                                </p>
                              )}
                            </div>
                          )}
                      </div>

                      <div className="mt-4 rounded-[16px] border-2 border-[#C6DEEB] bg-white p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <strong className="text-[14px] font-extrabold text-[#0E2F44]">
                            Pengembalian Dana (Validasi Kasus)
                          </strong>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                              activeOrder.status === "dikembalikan"
                                ? "bg-[#E2E8F0] text-[#334155]"
                                : activeOrder.eligibleRefundReason
                                  ? "bg-[#FEF3C7] text-[#78350F]"
                                  : "bg-[#F1F5F9] text-[#475569]"
                            }`}
                          >
                            {activeOrder.status === "dikembalikan"
                              ? "Sudah Dikembalikan"
                              : activeOrder.eligibleRefundReason ===
                                  "pembayaran_ganda"
                                ? "Indikasi: Pembayaran Ganda"
                                : activeOrder.eligibleRefundReason ===
                                    "akses_gagal_aktif"
                                  ? "Indikasi: Akses Gagal Aktif"
                                  : "Akses Normal (Tanpa Kasus)"}
                          </span>
                        </div>

                        {activeOrder.status === "dikembalikan" ? (
                          <div className="mt-3 rounded-[14px] bg-[#F2F8FB] p-3 text-[13px] font-semibold text-[#0E2F44]">
                            <p className="font-extrabold">
                              Refund telah diproses oleh{" "}
                              {activeOrder.refundProcessedBy ?? "Tim Dukungan"}
                            </p>
                            <p className="mt-1 text-[#4A6B80]">
                              Waktu:{" "}
                              {formatDate(
                                activeOrder.refundProcessedAtIso ?? null
                              )}
                            </p>
                            {activeOrder.refundReasonNote && (
                              <p className="mt-1 text-[#4A6B80]">
                                Alasan: {activeOrder.refundReasonNote}
                              </p>
                            )}
                          </div>
                        ) : (
                          <>
                            <p className="mt-1 text-[12px] font-semibold text-[#4A6B80]">
                              Hanya berlaku untuk{" "}
                              <strong className="text-[#0E2F44]">
                                pembayaran ganda
                              </strong>{" "}
                              atau{" "}
                              <strong className="text-[#0E2F44]">
                                akses gagal aktif
                              </strong>
                              . Permintaan karena berubah pikiran otomatis ditolak.
                            </p>

                            <label className="mt-3 block text-[12px] font-extrabold text-[#0E2F44]">
                              Pilih Kasus Pengajuan
                              <select
                                value={refundCase}
                                onChange={(e) => {
                                  setRefundCase(
                                    e.target.value as RefundCaseOption
                                  );
                                  setPendingRefundConfirm(false);
                                }}
                                className="mt-1 min-h-[42px] w-full rounded-[12px] border-2 border-[#C6DEEB] bg-[#F2F8FB] px-3 py-2 text-[13px] font-bold text-[#0E2F44] outline-none focus:border-[#0E7C9B] focus:bg-white"
                              >
                                <option value="pembayaran_ganda">
                                  Pembayaran ganda (kendala teknis)
                                </option>
                                <option value="akses_gagal_aktif">
                                  Akses gagal aktif setelah bayar
                                </option>
                                <option value="berubah_pikiran">
                                  Pembeli berubah pikiran (ditolak)
                                </option>
                              </select>
                            </label>

                            <label className="mt-3 block text-[12px] font-extrabold text-[#0E2F44]">
                              Catatan Verifikasi Dukungan
                              <textarea
                                rows={2}
                                value={refundNote}
                                onChange={(e) => {
                                  setRefundNote(e.target.value);
                                  setPendingRefundConfirm(false);
                                }}
                                placeholder="Contoh: Verifikasi mutasi VA ganda pada pukul 14:20 WIB."
                                className="mt-1 w-full rounded-[12px] border-2 border-[#C6DEEB] bg-[#F2F8FB] px-3 py-2 text-[13px] font-semibold text-[#0E2F44] outline-none focus:border-[#0E7C9B] focus:bg-white"
                              />
                            </label>

                            {!pendingRefundConfirm ? (
                              <button
                                type="button"
                                onClick={() => {
                                  const check = validateRefundEligibility(
                                    activeOrder,
                                    refundCase
                                  );
                                  if (!check.eligible) {
                                    setRefundFeedback({
                                      orderId: activeOrder.orderId,
                                      result: {
                                        ok: false,
                                        message: check.message,
                                      },
                                    });
                                    return;
                                  }
                                  if (refundNote.trim().length < 5) {
                                    setRefundFeedback({
                                      orderId: activeOrder.orderId,
                                      result: {
                                        ok: false,
                                        message:
                                          "Mohon isi catatan verifikasi dukungan minimal 5 karakter sebelum melanjutkan.",
                                      },
                                    });
                                    return;
                                  }
                                  setRefundFeedback(null);
                                  setPendingRefundConfirm(true);
                                }}
                                className="mt-3 min-h-[42px] rounded-full border-2 border-[#B91C1C] bg-[#FEF2F2] px-4 py-2 text-[13px] font-extrabold text-[#991B1B] transition hover:bg-[#FEE2E2]"
                              >
                                Validasi &amp; Ajukan Refund
                              </button>
                            ) : (
                              <div className="mt-3 rounded-[14px] border-2 border-[#FCA5A5] bg-[#FEF2F2] p-3">
                                <p className="text-[12px] font-extrabold text-[#7F1D1D]">
                                  Konfirmasi pengembalian penuh{" "}
                                  {activeOrder.priceLabel} ke{" "}
                                  {activeOrder.parentEmail}? Akses keluarga akan
                                  otomatis dicabut.
                                </p>
                                <div className="mt-2.5 flex flex-wrap gap-2">
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      if (serverOrders) {
                                        try {
                                          const res = await fetch(
                                            `/api/admin/orders/${encodeURIComponent(activeOrder.orderId)}/refund`,
                                            {
                                              method: "POST",
                                              headers: {
                                                "Content-Type":
                                                  "application/json",
                                              },
                                              body: JSON.stringify({
                                                requestedCase: refundCase,
                                                reasonNote: refundNote,
                                              }),
                                            }
                                          );
                                          const data = (await res
                                            .json()
                                            .catch(() => ({}))) as {
                                            ok?: boolean;
                                            message?: string;
                                            error?: string;
                                          };
                                          setPendingRefundConfirm(false);
                                          if (res.ok && data.ok) {
                                            setRefundNote("");
                                            await refreshOrdersFromServer();
                                          }
                                          setRefundFeedback({
                                            orderId: activeOrder.orderId,
                                            result: {
                                              ok: Boolean(res.ok && data.ok),
                                              message:
                                                data.message ??
                                                data.error ??
                                                "Gagal memproses refund.",
                                            },
                                          });
                                          return;
                                        } catch {
                                          // Fall through on offline error
                                        }
                                      }
                                      const res = processSupportRefund(
                                        activeOrder.orderId,
                                        refundCase,
                                        refundNote,
                                        profile.name,
                                        activeRole
                                      );
                                      setPendingRefundConfirm(false);
                                      if (res.ok) {
                                        setRefundNote("");
                                      }
                                      setRefundFeedback({
                                        orderId: activeOrder.orderId,
                                        result: res,
                                      });
                                    }}
                                    className="min-h-[38px] rounded-full bg-[#B91C1C] px-4 py-1.5 text-[12px] font-extrabold text-white transition hover:bg-[#991B1B]"
                                  >
                                    Ya, Proses Refund
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPendingRefundConfirm(false)
                                    }
                                    className="min-h-[38px] rounded-full border-2 border-[#C6DEEB] bg-white px-4 py-1.5 text-[12px] font-extrabold text-[#0E2F44]"
                                  >
                                    Batal
                                  </button>
                                </div>
                              </div>
                            )}

                            {refundFeedback &&
                              refundFeedback.orderId === activeOrder.orderId && (
                                <div
                                  role="status"
                                  className={`mt-3 rounded-[14px] p-3 text-[13px] font-bold ${
                                    refundFeedback.result.ok
                                      ? "bg-[#DCFCE7] text-[#14532D]"
                                      : "bg-[#FEE2E2] text-[#7F1D1D]"
                                  }`}
                                >
                                  {refundFeedback.result.message}
                                </div>
                              )}
                          </>
                        )}
                      </div>
                    </>
                  );
                })()}
              </aside>
            )}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
