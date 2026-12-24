"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  resetLocalDiveProgress,
  setLocalReducedMotion,
  setLocalSoundOn,
} from "@/lib/local-progress";
import { playBubbleChime, stopGuidance } from "@/lib/speech";

interface ParentModeSheetProps {
  open: boolean;
  onClose: () => void;
  soundOn: boolean;
  reducedMotion: boolean;
  onAfterReset?: () => void;
}

/**
 * Reusable Parent Area sheet ("Mode Orang Tua") accessible from any screen,
 * featuring the persistent "Kurangi gerakan" setting, sound toggle, and local progress reset.
 */
export default function ParentModeSheet({
  open,
  onClose,
  soundOn,
  reducedMotion,
  onAfterReset,
}: ParentModeSheetProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  function handleToggleSound() {
    const next = !soundOn;
    setLocalSoundOn(next);
    if (!next) {
      stopGuidance();
    } else {
      playBubbleChime(true, 1);
    }
  }

  function handleToggleReducedMotion() {
    const next = !reducedMotion;
    setLocalReducedMotion(next);
    playBubbleChime(soundOn, next ? 0 : 2);
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={onClose}
      aria-labelledby="parent-sheet-title"
      className="m-auto w-[calc(100%-32px)] max-w-[540px] rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 text-[#0E2F44] shadow-2xl backdrop:bg-[#0E2F44]/55"
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="inline-flex rounded-full bg-[#FDE7C6] px-3 py-0.5 text-[12px] font-extrabold uppercase tracking-wider text-[#3A2000]">
            Area Orang Tua
          </span>
          <h2
            id="parent-sheet-title"
            className="sr-display mt-1 text-[24px] font-extrabold text-[#0E2F44]"
          >
            Pengaturan &amp; Mode Orang Tua
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup Mode Orang Tua"
          className="sr-icon-btn inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border-2 border-[#C6DEEB] bg-white text-[18px] font-extrabold text-[#0E2F44] hover:bg-[#E4F1F8]"
        >
          ✕
        </button>
      </div>

      <p className="mt-3 text-[15px] font-semibold text-[#4A6B80]">
        Anak tidak perlu membaca untuk bermain. Semua instruksi bersuara, tanpa nyawa, tanpa batas waktu, dan tanpa hukuman.
      </p>

      <div className="mt-5 flex flex-col gap-3">
        {/* Reduced Motion Setting */}
        <div className="flex items-center justify-between gap-3 rounded-[20px] border-2 border-[#C6DEEB] bg-[#E4F1F8] p-4">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <strong className="text-[16px] font-extrabold text-[#0E2F44]">
                Kurangi gerakan
              </strong>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[12px] font-extrabold ${
                  reducedMotion
                    ? "bg-[#0E7C9B] text-white"
                    : "bg-white text-[#4A6B80]"
                }`}
              >
                {reducedMotion ? "Aktif" : "Nonaktif"}
              </span>
            </div>
            <span className="mt-1 block text-[13px] font-semibold text-[#375A70]">
              {reducedMotion
                ? "Gerak gelembung, ikan kecil, dan benda mengapung sedang dikurangi atau dimatikan. Pilihan diingat di perangkat ini."
                : "Animasi laut mengapung pelan sedang aktif. Nyalakan untuk layar yang lebih tenang."}
            </span>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={reducedMotion}
            aria-label="Kurangi gerakan"
            onClick={handleToggleReducedMotion}
            className="sr-tap-btn inline-flex min-h-[48px] shrink-0 cursor-pointer items-center gap-2 rounded-full border-2 px-4 py-2 text-[14px] font-extrabold transition"
            style={{
              background: reducedMotion ? "#0E7C9B" : "#FFFFFF",
              borderColor: reducedMotion ? "#0E7C9B" : "#C6DEEB",
              color: reducedMotion ? "#FFFFFF" : "#0E2F44",
            }}
          >
            <span>{reducedMotion ? "Aktifkan Gerak" : "Kurangi Gerak"}</span>
          </button>
        </div>

        {/* Sound Toggle */}
        <div className="flex items-center justify-between gap-3 rounded-[20px] bg-[#E4F1F8] p-4">
          <div>
            <strong className="block text-[16px] font-extrabold text-[#0E2F44]">
              Suara Duma
            </strong>
            <span className="text-[14px] font-semibold text-[#4A6B80]">
              {soundOn ? "Narasi dan efek suara menyala" : "Sedang dimatikan"}
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={soundOn}
            onClick={handleToggleSound}
            className="sr-tap-btn inline-flex min-h-[48px] shrink-0 cursor-pointer items-center gap-2 rounded-full border-2 border-[#C6DEEB] bg-white px-4 py-2 text-[15px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]"
          >
            <span>{soundOn ? "Matikan" : "Nyalakan"}</span>
          </button>
        </div>

        {/* Local Progress Reset */}
        <div className="flex items-center justify-between gap-3 rounded-[20px] bg-[#E4F1F8] p-4">
          <div>
            <strong className="block text-[16px] font-extrabold text-[#0E2F44]">
              Progres Lokal Perangkat
            </strong>
            <span className="text-[14px] font-semibold text-[#4A6B80]">
              Tersimpan di perangkat ini saja tanpa akun anak.
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              resetLocalDiveProgress();
              onAfterReset?.();
              playBubbleChime(soundOn, 1);
            }}
            className="sr-tap-btn min-h-[48px] shrink-0 cursor-pointer rounded-full border-2 border-[#C6DEEB] bg-white px-4 py-2 text-[14px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]"
          >
            Reset Progres
          </button>
        </div>

        <div className="rounded-[18px] bg-[#FDE7C6] p-4">
          <strong className="block text-[15px] font-extrabold text-[#3A2000]">
            Privasi &amp; Akses Keluarga
          </strong>
          <span className="mt-1 block text-[14px] font-semibold text-[#5C3607]">
            Tidak ada data pribadi anak yang dikumpulkan. Pembelian paket keluarga, kode akses, dan lembar cetak dikelola di Area Orang Tua.
          </span>
          <Link
            href="/orang-tua"
            onClick={onClose}
            className="sr-tap-btn mt-3 inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#3A2000] px-5 py-2 text-[14px] font-extrabold text-white hover:bg-[#5C3607]"
          >
            Buka Gerbang Orang Tua
          </Link>
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="sr-tap-btn mt-6 w-full cursor-pointer rounded-full bg-[#0E7C9B] px-6 py-3.5 text-[17px] font-extrabold text-white"
      >
        Kembali ke SelamRia
      </button>
    </dialog>
  );
}
