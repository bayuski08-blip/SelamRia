export interface AdultGateQuestion {
  id: string;
  prompt: string;
  answer: number;
  helperLabel: string;
}

export const ADULT_GATE_QUESTIONS: AdultGateQuestion[] = [
  {
    id: "mul-7x8",
    prompt: "Berapa hasil dari 7 × 8 ?",
    answer: 56,
    helperLabel: "Pertanyaan perkalian untuk memastikan hanya orang tua yang masuk.",
  },
  {
    id: "mul-9x6",
    prompt: "Berapa hasil dari 9 × 6 ?",
    answer: 54,
    helperLabel: "Ketik hasil perkalian dalam angka untuk membuka Area Orang Tua.",
  },
  {
    id: "mul-8x9",
    prompt: "Berapa hasil dari 8 × 9 ?",
    answer: 72,
    helperLabel: "Tantangan ini dirancang agar tidak terbuka oleh anak usia 3–6 tahun.",
  },
  {
    id: "mul-12x4",
    prompt: "Berapa hasil dari 12 × 4 ?",
    answer: 48,
    helperLabel: "Hitung pelan dan masukkan angka jawabannya di bawah.",
  },
  {
    id: "mix-6x7-plus-5",
    prompt: "Berapa hasil dari (6 × 7) + 5 ?",
    answer: 47,
    helperLabel: "Selesaikan perkalian lebih dulu, lalu tambahkan 5.",
  },
];

export interface ParentPlanPackage {
  id: "coba" | "bulanan" | "semester" | "tahunan";
  name: string;
  durationLabel: string;
  durationDays: number;
  priceIdr: number;
  priceLabel: string;
  coverageLabel: string;
  badgeText?: string;
  highlights: string[];
  isFreeTrial: boolean;
}

export const PARENT_PLANS: ParentPlanPackage[] = [
  {
    id: "coba",
    name: "Coba",
    durationLabel: "1 bab lengkap (tanpa batas hari)",
    durationDays: 0,
    priceIdr: 0,
    priceLabel: "Rp0",
    coverageLabel: "Selalu tersedia · 1 bab Coba Gratis per jenjang",
    badgeText: "Coba Dulu",
    highlights: [
      "Lengkap: Intip, Utak-atik, Bantu (6 soal), dan Jurnal",
      "Tanpa kartu kredit & tanpa daftar data anak",
      "Cocok untuk mencoba ketenangan dan suara pemandu Duma",
    ],
    isFreeTrial: true,
  },
  {
    id: "bulanan",
    name: "Bulanan",
    durationLabel: "30 hari akses keluarga",
    durationDays: 30,
    priceIdr: 29000,
    priceLabel: "Rp29.000",
    coverageLabel: "Semua 27 bab (PAUD, TK A, TK B)",
    highlights: [
      "Membuka penuh Pantai Dangkal, Taman Karang, dan Laut Biru",
      "Termasuk kode akses untuk dipakai di perangkat lain keluarga",
      "Lembar aktivitas cetak tanpa batas selama masa aktif",
    ],
    isFreeTrial: false,
  },
  {
    id: "semester",
    name: "Semester",
    durationLabel: "180 hari akses keluarga",
    durationDays: 180,
    priceIdr: 129000,
    priceLabel: "Rp129.000",
    coverageLabel: "Semua 27 bab (PAUD, TK A, TK B)",
    badgeText: "Populer Keluarga",
    highlights: [
      "Pendampingan tenang 6 bulan penuh tanpa tagihan bulanan",
      "Hemat dibanding perpanjangan bulanan berturut-turut",
      "Satu akses keluarga + kode akses lintas perangkat",
    ],
    isFreeTrial: false,
  },
  {
    id: "tahunan",
    name: "Tahunan",
    durationLabel: "365 hari akses keluarga",
    durationDays: 365,
    priceIdr: 219000,
    priceLabel: "Rp219.000",
    coverageLabel: "Semua 27 bab (PAUD, TK A, TK B)",
    badgeText: "Paling Hemat",
    highlights: [
      "Akses penuh satu tahun penuh untuk seluruh jenjang 3–6 tahun",
      "Semua pembaruan lembar aktivitas cetak & konten bab",
      "Tanpa perpanjangan otomatis diam-diam",
    ],
    isFreeTrial: false,
  },
];

