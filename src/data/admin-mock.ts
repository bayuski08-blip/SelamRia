import type { OrderStatusKey } from "@/data/parent-area";

export type AdminRoleKey = "pemilik" | "editor_materi" | "dukungan";

export interface AdminUserProfile {
  id: string;
  name: string;
  email: string;
  role: AdminRoleKey;
  roleLabel: string;
  allowedSummary: string;
  forbiddenSummary: string;
}

export const SOLE_OWNER_USERNAME = "bayust";
export const SOLE_OWNER_EMAIL = "bayu.ski08@gmail.com";

export const ADMIN_ROLE_PROFILES: Record<AdminRoleKey, AdminUserProfile> = {
  pemilik: {
    id: "adm-pemilik-1",
    name: "Bayu",
    email: SOLE_OWNER_EMAIL,
    role: "pemilik",
    roleLabel: "Pemilik",
    allowedSummary:
      "Semua kemampuan: kelola materi, harga paket, pesanan, pengembalian dana, email otomatis, dan tim admin.",
    forbiddenSummary: "Tetap dilarang menyimpan atau meminta data pribadi anak.",
  },
  editor_materi: {
    id: "adm-editor-1",
    name: "Raka Wijaya",
    email: "editor@selamria.com",
    role: "editor_materi",
    roleLabel: "Editor materi",
    allowedSummary:
      "Mengelola urutan bab, soal Bantu, pilihan jawaban, slide Intip, media, dan narasi suara untuk tiap jenjang.",
    forbiddenSummary:
      "Dilarang melihat atau mengakses email orang tua, pesanan, maupun data pembeli.",
  },
  dukungan: {
    id: "adm-dukungan-1",
    name: "Sinta Lestari",
    email: "dukungan@selamria.com",
    role: "dukungan",
    roleLabel: "Dukungan",
    allowedSummary:
      "Mencari pesanan (6 status), cek akses keluarga, kirim ulang kode akses, proses pengembalian dana kasus berhak, dan pantau log email.",
    forbiddenSummary:
      "Dilarang mengubah harga paket ataupun isi bab, soal, dan media materi.",
  },
};

export interface AdminMockOrderRow {
  orderId: string;
  parentEmail: string;
  planId: "bulanan" | "semester" | "tahunan";
  planName: string;
  amountIdr: number;
  priceLabel: string;
  status: OrderStatusKey;
  paymentChannel: string;
  createdAtIso: string;
  accessGrantStatus: "aktif" | "berakhir" | "belum_aktif";
  accessEndsAtIso: string | null;
  activeCodeHint: string | null;
  eligibleRefundReason:
    | "pembayaran_ganda"
    | "akses_gagal_aktif"
    | null;
  refundProcessedBy?: string;
  refundProcessedAtIso?: string;
  refundReasonNote?: string;
  supportNotes: string[];
}

