# PRD — Project Requirements Document

**SelamRia** · Aplikasi web belajar anak berbahasa Indonesia bertema laut

Nama produk: **SelamRia** **[Tetap]**. Domain: **selamria.com** **[Tetap]** (akan dibeli oleh pemilik produk).

> Tanda dalam dokumen: **[Tetap]** = sudah diputuskan user, **[Asumsi]** = usulan yang bisa diubah, **[Putuskan]** = harus dijawab user sebelum diubah atau dipastikan.

## 1. Overview

**Masalah.** Anak usia 3–6 tahun belum lancar membaca, padahal banyak aplikasi belajar bergantung pada teks, iklan, dan tekanan seperti skor, nyawa, dan batas waktu. Orang tua juga khawatir soal keamanan dan privasi data anak.

**Tujuan.** SelamRia adalah aplikasi web belajar yang tenang, aman, dan sepenuhnya berbahasa Indonesia **[Tetap]**.
- Anak "menyelam" bersama **Duma**, maskot dugong, mengenal hewan dan hal-hal di laut lewat gambar dan suara, lalu membantu hewan laut menyelesaikan tugas kecil.
- Pengguna: anak PAUD, TK A, dan TK B (3–6 tahun), serta orang tua mereka **[Tetap]**.
- Orang tua membeli satu akses keluarga untuk membuka semua bab.

**Prinsip produk yang tidak boleh dilanggar [Tetap]:**
- Semua instruksi **bersuara**, karena anak belum lancar membaca.
- **Tanpa** iklan, obrolan, batas waktu, nyawa, atau hukuman.
- Desain, karakter, teks, dan ilustrasi **orisinal**, bukan tiruan karakter atau merek lain.
- Data yang disimpan hanya milik orang tua. Tidak ada data pribadi anak yang dikumpulkan.

**Ukuran keberhasilan (usulan [Asumsi]):**
- Banyak keluarga menyelesaikan 1 bab Coba gratis sampai Jurnal.
- Persentase keluarga yang melanjutkan ke paket berbayar.
- Anak bisa memakai aplikasi tanpa bantuan membaca dari orang tua.

## 2. Requirements

**Persyaratan produk**
- Alur tiap bab terdiri dari empat bagian **[Tetap]**:
  - **Intip**: pengenalan materi.
  - **Utak-atik**: eksplorasi bebas tanpa benar atau salah.
  - **Bantu**: 6 soal.
  - **Jurnal**: hasil belajar yang menyenangkan.
- Tiga jenjang kurikulum: **Pantai Dangkal** (PAUD), **Taman Karang** (TK A), **Laut Biru** (TK B).
- Setiap instruksi, soal, dan tombol penting punya suara pemandu dan ikon. Tidak ada langkah yang hanya bisa dipahami lewat teks.
- Umpan balik selalu positif. Jawaban belum tepat dibalas ajakan mencoba lagi dengan lembut, tanpa suara atau animasi "gagal", tanpa pengurangan poin.
- Navigasi anak sederhana: tombol besar, sedikit pilihan per layar, tanpa tautan keluar.
- Bisa dipakai di tablet dan ponsel, dengan layar sentuh sebagai prioritas.

**Arah desain visual [Tetap]**

*Konsep.* Seluruh aplikasi adalah satu pemandangan laut utuh. Menggulir ke bawah berarti menyelam makin dalam, jadi anak merasa masuk ke dunia laut, bukan membuka menu. Tidak memakai gaya dashboard, latar putih, deretan kartu kotak, atau ikon garis.

*Latar dan kedalaman.*
- Permukaan: toska cerah `#5FD9D0`, dengan sinar matahari menembus air.
- Tengah: biru laguna `#1C9DB8`.
- Dalam: biru laut `#0F5C8C`, tetap hangat dan tidak menyeramkan.
- Tiga lapis kedalaman: siluet karang jauh, rumput laut, dan karang besar di depan.
- Gelembung dan ikan kecil bergerak pelan.

*Gaya gambar.* Ilustrasi seperti mainan tanah liat: bervolume, sudut membulat, tekstur halus, bayangan lembut. Semua gambar orisinal dan satu gaya. Tanpa emoji dan tanpa tokoh yang sudah dikenal.

