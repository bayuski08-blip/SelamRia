"use client";

import { useEffect, useState } from "react";
import type { AdminRoleKey } from "@/data/admin-mock";
import { PARENT_PLANS, type ParentPlanPackage } from "@/data/parent-area";
import AdminShell from "@/components/admin/AdminShell";

interface AdminUserRow {
  id: string;
  username: string | null;
  name: string;
  email: string;
  role: AdminRoleKey;
  isActive: boolean;
  lastLoginAt: string | null;
}

export default function AdminPaketOwnerClient() {
  const [plans, setPlans] = useState<ParentPlanPackage[]>(PARENT_PLANS);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [savingPrices, setSavingPrices] = useState(false);

  const [adminUsers, setAdminUsers] = useState<AdminUserRow[]>([]);
  const [newUsername, setNewUsername] = useState("");
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<AdminRoleKey>("editor_materi");
  const [newPassword, setNewPassword] = useState("");
  const [userNotice, setUserNotice] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [creatingUser, setCreatingUser] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/packages", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { packages?: ParentPlanPackage[] } | null) => {
        if (active && data?.packages && data.packages.length > 0) {
          setPlans(
            data.packages.map((p) => ({
              ...p,
              highlights: p.highlights ?? [],
            }))
          );
        }
      })
      .catch(() => {});

    fetch("/api/admin/users", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { users?: AdminUserRow[] } | null) => {
        if (active && data?.users) {
          setAdminUsers(data.users);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  function handleUpdatePrice(planId: ParentPlanPackage["id"], rawPrice: string) {
    const numeric = Number(rawPrice.replace(/[^0-9]/g, ""));
    if (Number.isNaN(numeric)) return;
    setPlans((prev) =>
      prev.map((p) =>
        p.id === planId
          ? {
              ...p,
              priceIdr: numeric,
              priceLabel: `Rp${numeric.toLocaleString("id-ID")}`,
            }
          : p
      )
    );
  }

  async function handleSavePricing() {
    if (savingPrices) return;
    setSavingPrices(true);
    setSavedNotice(null);

    try {
      const paid = plans.filter((p) => !p.isFreeTrial);
      for (const plan of paid) {
        const res = await fetch("/api/admin/packages", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            planId: plan.id,
            priceIdr: plan.priceIdr,
            badgeText: plan.badgeText ?? "",
          }),
        });
        if (!res.ok) {
          const err = (await res.json().catch(() => ({}))) as {
            error?: string;
          };
          setSavedNotice(err.error ?? "Gagal memperbarui harga paket.");
          return;
        }
      }
      setSavedNotice(
        "Harga paket keluarga tersimpan ke basis data & tercatat pada audit Pemilik."
      );
    } catch {
      setSavedNotice("Gagal menghubungi server untuk menyimpan harga paket.");
    } finally {
      setSavingPrices(false);
    }
  }

  async function handleCreateAdminUser(e: React.FormEvent) {
    e.preventDefault();
    if (creatingUser) return;
    setCreatingUser(true);
    setUserNotice(null);

    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: newUsername,
          name: newName,
          email: newEmail,
          role: newRole,
          password: newPassword,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        user?: AdminUserRow;
      };
      if (!res.ok || !data.user) {
        setUserNotice({
          ok: false,
          text: data.error ?? "Gagal membuat akun admin baru.",
        });
        return;
      }

      setAdminUsers((prev) => [...prev, data.user!]);
      setNewUsername("");
      setNewName("");
      setNewEmail("");
      setNewPassword("");
      setUserNotice({
        ok: true,
        text: `Akun admin "${data.user.username}" (${data.user.role}) berhasil ditambahkan.`,
      });
    } catch {
      setUserNotice({
        ok: false,
        text: "Gagal terhubung ke API kelola akun admin.",
      });
    } finally {
      setCreatingUser(false);
    }
  }

  return (
    <AdminShell activeSection="paket">
      <div className="space-y-6">
        <section className="rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 shadow-sm sm:p-8">
          <span className="inline-flex rounded-full bg-[#FDE7C6] px-3.5 py-1 text-[12px] font-extrabold uppercase tracking-wider text-[#3A2000]">
            Khusus Peran Pemilik
          </span>
          <h1 className="sr-display mt-2 text-[28px] font-extrabold text-[#0E2F44]">
            Pengelolaan Harga Paket Keluarga (Final &amp; Konsisten)
          </h1>
          <p className="mt-1 text-[15px] font-semibold text-[#4A6B80]">
            Editor materi dan Dukungan diblokir dari halaman ini agar harga paket tidak berubah sembarangan.
          </p>

          {savedNotice && (
            <p
              role="status"
              className="mt-4 rounded-[16px] border border-[#2BA699] bg-[#ECFCF6] px-4 py-3 text-[14px] font-bold text-[#0E4A36]"
            >
              {savedNotice}
            </p>
          )}

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="rounded-[20px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <strong className="sr-display text-[22px] font-extrabold text-[#0E2F44]">
                    Paket {plan.name}
                  </strong>
                  <span className="rounded-full bg-white px-3 py-0.5 text-[12px] font-extrabold text-[#0E7C9B]">
                    {plan.durationLabel}
                  </span>
                </div>

                <label className="mt-4 block">
                  <span className="text-[13px] font-extrabold text-[#4A6B80]">
                    Harga Rupiah ({plan.priceLabel})
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    disabled={plan.isFreeTrial}
                    value={plan.priceIdr}
                    onChange={(e) => handleUpdatePrice(plan.id, e.target.value)}
                    className="mt-1 min-h-[44px] w-full rounded-[14px] border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[16px] font-extrabold text-[#0E2F44] disabled:opacity-60"
                  />
                </label>
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={savingPrices}
            onClick={handleSavePricing}
            className="sr-tap-btn mt-6 min-h-[52px] cursor-pointer rounded-full bg-[#0E7C9B] px-7 py-2.5 text-[16px] font-extrabold text-white hover:bg-[#0B6782] disabled:opacity-60"
          >
            {savingPrices ? "Menyimpan ke Server…" : "Simpan Harga Paket"}
          </button>
        </section>

        {/* Owner-Only Admin Account Management (R5) */}
        <section className="rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 shadow-sm sm:p-8">
          <h2 className="sr-display text-[24px] font-extrabold text-[#0E2F44]">
            Akun Tim Admin (Pemilik, Editor Materi, Dukungan)
          </h2>
          <p className="mt-1 text-[14px] font-semibold text-[#4A6B80]">
            Tidak ada pendaftaran admin mandiri. Hanya Pemilik yang dapat menambah akun admin baru dengan kata sandi minimal 8 karakter.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
            {adminUsers.map((u) => (
              <div
                key={u.id}
                className="rounded-[18px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-[15px] font-extrabold text-[#0E2F44]">
                    {u.name}
                  </strong>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#0E7C9B]">
                    {u.role}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[12px] font-bold text-[#4A6B80]">
                  @{u.username ?? u.id}
                </p>
                <p className="text-[12px] font-semibold text-[#4A6B80]">
                  {u.email}
                </p>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleCreateAdminUser}
            className="mt-6 rounded-[22px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5"
          >
            <strong className="sr-display block text-[18px] font-extrabold text-[#0E2F44]">
              Tambah Akun Staf Admin Baru
            </strong>

            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block text-[13px] font-extrabold">
                Username
                <input
                  type="text"
                  required
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="budi.editor"
                  className="mt-1 min-h-[42px] w-full rounded-[12px] border-2 border-[#C6DEEB] bg-white px-3 py-1.5 text-[14px] font-bold"
                />
              </label>

              <label className="block text-[13px] font-extrabold">
                Nama Lengkap
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Budi Santoso"
                  className="mt-1 min-h-[42px] w-full rounded-[12px] border-2 border-[#C6DEEB] bg-white px-3 py-1.5 text-[14px] font-bold"
                />
              </label>

              <label className="block text-[13px] font-extrabold">
                Email Staf
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="budi@selamria.com"
                  className="mt-1 min-h-[42px] w-full rounded-[12px] border-2 border-[#C6DEEB] bg-white px-3 py-1.5 text-[14px] font-bold"
                />
              </label>

              <label className="block text-[13px] font-extrabold">
                Peran
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as AdminRoleKey)}
                  className="mt-1 min-h-[42px] w-full rounded-[12px] border-2 border-[#C6DEEB] bg-white px-3 py-1.5 text-[14px] font-bold"
                >
                  <option value="editor_materi">Editor Materi</option>
                  <option value="dukungan">Dukungan</option>
                  <option value="pemilik">Pemilik</option>
                </select>
              </label>

              <label className="block text-[13px] font-extrabold sm:col-span-2">
                Kata Sandi Awal (min. 8 karakter)
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 8 karakter rahasia"
                  className="mt-1 min-h-[42px] w-full rounded-[12px] border-2 border-[#C6DEEB] bg-white px-3 py-1.5 text-[14px] font-bold"
                />
              </label>
            </div>

            {userNotice && (
              <p
                role="status"
                className={`mt-3 rounded-[12px] px-3.5 py-2.5 text-[13px] font-bold ${
                  userNotice.ok
                    ? "bg-[#DCFCE7] text-[#14532D]"
                    : "bg-[#FEE2E2] text-[#7F1D1D]"
                }`}
              >
                {userNotice.text}
              </p>
            )}

            <button
              type="submit"
              disabled={creatingUser}
              className="mt-4 min-h-[46px] cursor-pointer rounded-full bg-[#2BA699] px-6 py-2 text-[14px] font-extrabold text-white hover:bg-[#238E82] disabled:opacity-60"
            >
              {creatingUser ? "Menyimpan Akun…" : "Buat Akun Admin"}
            </button>
          </form>
        </section>
      </div>
    </AdminShell>
  );
}
