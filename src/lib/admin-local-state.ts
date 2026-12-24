"use client";

import { useSyncExternalStore } from "react";
import {
  INITIAL_ADMIN_EMAIL_LOGS,
  INITIAL_ADMIN_ORDERS,
  type AdminMockEmailLog,
  type AdminMockOrderRow,
  type AdminRoleKey,
} from "@/data/admin-mock";
import { getAllMockChapters, type MockChapter } from "@/data/dive-map";
import {
  getBantuQuestionsForChapter,
  type BantuQuestion,
} from "@/data/bantu-questions";
import {
  getIntipSlidesForChapter,
  type IntipSlide,
} from "@/data/intip-lessons";

const ADMIN_STORAGE_KEY = "selamria.adminState.v1";
const ADMIN_CHANGE_EVENT = "selamria:admin-state-change";

export interface AdminAuditEntry {
  id: string;
  actorRole: AdminRoleKey;
  actorName: string;
  action: string;
  target: string;
  createdAtIso: string;
}

export interface AdminLocalState {
  activeRole: AdminRoleKey;
  chapters: MockChapter[];
  questionsByChapter: Record<string, BantuQuestion[]>;
  intipSlidesByChapter: Record<string, IntipSlide[]>;
  orders: AdminMockOrderRow[];
  emailLogs: AdminMockEmailLog[];
  auditLogs: AdminAuditEntry[];
}

const DEFAULT_ADMIN_STATE: AdminLocalState = {
  activeRole: "pemilik",
  chapters: getAllMockChapters(),
  questionsByChapter: {},
  intipSlidesByChapter: {},
  orders: INITIAL_ADMIN_ORDERS,
  emailLogs: INITIAL_ADMIN_EMAIL_LOGS,
  auditLogs: [
    {
      id: "aud-1",
      actorRole: "pemilik",
      actorName: "Nadia Pratama",
      action: "Membuka ruang kerja admin tanpa data pribadi anak",
      target: "Sistem SelamRia",
      createdAtIso: "2026-12-23T08:00:00+07:00",
    },
  ],
};

let cachedRaw: string | null = null;
let cachedSnapshot: AdminLocalState = DEFAULT_ADMIN_STATE;

function readAdminSnapshot(): AdminLocalState {
  if (typeof window === "undefined") return DEFAULT_ADMIN_STATE;
  try {
    const raw = window.sessionStorage.getItem(ADMIN_STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedSnapshot = DEFAULT_ADMIN_STATE;
      return cachedSnapshot;
    }
    if (raw === cachedRaw) {
      return cachedSnapshot;
    }
    const parsed = JSON.parse(raw) as Partial<AdminLocalState>;
    const normalized: AdminLocalState = {
      activeRole:
        parsed.activeRole === "pemilik" ||
        parsed.activeRole === "editor_materi" ||
        parsed.activeRole === "dukungan"
          ? parsed.activeRole
          : DEFAULT_ADMIN_STATE.activeRole,
      chapters: Array.isArray(parsed.chapters)
        ? parsed.chapters
        : DEFAULT_ADMIN_STATE.chapters,
      questionsByChapter:
        parsed.questionsByChapter && typeof parsed.questionsByChapter === "object"
          ? parsed.questionsByChapter
          : {},
      intipSlidesByChapter:
        parsed.intipSlidesByChapter &&
        typeof parsed.intipSlidesByChapter === "object"
          ? parsed.intipSlidesByChapter
          : {},
      orders: Array.isArray(parsed.orders)
        ? parsed.orders
        : DEFAULT_ADMIN_STATE.orders,
      emailLogs: Array.isArray(parsed.emailLogs)
        ? parsed.emailLogs
        : DEFAULT_ADMIN_STATE.emailLogs,
      auditLogs: Array.isArray(parsed.auditLogs)
        ? parsed.auditLogs
        : DEFAULT_ADMIN_STATE.auditLogs,
    };
    cachedRaw = raw;
    cachedSnapshot = normalized;
    return cachedSnapshot;
  } catch {
    return DEFAULT_ADMIN_STATE;
  }
}

function writeAdminState(next: AdminLocalState): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(next);
    cachedRaw = raw;
    cachedSnapshot = next;
    window.sessionStorage.setItem(ADMIN_STORAGE_KEY, raw);
    window.dispatchEvent(new Event(ADMIN_CHANGE_EVENT));
  } catch {
    // Ignore quota errors
  }
}

function subscribeAdmin(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onChange = () => callback();
  window.addEventListener("storage", onChange);
  window.addEventListener(ADMIN_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(ADMIN_CHANGE_EVENT, onChange);
  };
}

