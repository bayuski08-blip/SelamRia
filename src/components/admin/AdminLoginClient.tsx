"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getDefaultAdminRouteForRole, type AdminRoleKey } from "@/data/admin-mock";
import { setAdminActiveRole } from "@/lib/admin-local-state";

export default function AdminLoginClient() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lockedUntilText, setLockedUntilText] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    const cleanUser = username.trim();
    if (!cleanUser) {
      setErrorMsg("Masukkan username atau email admin Anda.");
      return;
    }
    if (password.length < 8) {
      setErrorMsg("Kata sandi admin wajib minimal 8 karakter.");
      return;
    }

    setErrorMsg(null);
    setLockedUntilText(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: cleanUser,
          email: cleanUser,
          password,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        authenticated?: boolean;
        error?: string;
        lockedUntil?: string;
        admin?: { role?: AdminRoleKey };
      };

      if (!res.ok || !data.authenticated) {
        if (data.lockedUntil) {
          setLockedUntilText(data.lockedUntil);
        }
        setErrorMsg(
          data.error ?? "Username atau kata sandi admin belum sesuai."
        );
        return;
      }

      const role = data.admin?.role ?? "pemilik";
      setAdminActiveRole(role);
      router.push(getDefaultAdminRouteForRole(role));
    } catch {
      setErrorMsg("Gagal terhubung ke layanan autentikasi admin.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F2F8FB] px-4 py-12 text-[#0E2F44]">
      <section className="w-full max-w-[480px] rounded-[28px] border-2 border-[#C6DEEB] bg-white p-7 shadow-[0_24px_48px_-22px_rgba(14,47,68,0.28)] sm:p-9">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0E2F44] text-white"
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
            <span className="text-[12px] font-extrabold uppercase tracking-wider text-[#0E7C9B]">
              Pintu Masuk Khusus Tim
            </span>
            <h1 className="sr-display text-[26px] font-extrabold leading-tight text-[#0E2F44]">
              Masuk Panel Admin SelamRia
            </h1>
          </div>
        </div>

        <p className="mt-3 text-[14px] font-semibold leading-relaxed text-[#4A6B80]">
          Panel operasional terpisah sepenuhnya dari area anak dan Gerbang Orang Tua. Masuk dengan username dan kata sandi pribadi staf (min. 8 karakter). Setelah 5 kali salah berturut-turut, akun terkunci sementara 15 menit.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="text-[14px] font-extrabold text-[#0E2F44]">
              Username atau Email Admin
            </span>
            <input
              type="text"
              required
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="bayust / pemilik@selamria.com"
              className="mt-1.5 min-h-[50px] w-full rounded-[16px] border-2 border-[#C6DEEB] bg-[#F2F8FB] px-4 py-2.5 text-[15px] font-bold text-[#0E2F44] outline-none focus:border-[#0E7C9B] focus:bg-white"
            />
          </label>

          <label className="block">
            <span className="text-[14px] font-extrabold text-[#0E2F44]">
              Kata Sandi Pribadi (min. 8 karakter)
            </span>
            <input
              type="password"
              required
              minLength={8}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="•••••••••••"
              className="mt-1.5 min-h-[50px] w-full rounded-[16px] border-2 border-[#C6DEEB] bg-[#F2F8FB] px-4 py-2.5 text-[15px] font-bold text-[#0E2F44] outline-none focus:border-[#0E7C9B] focus:bg-white"
            />
          </label>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-[16px] border border-[#E87A61] bg-[#FFF4F1] px-4 py-3 text-[14px] font-bold text-[#7C2412]"
            >
              <p>{errorMsg}</p>
              {lockedUntilText && (
                <p className="mt-1 text-[12px]">
                  Akun terkunci sementara hingga: {lockedUntilText}
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="min-h-[54px] w-full cursor-pointer rounded-full bg-[#0E7C9B] px-6 py-3 text-[16px] font-extrabold text-white shadow-[0_6px_0_-2px_#08556B] transition hover:bg-[#0B6782] disabled:opacity-60"
          >
            {submitting ? "Memeriksa Kredensial…" : "Masuk Panel Admin"}
          </button>
        </form>

        <div className="mt-6 rounded-[18px] bg-[#E4F1F8] p-4 text-[12px] font-bold text-[#27485E]">
          Setiap percobaan masuk (berhasil maupun gagal), pembuatan bab, serta perubahan status dicatat otomatis ke jejak audit admin.
        </div>
      </section>
    </div>
  );
}