*Maskot Duma.* Dugong abu-abu kebiruan dengan moncong lebar, sirip bulat, ekor bercabang, dan syal koral. Tidak boleh terlihat seperti paus, penguin, atau lumba-lumba. Duma berenang di samping jalur dan menunjuk tempat berikutnya.

*Layar 1 — Pilih kelas.* Tiga tempat berbeda di sepanjang jalur arus yang berkelok, bukan kartu berjajar. Tiap tempat memenuhi sebagian besar lebar layar HP, punya bentuk dan warna sendiri, dan seluruh gambarnya bisa diketuk. Nama kelas ditulis besar pada papan kayu apung.

| Kelas | Usia | Jenjang | Tempat |
| --- | --- | --- | --- |
| PAUD | 3–4 tahun | Pantai Dangkal | Laguna dangkal dengan rumah kerang raksasa yang terbuka |
| TK A | 4–5 tahun | Taman Karang | Taman karang warna-warni dengan gerbang karang |
| TK B | 5–6 tahun | Laut Biru | Kapal selam kuning kunyit di dekat gua bercahaya |

*Layar 2 — Halaman kelas.* Enam bab menjadi enam hewan laut berbeda di habitatnya, tersambung arus gelembung. Bab yang selesai membuat hewannya menyala dan karang di sekitarnya mekar. Tidak ada daftar status kecil. Pilihan enam hewan per kelas: **[Putuskan]**.

*Layar 3 — Halaman bab.* Empat benda besar yang bisa diketuk: **Intip** = teropong, **Utak-atik** = peti mainan, **Bantu** = jaring penolong, **Jurnal** = buku kerang.

*Huruf dan tombol.*
- Judul memakai Baloo 2 tebal, teks memakai Nunito.
- Teks sangat sedikit, dan setiap instruksi punya tombol suara.
- Area ketuk minimal 64 px.
- Kontras teks minimal 4,5:1. Karena latar toska terang, teks selalu diletakkan di papan atau panel dengan kontras cukup, tidak langsung di atas air.

*Gerak.* Benda mengapung pelan dan memantul saat diketuk. Semua gerak dikurangi atau dimatikan bila pengguna memakai pengaturan "kurangi gerakan".

*Ukuran layar.* Setiap layar dirancang untuk HP (lebar 390 px) dan desktop (lebar 1440 px). Prioritas tetap layar sentuh.

**Persyaratan akses dan pembayaran [Tetap]**

| Paket | Lama | Harga | Keterangan |
| --- | --- | --- | --- |
| Coba | 1 bab lengkap (Intip, Utak-atik, Bantu, Jurnal) | Rp0 | Selalu tersedia |
| Bulanan | 30 hari | Rp29.000 | Semua bab |
| Semester | 180 hari | Rp129.000 | Setara ± Rp21.500/bulan |
| Tahunan | 365 hari | Rp219.000 | Setara ± Rp18.250/bulan |

- Pembayaran memakai **Midtrans**.
- **Tidak ada pengembalian dana** bila pembeli berubah pikiran. Karena itu bab Coba gratis wajib ada, dan aturan ini ditampilkan jelas **sebelum** orang tua membayar.
- Pembayaran ganda dan akses yang gagal aktif **dikembalikan penuh**.

**Persyaratan privasi dan hukum**
- Data anak tergolong data pribadi spesifik menurut UU 27/2022 dan perlu persetujuan orang tua atau wali.
- PP 17/2025 (PP Tunas) mencakup layanan yang dirancang untuk anak, dengan batas usia terendah 3 tahun. Aturannya meliputi:
  - persetujuan orang tua sebelum pemakaian,
  - privasi tinggi sejak awal,
  - penilaian dampak data,
  - larangan pembuatan profil anak secara bawaan.
- Masa penyesuaian sampai sekitar 27 Maret 2027.
- Midtrans hanya memproses data pembayaran orang tua.
- Ringkasan ini bukan nasihat hukum. Ahli hukum perlu memastikan kewajiban penilaian mandiri, petugas pelindungan data, pendaftaran PSE, dan bentuk persetujuan yang sah sebelum produk dijual.

**Status pesanan [Tetap]**