export function useAdminLocalState(): AdminLocalState {
  return useSyncExternalStore(
    subscribeAdmin,
    readAdminSnapshot,
    () => DEFAULT_ADMIN_STATE
  );
}

export function setAdminActiveRole(role: AdminRoleKey): void {
  const current = readAdminSnapshot();
  writeAdminState({
    ...current,
    activeRole: role,
  });
}

export function appendAdminAuditLog(entry: Omit<AdminAuditEntry, "id" | "createdAtIso">): void {
  const current = readAdminSnapshot();
  const nextEntry: AdminAuditEntry = {
    ...entry,
    id: `aud-${Date.now().toString(36)}`,
    createdAtIso: new Date().toISOString(),
  };
  writeAdminState({
    ...current,
    auditLogs: [nextEntry, ...current.auditLogs].slice(0, 30),
  });
}

export function setAdminChapters(chapters: MockChapter[]): void {
  const current = readAdminSnapshot();
  writeAdminState({
    ...current,
    chapters,
  });
}

export function upsertAdminChapter(
  chapter: MockChapter,
  actorName: string
): void {
  const current = readAdminSnapshot();
  const exists = current.chapters.some((c) => c.id === chapter.id);
  const nextChapters = exists
    ? current.chapters.map((c) => (c.id === chapter.id ? chapter : c))
    : [...current.chapters, chapter];

  writeAdminState({
    ...current,
    chapters: nextChapters,
    auditLogs: [
      {
        id: `aud-${Date.now().toString(36)}`,
        actorRole: current.activeRole,
        actorName,
        action: exists
          ? `Memperbarui materi bab "${chapter.title}"`
          : `Menambah bab baru "${chapter.title}"`,
        target: chapter.id,
        createdAtIso: new Date().toISOString(),
      },
      ...current.auditLogs,
    ].slice(0, 30),
  });
}

export function reorderAdminChapterInClass(
  chapterId: string,
  direction: "up" | "down",
  actorName: string
): void {
  const current = readAdminSnapshot();
  const target = current.chapters.find((c) => c.id === chapterId);
  if (!target) return;

  const sameClass = current.chapters
    .filter((c) => c.classId === target.classId)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const idx = sameClass.findIndex((c) => c.id === chapterId);
  const swapIdx = direction === "up" ? idx - 1 : idx + 1;
  if (idx < 0 || swapIdx < 0 || swapIdx >= sameClass.length) return;

  const reordered = [...sameClass];
  const [moved] = reordered.splice(idx, 1);
  reordered.splice(swapIdx, 0, moved);

  const normalizedMap = new Map(
    reordered.map((c, i) => [c.id, { ...c, sortOrder: i + 1 }])
  );

  const nextChapters = current.chapters.map(
    (c) => normalizedMap.get(c.id) ?? c
  );

  writeAdminState({
    ...current,
    chapters: nextChapters,
    auditLogs: [
      {
        id: `aud-${Date.now().toString(36)}`,
        actorRole: current.activeRole,
        actorName,
        action: `Mengubah urutan bab "${target.title}" (${direction === "up" ? "naik" : "turun"})`,
        target: target.classId.toUpperCase(),
        createdAtIso: new Date().toISOString(),
      },
      ...current.auditLogs,
    ].slice(0, 30),
  });
}

export function resolveChapterQuestions(
  chapter: MockChapter,
  map: Record<string, BantuQuestion[]>
): BantuQuestion[] {
  return map[chapter.id] ?? getBantuQuestionsForChapter(chapter);
}

export function resolveChapterIntipSlides(
  chapter: MockChapter,
  map: Record<string, IntipSlide[]>
): IntipSlide[] {
  return map[chapter.id] ?? getIntipSlidesForChapter(chapter);
}

export function saveAdminChapterQuestions(
  chapterId: string,
  chapterTitle: string,
  questions: BantuQuestion[],
  actorName: string
): void {
  const current = readAdminSnapshot();
  writeAdminState({
    ...current,
    questionsByChapter: {
      ...current.questionsByChapter,
      [chapterId]: questions,
    },
    auditLogs: [
      {
        id: `aud-${Date.now().toString(36)}`,
        actorRole: current.activeRole,
        actorName,
        action: `Memperbarui ${questions.length} soal Bantu & opsi jawaban pada bab "${chapterTitle}"`,
        target: chapterId,
        createdAtIso: new Date().toISOString(),
      },
      ...current.auditLogs,
    ].slice(0, 30),
  });
}

