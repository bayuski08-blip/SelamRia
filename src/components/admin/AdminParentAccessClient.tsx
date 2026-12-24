"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import type {
  ParentAccessOverviewItem,
  ParentAccessState,
} from "@/lib/admin-parent-access";

interface ParentSummary {
  totalParents: number;
  activeCount: number;
  expiringSoonCount: number;
  expiredOrRevokedCount: number;
  noAccessCount: number;
}

type FilterTab =
  | "semua"
  | "aktif"
  | "segera_berakhir"
  | "berakhir"
  | "dicabut"
  | "belum_aktif";

function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatRupiah(amount: number): string {
  return `Rp${amount.toLocaleString("id-ID")}`;
}

function statusBadge(state: ParentAccessState, expiringSoon: boolean) {
  if (state === "aktif" && expiringSoon) {
    return {
      label: "Aktif · Segera Berakhir",
      bg: "#FEF3C7",
      text: "#92400E",
    };
  }
  if (state === "aktif") {
    return { label: "Aktif", bg: "#DCFCE7", text: "#14532D" };
  }
  if (state === "dicabut") {
    return { label: "Dicabut", bg: "#FEE2E2", text: "#7F1D1D" };
  }
  if (state === "berakhir") {
    return { label: "Berakhir", bg: "#E2E8F0", text: "#334155" };
  }
  return { label: "Belum Aktif", bg: "#F1F5F9", text: "#475569" };
}

