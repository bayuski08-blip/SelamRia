"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ORDER_STATUS_LIST,
  ORDER_STATUS_PRESENTATIONS,
  type OrderStatusKey,
} from "@/data/parent-area";
import ParentAreaShell from "@/components/orang-tua/ParentAreaShell";
import ParentChallengeGateCard from "@/components/orang-tua/ParentChallengeGateCard";
import {
  resendMockAccessCode,
  unlockParentGateSession,
  updateMockParentOrder,
  useParentLocalState,
} from "@/lib/parent-local-state";

function formatIdDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function OrderStatusClient() {
  const { gateUnlocked, activeOrder, parentEmail, activeAccessCode } =
    useParentLocalState();
  const [copiedCode, setCopiedCode] = useState(false);
  const [resentNotice, setResentNotice] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const activeOrderId = activeOrder?.orderId ?? null;

  useEffect(() => {
    if (!gateUnlocked || !activeOrderId) return;
    let active = true;
    fetch(`/api/parent/orders/${encodeURIComponent(activeOrderId)}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            order?: {
              status?: OrderStatusKey;
            };
          } | null
        ) => {
          if (!active || !data?.order?.status) return;
          updateMockParentOrder({ status: data.order.status });
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [gateUnlocked, activeOrderId]);

  async function handleRefreshOrderStatus() {
    if (!activeOrderId || refreshing) return;
    setRefreshing(true);
    try {
      const res = await fetch(
        `/api/parent/orders/${encodeURIComponent(activeOrderId)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          order?: { status?: OrderStatusKey };
        };
        if (data.order?.status) {
          updateMockParentOrder({ status: data.order.status });
        }
      }
    } catch {
      // Keep last known state
    } finally {
      setRefreshing(false);
    }
  }

  const currentStatusKey: OrderStatusKey = activeOrder?.status ?? "menunggu";
  const statusInfo = ORDER_STATUS_PRESENTATIONS[currentStatusKey];
  const displayAccessCode =
    activeOrder?.accessCode ?? activeAccessCode ?? "SLR-842K-9P3M";

  async function handleCopyCode() {
    try {
      await navigator.clipboard.writeText(displayAccessCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      setCopiedCode(true);
    }
  }

  async function handleResendCode() {
    const targetEmail = activeOrder?.email || parentEmail;
    let serverNewCode: string | undefined;

    if (targetEmail) {
      try {
        const apiRes = await fetch("/api/parent/access-code/resend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: targetEmail }),
        });
        if (apiRes.ok) {
          const data = (await apiRes.json()) as { accessCode?: string };
          serverNewCode = data.accessCode;
        }
      } catch {
        // Fall back to local rotation if offline
      }
    }

    const res = resendMockAccessCode(targetEmail, serverNewCode);
    setResentNotice(
      res.previousCode
        ? `Kode baru ${res.newCode} dikirim ke ${res.sentToEmail}. Kode lama (${res.previousCode}) dinonaktifkan dan tidak dapat dipakai lagi.`
        : `Kode baru ${res.newCode} dikirim ke ${res.sentToEmail}.`
    );
  }

  return (
    <ParentAreaShell subtitle="Status Pesanan & Riwayat Pembayaran">
      {!gateUnlocked ? (
        <ParentChallengeGateCard onSuccess={() => unlockParentGateSession()} />
      ) : (
        <div className="mx-auto max-w-[920px] space-y-6">
          <section className="rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 shadow-[0_20px_44px_-20px_rgba(14,47,68,0.22)] sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#E4F1F8] pb-5">
              <div>
                <Link
                  href="/orang-tua"
                  className="inline-flex items-center gap-1.5 text-[14px] font-extrabold text-[#0E7C9B] hover:underline"
                >
                  ← Kembali ke Menu Orang Tua
                </Link>
                <h1 className="sr-display mt-2 text-[28px] font-extrabold text-[#0E2F44] sm:text-[34px]">
                  Status Pesanan Keluarga
                </h1>
                <p className="mt-1 text-[16px] font-semibold text-[#4A6B80]">
                  Menggunakan enam istilah yang jelas dan mudah dipahami orang tua.
                </p>
              </div>

              <span
                className="rounded-full px-4 py-2 text-[15px] font-extrabold"
                style={{
                  background: statusInfo.badgeBg,
                  color: statusInfo.badgeText,
                }}
              >
                Status: {statusInfo.label}
              </span>
            </div>

            {!activeOrder ? (
              <div className="mt-6 rounded-[22px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-6 text-center">
                <strong className="sr-display block text-[22px] font-extrabold text-[#0E2F44]">
                  Belum Ada Pesanan Aktif
                </strong>
                <p className="mx-auto mt-1 max-w-lg text-[15px] font-semibold text-[#4A6B80]">
                  Pilih salah satu paket keluarga terlebih dahulu dan isi email orang tua untuk membuat pesanan.
                </p>
                <Link
                  href="/orang-tua/paket"
                  className="sr-tap-btn mt-4 inline-flex min-h-[56px] items-center rounded-full bg-[#0E7C9B] px-7 py-3 text-[16px] font-extrabold text-white"
                >
                  Pilih Paket Keluarga
                </Link>
              </div>
            ) : (
              <div
                className="mt-6 rounded-[24px] border-2 p-5 sm:p-6"
                style={{
                  borderColor: statusInfo.borderColor,
                  background: statusInfo.panelBg,
                }}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="text-[13px] font-extrabold uppercase tracking-wider text-[#4A6B80]">
                      Pesanan {activeOrder.orderId}
                    </span>
                    <h2 className="sr-display mt-1 text-[26px] font-extrabold text-[#0E2F44]">
                      {statusInfo.label} · {statusInfo.shortMeaning}
                    </h2>
                    <p className="mt-1 text-[15px] font-bold text-[#375A70]">
                      Paket {activeOrder.planName} ({activeOrder.priceLabel} ·{" "}
                      {activeOrder.durationDays} hari) untuk{" "}
                      <span className="underline">{activeOrder.email || parentEmail}</span>
                    </p>
                  </div>

                  <span
                    className="rounded-full px-4 py-1.5 text-[14px] font-extrabold"
                    style={{
                      background: statusInfo.badgeBg,
                      color: statusInfo.badgeText,
                    }}
                  >
                    {statusInfo.label}
                  </span>
                </div>

                <p className="mt-4 rounded-[16px] bg-white/90 p-4 text-[15px] font-bold text-[#0E2F44]">
                  {statusInfo.nextStepText}
                </p>

                {currentStatusKey === "menunggu" && (
                  <div className="mt-3 rounded-[16px] border border-[#F2A03D]/60 bg-white px-4 py-3 text-[14px] font-bold text-[#5C3607]">
                    Batas waktu pembayaran:{" "}
                    <span className="font-extrabold">
                      {formatIdDate(activeOrder.paymentDeadlineIso)}
                    </span>{" "}
                    (ini hanya batas waktu bayar, anak tetap tidak pernah dibatasi waktunya).
                  </div>
                )}

                {currentStatusKey === "lunas" && (
                  <div
                    role="region"
                    aria-label="Kode akses keluarga setelah pembayaran lunas"
                    className="mt-4 rounded-[22px] border-2 border-[#2BA699] bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex rounded-full bg-[#D7F5EA] px-3 py-1 text-[12px] font-extrabold uppercase tracking-wider text-[#0E4A36]">
                        Kode Akses Keluarga Aktif
                      </span>
                      <span className="text-[13px] font-bold text-[#1A6E65]">
                        Semua 18 bab PAUD · TK A · TK B siap dimainkan
                      </span>
                    </div>

                    <div className="mt-4 flex flex-col items-center justify-between gap-4 rounded-[18px] bg-[#E4F1F8] p-4 sm:flex-row">
                      <div>
                        <span className="block text-[12px] font-extrabold uppercase tracking-wider text-[#4A6B80]">
                          Kode Akses Anda
                        </span>
                        <strong
                          data-testid="lunas-access-code"
                          className="sr-display text-[30px] font-extrabold tracking-widest text-[#0E2F44]"
                        >
                          {displayAccessCode}
                        </strong>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={handleCopyCode}
                          className="sr-tap-btn min-h-[48px] cursor-pointer rounded-full border-2 border-[#0E7C9B] bg-white px-5 py-2 text-[15px] font-extrabold text-[#0E2F44] hover:bg-[#CBEBF6]"
                        >
                          {copiedCode ? "Kode Tersalin ✓" : "Salin Kode Akses"}
                        </button>
                        <button
                          type="button"
                          onClick={handleResendCode}
                          className="sr-tap-btn min-h-[48px] cursor-pointer rounded-full bg-[#F2A03D] px-5 py-2 text-[15px] font-extrabold text-[#3A2000] hover:bg-[#E7942E]"
                        >
                          Kirim Ulang Kode Akses
                        </button>
                      </div>
                    </div>

                    {resentNotice && (
                      <p
                        role="status"
                        className="mt-3 rounded-[14px] border border-[#2BA699]/50 bg-[#ECFCF6] px-4 py-2.5 text-[14px] font-bold text-[#0E4A36]"
                      >
                        {resentNotice}
                      </p>
                    )}

                    <p className="mt-3 text-[14px] font-bold text-[#0E2F44]">
                      Konfirmasi pembelian dan kode akses ini juga telah dikirim ke email{" "}
                      <span className="underline">
                        {activeOrder.email || parentEmail}
                      </span>
                      . Simpan kode ini untuk masuk di ponsel atau tablet keluarga lainnya.
                    </p>
                  </div>
                )}

                {currentStatusKey === "dikembalikan" && (
                  <div className="mt-3 rounded-[16px] border border-[#9D65C9]/40 bg-white px-4 py-3 text-[14px] font-bold text-[#4A236B]">
                    Status akses keluarga: <span className="font-extrabold">Tidak aktif</span> setelah dana dikembalikan penuh.
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-3">
                  {(currentStatusKey === "gagal" ||
                    currentStatusKey === "menunggu") && (
                    <Link
                      href="/orang-tua/bayar"
                      className="sr-tap-btn inline-flex min-h-[52px] items-center rounded-full bg-[#0E7C9B] px-6 py-2.5 text-[15px] font-extrabold text-white"
                    >
                      {currentStatusKey === "gagal"
                        ? "Coba Bayar Lagi via Midtrans"
                        : "Lanjutkan Bayar via Midtrans"}
                    </Link>
                  )}

                  {(currentStatusKey === "kedaluwarsa" ||
                    currentStatusKey === "dibatalkan" ||
                    currentStatusKey === "dikembalikan") && (
                    <Link
                      href="/orang-tua/paket"
                      className="sr-tap-btn inline-flex min-h-[52px] items-center rounded-full bg-[#F2A03D] px-6 py-2.5 text-[15px] font-extrabold text-[#3A2000]"
                    >
                      Buat Pesanan Baru
                    </Link>
                  )}

                  <button
                    type="button"
                    disabled={refreshing}
                    onClick={handleRefreshOrderStatus}
                    className="sr-tap-btn min-h-[52px] cursor-pointer rounded-full border-2 border-[#C6DEEB] bg-white px-5 py-2.5 text-[15px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B] disabled:opacity-60"
                  >
                    {refreshing ? "Memeriksa…" : "Perbarui Status"}
                  </button>
                </div>
              </div>
            )}

            {/* Read-only 6-status reference */}
            <div className="mt-8 border-t-2 border-[#E4F1F8] pt-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="sr-display text-[20px] font-extrabold text-[#0E2F44]">
                  Enam Status Pesanan SelamRia
                </h2>
                <span className="text-[13px] font-bold text-[#4A6B80]">
                  Status diperbarui otomatis oleh webhook resmi Midtrans
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {ORDER_STATUS_LIST.map((item) => {
                  const isCurrent =
                    Boolean(activeOrder) && currentStatusKey === item.key;
                  return (
                    <article
                      key={item.key}
                      className="rounded-[18px] border-2 p-4 text-left"
                      style={{
                        borderColor: isCurrent ? item.borderColor : "#C6DEEB",
                        background: isCurrent ? item.panelBg : "#F2F8FB",
                      }}
                    >
                      <span
                        className="inline-flex rounded-full px-3 py-0.5 text-[12px] font-extrabold"
                        style={{
                          background: item.badgeBg,
                          color: item.badgeText,
                        }}
                      >
                        {item.label}
                      </span>
                      <strong className="mt-2 block text-[15px] font-extrabold text-[#0E2F44]">
                        {item.shortMeaning}
                      </strong>
                      <p className="mt-1 text-[13px] font-semibold text-[#4A6B80]">
                        {item.nextStepText}
                      </p>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      )}
    </ParentAreaShell>
  );
}