export function saveAdminChapterIntipSlides(
  chapterId: string,
  chapterTitle: string,
  slides: IntipSlide[],
  actorName: string
): void {
  const current = readAdminSnapshot();
  writeAdminState({
    ...current,
    intipSlidesByChapter: {
      ...current.intipSlidesByChapter,
      [chapterId]: slides,
    },
    auditLogs: [
      {
        id: `aud-${Date.now().toString(36)}`,
        actorRole: current.activeRole,
        actorName,
        action: `Memperbarui ${slides.length} slide media & narasi Intip pada bab "${chapterTitle}"`,
        target: chapterId,
        createdAtIso: new Date().toISOString(),
      },
      ...current.auditLogs,
    ].slice(0, 30),
  });
}

function generateSupportAccessCode(): { fullCode: string; hint: string } {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const pick = (len: number) =>
    Array.from({ length: len }, () =>
      alphabet.charAt(Math.floor(Math.random() * alphabet.length))
    ).join("");
  const partA = pick(4);
  const partB = pick(4);
  return {
    fullCode: `SLR-${partA}-${partB}`,
    hint: `SLR-${partA.slice(0, 2)}••••`,
  };
}

function computePlanDurationDays(planId: string): number {
  if (planId === "tahunan") return 365;
  if (planId === "semester") return 180;
  return 30;
}

export interface SupportActionResult {
  ok: boolean;
  message: string;
  issuedCode?: string;
  codeHint?: string;
}

export function resendOrderAccessCodeBySupport(
  orderId: string,
  actorName: string,
  actorRole: AdminRoleKey
): SupportActionResult {
  if (actorRole !== "pemilik" && actorRole !== "dukungan") {
    return {
      ok: false,
      message: "Peran Anda tidak diizinkan mengirim ulang kode akses orang tua.",
    };
  }

  const current = readAdminSnapshot();
  const targetOrder = current.orders.find((o) => o.orderId === orderId);
  if (!targetOrder) {
    return { ok: false, message: "Pesanan tidak ditemukan." };
  }
  if (targetOrder.status !== "lunas") {
    return {
      ok: false,
      message:
        "Kode akses hanya bisa dikirim ulang untuk pesanan berstatus Lunas.",
    };
  }

  const { fullCode, hint } = generateSupportAccessCode();
  const nowIso = new Date().toISOString();
  const endsAtIso =
    targetOrder.accessEndsAtIso ??
    new Date(
      Date.now() + computePlanDurationDays(targetOrder.planId) * 86400000
    ).toISOString();

  const updatedOrders = current.orders.map((ord) =>
    ord.orderId !== orderId
      ? ord
      : {
          ...ord,
          activeCodeHint: hint,
          accessGrantStatus: "aktif" as const,
          accessEndsAtIso: endsAtIso,
          supportNotes: [
            ...ord.supportNotes,
            `[${actorName}] Mengirim ulang kode akses baru (${hint}) ke ${ord.parentEmail}; kode lama dinonaktifkan.`,
          ],
        }
  );

  const newEmailLog: AdminMockEmailLog = {
    id: `eml-${Date.now().toString(36)}`,
    recipientEmail: targetOrder.parentEmail,
    kind: "kirim_ulang_kode",
    kindLabel: "Kirim Ulang Kode",
    subject: `[SelamRia] Kode Akses Baru untuk Pesanan ${targetOrder.orderId}`,
    previewText: `Kode akses baru ${hint} dikirim ulang ke email orang tua terdaftar. Kode sebelumnya otomatis dinonaktifkan.`,
    deliveryStatus: "terkirim",
    sentAtIso: nowIso,
  };

  writeAdminState({
    ...current,
    orders: updatedOrders,
    emailLogs: [newEmailLog, ...current.emailLogs].slice(0, 40),
    auditLogs: [
      {
        id: `aud-${Date.now().toString(36)}`,
        actorRole,
        actorName,
        action: `Mengirim ulang kode akses baru (${hint}) ke ${targetOrder.parentEmail}`,
        target: orderId,
        createdAtIso: nowIso,
      },
      ...current.auditLogs,
    ].slice(0, 30),
  });

  return {
    ok: true,
    message: `Kode akses baru dikirim ulang ke ${targetOrder.parentEmail} dan kode sebelumnya dinonaktifkan.`,
    issuedCode: fullCode,
    codeHint: hint,
  };
}

