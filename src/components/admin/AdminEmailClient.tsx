"use client";

import { useEffect, useState } from "react";
import {
  ADMIN_ROLE_PROFILES,
  type AdminEmailKind,
  type AdminMockEmailLog,
} from "@/data/admin-mock";
import AdminShell from "@/components/admin/AdminShell";
import {
  useAdminLocalState,
  type SupportActionResult,
} from "@/lib/admin-local-state";

interface AdminEmailJobRow {
  id: string;
  orderId: string | null;
  kind: string;
  toEmail: string;
  subject: string;
  status: "antre" | "terkirim" | "gagal";
  attempts: number;
  providerMessageId: string | null;
  error: string | null;
  scheduledAt: string;
  sentAt: string | null;
}

const EMAIL_KIND_META: Record<
  AdminEmailKind,
  { label: string; badgeClass: string; summary: string }
> = {
  konfirmasi: {
    label: "Konfirmasi Pembelian",
    badgeClass: "bg-[#DCFCE7] text-[#14532D]",
    summary: "Terkirim otomatis saat pembayaran terverifikasi Lunas.",
  },
  kode_akses: {
    label: "Kode Akses Keluarga",
    badgeClass: "bg-[#E4F1F8] text-[#0E2F44]",
    summary: "Membawa kode aktivasi untuk perangkat belajar anak.",
  },
  kirim_ulang_kode: {
    label: "Kirim Ulang Kode Akses",
    badgeClass: "bg-[#FEF3C7] text-[#78350F]",
    summary: "Mengirim kode baru dan menghanguskan kode lama.",
  },
  pengingat_masa_akses: {
    label: "Pengingat Masa Akses",
    badgeClass: "bg-[#F3E8FF] text-[#581C87]",
    summary: "Pengingat tenang menjelang habis masa aktif tanpa auto-debit.",
  },
};

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function AdminEmailClient() {
  const { activeRole, emailLogs: fallbackLogs } = useAdminLocalState();
  const profile = ADMIN_ROLE_PROFILES[activeRole];

  const [serverLogs, setServerLogs] = useState<AdminMockEmailLog[] | null>(
    null
  );
  const [emailJobs, setEmailJobs] = useState<AdminEmailJobRow[]>([]);
  const emailLogs = serverLogs ?? fallbackLogs;

  const [kindFilter, setKindFilter] = useState<"semua" | AdminEmailKind>(
    "semua"
  );
  const [searchEmail, setSearchEmail] = useState("");
  const [selectedLogId, setSelectedLogId] = useState<string>(
    emailLogs[0]?.id ?? ""
  );
  const [triggerNotice, setTriggerNotice] =
    useState<SupportActionResult | null>(null);
  const [runningSweep, setRunningSweep] = useState(false);

  async function refreshEmailsFromServer() {
    try {
      const res = await fetch("/api/admin/emails", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        emails?: Array<{
          id: string;
          recipientEmail: string;
          kind: AdminEmailKind;
          kindLabel: string;
          subject: string;
          previewText: string;
          deliveryStatus: "terkirim" | "simulasi_lokal";
          sentAt: string;
        }>;
        jobs?: AdminEmailJobRow[];
      };
      if (data.emails) {
        setServerLogs(
          data.emails.map((e) => ({
            id: e.id,
            recipientEmail: e.recipientEmail,
            kind: e.kind,
            kindLabel: e.kindLabel,
            subject: e.subject,
            previewText: e.previewText,
            deliveryStatus: e.deliveryStatus,
            sentAtIso: e.sentAt,
          }))
        );
      }
      if (data.jobs) {
        setEmailJobs(data.jobs);
      }
    } catch {
      // Keep fallback state when offline
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/emails", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            emails?: Array<{
              id: string;
              recipientEmail: string;
              kind: AdminEmailKind;
              kindLabel: string;
              subject: string;
              previewText: string;
              deliveryStatus: "terkirim" | "simulasi_lokal";
              sentAt: string;
            }>;
            jobs?: AdminEmailJobRow[];
          } | null
        ) => {
          if (!active || !data) return;
          if (data.emails) {
            setServerLogs(
              data.emails.map((e) => ({
                id: e.id,
                recipientEmail: e.recipientEmail,
                kind: e.kind,
                kindLabel: e.kindLabel,
                subject: e.subject,
                previewText: e.previewText,
                deliveryStatus: e.deliveryStatus,
                sentAtIso: e.sentAt,
              }))
            );
          }
          if (data.jobs) {
            setEmailJobs(data.jobs);
          }
        }
      )
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const filteredLogs = emailLogs.filter((log) => {
    const matchesKind = kindFilter === "semua" || log.kind === kindFilter;
    const q = searchEmail.trim().toLowerCase();
    const matchesSearch =
      !q ||
      log.recipientEmail.toLowerCase().includes(q) ||
      log.subject.toLowerCase().includes(q) ||
      log.previewText.toLowerCase().includes(q);
    return matchesKind && matchesSearch;
  });

  const activeLog =
    emailLogs.find((item) => item.id === selectedLogId) ??
    filteredLogs[0] ??
    emailLogs[0];

  const countsByKind: Record<AdminEmailKind, number> = {
    konfirmasi: emailLogs.filter((l) => l.kind === "konfirmasi").length,
    kode_akses: emailLogs.filter((l) => l.kind === "kode_akses").length,
    kirim_ulang_kode: emailLogs.filter((l) => l.kind === "kirim_ulang_kode")
      .length,
    pengingat_masa_akses: emailLogs.filter(
      (l) => l.kind === "pengingat_masa_akses"
    ).length,
  };

  return (
    <AdminShell activeSection="email">
      <div className="space-y-6">
        <section className="rounded-[28px] border-2 border-[#C6DEEB] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#E4F1F8] pb-5">
            <div>
              <span className="inline-flex rounded-full bg-[#E4F1F8] px-3.5 py-1 text-[12px] font-extrabold uppercase tracking-wider text-[#0E2F44]">
                Komunikasi Orang Tua · {profile.roleLabel}
              </span>
              <h1 className="sr-display mt-2 text-[28px] font-extrabold text-[#0E2F44] sm:text-[34px]">
                Riwayat Pengiriman Email Otomatis
              </h1>
              <p className="mt-1 text-[15px] font-semibold text-[#4A6B80]">
                Pantau email konfirmasi, pengiriman kode akses, kirim ulang kode, dan pengingat masa akses. Semua email hanya dikirim ke alamat orang tua terdaftar tanpa data pribadi anak.
              </p>
            </div>

            <button
              type="button"
              disabled={runningSweep}
              onClick={async () => {
                setRunningSweep(true);
                try {
                  const res = await fetch("/api/admin/emails/reminders/run", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ windowDays: 7 }),
                  });
                  const data = (await res.json().catch(() => ({}))) as {
                    ok?: boolean;
                    sentCount?: number;
                    expiredNotifiedCount?: number;
                    skippedAlreadyReminded?: number;
                    error?: string;
                  };
                  if (res.ok && data.ok) {
                    setTriggerNotice({
                      ok: true,
                      message: `Penjadwal pengingat selesai: ${data.sentCount ?? 0} pengingat H-7/H-1 dikirim, ${data.expiredNotifiedCount ?? 0} pemberitahuan berakhir dikirim, ${data.skippedAlreadyReminded ?? 0} dilewati karena sudah pernah dikirim.`,
                    });
                    await refreshEmailsFromServer();
                  } else {
                    setTriggerNotice({
                      ok: false,
                      message:
                        data.error ?? "Gagal menjalankan penjadwal pengingat.",
                    });
                  }
                } catch {
                  setTriggerNotice({
                    ok: false,
                    message: "Gagal menghubungi API penjadwal email.",
                  });
                } finally {
                  setRunningSweep(false);
                }
              }}
              className="min-h-[46px] cursor-pointer rounded-full bg-[#0E7C9B] px-5 py-2.5 text-[14px] font-extrabold text-white shadow-sm transition hover:bg-[#0B6680] disabled:opacity-60"
            >
              {runningSweep
                ? "Menjalankan Penjadwal…"
                : "Jalankan Pengingat Masa Akses (H-7 / H-1)"}
            </button>
          </div>

          {emailJobs.length > 0 && (
            <div className="mt-4 rounded-[18px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-4">
              <strong className="block text-[14px] font-extrabold text-[#0E2F44]">
                Antrean Email Transaksional Terakhir ({emailJobs.length})
              </strong>
              <div className="mt-2 space-y-2">
                {emailJobs.slice(0, 5).map((job) => (
                  <div
                    key={job.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[12px] bg-white px-3.5 py-2 text-[13px]"
                  >
                    <div>
                      <strong className="font-extrabold text-[#0E2F44]">
                        {job.toEmail}
                      </strong>{" "}
                      <span className="font-semibold text-[#4A6B80]">
                        · {job.kind} · percobaan {job.attempts} ({job.status})
                      </span>
                    </div>
                    {job.status !== "terkirim" && (
                      <button
                        type="button"
                        onClick={async () => {
                          const retryRes = await fetch(
                            `/api/admin/emails/${encodeURIComponent(job.id)}/retry`,
                            { method: "POST" }
                          );
                          const retryJson = (await retryRes
                            .json()
                            .catch(() => ({}))) as {
                            ok?: boolean;
                            status?: string;
                            error?: string;
                          };
                          setTriggerNotice({
                            ok: Boolean(retryRes.ok && retryJson.ok),
                            message: retryJson.ok
                              ? `Antrean ${job.id} dicoba ulang (status: ${retryJson.status}).`
                              : retryJson.error ?? "Gagal mencoba ulang antrean.",
                          });
                          await refreshEmailsFromServer();
                        }}
                        className="min-h-[34px] cursor-pointer rounded-full border-2 border-[#0E7C9B] bg-[#E4F1F8] px-3 py-1 text-[12px] font-extrabold text-[#0E2F44]"
                      >
                        Kirim Ulang Antrean
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {triggerNotice && (
            <div
              role="status"
              className={`mt-4 rounded-[16px] px-4 py-3 text-[14px] font-bold ${
                triggerNotice.ok
                  ? "bg-[#DCFCE7] text-[#14532D]"
                  : "bg-[#FEE2E2] text-[#7F1D1D]"
              }`}
            >
              {triggerNotice.message}
            </div>
          )}

          {/* 4 Automated Email Type Summary Cards */}
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {(Object.keys(EMAIL_KIND_META) as AdminEmailKind[]).map((kind) => {
              const meta = EMAIL_KIND_META[kind];
              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() =>
                    setKindFilter((prev) => (prev === kind ? "semua" : kind))
                  }
                  className={`rounded-[20px] border-2 p-4 text-left transition ${
                    kindFilter === kind
                      ? "border-[#0E7C9B] bg-[#F2F8FB]"
                      : "border-[#C6DEEB] bg-white hover:bg-[#F7FBFD]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                    <strong className="sr-display text-[22px] font-extrabold text-[#0E2F44]">
                      {countsByKind[kind]}
                    </strong>
                  </div>
                  <p className="mt-2 text-[12px] font-semibold text-[#4A6B80]">
                    {meta.summary}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Search + Filter Pills */}
          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <input
              type="search"
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
              placeholder="Cari email orang tua, subjek, atau isi ringkas email…"
              aria-label="Cari riwayat email"
              className="min-h-[46px] flex-1 rounded-[16px] border-2 border-[#C6DEEB] bg-[#F2F8FB] px-4 py-2 text-[15px] font-bold text-[#0E2F44] outline-none focus:border-[#0E7C9B] focus:bg-white"
            />
            {kindFilter !== "semua" && (
              <button
                type="button"
                onClick={() => setKindFilter("semua")}
                className="min-h-[44px] rounded-full border-2 border-[#C6DEEB] bg-white px-4 py-2 text-[13px] font-extrabold text-[#0E2F44]"
              >
                Tampilkan Semua Jenis ({emailLogs.length})
              </button>
            )}
          </div>

          {/* Split List & Preview */}
          <div className="mt-6 grid gap-5 lg:grid-cols-[1.25fr_0.95fr]">
            <div className="space-y-3">
              {filteredLogs.length === 0 ? (
                <div className="rounded-[20px] border-2 border-dashed border-[#C6DEEB] bg-[#F2F8FB] p-6 text-center text-[14px] font-bold text-[#4A6B80]">
                  Tidak ada log email yang cocok dengan filter pencarian.
                </div>
              ) : (
                filteredLogs.map((log) => {
                  const meta = EMAIL_KIND_META[log.kind];
                  const isSelected = activeLog?.id === log.id;
                  return (
                    <button
                      key={log.id}
                      type="button"
                      onClick={() => setSelectedLogId(log.id)}
                      className={`block w-full rounded-[20px] border-2 p-4 text-left transition ${
                        isSelected
                          ? "border-[#0E7C9B] bg-[#F2F8FB] shadow-sm"
                          : "border-[#C6DEEB] bg-white hover:bg-[#F7FBFD]"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-3 py-0.5 text-[11px] font-extrabold ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                              log.deliveryStatus === "terkirim"
                                ? "bg-[#DCFCE7] text-[#14532D]"
                                : "bg-[#E2E8F0] text-[#334155]"
                            }`}
                          >
                            {log.deliveryStatus === "terkirim"
                              ? "Terkirim"
                              : "Simulasi Lokal"}
                          </span>
                        </div>
                        <span className="text-[12px] font-bold text-[#4A6B80]">
                          {formatDateTime(log.sentAtIso)}
                        </span>
                      </div>

                      <p className="mt-2 text-[15px] font-extrabold text-[#0E2F44]">
                        {log.subject}
                      </p>
                      <p className="mt-0.5 text-[13px] font-bold text-[#0E7C9B]">
                        Kepada: {log.recipientEmail}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[13px] font-semibold text-[#4A6B80]">
                        {log.previewText}
                      </p>
                    </button>
                  );
                })
              )}
            </div>

            {activeLog && (
              <aside className="h-fit rounded-[24px] border-2 border-[#C6DEEB] bg-[#F2F8FB] p-5">
                <span
                  className={`inline-flex rounded-full px-3 py-1 text-[11px] font-extrabold ${
                    EMAIL_KIND_META[activeLog.kind].badgeClass
                  }`}
                >
                  {EMAIL_KIND_META[activeLog.kind].label}
                </span>

                <h2 className="sr-display mt-3 text-[20px] font-extrabold text-[#0E2F44]">
                  {activeLog.subject}
                </h2>

                <dl className="mt-4 space-y-2.5 text-[14px]">
                  <div className="flex justify-between gap-3">
                    <dt className="font-bold text-[#4A6B80]">Email Tujuan</dt>
                    <dd className="font-extrabold text-[#0E2F44]">
                      {activeLog.recipientEmail}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="font-bold text-[#4A6B80]">Status Kirim</dt>
                    <dd className="font-extrabold text-[#0E2F44]">
                      {activeLog.deliveryStatus === "terkirim"
                        ? "Terkirim"
                        : "Simulasi Lokal"}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="font-bold text-[#4A6B80]">Waktu</dt>
                    <dd className="font-extrabold text-[#0E2F44]">
                      {formatDateTime(activeLog.sentAtIso)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-4 rounded-[16px] bg-white p-4">
                  <strong className="block text-[13px] font-extrabold text-[#0E2F44]">
                    Pratinjau Isi Email
                  </strong>
                  <p className="mt-1.5 text-[14px] font-semibold leading-relaxed text-[#4A6B80]">
                    {activeLog.previewText}
                  </p>
                </div>

                <div className="mt-4 rounded-[16px] border border-[#C6DEEB] bg-white p-3.5 text-[12px] font-semibold text-[#4A6B80]">
                  Prinsip Privasi SelamRia: pesan di atas dikirim hanya ke alamat email orang tua pembeli tanpa menyertakan nama, usia, foto, atau profil anak.
                </div>
              </aside>
            )}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
