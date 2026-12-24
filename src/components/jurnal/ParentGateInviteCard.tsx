"use client";

import { useEffect, useRef, useState } from "react";
import { DumaMascot } from "@/components/dive-map/OceanIllustrations";
import {
  setLocalReducedMotion,
  useDiveLocalState,
} from "@/lib/local-progress";
import { playBubbleChime, speakGuidance } from "@/lib/speech";

interface ParentGateInviteCardProps {
  soundOn: boolean;
}

interface PackageItem {
  id: string;
  name: string;
  durationLabel: string;
  priceFormatted: string;
}

export default function ParentGateInviteCard({
  soundOn,
}: ParentGateInviteCardProps) {
  const [gateOpen, setGateOpen] = useState(false);
  const [challengeToken, setChallengeToken] = useState<string>("");
  const [challengeQuestion, setChallengeQuestion] = useState<string>(
    "Memuat soal orang tua…"
  );
  const [inputValue, setInputValue] = useState("");
  const [gateUnlocked, setGateUnlocked] = useState(false);
  const [gateHint, setGateHint] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const { reducedMotion } = useDiveLocalState();
  const [policyNote, setPolicyNote] = useState<string>(
    "Tidak ada pengembalian dana bila pembeli berubah pikiran (pembayaran ganda dan akses gagal aktif tetap dikembalikan penuh)."
  );
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const inviteVoice =
    "Wah, bab Coba gratis sudah selesai! Untuk Ayah dan Bunda, silakan ketuk tombol Lihat Paket Keluarga lewat Gerbang Orang Tua.";

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (gateOpen && !el.open) el.showModal();
    if (!gateOpen && el.open) el.close();
  }, [gateOpen]);

  async function loadGatedPackages() {
    const pkgRes = await fetch("/api/parent/packages", { cache: "no-store" });
    if (!pkgRes.ok) {
      setGateUnlocked(false);
      return;
    }
    const pkgData = (await pkgRes.json()) as {
      packages?: PackageItem[];
      policyNote?: string;
    };
    setPackages(pkgData.packages ?? []);
    if (pkgData.policyNote) {
      setPolicyNote(pkgData.policyNote);
    }
    setGateUnlocked(true);
  }

  async function openGate() {
    setInputValue("");
    setGateHint(null);
    setGateOpen(true);
    playBubbleChime(soundOn, 1);

    try {
      const res = await fetch("/api/parent/gate", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          unlocked: boolean;
          challengeToken: string;
          question: string;
        };
        setChallengeToken(data.challengeToken);
        setChallengeQuestion(data.question);
        if (data.unlocked) {
          await loadGatedPackages();
        } else {
          setGateUnlocked(false);
        }
      }
    } catch {
      setGateHint("Gagal terhubung ke server Gerbang Orang Tua.");
    }
  }

  async function handleCheckGate(e: React.FormEvent) {
    e.preventDefault();
    if (!challengeToken || isChecking) return;
    setIsChecking(true);
    setGateHint(null);

    try {
      const res = await fetch("/api/parent/gate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          challengeToken,
          answer: inputValue.trim(),
        }),
      });
      const data = (await res.json()) as {
        unlocked?: boolean;
        error?: string;
        challengeToken?: string;
        question?: string;
      };

      if (res.ok && data.unlocked) {
        await loadGatedPackages();
        setGateHint(null);
        playBubbleChime(soundOn, 3);
      } else {
        setGateHint(
          data.error ?? "Jawaban belum sesuai. Silakan coba soal baru ya."
        );
        if (data.challengeToken) setChallengeToken(data.challengeToken);
        if (data.question) setChallengeQuestion(data.question);
        setInputValue("");
      }
    } catch {
      setGateHint("Gagal memverifikasi jawaban. Silakan coba lagi.");
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <>
      <section
        aria-labelledby="jurnal-parent-invite-title"
        className="sr-clay-panel mt-6 rounded-[32px] border-3 border-[#F2A03D]/75 p-5 sm:p-7"
        style={{
          background:
            "linear-gradient(165deg, #FFFDF7 0%, #FFF3D8 70%, #FDE7C6 100%)",
        }}
      >
        <div className="flex flex-col items-center gap-5 sm:flex-row">
          <DumaMascot size={116} />

          <div className="flex-1 text-center sm:text-left">
            <span className="inline-flex rounded-full bg-[#3A2000] px-3.5 py-1 text-[13px] font-extrabold text-white">
              Khusus Ayah &amp; Bunda · Setelah Bab Coba Gratis
            </span>
            <h2
              id="jurnal-parent-invite-title"
              className="sr-display mt-2 text-[25px] font-extrabold leading-tight text-[#0E2F44]"
            >
              Ajak Orang Tua Melihat Paket Keluarga
            </h2>
            <p className="mt-1 text-[16px] font-bold text-[#5C3607]">
              Semua 18 bab di Pantai Dangkal, Taman Karang, dan Laut Biru bisa dibuka lewat Gerbang Orang Tua.
            </p>
          </div>

          <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
            <button
              type="button"
              onClick={() => {
                playBubbleChime(soundOn, 1);
                speakGuidance(inviteVoice, soundOn);
              }}
              aria-label="Dengar ajakan Duma untuk orang tua"
              className="sr-tap-btn inline-flex min-h-[64px] cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#0E7C9B]/40 bg-white px-5 py-3 text-[16px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path d="M11 5L6 9H3V15H6L11 19V5Z" fill="currentColor" />
                <path
                  d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
              <span>Dengar ajakan</span>
            </button>

            <button
              type="button"
              onClick={openGate}
              className="sr-tap-btn inline-flex min-h-[68px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#F2A03D] px-7 py-3.5 text-[18px] font-extrabold text-[#3A2000] shadow-[0_6px_0_-2px_#B96D12]"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="5"
                  y="11"
                  width="14"
                  height="10"
                  rx="3"
                  stroke="currentColor"
                  strokeWidth="2.3"
                />
                <path
                  d="M8 11V7A4 4 0 0 1 16 7V11"
                  stroke="currentColor"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
              </svg>
              <span className="sr-display">Gerbang Orang Tua</span>
            </button>
          </div>
        </div>
      </section>

      {/* Parent Gate Dialog before showing package area */}
      <dialog
        ref={dialogRef}
        onCancel={(e) => {
          e.preventDefault();
          setGateOpen(false);
        }}
        onClose={() => setGateOpen(false)}
        aria-labelledby="jurnal-gate-title"
        className="m-auto w-[calc(100%-32px)] max-w-[540px] rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 text-[#0E2F44] shadow-2xl backdrop:bg-[#0E2F44]/60"
      >
        <div className="flex items-center justify-between gap-3">
          <h2
            id="jurnal-gate-title"
            className="sr-display text-[24px] font-extrabold text-[#0E2F44]"
          >
            {gateUnlocked ? "Paket Akses Keluarga" : "Gerbang Orang Tua"}
          </h2>
          <button
            type="button"
            onClick={() => setGateOpen(false)}
            aria-label="Tutup Gerbang Orang Tua"
            className="sr-icon-btn inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border-2 border-[#C6DEEB] bg-white text-[18px] font-extrabold text-[#0E2F44]"
          >
            ✕
          </button>
        </div>

        {!gateUnlocked ? (
          <form onSubmit={handleCheckGate} className="mt-4">
            <p className="text-[15px] font-bold text-[#4A6B80]">
              Area pembelian dilindungi agar hanya orang tua yang bisa membukanya. Jawab pertanyaan berikut untuk melanjutkan:
            </p>
            <div className="mt-4 rounded-[20px] bg-[#E4F1F8] p-4 text-center">
              <strong className="sr-display text-[26px] font-extrabold text-[#0E2F44]">
                {challengeQuestion}
              </strong>
            </div>

            <label className="mt-4 block">
              <span className="text-[14px] font-extrabold text-[#0E2F44]">
                Jawaban orang tua
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ketik angka jawaban…"
                className="mt-1.5 w-full rounded-[16px] border-2 border-[#C6DEEB] bg-[#F2F8FB] px-4 py-3 text-[18px] font-extrabold text-[#0E2F44] outline-none focus:border-[#0E7C9B]"
              />
            </label>

            {gateHint && (
              <p className="mt-2 text-[14px] font-bold text-[#B96D12]">
                {gateHint}
              </p>
            )}

            <button
              type="submit"
              disabled={isChecking || !challengeToken}
              className="sr-tap-btn mt-5 w-full cursor-pointer rounded-full bg-[#0E7C9B] px-6 py-3.5 text-[18px] font-extrabold text-white disabled:opacity-60"
            >
              {isChecking ? "Memeriksa…" : "Masuk Area Orang Tua"}
            </button>
          </form>
        ) : (
          <div className="mt-4">
            <p className="text-[15px] font-bold text-[#4A6B80]">
              Satu akses keluarga membuka seluruh 18 bab di PAUD, TK A, dan TK B tanpa iklan dan tanpa data pribadi anak.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="rounded-[20px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-4 text-center"
                >
                  <strong className="sr-display block text-[20px] font-extrabold text-[#0E2F44]">
                    {pkg.name}
                  </strong>
                  <span className="text-[13px] font-bold text-[#4A6B80]">
                    {pkg.durationLabel}
                  </span>
                  <strong className="mt-2 block text-[19px] font-extrabold text-[#0E7C9B]">
                    {pkg.priceFormatted}
                  </strong>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-[18px] border-2 border-[#C6DEEB] bg-[#E4F1F8] p-3.5">
              <div>
                <strong className="block text-[14px] font-extrabold text-[#0E2F44]">
                  Pengaturan: Kurangi gerakan
                </strong>
                <span className="text-[12px] font-semibold text-[#4A6B80]">
                  {reducedMotion
                    ? "Aktif — animasi gelembung & ikan dikurangi"
                    : "Nonaktif — animasi mengapung lembut aktif"}
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={reducedMotion}
                onClick={() => {
                  const next = !reducedMotion;
                  setLocalReducedMotion(next);
                  playBubbleChime(soundOn, next ? 0 : 2);
                }}
                className="sr-tap-btn min-h-[44px] shrink-0 cursor-pointer rounded-full border-2 px-3.5 py-1.5 text-[13px] font-extrabold"
                style={{
                  background: reducedMotion ? "#0E7C9B" : "#FFFFFF",
                  borderColor: reducedMotion ? "#0E7C9B" : "#C6DEEB",
                  color: reducedMotion ? "#FFFFFF" : "#0E2F44",
                }}
              >
                {reducedMotion ? "Aktif" : "Aktifkan"}
              </button>
            </div>

            <div className="mt-3 rounded-[18px] bg-[#FDE7C6] p-3.5 text-[13px] font-bold text-[#3A2000]">
              Catatan kebijakan: {policyNote}
            </div>

            <button
              type="button"
              onClick={() => setGateOpen(false)}
              className="sr-tap-btn mt-5 w-full cursor-pointer rounded-full bg-[#0E7C9B] px-6 py-3.5 text-[17px] font-extrabold text-white"
            >
              Tutup Pratinjau Paket
            </button>
          </div>
        )}
      </dialog>
    </>
  );
}
