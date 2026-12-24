"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  lockParentGateSession,
  useParentLocalState,
} from "@/lib/parent-local-state";

interface ParentAreaShellProps {
  subtitle?: string;
  children: React.ReactNode;
}

/**
 * Consistent layout shell for all Parent Area screens (/orang-tua/*),
 * always providing clear one-tap ways to return to the Child Dive Map (and re-lock the gate).
 */
export default function ParentAreaShell({
  subtitle,
  children,
}: ParentAreaShellProps) {
  const router = useRouter();
  const { gateUnlocked } = useParentLocalState();

  function handleReturnToChildView() {
    if (gateUnlocked) {
      lockParentGateSession();
    }
    router.push("/menyelam");
  }

  return (
    <div className="min-h-screen bg-[#F2F8FB] text-[#0E2F44]">
      <header className="sticky top-0 z-20 border-b-2 border-[#C6DEEB] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0E7C9B] text-white"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <rect
                  x="5"
                  y="11"
                  width="14"
                  height="10"
                  rx="3"
                  stroke="currentColor"
                  strokeWidth="2.2"
                />
                <path
                  d="M8 11V7A4 4 0 0 1 16 7V11"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <div>
              <strong className="sr-display block text-[20px] font-extrabold leading-none text-[#0E2F44]">
                SelamRia · Area Orang Tua
              </strong>
              <span className="text-[13px] font-bold text-[#4A6B80]">
                {subtitle ??
                  (gateUnlocked
                    ? "Terbuka · Akses Keluarga & Lembar Cetak"
                    : "Gerbang Perlindungan Keluarga")}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {gateUnlocked && (
              <button
                type="button"
                onClick={lockParentGateSession}
                className="sr-tap-btn min-h-[48px] cursor-pointer rounded-full border-2 border-[#C6DEEB] bg-white px-4 py-2 text-[14px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B] hover:bg-[#E4F1F8]"
              >
                Kunci Gerbang
              </button>
            )}

            <button
              type="button"
              onClick={handleReturnToChildView}
              className="sr-tap-btn inline-flex min-h-[48px] cursor-pointer items-center gap-2 rounded-full bg-[#0E7C9B] px-5 py-2 text-[15px] font-extrabold text-white shadow-[0_5px_0_-2px_#08556B] hover:bg-[#0B6782]"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M15 18L9 12L15 6"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Kembali ke Tampilan Anak</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1120px] px-4 py-8 sm:px-6 sm:py-10">
        {children}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-[20px] border-2 border-[#C6DEEB] bg-white px-5 py-4">
          <span className="text-[14px] font-bold text-[#4A6B80]">
            Selesai mengatur akses keluarga? Kembalikan layar ke Peta Penyelaman anak dengan aman.
          </span>
          <Link
            href="/menyelam"
            onClick={() => {
              if (gateUnlocked) lockParentGateSession();
            }}
            className="sr-tap-btn inline-flex min-h-[48px] items-center gap-2 rounded-full border-2 border-[#0E7C9B] bg-[#E4F1F8] px-5 py-2 text-[15px] font-extrabold text-[#0E2F44] hover:bg-[#CBEBF6]"
          >
            <span>Kunci &amp; Kembali ke Tampilan Anak</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
