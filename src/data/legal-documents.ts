export type LegalDocSlug = "privasi" | "syarat" | "pembayaran" | "kontak";

export interface LegalDocumentSection {
  heading: string;
  body: string;
  bullets?: string[];
}

export interface LegalDocumentItem {
  id: string;
  slug: LegalDocSlug;
  title: string;
  shortTitle: string;
  version: string;
  effectiveDateIso: string;
  effectiveDateLabel: string;
  summary: string;
  sections: LegalDocumentSection[];
  disclaimerNote?: string;
}

export const CURRENT_LEGAL_VERSION = "v2.0";
export const CURRENT_LEGAL_EFFECTIVE_DATE = "23 Desember 2026";

export const LEGAL_DOCUMENTS: LegalDocumentItem[] = [
  {
    id: "legal-privasi-v2",
    slug: "privasi",
    title: "Kebijakan Privasi & Perlindungan Data Anak",
    shortTitle: "Kebijakan Privasi",
    version: CURRENT_LEGAL_VERSION,
    effectiveDateIso: "2026-12-23T00:00:00+07:00",
    effectiveDateLabel: CURRENT_LEGAL_EFFECTIVE_DATE,
    summary:
      "SelamRia dirancang dengan prinsip nol data pribadi anak: hanya email orang tua yang dicatat untuk pengiriman kode akses dan tanda terima pembayaran.",
    sections: [
      {
        heading: "1. Data yang Tidak Pernah Kami Minta",
        body: "Area anak SelamRia dapat dimainkan tanpa akun anak. Kami tidak pernah meminta, mengumpulkan, atau menyimpan:",
        bullets: [
          "Nama lengkap atau nama panggilan asli anak.",
          "Tanggal lahir, umur pasti, atau jenis kelamin anak.",
          "Foto wajah, rekaman suara anak, atau lokasi perangkat.",
          "Profil perilaku anak untuk iklan atau pelacakan lintas situs.",
        ],
      },
      {
        heading: "2. Data Minimal untuk Orang Tua",
        body: "Saat orang tua membeli paket berbayar melalui Gerbang Orang Tua, kami hanya menyimpan alamat email orang tua, catatan persetujuan dokumen legal berversi, status pesanan Midtrans, dan kode akses keluarga teracak (hash).",
      },
      {
        heading: "3. Kepatuhan UU 27/2022 & PP 17/2025",
        body: "Pengelolaan data di SelamRia disusun mengikuti prinsip kehati-hatian Undang-Undang Perlindungan Data Pribadi (UU No. 27 Tahun 2022) dan perlindungan anak di ruang digital (PP No. 17 Tahun 2025), termasuk persetujuan eksplisit orang tua sebelum transaksi.",
      },
    ],
    disclaimerNote:
      "Catatan: Ringkasan kepatuhan di halaman ini bersifat informatif untuk keluarga dan bukan merupakan nasihat hukum resmi.",
  },
  {
    id: "legal-syarat-v2",
    slug: "syarat",
    title: "Syarat & Ketentuan Penggunaan SelamRia",
    shortTitle: "Syarat & Ketentuan",
    version: CURRENT_LEGAL_VERSION,
    effectiveDateIso: "2026-12-23T00:00:00+07:00",
    effectiveDateLabel: CURRENT_LEGAL_EFFECTIVE_DATE,
    summary:
      "Aturan penggunaan akses keluarga, durasi paket belajar tanpa perpanjangan otomatis, serta hak penggunaan lembar aktivitas cetak.",
    sections: [
      {
        heading: "1. Cakupan Akses Keluarga",
        body: "Setiap paket berbayar membuka seluruh bab berstatus terbit pada jenjang PAUD, TK A, dan TK B serta seluruh lembar aktivitas cetak untuk dipakai oleh keluarga pada perangkat milik sendiri.",
      },
      {
        heading: "2. Masa Aktif & Tanpa Tagihan Otomatis",
        body: "Masa berlaku mengikuti paket yang dipilih: Bulanan (30 hari), Semester (180 hari), atau Tahunan (365 hari). SelamRia tidak melakukan perpanjangan otomatis atau penagihan diam-diam setelah masa aktif habis.",
        bullets: [
          "Pengingat dikirim ke email orang tua menjelang masa aktif berakhir (H-7 dan H-1) serta saat berakhir.",
          "Bila masa aktif berakhir, bab Coba Gratis tetap dapat dimainkan dengan ramah.",
        ],
      },
      {
        heading: "3. Penggunaan Wajar & Larangan Distribusi Ulang",
        body: "Materi audio, cerita, soal Bantu, dan ilustrasi SelamRia disediakan untuk kegiatan belajar anak di rumah atau bersama pendamping, dan tidak boleh diperjualbelikan ulang.",
      },
    ],
  },
  {
    id: "legal-pembayaran-v2",
    slug: "pembayaran",
    title: "Aturan Pembayaran & Pengembalian Dana",
    shortTitle: "Aturan Pembayaran & Pengembalian",
    version: CURRENT_LEGAL_VERSION,
    effectiveDateIso: "2026-12-23T00:00:00+07:00",
    effectiveDateLabel: CURRENT_LEGAL_EFFECTIVE_DATE,
    summary:
      "Harga paket final dan ketentuan pengembalian dana yang jujur serta jelas sebelum pembayaran diproses oleh Midtrans.",
    sections: [
      {
        heading: "1. Harga Final Paket Keluarga",
        body: "Harga resmi yang ditampilkan konsisten di seluruh halaman SelamRia:",
        bullets: [
          "Coba Gratis: Rp0 (bab pembuka PAUD, TK A, TK B).",
          "Paket Bulanan (30 hari): Rp29.000.",
          "Paket Semester (180 hari): Rp129.000.",
          "Paket Tahunan (365 hari): Rp219.000.",
        ],
      },
      {
        heading: "2. Kebijakan Pengembalian Dana",
        body: "Tidak ada pengembalian dana apabila pembeli berubah pikiran setelah pembayaran berhasil diproses. Pengembalian dana penuh (100%) tetap kami proses hanya apabila terjadi:",
        bullets: [
          "Pembayaran ganda (tertagih lebih dari satu kali untuk pesanan yang sama).",
          "Akses keluarga gagal aktif meskipun pembayaran sudah berstatus Lunas dan telah diverifikasi tim Dukungan.",
        ],
      },
      {
        heading: "3. Status Pesanan Resmi",
        body: "Semua transaksi memakai 6 status jelas mengikuti konfirmasi Midtrans: Menunggu, Lunas, Gagal, Kedaluwarsa, Dibatalkan, atau Dikembalikan.",
      },
    ],
  },
  {
    id: "legal-kontak-v2",
    slug: "kontak",
    title: "Kontak & Bantuan Orang Tua",
    shortTitle: "Kontak & Bantuan",
    version: CURRENT_LEGAL_VERSION,
    effectiveDateIso: "2026-12-23T00:00:00+07:00",
    effectiveDateLabel: CURRENT_LEGAL_EFFECTIVE_DATE,
    summary:
      "Saluran bantuan resmi untuk kendala kode akses, aktivasi perangkat baru, atau pengajuan verifikasi pembayaran ganda.",
    sections: [
      {
        heading: "1. Email Dukungan Keluarga",
        body: "Tim Dukungan SelamRia dapat dihubungi melalui halo@selamria.com dengan mencantumkan nomor pesanan (SLR-...) serta email orang tua yang digunakan saat checkout.",
      },
      {
        heading: "2. Kirim Ulang Kode Akses Mandiri",
        body: "Apabila kode akses tidak ditemukan di kotak masuk atau berpindah perangkat, orang tua dapat memakai fitur Kirim Ulang Kode di halaman Status Pesanan atau Masuk Perangkat Baru (/orang-tua/masuk).",
      },
      {
        heading: "3. Permintaan Penghapusan Data Email Orang Tua",
        body: "Orang tua berhak meminta penghapusan email dan riwayat pesanan kapan saja dengan mengirim permintaan dari email terdaftar ke halo@selamria.com.",
      },
    ],
  },
];

export function getLegalDocumentBySlug(slug: string): LegalDocumentItem | undefined {
  return LEGAL_DOCUMENTS.find((doc) => doc.slug === slug);
}