export const INITIAL_ADMIN_ORDERS: AdminMockOrderRow[] = [
  {
    orderId: "SLR-M9A101",
    parentEmail: "bunda.rina@contoh.id",
    planId: "semester",
    planName: "Semester",
    amountIdr: 129000,
    priceLabel: "Rp129.000",
    status: "lunas",
    paymentChannel: "QRIS",
    createdAtIso: "2026-12-20T09:15:00+07:00",
    accessGrantStatus: "aktif",
    accessEndsAtIso: "2027-06-18T09:15:00+07:00",
    activeCodeHint: "SLR-84••••",
    eligibleRefundReason: null,
    supportNotes: ["Pembayaran QRIS terverifikasi otomatis, kode akses terkirim."],
  },
  {
    orderId: "SLR-M9A102",
    parentEmail: "ayah.dimas@contoh.id",
    planId: "bulanan",
    planName: "Bulanan",
    amountIdr: 29000,
    priceLabel: "Rp29.000",
    status: "lunas",
    paymentChannel: "Virtual Account BCA",
    createdAtIso: "2026-12-21T14:20:00+07:00",
    accessGrantStatus: "aktif",
    accessEndsAtIso: "2027-01-20T14:20:00+07:00",
    activeCodeHint: "SLR-3K••••",
    eligibleRefundReason: "pembayaran_ganda",
    supportNotes: [
      "Terdeteksi transfer VA ganda pada jam yang sama (berhak pengembalian penuh).",
    ],
  },
  {
    orderId: "SLR-M9A103",
    parentEmail: "mama.sari@contoh.id",
    planId: "tahunan",
    planName: "Tahunan",
    amountIdr: 219000,
    priceLabel: "Rp219.000",
    status: "lunas",
    paymentChannel: "GoPay",
    createdAtIso: "2026-12-22T08:05:00+07:00",
    accessGrantStatus: "belum_aktif",
    accessEndsAtIso: null,
    activeCodeHint: null,
    eligibleRefundReason: "akses_gagal_aktif",
    supportNotes: [
      "Status lunas di Midtrans tetapi aktivasi gagal sinkron (berhak diaktifkan ulang atau dikembalikan penuh).",
    ],
  },
  {
    orderId: "SLR-M9A104",
    parentEmail: "wali.budi@contoh.id",
    planId: "bulanan",
    planName: "Bulanan",
    amountIdr: 29000,
    priceLabel: "Rp29.000",
    status: "menunggu",
    paymentChannel: "Virtual Account Mandiri",
    createdAtIso: "2026-12-22T19:40:00+07:00",
    accessGrantStatus: "belum_aktif",
    accessEndsAtIso: null,
    activeCodeHint: null,
    eligibleRefundReason: null,
    supportNotes: ["Menunggu penyelesaian pembayaran sebelum batas waktu 24 jam."],
  },
  {
    orderId: "SLR-M9A105",
    parentEmail: "ibu.tika@contoh.id",
    planId: "semester",
    planName: "Semester",
    amountIdr: 129000,
    priceLabel: "Rp129.000",
    status: "kedaluwarsa",
    paymentChannel: "QRIS",
    createdAtIso: "2026-12-18T11:10:00+07:00",
    accessGrantStatus: "belum_aktif",
    accessEndsAtIso: null,
    activeCodeHint: null,
    eligibleRefundReason: null,
    supportNotes: ["Batas waktu QRIS lewat; orang tua disarankan buat pesanan baru."],
  },
  {
    orderId: "SLR-M9A106",
    parentEmail: "ayah.fajar@contoh.id",
    planId: "bulanan",
    planName: "Bulanan",
    amountIdr: 29000,
    priceLabel: "Rp29.000",
    status: "gagal",
    paymentChannel: "GoPay",
    createdAtIso: "2026-12-19T16:00:00+07:00",
    accessGrantStatus: "belum_aktif",
    accessEndsAtIso: null,
    activeCodeHint: null,
    eligibleRefundReason: null,
    supportNotes: ["Saldo tidak mencukupi saat konfirmasi pembayaran."],
  },
];

export type AdminEmailKind =
  | "konfirmasi"
  | "kode_akses"
  | "kirim_ulang_kode"
  | "pengingat_masa_akses";

export interface AdminMockEmailLog {
  id: string;
  recipientEmail: string;
  kind: AdminEmailKind;
  kindLabel: string;
  subject: string;
  previewText: string;
  deliveryStatus: "terkirim" | "simulasi_lokal";
  sentAtIso: string;
}

