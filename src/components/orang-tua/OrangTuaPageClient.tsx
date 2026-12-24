"use client";

import Link from "next/link";
import ParentAreaShell from "@/components/orang-tua/ParentAreaShell";
import ParentChallengeGateCard from "@/components/orang-tua/ParentChallengeGateCard";
import {
  lockParentGateSession,
  unlockParentGateSession,
  useParentLocalState,
} from "@/lib/parent-local-state";

export default function OrangTuaPageClient() {
  const { gateUnlocked } = useParentLocalState();

  return (
    <ParentAreaShell>
      {!gateUnlocked ? (
        <ParentChallengeGateCard onSuccess={() => unlockParentGateSession()} />
      ) : (
        <section
          aria-labelledby="parent-hub-heading"
          className="rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 shadow-[0_20px_44px_-20px_rgba(14,47,68,0.22)] sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#E4F1F8] pb-5">
            <div>
              <span className="inline-flex rounded-full bg-[#D7F5EA] px-3.5 py-1 text-[13px] font-extrabold uppercase tracking-wider text-[#0E4A36]">
                Gerbang Orang Tua Terbuka
              </span>
              <h1
                id="parent-hub-heading"
                className="sr-display mt-2 text-[28px] font-extrabold text-[#0E2F44] sm:text-[34px]"
              >
                Selamat Datang di Area Orang Tua
              </h1>
              <p className="mt-1 text-[16px] font-semibold text-[#4A6B80]">
                Kelola akses keluarga untuk membuka semua 27 bab di PAUD, TK A, dan TK B — tanpa meminta data pribadi anak.
              </p>
            </div>

            <Link
              href="/menyelam"
              onClick={lockParentGateSession}
              className="sr-tap-btn inline-flex min-h-[56px] items-center gap-2 rounded-full bg-[#F2A03D] px-6 py-3 text-[16px] font-extrabold text-[#3A2000] shadow-[0_6px_0_-2px_#B96D12] hover:bg-[#E7942E]"
            >
              <span>Selesai &amp; Kembali ke Tampilan Anak</span>
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            <Link
              href="/orang-tua/paket"
              className="block rounded-[22px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5 transition hover:border-[#0E7C9B] hover:bg-[#E4F1F8]/70"
            >
              <span className="inline-flex rounded-full bg-[#0E7C9B] px-3 py-1 text-[12px] font-extrabold text-white">
                Paket Keluarga
              </span>
              <h2 className="sr-display mt-2 text-[22px] font-extrabold text-[#0E2F44]">
                Pilih Paket &amp; Pembayaran
              </h2>
              <p className="mt-1 text-[15px] font-semibold text-[#4A6B80]">
                Lihat pilihan Coba (Rp0), Bulanan, Semester, dan Tahunan beserta aturan pembelian yang jelas.
              </p>
              <span className="mt-3 inline-flex text-[14px] font-extrabold text-[#0E7C9B]">
                Buka Daftar 4 Paket →
              </span>
            </Link>

            <Link
              href="/orang-tua/masuk"
              className="block rounded-[22px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5 transition hover:border-[#0E7C9B] hover:bg-[#E4F1F8]/70"
            >
              <span className="inline-flex rounded-full bg-[#FDE7C6] px-3 py-1 text-[12px] font-extrabold text-[#3A2000]">
                Kode Akses
              </span>
              <h2 className="sr-display mt-2 text-[22px] font-extrabold text-[#0E2F44]">
                Masuk di Perangkat Baru
              </h2>
              <p className="mt-1 text-[15px] font-semibold text-[#4A6B80]">
                Pakai email terdaftar + kode akses untuk mengaktifkan semua bab di ponsel atau tablet keluarga lainnya.
              </p>
              <span className="mt-3 inline-flex text-[14px] font-extrabold text-[#0E7C9B]">
                Buka Masuk Perangkat Baru →
              </span>
            </Link>

            <Link
              href="/orang-tua/pesanan"
              className="block rounded-[22px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5 transition hover:border-[#0E7C9B] hover:bg-[#E4F1F8]/70"
            >
              <span className="inline-flex rounded-full bg-[#CBEBF6] px-3 py-1 text-[12px] font-extrabold text-[#0E2F44]">
                Pesanan
              </span>
              <h2 className="sr-display mt-2 text-[22px] font-extrabold text-[#0E2F44]">
                Status Pesanan &amp; Konfirmasi
              </h2>
              <p className="mt-1 text-[15px] font-semibold text-[#4A6B80]">
                Pantau status pembayaran (Menunggu, Lunas, Gagal, Kedaluwarsa, Dibatalkan, Dikembalikan) dengan bahasa sederhana.
              </p>
              <span className="mt-3 inline-flex text-[14px] font-extrabold text-[#0E7C9B]">
                Buka Halaman Status Pesanan →
              </span>
            </Link>

            <Link
              href="/orang-tua/lembar-aktivitas"
              className="block rounded-[22px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5 transition hover:border-[#0E7C9B] hover:bg-[#E4F1F8]/70"
            >
              <span className="inline-flex rounded-full bg-[#D7F5EA] px-3 py-1 text-[12px] font-extrabold text-[#0E4A36]">
                Kegiatan Rumah
              </span>
              <h2 className="sr-display mt-2 text-[22px] font-extrabold text-[#0E2F44]">
                Lembar Aktivitas Cetak
              </h2>
              <p className="mt-1 text-[15px] font-semibold text-[#4A6B80]">
                Unduh dan cetak lembar mewarnai hewan laut berbahasa Indonesia untuk pendamping belajar di rumah.
              </p>
              <span className="mt-3 inline-flex text-[14px] font-extrabold text-[#0E7C9B]">
                Buka Lembar Aktivitas →
              </span>
            </Link>
          </div>
        </section>
      )}
    </ParentAreaShell>
  );
}
