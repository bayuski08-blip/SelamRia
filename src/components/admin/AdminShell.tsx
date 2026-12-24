"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ADMIN_NAV_ITEMS,
  ADMIN_ROLE_PROFILES,
  canAdminRoleAccess,
  getDefaultAdminRouteForRole,
  type AdminNavItem,
  type AdminRoleKey,
} from "@/data/admin-mock";
import {
  setAdminActiveRole,
  useAdminLocalState,
} from "@/lib/admin-local-state";

interface AdminShellProps {
  activeSection: AdminNavItem["id"];
  children: React.ReactNode;
}

interface VerifiedAdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRoleKey;
}

export default function AdminShell({
  activeSection,
  children,
}: AdminShellProps) {
  const router = useRouter();
  const { activeRole } = useAdminLocalState();
  const [authStatus, setAuthStatus] = useState<
    "checking" | "authenticated" | "unauthenticated"
  >("checking");
  const [verifiedAdmin, setVerifiedAdmin] = useState<VerifiedAdminUser | null>(
    null
  );

  useEffect(() => {
    let active = true;
    fetch("/api/admin/auth/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            authenticated?: boolean;
            admin?: VerifiedAdminUser | null;
          } | null
        ) => {
          if (!active) return;
          if (data?.authenticated && data.admin) {
            setVerifiedAdmin(data.admin);
            setAdminActiveRole(data.admin.role);
            setAuthStatus("authenticated");
          } else {
            setVerifiedAdmin(null);
            setAuthStatus("unauthenticated");
          }
        }
      )
      .catch(() => {
        if (!active) return;
        setVerifiedAdmin(null);
        setAuthStatus("unauthenticated");
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
    } catch {
      // Proceed to login screen even if network call fails
    }
    router.push("/admin/masuk");
  }

  const effectiveRole: AdminRoleKey = verifiedAdmin?.role ?? activeRole;
  const activeProfile = ADMIN_ROLE_PROFILES[effectiveRole];
  const displayName = verifiedAdmin?.name ?? activeProfile.name;
  const isSectionAllowed = canAdminRoleAccess(effectiveRole, activeSection);
  const currentNavItem = ADMIN_NAV_ITEMS.find((n) => n.id === activeSection);
  const fallbackRoute = getDefaultAdminRouteForRole(effectiveRole);

  if (authStatus === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F2F8FB] px-4 text-[#0E2F44]">
        <div className="rounded-[24px] border-2 border-[#C6DEEB] bg-white px-8 py-6 text-center shadow-sm">
          <p className="sr-display text-[20px] font-extrabold">
            Memeriksa sesi admin…
          </p>
          <p className="mt-1 text-[14px] font-semibold text-[#4A6B80]">
            Menghubungkan ke verifikasi sesi server SelamRia.
          </p>
        </div>
      </div>
    );
  }

  if (authStatus === "unauthenticated") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F2F8FB] px-4 py-12 text-[#0E2F44]">
        <section
          role="alert"
          className="w-full max-w-[520px] rounded-[28px] border-2 border-[#E87A61] bg-white p-7 text-center shadow-sm sm:p-9"
        >
          <span className="inline-flex rounded-full bg-[#FFF4F1] px-3.5 py-1 text-[12px] font-extrabold uppercase tracking-wider text-[#7C2412]">
            Akses Terpisah · Sesi Admin Diperlukan
          </span>
          <h1 className="sr-display mt-3 text-[28px] font-extrabold text-[#0E2F44]">
            Masuk dengan Akun Admin Terlebih Dahulu
          </h1>
          <p className="mt-2 text-[15px] font-semibold text-[#4A6B80]">
            Gerbang Orang Tua, kode akses keluarga, maupun sesi orang tua tidak membuka panel admin. Silakan masuk menggunakan username dan kata sandi staf admin Anda.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/admin/masuk"
              className="inline-flex min-h-[48px] items-center rounded-full bg-[#0E7C9B] px-7 py-2.5 text-[15px] font-extrabold text-white hover:bg-[#0B6782]"
            >
              Masuk Panel Admin
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-[48px] items-center rounded-full border-2 border-[#C6DEEB] bg-white px-5 py-2.5 text-[14px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F2F8FB] text-[#0E2F44]">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-20 border-b-2 border-[#C6DEEB] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0E2F44] text-white"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path
                  d="M4 7H20M4 12H14M4 17H11"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <circle
                  cx="18"
                  cy="16"
                  r="3.5"
                  stroke="#5FD9D0"
                  strokeWidth="2.2"
                />
              </svg>
            </span>
            <div>
              <strong className="sr-display block text-[20px] font-extrabold leading-none text-[#0E2F44]">
                SelamRia · Admin &amp; Operasional
              </strong>
              <span className="text-[13px] font-bold text-[#4A6B80]">
                Masuk sebagai {displayName} ({activeProfile.roleLabel})
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#DCFCE7] px-3.5 py-1.5 text-[12px] font-extrabold text-[#14532D]">
              Sesi Server Terverifikasi · {activeProfile.roleLabel}
            </span>

            <Link
              href="/menyelam"
              className="inline-flex min-h-[40px] items-center rounded-full border-2 border-[#C6DEEB] bg-[#F2F8FB] px-3.5 py-1 text-[13px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]"
            >
              Lihat Peta Anak
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[40px] cursor-pointer rounded-full border-2 border-[#E87A61] bg-[#FFF4F1] px-4 py-1 text-[13px] font-extrabold text-[#7C2412] hover:bg-[#FEE2E2]"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[260px_1fr]">
        {/* Role-aware Navigation Sidebar */}
        <aside className="space-y-4">
          <nav
            aria-label="Menu Admin SelamRia"
            className="rounded-[24px] border-2 border-[#C6DEEB] bg-white p-3.5 shadow-sm"
          >
            <span className="block px-3 pb-2 text-[12px] font-extrabold uppercase tracking-wider text-[#4A6B80]">
              Menu {activeProfile.roleLabel}
            </span>
            <div className="space-y-1.5">
              {ADMIN_NAV_ITEMS.map((item) => {
                const isCurrent = activeSection === item.id;
                const allowed = item.allowedRoles.includes(effectiveRole);
                if (!allowed) return null;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className={`block rounded-[16px] px-3.5 py-2.5 transition ${
                      isCurrent
                        ? "bg-[#0E7C9B] text-white"
                        : "bg-[#F2F8FB] text-[#0E2F44] hover:bg-[#E4F1F8]"
                    }`}
                  >
                    <strong className="block text-[15px] font-extrabold">
                      {item.label}
                    </strong>
                    <span
                      className={`block text-[12px] font-semibold ${
                        isCurrent ? "text-white/85" : "text-[#4A6B80]"
                      }`}
                    >
                      {item.description}
                    </span>
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Active Role Boundary Card */}
          <div className="rounded-[22px] border-2 border-[#F2A03D]/60 bg-[#FFF8EB] p-4 text-[#3A2000]">
            <span className="inline-flex rounded-full bg-[#3A2000] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-white">
              Batasan Peran
            </span>
            <strong className="mt-2 block text-[15px] font-extrabold">
              {activeProfile.roleLabel}
            </strong>
            <p className="mt-1 text-[13px] font-bold text-[#5C3607]">
              Boleh: {activeProfile.allowedSummary}
            </p>
            <p className="mt-2 border-t border-[#F2A03D]/40 pt-2 text-[12px] font-extrabold text-[#8A4E04]">
              Tidak boleh: {activeProfile.forbiddenSummary}
            </p>
          </div>
        </aside>

        {/* Main Workspace — strictly guarded by verified role */}
        <main>
          {isSectionAllowed ? (
            children
          ) : (
            <section
              role="alert"
              aria-labelledby="admin-role-denied-title"
              className="rounded-[28px] border-2 border-[#E87A61] bg-[#FFF4F1] p-6 text-[#7C2412] shadow-sm sm:p-8"
            >
              <span className="inline-flex rounded-full bg-[#7C2412] px-3.5 py-1 text-[12px] font-extrabold uppercase tracking-wider text-white">
                Penjagaan Rute &amp; Peran · Ditolak
              </span>
              <h1
                id="admin-role-denied-title"
                className="sr-display mt-3 text-[26px] font-extrabold text-[#0E2F44] sm:text-[32px]"
              >
                Akses ke &ldquo;{currentNavItem?.label ?? activeSection}&rdquo; Tidak Tersedia untuk {activeProfile.roleLabel}
              </h1>
              <p className="mt-2 max-w-2xl text-[15px] font-bold text-[#5C2417]">
                Sesuai pembagian peran SelamRia, akun{" "}
                <span className="underline">{activeProfile.roleLabel}</span>{" "}
                tidak dapat membuka halaman ini dan tidak ada data yang ditampilkan atau diubah.
              </p>
              <p className="mt-2 rounded-[16px] bg-white/90 px-4 py-3 text-[14px] font-bold text-[#0E2F44]">
                Batasan aktif: {activeProfile.forbiddenSummary}
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={fallbackRoute}
                  className="sr-tap-btn inline-flex min-h-[48px] items-center rounded-full bg-[#0E7C9B] px-6 py-2.5 text-[15px] font-extrabold text-white hover:bg-[#0B6782]"
                >
                  Buka Area Kerja {activeProfile.roleLabel}
                </Link>
                <Link
                  href="/admin"
                  className="sr-tap-btn inline-flex min-h-[48px] items-center rounded-full border-2 border-[#C6DEEB] bg-white px-5 py-2.5 text-[15px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]"
                >
                  Kembali ke Ringkasan Tim
                </Link>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