export const INITIAL_ADMIN_EMAIL_LOGS: AdminMockEmailLog[] = [
  {
    id: "eml-101",
    recipientEmail: "bunda.rina@contoh.id",
    kind: "konfirmasi",
    kindLabel: "Konfirmasi Pembelian",
    subject: "Konfirmasi & Kode Akses SelamRia (SLR-M9A101)",
    previewText: "Pesanan Paket Semester Lunas, akses aktif hingga 18 Jun 2027.",
    deliveryStatus: "terkirim",
    sentAtIso: "2026-12-20T09:16:00+07:00",
  },
  {
    id: "eml-102",
    recipientEmail: "ayah.dimas@contoh.id",
    kind: "kode_akses",
    kindLabel: "Kode Akses Keluarga",
    subject: "Kode Akses Keluarga SelamRia Anda",
    previewText: "Kode akses SLR-3K•••• siap dipakai masuk di perangkat baru.",
    deliveryStatus: "terkirim",
    sentAtIso: "2026-12-21T14:21:00+07:00",
  },
  {
    id: "eml-103",
    recipientEmail: "mama.linda@contoh.id",
    kind: "pengingat_masa_akses",
    kindLabel: "Pengingat Masa Akses",
    subject: "Pengingat Tenang: Masa Akses Keluarga SelamRia Berakhir 3 Hari Lagi",
    previewText:
      "Masa akses Paket Bulanan berakhir 26 Des 2026. Tidak ada perpanjangan otomatis diam-diam.",
    deliveryStatus: "terkirim",
    sentAtIso: "2026-12-23T08:00:00+07:00",
  },
  {
    id: "eml-104",
    recipientEmail: "bunda.rina@contoh.id",
    kind: "kirim_ulang_kode",
    kindLabel: "Kirim Ulang Kode Akses",
    subject: "Kode Akses Baru SelamRia untuk Perangkat Keluarga",
    previewText: "Kode baru diterbitkan; kode sebelumnya otomatis dinonaktifkan.",
    deliveryStatus: "terkirim",
    sentAtIso: "2026-12-22T10:45:00+07:00",
  },
];

export interface AdminNavItem {
  id: "beranda" | "materi" | "pesanan" | "akses" | "email" | "paket" | "akun";
  href: string;
  label: string;
  description: string;
  allowedRoles: AdminRoleKey[];
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    id: "beranda",
    href: "/admin",
    label: "Ringkasan Tim",
    description: "Beranda kerja & pembagian peran",
    allowedRoles: ["pemilik", "editor_materi", "dukungan"],
  },
  {
    id: "materi",
    href: "/admin/materi",
    label: "Kelola Bab & Soal",
    description: "Urutan bab, soal Bantu, media & narasi",
    allowedRoles: ["pemilik", "editor_materi"],
  },
  {
    id: "pesanan",
    href: "/admin/pesanan",
    label: "Pesanan & Akses",
    description: "Cari pesanan, kirim kode & pengembalian dana",
    allowedRoles: ["pemilik", "dukungan"],
  },
  {
    id: "akses",
    href: "/admin/akses",
    label: "Akses Orang Tua",
    description: "Kelola akses keluarga, perpanjangan, kode & cabut akses",
    allowedRoles: ["pemilik"],
  },
  {
    id: "email",
    href: "/admin/email",
    label: "Email Otomatis",
    description: "Konfirmasi, kode akses & pengingat masa akses",
    allowedRoles: ["pemilik", "dukungan"],
  },
  {
    id: "paket",
    href: "/admin/paket",
    label: "Harga & Paket",
    description: "Atur harga paket keluarga (khusus Pemilik)",
    allowedRoles: ["pemilik"],
  },
  {
    id: "akun",
    href: "/admin/akun",
    label: "Tim Admin",
    description: "Kelola akun Editor Materi, Dukungan & Pemilik tunggal",
    allowedRoles: ["pemilik"],
  },
];

export function getDefaultAdminRouteForRole(role: AdminRoleKey): string {
  if (role === "editor_materi") return "/admin/materi";
  if (role === "dukungan") return "/admin/pesanan";
  return "/admin";
}

export function canAdminRoleAccess(
  role: AdminRoleKey,
  section: AdminNavItem["id"]
): boolean {
  const item = ADMIN_NAV_ITEMS.find((n) => n.id === section);
  if (!item) return false;
  return item.allowedRoles.includes(role);
}