| Status | Artinya | Yang dilihat orang tua |
| --- | --- | --- |
| Menunggu | Belum dibayar | Cara bayar dan batas waktu pembayaran (ini batas waktu bayar, bukan batas waktu bermain anak) |
| Lunas | Pembayaran diterima | Kode akses muncul di layar dan dikirim ke email |
| Gagal | Pembayaran ditolak | Boleh dicoba lagi |
| Kedaluwarsa | Batas waktu bayar habis | Perlu membuat pesanan baru |
| Dibatalkan | Pesanan dibatalkan | Penjelasan dan bantuan |
| Dikembalikan | Dana sudah kembali | Status akses ditampilkan |

**Peran admin [Tetap]**

| Peran | Boleh | Tidak boleh |
| --- | --- | --- |
| Pemilik | Semua kemampuan | — |
| Editor materi | Mengelola bab, soal, dan media | Melihat data pembeli |
| Dukungan | Melihat dan menangani pesanan dan akses | Mengubah harga atau materi |

**Isi kurikulum dan jenis soal [Tetap]**

Tiap jenjang punya **6 bab**, dan tiap bab punya **6 soal** di bagian Bantu (total 18 bab). Satu bab di antaranya dijadikan bab Coba gratis.

| Jenjang | Jenis soal |
| --- | --- |
| Pantai Dangkal (PAUD) | Pilih gambar; ketuk sambil menghitung |
| Taman Karang (TK A) | Pilih jawaban; urutkan dari kecil ke besar atau sebaliknya |
| Laut Biru (TK B) | Pilih jawaban; ambil sejumlah benda; susun suku kata |

- Soal "susun suku kata" tetap bersuara: tiap suku kata dibacakan saat disentuh, jadi anak tidak perlu membaca sendiri.
- Semua jenis soal mengikuti aturan umpan balik positif, tanpa nyawa, batas waktu, atau hukuman.

**Dihapus [Tetap]:** fitur "Batas waktu bermain" (F11) tidak dibuat, karena bertentangan dengan aturan tanpa batas waktu.

## 3. Core Features

Fitur disusun mengikuti draft awal (F1–F12, tanpa F11).

**Fase 1 — Inti (P0)**
- **F1. Beranda.** Layar sambutan dengan Duma, tombol besar "Mulai menyelam", dan sapaan bersuara.
- **F2. Peta penyelaman.** Satu pemandangan laut yang makin dalam saat digulir, dengan tiga tempat (laguna, taman karang, kapal selam) di sepanjang jalur arus. Halaman tiap kelas menampilkan enam bab sebagai enam hewan laut di habitatnya. Bab yang belum dibuka terlihat jelas, tanpa tekanan.
- **F3. Halaman bab.** Pintu masuk satu bab berupa empat benda besar (teropong, peti mainan, jaring penolong, buku kerang). Bagian yang sudah dilalui ditandai lewat benda yang menyala, bukan daftar status.
- **F4. Intip.** Pengenalan materi lewat gambar bergerak ringan dan narasi suara.
- **F5. Utak-atik.** Eksplorasi bebas: anak menyentuh, menggeser, dan mengelompokkan benda atau hewan, tanpa penilaian.
- **F6. Bantu.** 6 soal per bab, yaitu anak membantu hewan laut menyelesaikan tugas kecil. Tanpa nyawa, tanpa batas waktu, tanpa hukuman. Soal dibacakan dan bisa diulang dengan satu sentuhan.
- **F7. Jurnal.** Halaman hasil berupa stiker, gambar hewan yang sudah dikenal, dan pujian Duma. Tidak ada skor yang membandingkan anak dengan anak lain.
- **F8. Suara.** Narasi dan efek suara orisinal untuk semua instruksi, dengan tombol "dengar lagi" di setiap layar.
- **F9. Gerbang orang tua.** Area khusus orang tua (pembelian, kode akses, pengaturan). Dibuka lewat tantangan yang sulit dijawab anak 3–6 tahun, tanpa mengumpulkan data anak.

**Fase 2 — Pendukung (P1)**
- **F10. Profil anak.** Pilihan jenjang dan avatar hewan, tanpa nama asli, tanggal lahir, atau foto. Tidak ada pembuatan profil perilaku anak.

**Fase 3 — Tambahan (P2)**
- **F12. Lembar aktivitas cetak.** Lembar mewarnai dan aktivitas untuk dicetak orang tua, diakses dari area orang tua.