export function reactivateOrderAccessBySupport(
  orderId: string,
  actorName: string,
  actorRole: AdminRoleKey
): SupportActionResult {
  if (actorRole !== "pemilik" && actorRole !== "dukungan") {
    return {
      ok: false,
      message: "Peran Anda tidak diizinkan mengaktifkan kembali akses keluarga.",
    };
  }

  const current = readAdminSnapshot();
  const targetOrder = current.orders.find((o) => o.orderId === orderId);
  if (!targetOrder) {
    return { ok: false, message: "Pesanan tidak ditemukan." };
  }
  if (targetOrder.status !== "lunas") {
    return {
      ok: false,
      message:
        "Akses hanya dapat diaktifkan untuk pesanan yang pembayarannya sudah Lunas.",
    };
  }

  const nowIso = new Date().toISOString();
  const endsAtIso =
    targetOrder.accessEndsAtIso &&
    new Date(targetOrder.accessEndsAtIso).getTime() > Date.now()
      ? targetOrder.accessEndsAtIso
      : new Date(
          Date.now() + computePlanDurationDays(targetOrder.planId) * 86400000
        ).toISOString();

  const generated = targetOrder.activeCodeHint
    ? null
    : generateSupportAccessCode();
  const finalHint = targetOrder.activeCodeHint ?? generated!.hint;

  const updatedOrders = current.orders.map((ord) =>
    ord.orderId !== orderId
      ? ord
      : {
          ...ord,
          accessGrantStatus: "aktif" as const,
          accessEndsAtIso: endsAtIso,
          activeCodeHint: finalHint,
          supportNotes: [
            ...ord.supportNotes,
            `[${actorName}] Mengaktifkan kembali akses keluarga (status aktif hingga ${endsAtIso.slice(0, 10)}).`,
          ],
        }
  );

  const nextEmailLogs = generated
    ? [
        {
          id: `eml-${Date.now().toString(36)}`,
          recipientEmail: targetOrder.parentEmail,
          kind: "kode_akses" as const,
          kindLabel: "Kode Akses",
          subject: `[SelamRia] Akses Keluarga Aktif untuk Pesanan ${targetOrder.orderId}`,
          previewText: `Akses diaktifkan kembali dengan kode ${finalHint} ke email orang tua terdaftar.`,
          deliveryStatus: "terkirim" as const,
          sentAtIso: nowIso,
        },
        ...current.emailLogs,
      ].slice(0, 40)
    : current.emailLogs;

  writeAdminState({
    ...current,
    orders: updatedOrders,
    emailLogs: nextEmailLogs,
    auditLogs: [
      {
        id: `aud-${Date.now().toString(36)}`,
        actorRole,
        actorName,
        action: `Mengaktifkan kembali akses keluarga untuk pesanan ${orderId}`,
        target: orderId,
        createdAtIso: nowIso,
      },
      ...current.auditLogs,
    ].slice(0, 30),
  });

  return {
    ok: true,
    message: `Akses keluarga untuk ${orderId} kembali aktif${generated ? ` dan kode akses (${finalHint}) telah dikirim ke ${targetOrder.parentEmail}` : ""}.`,
    issuedCode: generated?.fullCode,
    codeHint: finalHint,
  };
}

export type RefundCaseOption =
  | "pembayaran_ganda"
  | "akses_gagal_aktif"
  | "berubah_pikiran";

const REFUND_CASE_LABELS: Record<RefundCaseOption, string> = {
  pembayaran_ganda: "Pembayaran ganda karena kendala teknis",
  akses_gagal_aktif: "Akses gagal aktif meski pembayaran berhasil",
  berubah_pikiran: "Pembeli berubah pikiran / alasan lain",
};

export function validateRefundEligibility(
  order: AdminMockOrderRow,
  selectedReason: RefundCaseOption
): { eligible: boolean; message: string } {
  if (order.status === "dikembalikan") {
    return {
      eligible: false,
      message: "Pesanan ini sudah berstatus Dikembalikan.",
    };
  }
  if (order.status !== "lunas") {
    return {
      eligible: false,
      message:
        "Pengembalian dana hanya berlaku untuk pesanan yang pembayarannya berstatus Lunas.",
    };
  }
  if (
    selectedReason !== "pembayaran_ganda" &&
    selectedReason !== "akses_gagal_aktif"
  ) {
    return {
      eligible: false,
      message:
        "Ditolak kebijakan: pengembalian dana tidak tersedia untuk alasan berubah pikiran atau alasan di luar gangguan teknis. Hanya kasus pembayaran ganda atau akses gagal aktif yang memenuhi syarat.",
    };
  }
  if (!order.eligibleRefundReason) {
    return {
      eligible: false,
      message:
        "Ditolak validasi kasus: pesanan ini memiliki akses aktif normal tanpa bukti pembayaran ganda ataupun kegagalan aktivasi.",
    };
  }
  if (order.eligibleRefundReason !== selectedReason) {
    return {
      eligible: false,
      message: `Ditolak validasi kasus: catatan teknis pesanan ini teridentifikasi sebagai "${REFUND_CASE_LABELS[order.eligibleRefundReason]}", bukan "${REFUND_CASE_LABELS[selectedReason]}".`,
    };
  }
  return {
    eligible: true,
    message: `Memenuhi syarat pengembalian dana (${REFUND_CASE_LABELS[selectedReason]}).`,
  };
}