export default function AdminParentAccessClient() {
  const [summary, setSummary] = useState<ParentSummary>({
    totalParents: 0,
    activeCount: 0,
    expiringSoonCount: 0,
    expiredOrRevokedCount: 0,
    noAccessCount: 0,
  });
  const [items, setItems] = useState<ParentAccessOverviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterTab>("semua");
  const [selectedParentId, setSelectedParentId] = useState<string>("");

  // Manual grant form state
  const [manualEmail, setManualEmail] = useState("");
  const [manualDays, setManualDays] = useState<number>(30);
  const [manualNote, setManualNote] = useState("");
  const [manualSendEmail, setManualSendEmail] = useState(true);
  const [grantingManual, setGrantingManual] = useState(false);

  // Per-parent detail actions
  const [extendDaysInput, setExtendDaysInput] = useState("30");
  const [expiryDateInput, setExpiryDateInput] = useState("");
  const [actionSendEmail, setActionSendEmail] = useState(true);
  const [actionNote, setActionNote] = useState("");
  const [confirmRevokeId, setConfirmRevokeId] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  const [notice, setNotice] = useState<{
    ok: boolean;
    text: string;
    plainCode?: string;
    email?: string;
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  async function fetchParentsList() {
    try {
      const res = await fetch("/api/admin/parents", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        summary?: ParentSummary;
        parents?: ParentAccessOverviewItem[];
      };
      if (data.summary) setSummary(data.summary);
      if (data.parents) {
        setItems(data.parents);
        if (!selectedParentId && data.parents[0]) {
          setSelectedParentId(data.parents[0].parentId);
        }
      }
    } catch {
      // Preserve current state on network hiccup
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/parents", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            summary?: ParentSummary;
            parents?: ParentAccessOverviewItem[];
          } | null
        ) => {
          if (!active || !data) return;
          if (data.summary) setSummary(data.summary);
          if (data.parents) {
            setItems(data.parents);
            if (data.parents[0]) {
              setSelectedParentId(data.parents[0].parentId);
            }
          }
        }
      )
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredItems = items.filter((item) => {
    if (statusFilter === "segera_berakhir") {
      if (!(item.accessStatus === "aktif" && item.expiringSoon)) return false;
    } else if (statusFilter !== "semua" && item.accessStatus !== statusFilter) {
      return false;
    }

    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const hay = [
      item.username ?? "",
      item.email,
      item.activeCodeHint ?? "",
      item.latestOrder?.midtransOrderId ?? "",
    ]
      .join(" ")
      .toLowerCase();
    return hay.includes(q);
  });

  const activeParent =
    items.find((p) => p.parentId === selectedParentId) ??
    filteredItems[0] ??
    items[0] ??
    null;

  async function handleManualGrant(e: React.FormEvent) {
    e.preventDefault();
    if (grantingManual) return;
    setGrantingManual(true);
    setNotice(null);
    setCopiedCode(false);

    try {
      const res = await fetch("/api/admin/parents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: manualEmail,
          durationDays: manualDays,
          note: manualNote,
          sendEmail: manualSendEmail,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        message?: string;
        parentId?: string;
        email?: string;
        plainCode?: string;
      };
      if (!res.ok || !data.ok) {
        setNotice({
          ok: false,
          text: data.error ?? "Gagal mengaktifkan akses keluarga manual.",
        });
        return;
      }

      setManualEmail("");
      setManualNote("");
      if (data.parentId) setSelectedParentId(data.parentId);
      setNotice({
        ok: true,
        text: data.message ?? "Akses keluarga berhasil diaktifkan.",
        plainCode: data.plainCode,
        email: data.email,
      });
      await fetchParentsList();
    } catch {
      setNotice({
        ok: false,
        text: "Gagal terhubung ke layanan aktivasi akses Pemilik.",
      });
    } finally {
      setGrantingManual(false);
    }
  }

  async function runParentAction(
    parentId: string,
    payload: Record<string, unknown>
  ) {
    if (busyAction) return;
    setBusyAction(true);
    setNotice(null);
    setCopiedCode(false);

    try {
      const res = await fetch(
        `/api/admin/parents/${encodeURIComponent(parentId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        message?: string;
        plainCode?: string;
        email?: string;
      };
      if (!res.ok || !data.ok) {
        setNotice({
          ok: false,
          text: data.error ?? "Gagal memperbarui akses orang tua.",
        });
        return;
      }

      setConfirmRevokeId(null);
      setActionNote("");
      setNotice({
        ok: true,
        text: data.message ?? "Akses orang tua diperbarui.",
        plainCode: data.plainCode,
        email: data.email,
      });
      await fetchParentsList();
    } catch {
      setNotice({
        ok: false,
        text: "Gagal terhubung ke API manajemen akses orang tua.",
      });
    } finally {
      setBusyAction(false);
    }
  }

  async function handleCopyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
    } catch {
      setCopiedCode(false);
    }
  }

  return (
    <AdminShell activeSection="akses">
      <div className="space-y-6">
        {/* Header & Summary Cards */}
        <section className="rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#E4F1F8] pb-5">
            <div>
              <span className="inline-flex rounded-full bg-[#FDE7C6] px-3.5 py-1 text-[12px] font-extrabold uppercase tracking-wider text-[#3A2000]">
                Khusus Pemilik · Privasi Anak Terjaga (0 PII Anak)
              </span>
              <h1 className="sr-display mt-2 text-[28px] font-extrabold text-[#0E2F44] sm:text-[34px]">
                Manajemen Akses Orang Tua
              </h1>
              <p className="mt-1 text-[15px] font-semibold text-[#4A6B80]">
                Pantau masa aktif keluarga, aktifkan akses manual tanpa checkout, perpanjang durasi, terbitkan ulang kode masuk, atau cabut akses seketika.
              </p>
            </div>

            <Link
              href="/admin/pesanan"
              className="inline-flex min-h-[42px] items-center rounded-full border-2 border-[#C6DEEB] bg-[#F2F8FB] px-4 py-2 text-[13px] font-extrabold text-[#0E2F44] hover:border-[#0E7C9B]"
            >
              Lihat Pesanan &amp; Refund →
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-[20px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-4">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#4A6B80]">
                Total Orang Tua
              </span>
              <strong className="sr-display mt-1 block text-[28px] font-extrabold text-[#0E2F44]">
                {summary.totalParents}
              </strong>
            </div>

            <div className="rounded-[20px] border-2 border-[#A7F3D0] bg-[#ECFDF5] p-4">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#065F46]">
                Akses Aktif
              </span>
              <strong className="sr-display mt-1 block text-[28px] font-extrabold text-[#064E3B]">
                {summary.activeCount}
              </strong>
            </div>

            <div className="rounded-[20px] border-2 border-[#FDE68A] bg-[#FFFBEB] p-4">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#92400E]">
                Berakhir ≤ 7 Hari
              </span>
              <strong className="sr-display mt-1 block text-[28px] font-extrabold text-[#78350F]">
                {summary.expiringSoonCount}
              </strong>
            </div>

            <div className="rounded-[20px] border-2 border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#475569]">
                Berakhir / Dicabut
              </span>
              <strong className="sr-display mt-1 block text-[28px] font-extrabold text-[#1E293B]">
                {summary.expiredOrRevokedCount}
              </strong>
            </div>
          </div>

          {notice && (
            <div
              role="status"
              className={`mt-5 rounded-[18px] border-2 p-4 text-[14px] font-bold ${
                notice.ok
                  ? "border-[#2BA699] bg-[#ECFDF5] text-[#064E3B]"
                  : "border-[#E87A61] bg-[#FFF4F1] text-[#7C2412]"
              }`}
            >
              <p>{notice.text}</p>
              {notice.plainCode && (
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[#A7F3D0] bg-white px-4 py-3 text-[#0E2F44]">
                  <div>
                    <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[#0E7C9B]">
                      Kode Masuk Baru untuk {notice.email} (tampil sekali)
                    </span>
                    <strong className="font-mono text-[20px] font-extrabold tracking-wider">
                      {notice.plainCode}
                    </strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyCode(notice.plainCode!)}
                    className="min-h-[38px] cursor-pointer rounded-full bg-[#0E7C9B] px-4 py-1.5 text-[12px] font-extrabold text-white hover:bg-[#0B6680]"
                  >
                    {copiedCode ? "Tersalin ✓" : "Salin Kode"}
                  </button>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Manual Parent Access Grant Section */}
        <section className="rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 shadow-sm sm:p-8">
          <h2 className="sr-display text-[22px] font-extrabold text-[#0E2F44]">
            Aktifkan Akses Orang Tua Secara Manual
          </h2>
          <p className="mt-1 text-[14px] font-semibold text-[#4A6B80]">
            Untuk pemberian akses VIP, mitra/guru, kompensasi kendala, atau aktivasi transfer manual di luar Midtrans. Jika email sudah memiliki akses aktif, durasinya otomatis ditambahkan.
          </p>

          <form
            onSubmit={handleManualGrant}
            className="mt-4 grid grid-cols-1 gap-4 rounded-[22px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5 md:grid-cols-2"
          >
            <label className="block text-[13px] font-extrabold text-[#0E2F44]">
              Email Orang Tua
              <input
                type="email"
                required
                value={manualEmail}
                onChange={(e) => setManualEmail(e.target.value)}
                placeholder="bunda@contoh.id"
                className="mt-1.5 min-h-[44px] w-full rounded-[12px] border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[14px] font-bold outline-none focus:border-[#0E7C9B]"
              />
            </label>

            <div>
              <span className="block text-[13px] font-extrabold text-[#0E2F44]">
                Durasi Akses (Hari)
              </span>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                {[
                  [7, "7 hr (Uji)"],
                  [30, "30 hr (Bulanan)"],
                  [180, "180 hr (Semester)"],
                  [365, "365 hr (Tahunan)"],
                ].map(([d, lbl]) => (
                  <button
                    key={String(d)}
                    type="button"
                    onClick={() => setManualDays(Number(d))}
                    className={`cursor-pointer rounded-full px-3 py-1.5 text-[12px] font-extrabold ${
                      manualDays === Number(d)
                        ? "bg-[#0E7C9B] text-white"
                        : "border border-[#C6DEEB] bg-white text-[#27485E]"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
                <input
                  type="number"
                  min={1}
                  max={730}
                  value={manualDays}
                  onChange={(e) =>
                    setManualDays(Math.max(1, Math.min(730, Number(e.target.value) || 1)))
                  }
                  aria-label="Durasi akses dalam hari"
                  className="min-h-[36px] w-[84px] rounded-[10px] border-2 border-[#C6DEEB] bg-white px-2.5 text-[13px] font-extrabold text-[#0E2F44]"
                />
              </div>
            </div>

            <label className="block text-[13px] font-extrabold text-[#0E2F44]">
              Catatan Pemilik (Opsional)
              <input
                type="text"
                value={manualNote}
                onChange={(e) => setManualNote(e.target.value)}
                placeholder="Mis. Akses mitra PAUD / kompensasi pembayaran"
                className="mt-1.5 min-h-[44px] w-full rounded-[12px] border-2 border-[#C6DEEB] bg-white px-3.5 py-2 text-[14px] font-bold outline-none focus:border-[#0E7C9B]"
              />
            </label>

            <div className="flex flex-col justify-end gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-bold text-[#0E2F44]">
                <input
                  type="checkbox"
                  checked={manualSendEmail}
                  onChange={(e) => setManualSendEmail(e.target.checked)}
                  className="h-4 w-4 accent-[#0E7C9B]"
                />
                Kirim kode akses baru ke email orang tua ini
              </label>

              <button
                type="submit"
                disabled={grantingManual}
                className="min-h-[46px] cursor-pointer rounded-full bg-[#2BA699] px-6 py-2 text-[14px] font-extrabold text-white hover:bg-[#238E82] disabled:opacity-60"
              >
                {grantingManual
                  ? "Mengaktifkan Akses…"
                  : `Aktifkan Akses ${manualDays} Hari & Terbitkan Kode`}
              </button>
            </div>
          </form>
        </section>

        {/* Parent Directory + Detail/Control Panel */}
        <section className="rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="sr-display text-[22px] font-extrabold text-[#0E2F44]">
              Daftar Akun Orang Tua ({filteredItems.length})
            </h2>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari email orang tua, petunjuk kode, atau ID pesanan…"
              aria-label="Cari akun orang tua"
              className="min-h-[44px] w-full rounded-[14px] border-2 border-[#C6DEEB] bg-[#F2F8FB] px-4 py-2 text-[14px] font-bold text-[#0E2F44] outline-none focus:border-[#0E7C9B] focus:bg-white sm:max-w-[360px]"
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {(
              [
                ["semua", `Semua (${items.length})`],
                ["aktif", `Aktif (${summary.activeCount})`],
                [
                  "segera_berakhir",
                  `Segera Berakhir (${summary.expiringSoonCount})`,
                ],
                ["berakhir", "Berakhir"],
                ["dicabut", "Dicabut"],
                ["belum_aktif", `Belum Aktif (${summary.noAccessCount})`],
              ] as Array<[FilterTab, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className={`min-h-[36px] cursor-pointer rounded-full border-2 px-3.5 py-1 text-[12px] font-extrabold ${
                  statusFilter === key
                    ? "border-[#0E7C9B] bg-[#0E7C9B] text-white"
                    : "border-[#C6DEEB] bg-[#F2F8FB] text-[#0E2F44] hover:border-[#0E7C9B]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.05fr_1fr]">
            {/* Left list */}
            <div className="space-y-2.5">
              {loading && (
                <div className="rounded-[20px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-6 text-center text-[14px] font-bold text-[#4A6B80]">
                  Memuat daftar akun orang tua…
                </div>
              )}

              {!loading && filteredItems.length === 0 && (
                <div className="rounded-[20px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-6 text-center text-[14px] font-bold text-[#4A6B80]">
                  Belum ada akun orang tua pada filter ini. Anda dapat langsung menambahkan akses manual di formulir di atas.
                </div>
              )}

              {filteredItems.map((item) => {
                const badge = statusBadge(item.accessStatus, item.expiringSoon);
                const selected = activeParent?.parentId === item.parentId;
                return (
                  <button
                    key={item.parentId}
                    type="button"
                    onClick={() => {
                      setSelectedParentId(item.parentId);
                      setConfirmRevokeId(null);
                    }}
                    className={`w-full cursor-pointer rounded-[20px] border-2 p-4 text-left transition ${
                      selected
                        ? "border-[#0E7C9B] bg-[#E4F1F8]/75 shadow-sm"
                        : "border-[#C6DEEB] bg-[#F2F8FB] hover:border-[#0E7C9B]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <strong className="text-[15px] font-extrabold text-[#0E2F44]">
                          {item.email}
                        </strong>
                        {item.username && (
                          <span className="ml-2 rounded-full bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-[#0E7C9B]">
                            @{item.username}
                          </span>
                        )}
                      </div>
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[11px] font-extrabold"
                        style={{ background: badge.bg, color: badge.text }}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] font-semibold text-[#4A6B80]">
                      {item.accessStatus === "aktif" && item.remainingDays !== null
                        ? `Sisa ${item.remainingDays} hari · Berakhir ${formatDateTime(item.endsAt)}`
                        : item.endsAt
                          ? `Terakhir berakhir: ${formatDateTime(item.endsAt)}`
                          : "Belum memiliki masa akses"}
                    </p>
                    <p className="mt-0.5 text-[12px] font-bold text-[#5E7C8F]">
                      Kode: <span className="font-mono">{item.activeCodeHint ?? "—"}</span> ·{" "}
                      {item.totalOrders} pesanan · {item.linkedDevices} perangkat tertaut
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Right detail & controls */}
            {activeParent && (
              <aside className="rounded-[24px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5">
                {(() => {
                  const badge = statusBadge(
                    activeParent.accessStatus,
                    activeParent.expiringSoon
                  );
                  return (
                    <>
                      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#C6DEEB] pb-4">
                        <div className="min-w-0">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0E7C9B]">
                            Detail Akses Keluarga
                          </span>
                          <h3 className="break-all text-[19px] font-extrabold text-[#0E2F44]">
                            {activeParent.email}
                          </h3>
                          {activeParent.username && (
                            <p className="font-mono text-[12px] font-bold text-[#4A6B80]">
                              Username: @{activeParent.username}
                            </p>
                          )}
                        </div>
                        <span
                          className="shrink-0 rounded-full px-3 py-1 text-[12px] font-extrabold"
                          style={{ background: badge.bg, color: badge.text }}
                        >
                          {badge.label}
                        </span>
                      </div>

                      <dl className="mt-4 space-y-2 text-[13px]">
                        <div className="flex justify-between gap-3">
                          <dt className="font-bold text-[#4A6B80]">Terdaftar</dt>
                          <dd className="font-bold text-[#0E2F44]">
                            {formatDateTime(activeParent.createdAt)}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="font-bold text-[#4A6B80]">
                            Berakhir Pada
                          </dt>
                          <dd className="font-extrabold text-[#0E2F44]">
                            {formatDateTime(activeParent.endsAt)}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="font-bold text-[#4A6B80]">
                            Petunjuk Kode Aktif
                          </dt>
                          <dd className="font-mono font-extrabold text-[#0E2F44]">
                            {activeParent.activeCodeHint ?? "—"}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="font-bold text-[#4A6B80]">
                            Total Pembayaran Lunas
                          </dt>
                          <dd className="font-extrabold text-[#0E2F44]">
                            {formatRupiah(activeParent.totalPaidIdr)} ({activeParent.totalOrders} pesanan)
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="font-bold text-[#4A6B80]">
                            Perangkat / Email Log
                          </dt>
                          <dd className="font-bold text-[#0E2F44]">
                            {activeParent.linkedDevices} perangkat · {activeParent.emailCount} email
                          </dd>
                        </div>
                        {activeParent.latestOrder && (
                          <div className="flex justify-between gap-3">
                            <dt className="font-bold text-[#4A6B80]">
                              Pesanan Terakhir
                            </dt>
                            <dd className="text-right font-bold text-[#0E2F44]">
                              {activeParent.latestOrder.midtransOrderId} ·{" "}
                              {activeParent.latestOrder.planName} (
                              {activeParent.latestOrder.paymentChannel})
                            </dd>
                          </div>
                        )}
                      </dl>

                      {/* Action: Extend duration */}
                      <div className="mt-5 rounded-[18px] border-2 border-[#C6DEEB] bg-white p-4">
                        <strong className="block text-[14px] font-extrabold text-[#0E2F44]">
                          Perpanjang atau Aktifkan Kembali Masa Akses
                        </strong>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {[7, 30, 180].map((days) => (
                            <button
                              key={days}
                              type="button"
                              disabled={busyAction}
                              onClick={() =>
                                runParentAction(activeParent.parentId, {
                                  action: "extend",
                                  extendDays: days,
                                  note: actionNote,
                                })
                              }
                              className="min-h-[38px] cursor-pointer rounded-full bg-[#E4F1F8] px-3.5 py-1 text-[12px] font-extrabold text-[#0E2F44] hover:bg-[#CBE5F3] disabled:opacity-60"
                            >
                              +{days} Hari
                            </button>
                          ))}
                        </div>

                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <input
                            type="number"
                            min={1}
                            max={730}
                            value={extendDaysInput}
                            onChange={(e) => setExtendDaysInput(e.target.value)}
                            aria-label="Jumlah hari perpanjangan"
                            className="min-h-[38px] w-[90px] rounded-[10px] border-2 border-[#C6DEEB] px-2.5 text-[13px] font-bold"
                          />
                          <button
                            type="button"
                            disabled={busyAction}
                            onClick={() =>
                              runParentAction(activeParent.parentId, {
                                action: "extend",
                                extendDays: Number(extendDaysInput) || 30,
                                note: actionNote,
                              })
                            }
                            className="min-h-[38px] cursor-pointer rounded-full bg-[#0E7C9B] px-4 py-1 text-[12px] font-extrabold text-white hover:bg-[#0B6680] disabled:opacity-60"
                          >
                            Tambahkan Hari
                          </button>
                        </div>

                        {activeParent.grantId && (
                          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E4F1F8] pt-3">
                            <input
                              type="date"
                              value={expiryDateInput}
                              onChange={(e) => setExpiryDateInput(e.target.value)}
                              aria-label="Tanggal berakhir akses baru"
                              className="min-h-[38px] rounded-[10px] border-2 border-[#C6DEEB] px-2.5 text-[13px] font-bold"
                            />
                            <button
                              type="button"
                              disabled={busyAction || !expiryDateInput}
                              onClick={() =>
                                runParentAction(activeParent.parentId, {
                                  action: "set_expiry",
                                  endsAtIso: `${expiryDateInput}T23:59:59`,
                                  note: actionNote,
                                })
                              }
                              className="min-h-[38px] cursor-pointer rounded-full border-2 border-[#0E7C9B] bg-white px-3.5 py-1 text-[12px] font-extrabold text-[#0E2F44] hover:bg-[#E4F1F8] disabled:opacity-50"
                            >
                              Atur Tanggal Berakhir
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Action: Issue code & Revoke */}
                      <div className="mt-4 rounded-[18px] border-2 border-[#C6DEEB] bg-white p-4">
                        <strong className="block text-[14px] font-extrabold text-[#0E2F44]">
                          Kode Masuk &amp; Pencabutan Akses
                        </strong>

                        <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-[12px] font-bold text-[#4A6B80]">
                          <input
                            type="checkbox"
                            checked={actionSendEmail}
                            onChange={(e) => setActionSendEmail(e.target.checked)}
                            className="h-4 w-4 accent-[#0E7C9B]"
                          />
                          Kirim email otomatis saat menerbitkan kode baru
                        </label>

                        <input
                          type="text"
                          value={actionNote}
                          onChange={(e) => setActionNote(e.target.value)}
                          placeholder="Catatan audit opsional…"
                          className="mt-2 min-h-[38px] w-full rounded-[10px] border-2 border-[#C6DEEB] px-3 text-[13px] font-bold"
                        />

                        <div className="mt-3 flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={
                              busyAction || activeParent.accessStatus !== "aktif"
                            }
                            onClick={() =>
                              runParentAction(activeParent.parentId, {
                                action: "issue_code",
                                sendEmail: actionSendEmail,
                                note: actionNote,
                              })
                            }
                            className="min-h-[40px] cursor-pointer rounded-full bg-[#2BA699] px-4 py-1.5 text-[12px] font-extrabold text-white hover:bg-[#238E82] disabled:cursor-not-allowed disabled:bg-[#C6DEEB] disabled:text-[#4A6B80]"
                          >
                            Terbitkan Kode Baru
                          </button>

                          {confirmRevokeId === activeParent.parentId ? (
                            <>
                              <button
                                type="button"
                                disabled={busyAction}
                                onClick={() =>
                                  runParentAction(activeParent.parentId, {
                                    action: "revoke",
                                    note: actionNote,
                                  })
                                }
                                className="min-h-[40px] cursor-pointer rounded-full bg-[#DC2626] px-4 py-1.5 text-[12px] font-extrabold text-white"
                              >
                                Ya, Cabut Sekarang
                              </button>
                              <button
                                type="button"
                                disabled={busyAction}
                                onClick={() => setConfirmRevokeId(null)}
                                className="min-h-[40px] cursor-pointer rounded-full border border-[#C6DEEB] px-4 py-1.5 text-[12px] font-extrabold text-[#4A6B80]"
                              >
                                Batal
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              disabled={busyAction || !activeParent.grantId}
                              onClick={() =>
                                setConfirmRevokeId(activeParent.parentId)
                              }
                              className="min-h-[40px] cursor-pointer rounded-full border-2 border-[#FCA5A5] bg-[#FFF4F1] px-4 py-1.5 text-[12px] font-extrabold text-[#B91C1C] hover:bg-[#FEE2E2] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Cabut Akses
                            </button>
                          )}
                        </div>
                      </div>
                    </>
                  );
                })()}
              </aside>
            )}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