export const PURCHASE_POLICY_RULES = {
  version: "2026-01",
  headline: "Aturan Pembelian & Pengembalian Dana (Wajib Dibaca Sebelum Membayar)",
  summary:
    "Tidak ada pengembalian dana bila pembeli berubah pikiran. Karena itu paket Coba gratis (Rp0) selalu tersedia agar Ayah & Bunda bisa memastikan SelamRia cocok untuk anak terlebih dahulu.",
  guaranteedFullRefundCases: [
    "Pembayaran ganda (terbayar lebih dari sekali untuk pesanan/masa aktif yang sama) dikembalikan penuh 100%.",
    "Akses yang gagal aktif setelah status pembayaran Lunas dan tidak dapat kami aktifkan dikembalikan penuh 100%.",
  ],
};

export type OrderStatusKey =
  | "menunggu"
  | "lunas"
  | "gagal"
  | "kedaluwarsa"
  | "dibatalkan"
  | "dikembalikan";

export interface OrderStatusPresentation {
  key: OrderStatusKey;
  label: string;
  shortMeaning: string;
  nextStepText: string;
  badgeBg: string;
  badgeText: string;
  borderColor: string;
  panelBg: string;
}

export const ORDER_STATUS_PRESENTATIONS: Record<
  OrderStatusKey,
  OrderStatusPresentation
> = {
  menunggu: {
    key: "menunggu",
    label: "Menunggu",
    shortMeaning: "Belum dibayar",
    nextStepText:
      "Selesaikan pembayaran sebelum batas waktu pembayaran berakhir. Catatan: ini hanya batas waktu bayar, bukan batas waktu bermain anak.",
    badgeBg: "#FDE7C6",
    badgeText: "#3A2000",
    borderColor: "#F2A03D",
    panelBg: "#FFF9EE",
  },
  lunas: {
    key: "lunas",
    label: "Lunas",
    shortMeaning: "Pembayaran diterima",
    nextStepText:
      "Semua 27 bab aktif untuk keluarga! Kode akses tampil di layar ini dan salinannya dikirim ke email orang tua.",
    badgeBg: "#D7F5EA",
    badgeText: "#0E4A36",
    borderColor: "#2BA699",
    panelBg: "#ECFCF6",
  },
  gagal: {
    key: "gagal",
    label: "Gagal",
    shortMeaning: "Pembayaran ditolak",
    nextStepText:
      "Pembayaran belum berhasil diproses (misalnya saldo kurang atau koneksi terputus). Ayah & Bunda boleh mencoba membayar lagi dengan metode yang tersedia.",
    badgeBg: "#FFE3DC",
    badgeText: "#7C2412",
    borderColor: "#E87A61",
    panelBg: "#FFF4F1",
  },
  kedaluwarsa: {
    key: "kedaluwarsa",
    label: "Kedaluwarsa",
    shortMeaning: "Batas waktu bayar habis",
    nextStepText:
      "Waktu pembayaran pesanan ini sudah lewat dan pesanan otomatis ditutup. Silakan buat pesanan baru bila masih ingin berlangganan.",
    badgeBg: "#E9EFF4",
    badgeText: "#334E60",
    borderColor: "#9DB6C8",
    panelBg: "#F5F8FA",
  },
  dibatalkan: {
    key: "dibatalkan",
    label: "Dibatalkan",
    shortMeaning: "Pesanan dibatalkan",
    nextStepText:
      "Pesanan dibatalkan sebelum pembayaran selesai sehingga tidak ada tagihan yang ditarik. Jika butuh bantuan, hubungi halo@selamria.com.",
    badgeBg: "#E4F1F8",
    badgeText: "#0E2F44",
    borderColor: "#8DB9D0",
    panelBg: "#F2F8FB",
  },
  dikembalikan: {
    key: "dikembalikan",
    label: "Dikembalikan",
    shortMeaning: "Dana sudah kembali",
    nextStepText:
      "Dana pembayaran ganda atau gagal aktivasi telah dikembalikan penuh, dan status akses keluarga mengikuti catatan terbaru.",
    badgeBg: "#EFE0FB",
    badgeText: "#4A236B",
    borderColor: "#9D65C9",
    panelBg: "#FAF5FF",
  },
};

export const ORDER_STATUS_LIST: OrderStatusPresentation[] = Object.values(
  ORDER_STATUS_PRESENTATIONS
);
