"use client";

import { useEffect, useState } from "react";
import {
  SOLE_OWNER_EMAIL,
  SOLE_OWNER_USERNAME,
  type AdminRoleKey,
} from "@/data/admin-mock";

export interface AdminUserRow {
  id: string;
  username: string | null;
  name: string;
  email: string;
  role: AdminRoleKey;
  isActive: boolean;
  failedLoginAttempts?: number;
  lockedUntil?: string | null;
  lastLoginAt: string | null;
}

type RoleFilter = "semua" | "editor_materi" | "dukungan" | "bermasalah";

function roleLabel(role: AdminRoleKey): string {
  if (role === "pemilik") return "Pemilik";
  if (role === "editor_materi") return "Editor Materi";
  return "Dukungan";
}

function formatShortDate(iso: string | null): string {
  if (!iso) return "Belum pernah masuk";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Belum pernah masuk";
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminUsersManagerSection() {
  const [adminUsers, setAdminUsers] = useState<AdminUserRow[]>([]);
  const [loadedAtMs, setLoadedAtMs] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("semua");

  const [newUsername, setNewUsername] = useState("");
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<"editor_materi" | "dukungan">(
    "editor_materi"
  );
  const [newPassword, setNewPassword] = useState("");
  const [creatingUser, setCreatingUser] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editUsername, setEditUsername] = useState("");
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editRole, setEditRole] = useState<"editor_materi" | "dukungan">(
    "editor_materi"
  );

  const [resetPwdId, setResetPwdId] = useState<string | null>(null);
  const [resetPwdValue, setResetPwdValue] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  const [userNotice, setUserNotice] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);

  async function refreshUsers() {
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { users?: AdminUserRow[] };
      if (data.users) {
        setAdminUsers(data.users);
        setLoadedAtMs(Date.now());
      }
    } catch {
      // Keep current list on transient failure
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/users", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { users?: AdminUserRow[] } | null) => {
        if (active && data?.users) {
          setAdminUsers(data.users);
          setLoadedAtMs(Date.now());
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function isUserLocked(user: AdminUserRow): boolean {
    if (!user.lockedUntil || loadedAtMs === 0) return false;
    const until = new Date(user.lockedUntil).getTime();
    return !Number.isNaN(until) && until > loadedAtMs;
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
        text: `Akun staf @${data.user.username} (${roleLabel(data.user.role)}) berhasil ditambahkan.`,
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

  function startEdit(user: AdminUserRow) {
    setResetPwdId(null);
    setConfirmDeleteId(null);
    setEditingId(user.id);
    setEditUsername(user.username ?? "");
    setEditName(user.name);
    setEditEmail(user.email);
    setEditRole(user.role === "dukungan" ? "dukungan" : "editor_materi");
  }

  function startResetPwd(userId: string) {
    setEditingId(null);
    setConfirmDeleteId(null);
    setResetPwdId(userId);
    setResetPwdValue("");
  }

  async function patchUser(
    userId: string,
    payload: Record<string, unknown>,
    successMsg: string
  ) {
    if (busyUserId) return;
    setBusyUserId(userId);
    setUserNotice(null);

    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        user?: AdminUserRow | null;
      };
      if (!res.ok || !data.ok) {
        setUserNotice({
          ok: false,
          text: data.error ?? "Gagal memperbarui akun admin.",
        });
        return;
      }
      if (data.user) {
        setAdminUsers((prev) =>
          prev.map((row) => (row.id === userId ? data.user! : row))
        );
        setLoadedAtMs(Date.now());
      } else {
        await refreshUsers();
      }
      setEditingId(null);
      setResetPwdId(null);
      setResetPwdValue("");
      setUserNotice({ ok: true, text: successMsg });
    } catch {
      setUserNotice({
        ok: false,
        text: "Gagal terhubung ke API pembaruan akun admin.",
      });
    } finally {
      setBusyUserId(null);
    }
  }

  async function handleSaveEdit(user: AdminUserRow) {
    const isOwner =
      user.role === "pemilik" || user.username === SOLE_OWNER_USERNAME;
    const payload = isOwner
      ? { name: editName }
      : {
          username: editUsername,
          name: editName,
          email: editEmail,
          role: editRole,
        };
    await patchUser(
      user.id,
      payload,
      `Profil akun @${isOwner ? SOLE_OWNER_USERNAME : editUsername} diperbarui.`
    );
  }

  async function handleSavePassword(user: AdminUserRow) {
    if (resetPwdValue.length < 8) {
      setUserNotice({
        ok: false,
        text: "Kata sandi baru wajib minimal 8 karakter.",
      });
      return;
    }
    await patchUser(
      user.id,
      { password: resetPwdValue },
      `Kata sandi akun @${user.username ?? user.id} berhasil diperbarui.`
    );
  }

  async function handleDeleteUser(user: AdminUserRow) {
    if (busyUserId) return;
    setBusyUserId(user.id);
    setUserNotice(null);

    try {
      const res = await fetch(
        `/api/admin/users/${encodeURIComponent(user.id)}`,
        { method: "DELETE" }
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setUserNotice({
          ok: false,
          text: data.error ?? "Gagal menghapus akun staf admin.",
        });
        return;
      }
      setAdminUsers((prev) => prev.filter((row) => row.id !== user.id));
      setConfirmDeleteId(null);
      setUserNotice({
        ok: true,
        text: `Akun staf @${user.username ?? user.email} telah dihapus.`,
      });
    } catch {
      setUserNotice({
        ok: false,
        text: "Gagal terhubung ke API hapus akun admin.",
      });
    } finally {
      setBusyUserId(null);
    }
  }

  const ownerAccount = adminUsers.find(
    (u) => u.role === "pemilik" || u.username === SOLE_OWNER_USERNAME
  );
  const staffAccounts = adminUsers.filter(
    (u) => u.role !== "pemilik" && u.username !== SOLE_OWNER_USERNAME
  );

  const visibleStaff = staffAccounts.filter((u) => {
    if (roleFilter === "editor_materi") return u.role === "editor_materi";
    if (roleFilter === "dukungan") return u.role === "dukungan";
    if (roleFilter === "bermasalah") {
      return !u.isActive || isUserLocked(u) || (u.failedLoginAttempts ?? 0) > 0;
    }
    return true;
  });

  return (
    <section className="rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex rounded-full bg-[#E4F1F8] px-3.5 py-1 text-[12px] font-extrabold uppercase tracking-wider text-[#0E7C9B]">
            Manajemen Akun Tim Admin
          </span>
          <h2 className="sr-display mt-2 text-[24px] font-extrabold text-[#0E2F44]">
            Pemilik Tunggal &amp; Staf Operasional
          </h2>
          <p className="mt-1 text-[14px] font-semibold text-[#4A6B80]">
            Peran <strong>Pemilik</strong> dikunci hanya 1 akun utama (
            <span className="font-mono">@{SOLE_OWNER_USERNAME}</span> ·{" "}
            {SOLE_OWNER_EMAIL}). Staf baru hanya dapat dibuat sebagai{" "}
            <strong>Editor Materi</strong> atau <strong>Dukungan</strong>.
          </p>
        </div>
      </div>

      {userNotice && (
        <p
          role="status"
          className={`mt-4 rounded-[14px] px-4 py-3 text-[13px] font-bold ${
            userNotice.ok
              ? "border border-[#2BA699] bg-[#DCFCE7] text-[#14532D]"
              : "border border-[#E87A61] bg-[#FEE2E2] text-[#7F1D1D]"
          }`}
        >
          {userNotice.text}
        </p>
      )}

      {/* Sole Owner Card */}
      <div className="mt-5 rounded-[22px] border-2 border-[#F2C57C] bg-[#FFF8EB] p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#FDE7C6] px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-[#5C3400]">
                Pemilik Tunggal (Terkunci 1 Akun)
              </span>
              <span className="rounded-full bg-[#DCFCE7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#14532D]">
                Aktif
              </span>
            </div>
            <h3 className="mt-2 text-[18px] font-extrabold text-[#0E2F44]">
              {ownerAccount?.name ?? "Bayu"}{" "}
              <span className="font-mono text-[14px] font-bold text-[#4A6B80]">
                (@{ownerAccount?.username ?? SOLE_OWNER_USERNAME})
              </span>
            </h3>
            <p className="text-[13px] font-bold text-[#4A6B80]">
              Email resmi: {ownerAccount?.email ?? SOLE_OWNER_EMAIL} · Masuk
              terakhir: {formatShortDate(ownerAccount?.lastLoginAt ?? null)}
            </p>
          </div>

          {ownerAccount && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => startEdit(ownerAccount)}
                className="cursor-pointer rounded-full border-2 border-[#D4B074] bg-white px-3.5 py-1.5 text-[12px] font-extrabold text-[#3A2000] hover:bg-[#FDE7C6]"
              >
                Ubah Nama Tampil
              </button>
              <button
                type="button"
                onClick={() => startResetPwd(ownerAccount.id)}
                className="cursor-pointer rounded-full bg-[#0E7C9B] px-3.5 py-1.5 text-[12px] font-extrabold text-white hover:bg-[#0B6782]"
              >
                Ganti Kata Sandi
              </button>
            </div>
          )}
        </div>

        {ownerAccount && editingId === ownerAccount.id && (
          <div className="mt-4 flex flex-wrap items-end gap-3 rounded-[16px] bg-white p-3.5">
            <label className="min-w-[220px] flex-1 text-[12px] font-extrabold">
              Nama Tampil Pemilik
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="mt-1 min-h-[40px] w-full rounded-[10px] border-2 border-[#C6DEEB] px-3 text-[13px] font-bold"
              />
            </label>
            <button
              type="button"
              disabled={busyUserId === ownerAccount.id}
              onClick={() => handleSaveEdit(ownerAccount)}
              className="min-h-[40px] cursor-pointer rounded-full bg-[#0E7C9B] px-4 text-[12px] font-extrabold text-white"
            >
              Simpan
            </button>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="min-h-[40px] cursor-pointer rounded-full border border-[#C6DEEB] px-4 text-[12px] font-extrabold text-[#4A6B80]"
            >
              Batal
            </button>
          </div>
        )}

        {ownerAccount && resetPwdId === ownerAccount.id && (
          <div className="mt-4 flex flex-wrap items-end gap-3 rounded-[16px] bg-white p-3.5">
            <label className="min-w-[220px] flex-1 text-[12px] font-extrabold">
              Kata Sandi Baru untuk @{SOLE_OWNER_USERNAME} (min. 8 karakter)
              <input
                type="password"
                minLength={8}
                value={resetPwdValue}
                onChange={(e) => setResetPwdValue(e.target.value)}
                placeholder="Masukkan kata sandi baru"
                className="mt-1 min-h-[40px] w-full rounded-[10px] border-2 border-[#C6DEEB] px-3 text-[13px] font-bold"
              />
            </label>
            <button
              type="button"
              disabled={busyUserId === ownerAccount.id}
              onClick={() => handleSavePassword(ownerAccount)}
              className="min-h-[40px] cursor-pointer rounded-full bg-[#0E7C9B] px-4 text-[12px] font-extrabold text-white"
            >
              Simpan Sandi
            </button>
            <button
              type="button"
              onClick={() => setResetPwdId(null)}
              className="min-h-[40px] cursor-pointer rounded-full border border-[#C6DEEB] px-4 text-[12px] font-extrabold text-[#4A6B80]"
            >
              Batal
            </button>
          </div>
        )}
      </div>

      {/* Staff Filters */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h3 className="sr-display text-[19px] font-extrabold text-[#0E2F44]">
          Daftar Staf Operasional ({staffAccounts.length})
        </h3>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["semua", "Semua Staf"],
              ["editor_materi", "Editor Materi"],
              ["dukungan", "Dukungan"],
              ["bermasalah", "Nonaktif / Terkunci"],
            ] as Array<[RoleFilter, string]>
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setRoleFilter(key)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-extrabold transition ${
                roleFilter === key
                  ? "bg-[#0E7C9B] text-white"
                  : "border border-[#C6DEEB] bg-[#F2F8FB] text-[#27485E] hover:bg-[#E4F1F8]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Staff Account List */}
      <div className="mt-4 space-y-3">
        {loading && (
          <p className="rounded-[18px] border border-[#C6DEEB] bg-[#F2F8FB] p-4 text-[13px] font-bold text-[#4A6B80]">
            Memuat daftar akun tim admin…
          </p>
        )}

        {!loading && visibleStaff.length === 0 && (
          <p className="rounded-[18px] border border-[#C6DEEB] bg-[#F2F8FB] p-4 text-[13px] font-bold text-[#4A6B80]">
            Tidak ada akun staf pada filter ini.
          </p>
        )}

        {visibleStaff.map((u) => {
          const locked = isUserLocked(u);
          const busy = busyUserId === u.id;
          return (
            <div
              key={u.id}
              className="rounded-[20px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="text-[16px] font-extrabold text-[#0E2F44]">
                      {u.name}
                    </strong>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-extrabold text-[#0E7C9B]">
                      {roleLabel(u.role)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        u.isActive
                          ? "bg-[#DCFCE7] text-[#14532D]"
                          : "bg-[#FEE2E2] text-[#7F1D1D]"
                      }`}
                    >
                      {u.isActive ? "Aktif" : "Nonaktif"}
                    </span>
                    {locked && (
                      <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-[11px] font-extrabold text-[#92400E]">
                        Terkunci sementara
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[13px] font-bold text-[#4A6B80]">
                    <span className="font-mono">@{u.username ?? u.id}</span> ·{" "}
                    {u.email}
                  </p>
                  <p className="mt-0.5 text-[12px] font-semibold text-[#648296]">
                    Masuk terakhir: {formatShortDate(u.lastLoginAt)}
                    {(u.failedLoginAttempts ?? 0) > 0
                      ? ` · Percobaan gagal: ${u.failedLoginAttempts}`
                      : ""}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => startEdit(u)}
                    className="cursor-pointer rounded-full border border-[#C6DEEB] bg-white px-3 py-1.5 text-[12px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]"
                  >
                    Edit Profil &amp; Peran
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => startResetPwd(u.id)}
                    className="cursor-pointer rounded-full border border-[#C6DEEB] bg-white px-3 py-1.5 text-[12px] font-extrabold text-[#0E7C9B] hover:border-[#0E7C9B]"
                  >
                    Reset Sandi
                  </button>
                  {(locked || (u.failedLoginAttempts ?? 0) > 0) && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        patchUser(
                          u.id,
                          { unlock: true },
                          `Kunci akun @${u.username ?? u.id} telah dibuka.`
                        )
                      }
                      className="cursor-pointer rounded-full bg-[#F59E0B] px-3 py-1.5 text-[12px] font-extrabold text-white hover:bg-[#D97706]"
                    >
                      Buka Kunci
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      patchUser(
                        u.id,
                        { isActive: !u.isActive },
                        `Akun @${u.username ?? u.id} ${
                          !u.isActive ? "diaktifkan" : "dinonaktifkan"
                        }.`
                      )
                    }
                    className={`cursor-pointer rounded-full px-3 py-1.5 text-[12px] font-extrabold ${
                      u.isActive
                        ? "border border-[#E87A61] bg-[#FFF4F1] text-[#7C2412] hover:bg-[#FFE4DC]"
                        : "bg-[#2BA699] text-white hover:bg-[#238E82]"
                    }`}
                  >
                    {u.isActive ? "Nonaktifkan" : "Aktifkan"}
                  </button>
                  {confirmDeleteId === u.id ? (
                    <>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDeleteUser(u)}
                        className="cursor-pointer rounded-full bg-[#DC2626] px-3 py-1.5 text-[12px] font-extrabold text-white"
                      >
                        Ya, Hapus
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setConfirmDeleteId(null)}
                        className="cursor-pointer rounded-full border border-[#C6DEEB] bg-white px-3 py-1.5 text-[12px] font-extrabold text-[#4A6B80]"
                      >
                        Batal
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setEditingId(null);
                        setResetPwdId(null);
                        setConfirmDeleteId(u.id);
                      }}
                      className="cursor-pointer rounded-full border border-[#FCA5A5] bg-white px-3 py-1.5 text-[12px] font-extrabold text-[#B91C1C] hover:bg-[#FEE2E2]"
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </div>

              {editingId === u.id && (
                <div className="mt-4 grid grid-cols-1 gap-3 rounded-[16px] border border-[#C6DEEB] bg-white p-4 sm:grid-cols-2">
                  <label className="block text-[12px] font-extrabold">
                    Username
                    <input
                      type="text"
                      value={editUsername}
                      onChange={(e) => setEditUsername(e.target.value)}
                      className="mt-1 min-h-[40px] w-full rounded-[10px] border-2 border-[#C6DEEB] px-3 text-[13px] font-bold"
                    />
                  </label>
                  <label className="block text-[12px] font-extrabold">
                    Nama Lengkap
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="mt-1 min-h-[40px] w-full rounded-[10px] border-2 border-[#C6DEEB] px-3 text-[13px] font-bold"
                    />
                  </label>
                  <label className="block text-[12px] font-extrabold">
                    Email Staf
                    <input
                      type="email"
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="mt-1 min-h-[40px] w-full rounded-[10px] border-2 border-[#C6DEEB] px-3 text-[13px] font-bold"
                    />
                  </label>
                  <label className="block text-[12px] font-extrabold">
                    Peran Staf
                    <select
                      value={editRole}
                      onChange={(e) =>
                        setEditRole(
                          e.target.value as "editor_materi" | "dukungan"
                        )
                      }
                      className="mt-1 min-h-[40px] w-full rounded-[10px] border-2 border-[#C6DEEB] px-3 text-[13px] font-bold"
                    >
                      <option value="editor_materi">Editor Materi</option>
                      <option value="dukungan">Dukungan</option>
                    </select>
                  </label>
                  <div className="flex flex-wrap gap-2 sm:col-span-2">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleSaveEdit(u)}
                      className="min-h-[40px] cursor-pointer rounded-full bg-[#0E7C9B] px-5 text-[12px] font-extrabold text-white"
                    >
                      Simpan Perubahan
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="min-h-[40px] cursor-pointer rounded-full border border-[#C6DEEB] px-4 text-[12px] font-extrabold text-[#4A6B80]"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              )}

              {resetPwdId === u.id && (
                <div className="mt-4 flex flex-wrap items-end gap-3 rounded-[16px] border border-[#C6DEEB] bg-white p-4">
                  <label className="min-w-[220px] flex-1 text-[12px] font-extrabold">
                    Kata Sandi Baru untuk @{u.username ?? u.id} (min. 8
                    karakter)
                    <input
                      type="password"
                      minLength={8}
                      value={resetPwdValue}
                      onChange={(e) => setResetPwdValue(e.target.value)}
                      placeholder="Minimal 8 karakter rahasia"
                      className="mt-1 min-h-[40px] w-full rounded-[10px] border-2 border-[#C6DEEB] px-3 text-[13px] font-bold"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleSavePassword(u)}
                    className="min-h-[40px] cursor-pointer rounded-full bg-[#0E7C9B] px-4 text-[12px] font-extrabold text-white"
                  >
                    Simpan Sandi Baru
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetPwdId(null)}
                    className="min-h-[40px] cursor-pointer rounded-full border border-[#C6DEEB] px-4 text-[12px] font-extrabold text-[#4A6B80]"
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add New Staff Form (NO Pemilik role option) */}
      <form
        onSubmit={handleCreateAdminUser}
        className="mt-6 rounded-[22px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5"
      >
        <strong className="sr-display block text-[18px] font-extrabold text-[#0E2F44]">
          Tambah Akun Staf Admin Baru
        </strong>
        <p className="mt-1 text-[12px] font-semibold text-[#4A6B80]">
          Hanya untuk peran Editor Materi atau Dukungan. Akun Pemilik tetap
          tunggal ({SOLE_OWNER_USERNAME}).
        </p>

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
              onChange={(e) =>
                setNewRole(e.target.value as "editor_materi" | "dukungan")
              }
              className="mt-1 min-h-[42px] w-full rounded-[12px] border-2 border-[#C6DEEB] bg-white px-3 py-1.5 text-[14px] font-bold"
            >
              <option value="editor_materi">Editor Materi</option>
              <option value="dukungan">Dukungan</option>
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

        <button
          type="submit"
          disabled={creatingUser}
          className="mt-4 min-h-[46px] cursor-pointer rounded-full bg-[#2BA699] px-6 py-2 text-[14px] font-extrabold text-white hover:bg-[#238E82] disabled:opacity-60"
        >
          {creatingUser ? "Menyimpan Akun…" : "Buat Akun Staf"}
        </button>
      </form>
    </section>
  );
}