export function processSupportRefund(
  orderId: string,
  selectedReason: RefundCaseOption,
  reasonNote: string,
  actorName: string,
  actorRole: AdminRoleKey
): SupportActionResult {
  if (actorRole !== "pemilik" && actorRole !== "dukungan") {
    return {
      ok: false,
      message: "Peran Anda tidak diizinkan memproses pengembalian dana.",
    };
  }

  const current = readAdminSnapshot();
  const targetOrder = current.orders.find((o) => o.orderId === orderId);
  if (!targetOrder) {
    return { ok: false, message: "Pesanan tidak ditemukan." };
  }

  const validation = validateRefundEligibility(targetOrder, selectedReason);
  if (!validation.eligible) {
    return { ok: false, message: validation.message };
  }

  const cleanedNote = reasonNote.trim();
  if (cleanedNote.length < 5) {
    return {
      ok: false,
      message:
        "Mohon isi catatan alasan verifikasi dukungan minimal 5 karakter sebelum memproses refund.",
    };
  }

  const nowIso = new Date().toISOString();
  const reasonLabel = REFUND_CASE_LABELS[selectedReason];
  const formattedReasonNote = `${reasonLabel} — ${cleanedNote}`;

  const updatedOrders = current.orders.map((ord) =>
    ord.orderId !== orderId
      ? ord
      : {
          ...ord,
          status: "dikembalikan" as const,
          accessGrantStatus: "berakhir" as const,
          activeCodeHint: null,
          refundProcessedBy: actorName,
          refundProcessedAtIso: nowIso,
          refundReasonNote: formattedReasonNote,
          supportNotes: [
            ...ord.supportNotes,
            `[${actorName}] Pengembalian dana ${ord.priceLabel} disetujui (${formattedReasonNote}). Kode akses dicabut.`,
          ],
        }
  );

  writeAdminState({
    ...current,
    orders: updatedOrders,
    auditLogs: [
      {
        id: `aud-${Date.now().toString(36)}`,
        actorRole,
        actorName,
        action: `Memproses pengembalian dana pesanan ${orderId} (${reasonLabel})`,
        target: orderId,
        createdAtIso: nowIso,
      },
      ...current.auditLogs,
    ].slice(0, 30),
  });

  return {
    ok: true,
    message: `Pengembalian dana ${targetOrder.priceLabel} untuk ${orderId} berhasil diproses oleh ${actorName}. Status pesanan berubah menjadi Dikembalikan dan akses keluarga dicabut.`,
  };
}

export function triggerExpiryReminderMock(
  recipientEmail: string,
  planName: string,
  actorName: string,
  actorRole: AdminRoleKey
): SupportActionResult {
  if (actorRole !== "pemilik" && actorRole !== "dukungan") {
    return {
      ok: false,
      message:
        "Peran Anda tidak diizinkan memicu pengingat email masa akses orang tua.",
    };
  }

  const nowIso = new Date().toISOString();
  const newLog: AdminMockEmailLog = {
    id: `eml-${Date.now().toString(36)}`,
    recipientEmail,
    kind: "pengingat_masa_akses",
    kindLabel: "Pengingat Masa Akses",
    subject: `Pengingat Tenang: Masa Akses Paket ${planName} Segera Berakhir`,
    previewText:
      "Masa akses keluarga akan berakhir dalam 3 hari. Perpanjangan bersifat sukarela tanpa tagihan otomatis.",
    deliveryStatus: "simulasi_lokal",
    sentAtIso: nowIso,
  };

  const current = readAdminSnapshot();
  writeAdminState({
    ...current,
    emailLogs: [newLog, ...current.emailLogs].slice(0, 40),
    auditLogs: [
      {
        id: `aud-${Date.now().toString(36)}`,
        actorRole,
        actorName,
        action: `Mengirim simulasi pengingat masa akses ke ${recipientEmail}`,
        target: recipientEmail,
        createdAtIso: nowIso,
      },
      ...current.auditLogs,
    ].slice(0, 30),
  });

  return {
    ok: true,
    message: `Pengingat masa akses (simulasi lokal) tercatat terkirim ke ${recipientEmail}.`,
  };
}
