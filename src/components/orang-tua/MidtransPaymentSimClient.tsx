"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ParentAreaShell from "@/components/orang-tua/ParentAreaShell";
import ParentChallengeGateCard from "@/components/orang-tua/ParentChallengeGateCard";
import {
  unlockParentGateSession,
  updateMockParentOrder,
  useParentLocalState,
} from "@/lib/parent-local-state";

type PaymentChannelId = "qris" | "va-bca" | "gopay" | "va-mandiri";

const PAYMENT_CHANNELS: Array<{
  id: PaymentChannelId;
  name: string;
  subtitle: string;
}> = [
  {
    id: "qris",
    name: "QRIS Instan",
    subtitle: "Scan dari m-Banking atau dompet digital mana saja",
  },
  {
    id: "va-bca",
    name: "Virtual Account BCA",
    subtitle: "Transfer cepat tanpa biaya tambahan",
  },
  {
    id: "gopay",
    name: "GoPay / Dompet Digital",
    subtitle: "Konfirmasi instan di ponsel orang tua",
  },
  {
    id: "va-mandiri",
    name: "Virtual Account Mandiri",
    subtitle: "Pembayaran otomatis terverifikasi Midtrans",
  },
];

export default function MidtransPaymentSimClient() {
  const router = useRouter();
  const { gateUnlocked, activeOrder } = useParentLocalState();
  const [selectedChannel, setSelectedChannel] =
    useState<PaymentChannelId>("qris");
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const activeChannelInfo =
    PAYMENT_CHANNELS.find((c) => c.id === selectedChannel) ??
    PAYMENT_CHANNELS[0];

  async function handleOpenSnapOrCheckStatus() {
    if (!activeOrder || checkingStatus) return;
    setCheckingStatus(true);
    setStatusNotice(null);

    try {
      const orderRes = await fetch(
        `/api/parent/orders/${encodeURIComponent(activeOrder.orderId)}`,
        { cache: "no-store" }
      );
      if (orderRes.ok) {
        const data = (await orderRes.json()) as {
          order?: {
            status?:
              | "menunggu"
              | "lunas"
              | "gagal"
              | "kedaluwarsa"
              | "dibatalkan"
              | "dikembalikan";
            redirectUrl?: string | null;
          };
        };

        const remoteRedirect = data.order?.redirectUrl;
        if (
          remoteRedirect &&
          remoteRedirect.startsWith("https://") &&
          data.order?.status === "menunggu"
        ) {
          window.location.assign(remoteRedirect);
          return;
        }

        if (data.order?.status) {
          updateMockParentOrder({ status: data.order.status });
        }
      }
    } catch {
      // Keep status check resilient offline
    } finally {
      setCheckingStatus(false);
    }

    router.push("/orang-tua/pesanan");
  }

  return (
    <ParentAreaShell subtitle="Pembayaran Aman Midtrans Snap">
      {!gateUnlocked ? (
        <ParentChallengeGateCard onSuccess={() => unlockParentGateSession()} />
      ) : !activeOrder ? (
        <div className="mx-auto max-w-[680px] rounded-[28px] border-2 border-[#C6DEEB] bg-white p-8 text-center">
          <h1 className="sr-display text-[26px] font-extrabold text-[#0E2F44]">
            Belum Ada Pesanan untuk Dibayar
          </h1>
          <p className="mt-2 text-[15px] font-semibold text-[#4A6B80]">
            Silakan pilih paket keluarga dan isi email orang tua terlebih dahulu.
          </p>
          <Link
            href="/orang-tua/paket"
            className="sr-tap-btn mt-5 inline-flex min-h-[56px] items-center rounded-full bg-[#0E7C9B] px-7 py-3 text-[16px] font-extrabold text-white"
          >
            Pilih Paket Keluarga
          </Link>
        </div>
      ) : (
        <div className="mx-auto max-w-[780px] space-y-6">
          <section className="overflow-hidden rounded-[28px] border-2 border-[#C6DEEB] bg-white shadow-[0_22px_48px_-20px_rgba(14,47,68,0.28)]">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0E2F44] px-6 py-4 text-white">
              <div>
                <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#5FD9D0]">
                  Midtrans Snap · Pembayaran Aman
                </span>
                <h1 className="sr-display text-[24px] font-extrabold">
                  SelamRia · Paket {activeOrder.planName}
                </h1>
              </div>
              <div className="text-right">
                <span className="block text-[12px] font-bold text-white/75">
                  Total Tagihan Final
                </span>
                <strong className="sr-display text-[26px] font-extrabold text-[#FDE7C6]">
                  {activeOrder.priceLabel}
                </strong>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <div className="rounded-[18px] bg-[#E4F1F8] p-4 text-[14px] font-bold text-[#0E2F44]">
                Pesanan{" "}
                <span className="font-extrabold">{activeOrder.orderId}</span> ·{" "}
                Email penerima kode akses:{" "}
                <span className="font-extrabold underline">
                  {activeOrder.email}
                </span>
              </div>

              <h2 className="sr-display mt-6 text-[20px] font-extrabold text-[#0E2F44]">
                1. Pilih Kanal Pembayaran Pilihan Anda
              </h2>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {PAYMENT_CHANNELS.map((ch) => {
                  const active = ch.id === selectedChannel;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setSelectedChannel(ch.id)}
                      aria-pressed={active}
                      className={`cursor-pointer rounded-[18px] border-2 p-4 text-left transition ${
                        active
                          ? "border-[#0E7C9B] bg-[#E4F1F8]"
                          : "border-[#C6DEEB] bg-[#F2F8FB] hover:border-[#0E7C9B]"
                      }`}
                    >
                      <strong className="block text-[16px] font-extrabold text-[#0E2F44]">
                        {ch.name}
                      </strong>
                      <span className="mt-0.5 block text-[13px] font-semibold text-[#4A6B80]">
                        {ch.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 rounded-[20px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5">
                <span className="text-[13px] font-extrabold uppercase tracking-wider text-[#0E7C9B]">
                  Kanal Dipilih: {activeChannelInfo.name}
                </span>
                <p className="mt-1 text-[14px] font-semibold text-[#27485E]">
                  Pembayaran diproses melalui Midtrans Snap terenkripsi. Begitu transaksi dikonfirmasi Lunas oleh Midtrans, akses keluarga aktif otomatis dan kode akses dikirim ke{" "}
                  <strong>{activeOrder.email}</strong>.
                </p>
              </div>

              {statusNotice && (
                <div
                  role="status"
                  className="mt-4 rounded-[16px] bg-[#E4F1F8] p-3.5 text-[14px] font-bold text-[#0E2F44]"
                >
                  {statusNotice}
                </div>
              )}

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={checkingStatus}
                  onClick={handleOpenSnapOrCheckStatus}
                  className="sr-tap-btn min-h-[60px] flex-1 cursor-pointer rounded-full bg-[#2BA699] px-6 py-3 text-[17px] font-extrabold text-white shadow-[0_6px_0_-2px_#1A6E65] hover:bg-[#238E82] disabled:opacity-60"
                >
                  {checkingStatus
                    ? "Menghubungkan ke Midtrans…"
                    : "Lanjutkan Pembayaran Midtrans Snap"}
                </button>

                <Link
                  href="/orang-tua/pesanan"
                  className="sr-tap-btn inline-flex min-h-[60px] items-center justify-center rounded-full border-2 border-[#C6DEEB] bg-white px-6 py-3 text-[15px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]"
                >
                  Cek Status Pesanan
                </Link>
              </div>
            </div>
          </section>
        </div>
      )}
    </ParentAreaShell>
  );
}