**Pendukung bisnis dan operasional**
- **Akun, paket, dan pembayaran.** Daftar dan masuk untuk orang tua, pembelian lewat Midtrans, status pesanan, dan kode akses.
- **Admin.** Tiga peran: Pemilik (semua kemampuan), Editor materi (bab, soal, media, tanpa data pembeli), dan Dukungan (pesanan dan akses, tanpa mengubah harga atau materi). Pengembalian dana hanya untuk kasus yang berhak (pembayaran ganda atau akses gagal aktif).
- **Email otomatis** hanya ke email orang tua: konfirmasi pembelian, kode akses, dan pengingat masa akses.

## 4. User Flow

**Coba gratis**
1. Orang tua membuka SelamRia (selamria.com), dan Duma menyapa dengan suara.
2. Orang tua memilih jenjang untuk anaknya (PAUD, TK A, atau TK B).
3. Anak memainkan 1 bab Coba: Intip → Utak-atik → Bantu → Jurnal.
4. Setelah Jurnal, Duma mengajak orang tua melihat paket lewat gerbang orang tua.

**Belajar satu bab**
1. Anak membuka Peta penyelaman dan menyentuh bab.
2. **Intip**: anak melihat dan mendengar pengenalan materi.
3. **Utak-atik**: anak bebas bereksplorasi tanpa penilaian.
4. **Bantu**: 6 soal bersuara. Jawaban belum tepat dibalas ajakan mencoba lagi dengan lembut.
5. **Jurnal**: anak menerima stiker dan pujian dari Duma, lalu kembali ke peta.

**Membeli (orang tua)**
1. Orang tua melewati gerbang orang tua.
2. Orang tua memilih paket (Bulanan, Semester, atau Tahunan) dan membaca aturan "tidak ada pengembalian bila berubah pikiran", lengkap dengan aturan pembayaran ganda dan akses gagal aktif.
3. Orang tua mengisi email dan membayar lewat Midtrans.
4. Setelah pembayaran terkonfirmasi, semua bab terbuka dan kode akses dikirim ke email orang tua.

**Masuk di perangkat baru**
1. Orang tua membuka area orang tua.
2. Orang tua memasukkan email yang terdaftar dan **kode akses** yang pernah dikirim ke email itu **[Tetap]**. Tidak ada tautan masuk, dan tidak ada data anak yang diminta.
3. Akses keluarga aktif di perangkat baru tanpa data anak diminta.

**Kode akses hilang**
1. Orang tua meminta kirim ulang di area orang tua.
2. Sistem mengirim kode ke email orang tua yang terdaftar. Tidak ada pertanyaan tentang anak.

## 5. Architecture

Aplikasi web satu kode untuk anak dan orang tua. Area anak tidak butuh login pribadi, area orang tua dilindungi gerbang dan akun.

```mermaid
flowchart LR
    A["Anak (tablet / ponsel)"] --> W["Aplikasi Web SelamRia"]
    P["Orang tua"] --> G["Gerbang Orang Tua"]
    G --> W
    W --> C["Konten bab: gambar, soal, suara"]
    W --> S["Server API"]
    S --> D[("Database SQLite")]
    S --> M["Midtrans (pembayaran)"]
    M -->|"notifikasi pembayaran"| S
    S --> E["Layanan email"]
    AD["Admin"] --> S
```

**Alur pembelian dan aktivasi akses**

```mermaid
sequenceDiagram
    participant O as Orang Tua
    participant W as Web SelamRia
    participant S as Server
    participant M as Midtrans
    participant E as Email

    O->>W: Pilih paket (setelah gerbang orang tua)
    W->>O: Tampilkan harga dan aturan tanpa pengembalian
    O->>S: Setuju dan buat pesanan
    S->>M: Buat transaksi
    M-->>O: Halaman pembayaran
    O->>M: Bayar
    M-->>S: Notifikasi status pembayaran
    S->>S: Cek duplikat, aktifkan akses
    S->>E: Kirim konfirmasi dan kode akses
    E-->>O: Email ke orang tua
    O->>W: Anak mulai belajar semua bab
```

