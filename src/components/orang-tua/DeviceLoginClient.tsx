"use client";

import { useState } from "react";
import Link from "next/link";
import ParentAreaShell from "@/components/orang-tua/ParentAreaShell";
import ParentChallengeGateCard from "@/components/orang-tua/ParentChallengeGateCard";
import {
  activateDeviceWithParentCode,
  lockParentGateSession,
  resendMockAccessCode,
  unlockParentGateSession,
  useParentLocalState,
} from "@/lib/parent-local-state";
import { useDiveLocalState } from "@/lib/local-progress";

function isValidParentIdentifier(val: string): boolean {
  const trimmed = val.trim();
  return (
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ||
    /^[a-z0-9._-]{2,40}$/i.test(trimmed)
  );
}

function isValidAccessCodeFormat(code: string): boolean {
  const normalized = code.trim().toUpperCase();
  return /^SLR-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(normalized);
}

export default function DeviceLoginClient() {
  const { gateUnlocked, parentEmail, activeAccessCode, revokedAccessCodes } =
    useParentLocalState();
  const { familyAccessActive } = useDiveLocalState();

  const [emailInput, setEmailInput] = useState(parentEmail);
  const [codeInput, setCodeInput] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [successInfo, setSuccessInfo] = useState<string | null>(null);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  async function handleRedeemCode(e: React.FormEvent) {
    e.preventDefault();
    if (isRedeeming) return;
    const trimmedEmail = emailInput.trim();
    const normalizedCode = codeInput.trim().toUpperCase();

    if (!isValidParentIdentifier(trimmedEmail)) {
      setFormError("Masukkan email atau username orang tua yang terdaftar.");
      return;
    }

    if (!isValidAccessCodeFormat(normalizedCode)) {
      setFormError(
        "Format kode akses belum sesuai (contoh: SLR-842K-9P3M)."
      );
      return;
    }

    if (revokedAccessCodes.includes(normalizedCode)) {
      setFormError(
        `Kode ${normalizedCode} sudah tidak berlaku karena kode baru telah dikirim. Gunakan kode terbaru yang dikirim ke email Anda.`
      );
      return;
    }

    setFormError(null);
    setIsRedeeming(true);

    try {
      const apiRes = await fetch("/api/parent/access-code/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: trimmedEmail,
          accessCode: normalizedCode,
        }),
      });
      const data = (await apiRes.json()) as {
        redeemed?: boolean;
        email?: string;
        error?: string;
        message?: string;
      };

      if (apiRes.ok && data.redeemed) {
        activateDeviceWithParentCode({
          email: data.email ?? trimmedEmail,
          accessCode: normalizedCode,
        });
        setSuccessInfo(
          data.message ??
            `Akses keluarga aktif di perangkat ini untuk ${data.email ?? trimmedEmail}! Seluruh 27 bab (PAUD, TK A, TK B) kini terbuka.`
        );
        return;
      }

      // If parent/code is validated on server and rejected (403/404), surface the server error unless it matches local simulation code
      if (
        (apiRes.status === 403 || apiRes.status === 404) &&
        activeAccessCode !== normalizedCode
      ) {
        setFormError(
          data.error ?? "Email atau kode akses tidak cocok di server."
        );
        return;
      }
    } catch {
      // Offline simulation fallback below
    } finally {
      setIsRedeeming(false);
    }

    activateDeviceWithParentCode({
      email: trimmedEmail,
      accessCode: normalizedCode,
    });
    setSuccessInfo(
      `Akses keluarga aktif di perangkat ini untuk ${trimmedEmail}! Seluruh 27 bab (PAUD, TK A, TK B) kini terbuka.`
    );
  }

  async function handleResendAccessCode() {
    const trimmedEmail = emailInput.trim();
    if (!isValidParentIdentifier(trimmedEmail)) {
      setFormError(
        "Isi email atau username terdaftar orang tua terlebih dahulu sebelum meminta kirim ulang kode akses."
      );
      return;
    }
    setFormError(null);

    let serverNewCode: string | undefined;
    try {
      const apiRes = await fetch("/api/parent/access-code/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });
      const data = (await apiRes.json()) as {
        resent?: boolean;
        accessCode?: string;
        error?: string;
      };
      if (apiRes.ok && data.resent) {
        serverNewCode = data.accessCode;
      } else if (
        (apiRes.status === 403 || apiRes.status === 404) &&
        !activeAccessCode
      ) {
        setFormError(
          data.error ?? "Email belum memiliki paket keluarga aktif."
        );
        return;
      }
    } catch {
      // Fall back to local simulation rotation
    }

    const res = resendMockAccessCode(trimmedEmail, serverNewCode);
    setCodeInput("");
    setResendMessage(
      res.previousCode
        ? `Kode baru (${res.newCode}) sudah dikirim ke ${res.sentToEmail}. Kode sebelumnya (${res.previousCode}) tidak bisa dipakai lagi.`
        : `Kode akses (${res.newCode}) sudah dikirim ke ${res.sentToEmail}.`
    );
  }

  return (
    <ParentAreaShell subtitle="Masuk di Perangkat Baru · Email & Kode Akses">
      {!gateUnlocked ? (
        <ParentChallengeGateCard onSuccess={() => unlockParentGateSession()} />
      ) : (
        <div className="mx-auto max-w-[780px] space-y-6">
          <section className="rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 shadow-[0_20px_44px_-20px_rgba(14,47,68,0.22)] sm:p-8">
            <Link
              href="/orang-tua"
              className="inline-flex items-center gap-1.5 text-[14px] font-extrabold text-[#0E7C9B] hover:underline"
            >
              ← Kembali ke Menu Orang Tua
            </Link>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="sr-display text-[28px] font-extrabold text-[#0E2F44] sm:text-[34px]">
                  Masuk di Perangkat Baru
                </h1>
                <p className="mt-1 text-[16px] font-semibold text-[#4A6B80]">
                  Aktifkan akses keluarga di ponsel atau tablet baru cukup dengan email orang tua dan kode akses. Tidak ada data anak yang diminta.
                </p>
              </div>
              <span
                className={`rounded-full px-4 py-1.5 text-[13px] font-extrabold ${
                  familyAccessActive
                    ? "bg-[#D7F5EA] text-[#0E4A36]"
                    : "bg-[#FDE7C6] text-[#3A2000]"
                }`}
              >
                {familyAccessActive
                  ? "Akses Perangkat Ini Aktif"
                  : "Menunggu Kode Akses"}
              </span>
            </div>

            {(successInfo || familyAccessActive) && (
              <div
                role="status"
                className="mt-5 rounded-[22px] border-2 border-[#2BA699] bg-[#ECFCF6] p-5 text-[#0E4A36]"
              >
                <strong className="sr-display block text-[21px] font-extrabold">
                  Semua 27 Bab Aktif di Perangkat Ini!
                </strong>
                <p className="mt-1 text-[15px] font-bold">
                  {successInfo ??
                    `Perangkat ini terhubung dengan email ${
                      parentEmail || "orang tua"
                    } dan semua bab PAUD, TK A, dan TK B siap dimainkan anak.`}
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <Link
                    href="/menyelam"
                    onClick={lockParentGateSession}
                    className="sr-tap-btn inline-flex min-h-[52px] items-center rounded-full bg-[#2BA699] px-6 py-2.5 text-[15px] font-extrabold text-white"
                  >
                    Buka Semua Bab di Peta Anak
                  </Link>
                </div>
              </div>
            )}

            <form onSubmit={handleRedeemCode} className="mt-6 space-y-5">
              <div>
                <label htmlFor="device-login-email" className="block">
                  <span className="text-[16px] font-extrabold text-[#0E2F44]">
                    Email atau Username Orang Tua
                  </span>
                  <input
                    id="device-login-email"
                    type="text"
                    required
                    autoComplete="username email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="viny / bunda.rina@email.com"
                    className="mt-2 min-h-[56px] w-full rounded-[18px] border-2 border-[#C6DEEB] bg-[#F2F8FB] px-4 py-3 text-[18px] font-bold text-[#0E2F44] outline-none transition focus:border-[#0E7C9B] focus:bg-white"
                  />
                </label>
              </div>

              <div>
                <label htmlFor="device-login-code" className="block">
                  <span className="text-[16px] font-extrabold text-[#0E2F44]">
                    Kode Akses Keluarga
                  </span>
                  <span className="mt-0.5 block text-[13px] font-semibold text-[#4A6B80]">
                    Lihat kode akses dari email konfirmasi pembelian (contoh:{" "}
                    <code className="rounded bg-[#E4F1F8] px-1.5 py-0.5 font-extrabold text-[#0E2F44]">
                      {activeAccessCode ?? "SLR-842K-9P3M"}
                    </code>
                    ).
                  </span>
                  <input
                    id="device-login-code"
                    type="text"
                    required
                    autoComplete="off"
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                    placeholder="SLR-XXXX-XXXX"
                    className="mt-2 min-h-[56px] w-full rounded-[18px] border-2 border-[#C6DEEB] bg-[#F2F8FB] px-4 py-3 font-mono text-[20px] font-extrabold tracking-widest text-[#0E2F44] uppercase outline-none transition focus:border-[#0E7C9B] focus:bg-white"
                  />
                </label>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="rounded-[14px] border border-[#F2A03D] bg-[#FFF8EB] px-4 py-3 text-[15px] font-bold text-[#8A4E04]"
                >
                  {formError}
                </p>
              )}

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  disabled={isRedeeming}
                  className="sr-tap-btn min-h-[60px] flex-1 cursor-pointer rounded-full bg-[#0E7C9B] px-7 py-3 text-[18px] font-extrabold text-white shadow-[0_6px_0_-2px_#08556B] hover:bg-[#0B6782] disabled:opacity-65"
                >
                  <span className="sr-display">
                    {isRedeeming
                      ? "Memeriksa Kode Akses…"
                      : "Aktifkan Akses Semua Bab di Perangkat Ini"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleResendAccessCode}
                  className="sr-tap-btn min-h-[60px] cursor-pointer rounded-full border-2 border-[#F2A03D] bg-[#FFF8EB] px-6 py-3 text-[16px] font-extrabold text-[#3A2000] hover:bg-[#FDE7C6]"
                >
                  Kirim Ulang Kode Akses
                </button>
              </div>
            </form>

            {resendMessage && (
              <div
                role="status"
                className="mt-4 rounded-[18px] border-2 border-[#F2A03D] bg-[#FFF8EB] p-4 text-[14px] font-bold text-[#3A2000]"
              >
                {resendMessage}
              </div>
            )}
          </section>
        </div>
      )}
    </ParentAreaShell>
  );
}