**Catatan rancangan**
- Konten bab (gambar, soal, audio) disajikan sebagai berkas statis agar cepat dimuat, dan audio dimuat lebih awal supaya anak tidak menunggu.
- Server memverifikasi notifikasi Midtrans dan mencegah aktivasi ganda untuk pesanan yang sama.
- Progres anak hanya berupa bab yang selesai dan stiker. Tidak ada pelacak perilaku atau analitik per anak.
- Tidak ada iklan, SDK iklan, atau penghubung ke pihak ketiga selain Midtrans dan layanan email.

**Prinsip pengerjaan privasi:** data minimal, privasi tinggi sejak awal, dan penilaian dampak data dilakukan sebelum rilis.

## 6. Database Schema

Hanya data orang tua dan konten yang disimpan. Tidak ada nama, tanggal lahir, atau foto anak.

**Tabel utama**

| Tabel | Kolom utama (tipe — kegunaan) |
| --- | --- |
| `parents` | `id` (teks) — pengenal; `email` (teks) — email orang tua; `created_at` (waktu) — tanggal daftar |
| `consents` | `id`; `parent_id` — pemilik; `type` (teks) — jenis persetujuan; `version` (teks) — versi teks persetujuan; `given_at` (waktu) — kapan disetujui |
| `plans` | `id`; `name` (teks) — Coba/Bulanan/Semester/Tahunan; `duration_days` (angka) — lama akses; `price_idr` (angka) — harga rupiah |
| `orders` | `id`; `parent_id`; `plan_id`; `midtrans_order_id` (teks) — pengenal di Midtrans; `status` (teks) — menunggu/lunas/gagal/kedaluwarsa/dibatalkan/dikembalikan; `amount_idr` (angka); `created_at` |
| `access_grants` | `id`; `parent_id`; `order_id`; `starts_at` / `ends_at` (waktu) — masa akses; `status` (teks) — aktif/berakhir |
| `access_codes` | `id`; `parent_id`; `code_hash` (teks) — kode akses (disimpan dalam bentuk ter-hash); `created_at`; `revoked_at` (waktu) — bila dikirim ulang |
| `levels` | `id`; `name` (teks) — Pantai Dangkal/Taman Karang/Laut Biru; `age_group` (teks) — PAUD/TK A/TK B; `sort_order` (angka) |
| `chapters` | `id`; `level_id`; `title` (teks); `is_free_trial` (benar/salah) — bab Coba; `sort_order` |
| `chapter_parts` | `id`; `chapter_id`; `kind` (teks) — intip/utak-atik/bantu/jurnal; `audio_url` (teks) — narasi |
| `questions` | `id`; `chapter_id`; `prompt_audio_url` (teks) — soal bersuara; `type` (teks) — pilih_gambar/ketuk_hitung/pilih_jawaban/urutkan/ambil_sejumlah/susun_suku_kata; `sort_order` (1–6) |
| `question_options` | `id`; `question_id`; `image_url` (teks); `is_correct` (benar/salah) |
| `child_progress` | `id`; `parent_id`; `level_id`; `chapter_id`; `completed_at` (waktu); `sticker` (teks) — hanya penanda bab selesai, tanpa skor atau hukuman |
| `admin_users` | `id`; `email`; `role` (teks) — pemilik/editor_materi/dukungan |
| `email_logs` | `id`; `parent_id`; `kind` (teks) — konfirmasi/kode akses; `sent_at` (waktu) |

`child_progress` cukup dikaitkan ke akun orang tua dan jenjang. Profil anak (F10, P1) memakai pilihan avatar dan jenjang saja, tanpa identitas anak.

```mermaid
erDiagram
    PARENTS ||--o{ CONSENTS : "memberi"
    PARENTS ||--o{ ORDERS : "membuat"
    PARENTS ||--o{ ACCESS_GRANTS : "memiliki"
    PARENTS ||--o{ ACCESS_CODES : "memiliki"
    PARENTS ||--o{ CHILD_PROGRESS : "mencatat"
    PARENTS ||--o{ EMAIL_LOGS : "menerima"
    PLANS ||--o{ ORDERS : "dipilih"
    ORDERS ||--o| ACCESS_GRANTS : "mengaktifkan"
    LEVELS ||--o{ CHAPTERS : "berisi"
    CHAPTERS ||--o{ CHAPTER_PARTS : "terdiri dari"
    CHAPTERS ||--o{ QUESTIONS : "memiliki"
    QUESTIONS ||--o{ QUESTION_OPTIONS : "punya pilihan"
    CHAPTERS ||--o{ CHILD_PROGRESS : "diselesaikan"
    LEVELS ||--o{ CHILD_PROGRESS : "jenjang"

    PARENTS {
        text id PK
        text email
        datetime created_at
    }
    CONSENTS {
        text id PK
        text parent_id FK
        text type
        text version
        datetime given_at
    }
    PLANS {
        text id PK
        text name
        int duration_days
        int price_idr
    }
    ORDERS {
        text id PK
        text parent_id FK
        text plan_id FK
        text midtrans_order_id
        text status
        int amount_idr
        datetime created_at
    }
    ACCESS_GRANTS {
        text id PK
        text parent_id FK
        text order_id FK
        datetime starts_at
        datetime ends_at
        text status
    }
    ACCESS_CODES {
        text id PK
        text parent_id FK
        text code_hash
        datetime created_at
        datetime revoked_at
    }
    LEVELS {
        text id PK
        text name
        text age_group
        int sort_order
    }
    CHAPTERS {
        text id PK
        text level_id FK
        text title
        boolean is_free_trial
        int sort_order
    }
    CHAPTER_PARTS {
        text id PK
        text chapter_id FK
        text kind
        text audio_url
    }
    QUESTIONS {
        text id PK
        text chapter_id FK
        text prompt_audio_url
        text type
        int sort_order
    }
    QUESTION_OPTIONS {
        text id PK
        text question_id FK
        text image_url
        boolean is_correct
    }
    CHILD_PROGRESS {
        text id PK
        text parent_id FK
        text level_id FK
        text chapter_id FK
        datetime completed_at
        text sticker
    }
    EMAIL_LOGS {
        text id PK
        text parent_id FK
        text kind
        datetime sent_at
    }
```

*Tabel `admin_users` berdiri sendiri (tidak berelasi dengan data orang tua) dan tidak digambar di diagram.*

## 7. Tech Stack

Tech stack belum ditentukan di input, jadi memakai rekomendasi standar **[Asumsi]**:

| Lapisan | Pilihan | Alasan singkat |
| --- | --- | --- |
| Frontend | **Next.js** + **Tailwind CSS** + **shadcn/ui** | Satu kode untuk anak, orang tua, dan admin. Mudah dibuat responsif dan ramah layar sentuh. |
| Backend | **Next.js** (route handler / server actions) | Satu proyek untuk tampilan dan API, lebih sederhana dirawat. |
| Database | **SQLite** + **Drizzle ORM** | Ringan dan cukup untuk tahap awal. Skema mudah diubah. |
| Autentikasi | **Better Auth** | Login orang tua dengan email + kode akses **[Tetap]**, dan peran admin. |
| Pembayaran | **Midtrans** **[Tetap]** | Metode bayar lokal Indonesia, dengan notifikasi status ke server. |
| Email | Layanan email transaksional (misalnya Resend atau SMTP) **[Asumsi]** | Konfirmasi dan kode akses ke orang tua. |
| Domain | **selamria.com** **[Tetap]** | Alamat resmi aplikasi, dipakai juga untuk email pengirim ke orang tua (misalnya halo@selamria.com) **[Asumsi]** dan wajib HTTPS. |
| Huruf | **Baloo 2** (judul) dan **Nunito** (teks) **[Tetap]** | Sesuai arah desain visual. |
| Audio & gambar | Rekaman suara dan ilustrasi orisinal sebagai berkas statis | Memenuhi aturan konten orisinal dan instruksi bersuara. |
| Deployment | Satu server (VPS) atau platform yang mendukung penyimpanan persisten, memakai Docker, dengan cadangan database terjadwal **[Asumsi]** | SQLite butuh penyimpanan yang tetap. Platform serverless murni kurang cocok. |

**Sudah diputuskan [Tetap]:**
- Metode masuk di perangkat baru: **email + kode akses**.
- Status pesanan, peran admin, dan jenis soal per jenjang (lihat bagian 2).

**Masih perlu dijawab user [Putuskan]:**
- Enam hewan laut untuk enam bab di tiap kelas (PAUD, TK A, TK B).
- Pengaturan lain di draft asli yang bertanda [Putuskan] (isinya belum terbaca di lampiran) tidak diubah dan perlu ditempel ulang untuk ditanyakan satu per satu.