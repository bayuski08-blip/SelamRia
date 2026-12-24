# PRD — Project Requirements Document

**SelamRia — Plan 2: Dari "Berfungsi" ke "Siap Rilis Publik"**

> Dokumen ini adalah lanjutan dari Plan 1. Yang sudah dibangun di Plan 1 (peta penyelaman tiga jenjang, empat bagian bab, gerbang orang tua, alur pembayaran, panel admin, lembar aktivitas cetak) **tidak ditulis ulang**. Plan 2 hanya menggarap apa yang masih kurang agar aplikasi layak dibuka ke keluarga sungguhan.

## 1. Overview

**Latar belakang.** Plan 1 sudah menyelesaikan hampir seluruh mesin aplikasi: anak bisa menyelam dari peta, membuka bab, menjalani Intip, Utak-atik, Bantu, dan Jurnal; orang tua bisa melewati gerbang, memesan paket, dan memakai kode akses; admin bisa mengelola materi dan pesanan. Namun versi yang berjalan sekarang masih terasa seperti "purwarupa":

- Baru sebagian bab yang benar-benar terisi; katalog belum genap 18 bab.
- Gambar dan ilustrasi belum orisinal sepenuhnya dan gaya karakternya masih kaku.
- Suara pemandu Duma masih suara sintetis, bukan suara manusia.
- Tombol bayar masih simulasi, bukan Midtrans sungguhan.
- Kode akses dan pengingat masa aktif hanya dicatat di log, belum benar-benar dikirim lewat email.
- Halaman legal, kebijakan privasi anak, dan harga final belum ada di depan pembeli.
- Belum ada **halaman depan** untuk orang tua: pengunjung langsung masuk ke peta penyelaman anak, tanpa sapaan, penjelasan cara kerja, atau ajakan mencoba.

**Tujuan Plan 2.** Membawa SelamRia ke **rilis publik pertama**: semua konten lengkap, suara Duma benar-benar direkam manusia, karakter laut punya wajah baru yang hangat dan luwes, pembayaran dan email berjalan sungguhan, dan seluruh kewajiban legal serta privasi anak tampil jelas sebelum ada yang membayar.

**Empat arah utama yang disepakati [Tetap]**
1. **Konten & suara Duma lengkap** — 18 bab penuh dengan naskah dan ilustrasi orisinal, suara Duma diganti rekaman suara manusia.
2. **Pembayaran & email sungguhan** — Midtrans asli, kode akses dan pengingat masa aktif benar-benar terkirim.
3. **Penyegaran desain karakter** — Duma dan hewan laut jadi lebih natural dan luwes, ekspresif, tidak kaku seperti sekarang, dengan acuan rasa dan gaya seperti juarakelas.miralakids.com.
4. **Halaman depan untuk orang tua** — halaman publik pertama sebelum masuk aplikasi, strukturnya mengikuti juarakelas.miralakids.com: sapaan besar, coba langsung di halaman, penjelasan cara kerja, harga, tanya-jawab, footer legal.

**Bingkai rilis publik [Tetap].** Semua di atas dibungkus sebagai kesiapan rilis: halaman legal, kebijakan privasi anak, harga final di semua paket, dan pemeriksaan akhir sebelum dibuka ke keluarga.

**Ukuran keberhasilan (usulan [Asumsi])**
- Semua 18 bab (3 jenjang × 6 bab) berstatus terbit dan bisa diselesaikan sampai Jurnal tanpa suara sintetis.
- Pembayaran uji nyata (mode produksi Midtrans) berhasil dan kode akses sampai ke kotak masuk email.
- Pengingat masa aktif benar-benar terkirim sebelum akses habis.
- Tidak ada lagi halaman bernuansa simulasi/sementara yang terlihat oleh pembeli.
- Orang tua menemukan halaman legal & privasi dalam satu klik dari layar paket.
- Pengunjung yang membuka alamat utama melihat halaman depan untuk orang tua (bukan langsung peta anak); tombol "Coba bab gratis" di halaman depan sampai ke bab gratis tanpa mendaftar.

**Di luar lingkup Plan 2 [Tetap]** — tidak dikerjakan di rilis ini karena tidak dipilih: satu keluarga dengan banyak anak (beberapa jalur progres terpisah) dan aplikasi bisa dipasang di tablet serta jalan tanpa internet. Keduanya tetap dicatat sebagai kandidat Plan 3.

## 2. Requirements

**Konten dan suara**
- Semua **18 bab** terisi lengkap: naskah Intip, aktivitas Utak-atik, **6 soal** Bantu per bab, dan gambar Jurnal. Struktur empat bagian dan tiga jenjang tetap seperti Plan 1.
- Setiap bab punya **ilustrasi orisinal** dalam satu gaya yang konsisten; tidak memakai emoji, tidak meniru karakter atau merek lain.
- Seluruh narasi pemandu memakai **rekaman suara manusia**. Suara pemandu tidak boleh lagi berupa suara sintetis di bab mana pun yang berstatus terbit.
- Bila audio atau gambar sebuah bab belum selesai, bab itu berstatus **draf** dan tidak bisa dibuka anak (atau memakai penanda "sedang disiapkan" yang lembut, tanpa pesan error).
- Narasi tetap punya tombol "dengar lagi" minimal 64 px di setiap layar dan mengikuti pengaturan "kurangi gerakan".

**Karakter dan tampilan**
- Duma dan karakter hewan laut disegarkan: bentuk lebih luwes, ekspresi lebih hidup, gerak lebih mengalir, dengan kesan hangat dan playful.
- Penyegaran ini **tidak boleh melanggar aturan visual Plan 1**: pemandangan laut utuh yang makin dalam saat digulir, tanpa latar putih, tanpa deretan kartu kotak, tanpa ikon garis, kontras teks minimal 4,5:1, area ketuk minimal 64 px.
- Anak tetap harus bisa mengenali Duma sebagai dugong (bukan paus, lumba-lumba, atau penguin).
- Desain **tidak kaku**: ilustrasi bergaya gambar tangan — garis lembut, bentuk membulat organik, sedikit ketidaksempurnaan yang membuatnya hidup, warna laut lembut, ekspresi yang terasa seperti sahabat anak. Hindari bentuk geometris simetris, ikon datar, dan sudut tajam.
- Acuan rasa: kehangatan dan rasa bermain seperti juarakelas.miralakids.com. Yang diambil adalah rasa dan cara memikat pembaca — **bukan** menyalin gambar, maskot, atau teksnya.

**Halaman depan (landing page)**
- Alamat utama situs menampilkan **halaman depan untuk orang tua**, bukan langsung peta penyelaman anak. Peta penyelaman tetap punya alamat sendiri dan bisa dibuka langsung.
- Urutan bagian halaman mengikuti pola juarakelas.miralakids.com, disesuaikan untuk SelamRia:
  1. **Sapaan pembuka** — satu pertanyaan yang menyentuh kekhawatiran orang tua (mis. anak cepat bosan belajar), dijawab satu kalimat janji SelamRia, dengan ilustrasi Duma besar yang ekspresif dan satu tombol utama "Coba bab gratis".
  2. **Coba langsung di halaman** — satu bab mini yang bisa dicoba tanpa mendaftar dan tanpa memasukkan email; jawaban salah dibalas lembut ("salah juga boleh").
  3. **Cara kerjanya** — tiga jenjang (PAUD, TK A, TK B) dan empat bagian bab (Intip, Utak-atik, Bantu, Jurnal) dijelaskan singkat dengan visual.
  4. **Untuk orang tua** — tanpa data pribadi anak, tanpa iklan, tanpa nyawa atau batas waktu, ada gerbang orang tua; menjelaskan singkat siapa Duma dan bahwa semua instruksi anak bersuara.
  5. **Harga** — tiga paket dengan harga final yang sama persis dengan halaman paket, aturan pembayaran & pengembalian, serta tautan dokumen legal.
  6. **Pertanyaan yang sering diajukan** — 5–8 tanya-jawab singkat (usia cocok, perangkat, privasi anak, aktivasi di perangkat lain, pengembalian dana).
  7. **Penutup & footer** — ajakan mulai sekali lagi, lalu tautan Kebijakan Privasi, Syarat & Ketentuan, Aturan Pembayaran & Pengembalian, dan Kontak & Bantuan.
- Halaman depan ramah ponsel dan dimuat cepat (ilustrasi ringan, tanpa video otomatis berat), seluruh teks bahasa Indonesia, tanpa pop-up dan tanpa formulir yang menghalangi pembaca.
- Halaman depan tidak pernah memuat tautan atau petunjuk ke panel admin.
- Semua tombol mulai membawa pengunjung ke peta penyelaman anak; jalur membeli tetap lewat gerbang orang tua.

**Pembayaran**
- Pembayaran memakai **Midtrans Snap mode produksi**, menggantikan halaman bayar simulasi.
- Webhook produksi memvalidasi tanda tangan SHA-512 dan bersifat idempoten: satu pesanan tidak boleh mengaktifkan akses dua kali.
- Semua status pesanan tetap: Menunggu, Lunas, Gagal, Kedaluwarsa, Dibatalkan, Dikembalikan.
- **Tidak ada pengembalian dana** bila pembeli berubah pikiran; pengembalian penuh tetap berlaku untuk **pembayaran ganda** dan **akses gagal aktif**. Aturan ini wajib terlihat sebelum membayar.
- Bab Coba gratis tetap tersedia.
- Harga paket bersifat **final** dan ditampilkan sama di seluruh layar (halaman paket, checkout, halaman admin, email):

| Paket | Lama | Harga final |
| --- | --- | --- |
| Bulanan | 30 hari | Rp29.000 |
| Semester | 180 hari | Rp129.000 |
| Tahunan | 365 hari | Rp219.000 |

**Email**
- Email dikirim lewat layanan email transaksional sungguhan, bukan simulasi.
- Email yang wajib terkirim otomatis:
  1. Konfirmasi pembelian,
  2. Kode akses (dan kirim ulang atas permintaan orang tua),
  3. Pengingat masa aktif (misalnya H-7 dan H-1 sebelum habis),
  4. Pemberitahuan setelah masa aktif berakhir.
- Setiap pengiriman tercatat: berhasil, gagal, atau perlu dicoba ulang. Kegagalan tidak boleh menghalangi akses yang sudah dibayar (kode akses tetap tampil di layar status pesanan).
- Email hanya dikirim ke email orang tua. Tidak ada data anak di dalam email.

**Legal, privasi, dan kepatuhan**
- Halaman legal wajib tersedia dan bisa diakses sebelum membeli: **Kebijakan Privasi (termasuk privasi anak)**, **Syarat & Ketentuan**, **Aturan Pembayaran & Pengembalian**, serta **Kontak & Bantuan**.
- Halaman legal mencantumkan versi dan tanggal berlaku; persetujuan orang tua dicatat merujuk versi dokumen yang berlaku saat itu.
- Prinsip privasi tetap: tidak ada nama asli anak, tanggal lahir, atau foto anak; penanda anak hanya pilihan gambar hewan; tidak ada pembuatan profil perilaku anak.
- Ringkasan kepatuhan UU 27/2022 dan PP 17/2025 tetap berlaku dan **bukan nasihat hukum** — pemeriksaan akhir oleh ahli hukum dilakukan sebelum rilis.

**Akun admin dan pemisahan akses**
- Panel admin hanya bisa dibuka setelah **masuk dengan username dan password pribadi** tiap akun admin. Tidak ada jalur masuk lain ke panel admin.
- Gerbang orang tua, kode akses keluarga, maupun sesi orang tua **tidak pernah** membuka akses admin. Setiap halaman dan layanan data admin yang dibuka tanpa sesi admin yang sah ditolak dan diarahkan ke layar masuk admin.
- Tidak ada tautan, tombol, atau petunjuk menuju panel admin di area anak maupun area orang tua; alamat panel admin tidak dipromosikan di halaman publik.
- Password admin minimal 12 karakter dan disimpan dalam bentuk teracak; password tidak pernah ditampilkan kembali dan tidak pernah dikirim lewat email.
- Sesi admin disimpan di sisi server, dibawa lewat cookie yang tidak bisa dibaca skrip peramban, berakhir sendiri bila tidak dipakai (mis. 8 jam) dan langsung berakhir saat admin menekan keluar.
- Setelah 5 kali salah memasukkan password berturut-turut, akun dikunci sementara (mis. 15 menit).
- Akun admin (Pemilik, Editor materi, Dukungan) hanya bisa dibuat atau diubah oleh Pemilik; tidak ada pendaftaran admin mandiri. Setiap percobaan masuk — berhasil maupun gagal — tercatat di jejak audit admin.

**Operasional dan pemeriksaan akhir**
- Panel admin mendapat kemampuan mengunggah dan mengganti aset audio serta gambar per bab, melihat status kelengkapan tiap bab, dan memicu kirim ulang email.
- Sebelum rilis: daftar periksa akhir mencakup uji lintas perangkat (ponsel & tablet), uji alur anak 18 bab, uji pembayaran nyata + refund kasus berhak, uji email masuk kotak masuk, serta uji hak akses tiga peran admin, termasuk uji masuk admin dengan password salah hingga terkunci dan uji bahwa sesi orang tua tidak bisa membuka halaman maupun data admin. Halaman depan juga diuji: dimuat cepat di ponsel, tombol "Coba bab gratis" sampai ke bab gratis, harga sama dengan halaman paket, dan tautan legal terbuka.

## 3. Core Features

Disusun per fase. Nama fitur mengikuti arah yang sudah dipilih; fitur Plan 1 yang sudah ada hanya disebut bila diubah atau dilengkapi.

**Fase 1 — Konten & Suara Duma Lengkap (P0)**
- **K1. Katalog 18 bab penuh.** Melengkapi seluruh bab untuk tiga jenjang (Pantai Dangkal, Taman Karang, Laut Biru): naskah Intip, aktivitas Utak-atik, 6 soal Bantu sesuai jenis soal tiap jenjang, dan halaman Jurnal. Bab Coba gratis tetap disediakan.
- **K2. Ilustrasi orisinal seluruh bab.** Satu set ilustrasi satu gaya untuk semua hewan laut dan habitatnya, termasuk gambar Jurnal/Stiker.
- **K3. Suara Duma manusia.** Narasi pemandu, ajakan mencoba lagi, dan pujian Jurnal direkam suara manusia; pengganti penuh suara sintetis untuk semua bab terbit.
- **K4. Status kelengkapan bab.** Tiap bab punya status draf → ditinjau → terbit beserta versi naskah, agar tidak ada bab setengah jadi yang terbuka untuk anak.
- **K5. Editor aset di admin.** Editor materi dapat mengunggah, memutar pratinjau, dan mengganti audio serta gambar per bab tanpa menyentuh kode.

**Fase 2 — Pembayaran & Email Sungguhan (P0)**
- **P1. Midtrans produksi.** Mengganti halaman bayar simulasi dengan Snap sungguhan; webhook produksi terverifikasi dan idempoten; status pesanan mengikuti status Midtrans.
- **P2. Email kode akses sungguhan.** Kode akses dikirim ke email orang tua setelah pembayaran lunas, tetap tampil di layar status pesanan, dan bisa dikirim ulang atas permintaan.
- **P3. Pengingat masa aktif.** Penjadwal mengirim pengingat sebelum masa aktif habis dan pemberitahuan setelah berakhir; setiap pengiriman tercatat di log email admin.
- **P4. Pengembalian dana untuk kasus berhak.** Alur admin memvalidasi dan menandai pengembalian penuh untuk pembayaran ganda atau akses gagal aktif, lengkap dengan jejak audit.
- **P5. Harga final & konsistensi.** Harga paket dikunci dan ditampilkan konsisten di halaman paket, checkout, panel admin, dan email.

**Fase 3 — Wajah Baru Karakter Laut (P1)**
- **D1. Penyegaran Duma.** Desain ulang Duma yang lebih luwes dan ekspresif, dengan beberapa pose/ekspresi (menyapa, menunjuk jalur, menyemangati, memuji) dan gerak yang lebih mengalir.
- **D2. Keluarga hewan laut.** 18 karakter hewan pendamping bab diselaraskan dengan gaya baru agar terasa satu keluarga visual.
- **D3. Sentuhan hangat & playful pada antarmuka.** Bentuk tombol, papan nama, dan gelembung disesuaikan agar terasa ramah dan bermain, tetap mengikuti aturan visual dan aksesibilitas Plan 1.
- **D4. Gaya gambar natural anti-kaku.** Menetapkan satu bahasa visual organik bergaya gambar tangan — garis lembut, bentuk membulat, warna laut lembut, ekspresi hidup — lalu menerapkannya ke Duma, 18 hewan laut, dan seluruh ilustrasi bab.

**Fase 4 — Siap Rilis Publik (P0)**
- **R1. Halaman legal & privasi.** Kebijakan Privasi (termasuk privasi anak), Syarat & Ketentuan, Aturan Pembayaran & Pengembalian, dan Kontak & Bantuan — berversi dan bertanggal berlaku.
- **R2. Persetujuan orang tua berversi.** Persetujuan di gerbang orang tua merujuk versi dokumen yang berlaku; perubahan dokumen tercatat.
- **R3. Pemeriksaan akhir rilis.** Daftar periksa QA: seluruh 18 bab, uji pembayaran nyata (sukses, gagal, kedaluwarsa, ganda), uji email masuk, uji aktivasi perangkat baru, uji peran admin, uji ponsel & tablet, uji "kurangi gerakan", uji halaman depan (dimuat cepat di ponsel, tombol coba gratis sampai ke bab, harga sama dengan halaman paket, tautan legal terbuka).
- **R4. Penutupan sisa simulasi.** Memastikan tidak ada lagi label, halaman, atau tombol bernuansa simulasi yang bisa ditemui pembeli.
- **R5. Masuk admin dengan username & password.** Panel admin terkunci di balik layar masuk berisi username dan password pribadi untuk tiap akun (Pemilik, Editor materi, Dukungan), dengan sesi yang berakhir otomatis, penguncian setelah salah berulang, dan pencatatan setiap percobaan masuk. Akses admin berdiri sendiri: gerbang orang tua dan kode akses keluarga tidak bisa dipakai untuk masuk, dan tidak ada tautan admin di area anak atau area orang tua.
- **R6. Halaman depan untuk orang tua.** Halaman publik pertama sebelum masuk aplikasi, disusun mengikuti struktur juarakelas.miralakids.com: sapaan pembuka berupa pertanyaan orang tua, coba satu bab gratis langsung di halaman, penjelasan cara kerja & tiga jenjang, blok khusus orang tua (privasi anak, tanpa iklan), harga final tiga paket, tanya-jawab singkat, dan footer legal. Tombol utama mengarah ke peta penyelaman anak; peta tidak lagi menjadi halaman pertama.

## 4. User Flow

**A. Pengunjung pertama kali membuka SelamRia (halaman depan)**
1. Pengunjung membuka alamat utama dan melihat halaman depan untuk orang tua — bukan langsung peta penyelaman anak.
2. Halaman dibuka dengan satu pertanyaan besar dan satu janji singkat, disertai ilustrasi Duma; tombol utama "Coba bab gratis".
3. Pengunjung bisa mencoba satu bab gratis langsung dari halaman depan, tanpa mendaftar dan tanpa memasukkan email.
4. Bila tertarik, pengunjung membaca cara kerja (tiga jenjang & empat bagian bab), blok privasi anak, harga final tiga paket, lalu tanya-jawab singkat.
5. Menekan tombol mulai membuka peta penyelaman anak; untuk membeli ia masuk lewat gerbang orang tua.
6. Footer mengarah ke Kebijakan Privasi, Syarat & Ketentuan, Aturan Pembayaran & Pengembalian, dan Kontak & Bantuan.

**B. Anak belajar satu bab (setelah Plan 2)**
1. Anak membuka peta penyelaman; Duma menyapa dengan **suara manusia** dan menunjuk bab berikutnya.
2. Anak memilih kelas, lalu bab. Bab berstatus terbit bisa dibuka; bab draf tidak tampil sebagai bisa dimainkan.
3. **Intip**: narasi suara manusia mengalir bersama ilustrasi baru.
4. **Utak-atik**: eksplorasi bebas dengan gambar yang lebih hidup.
5. **Bantu**: 6 soal bersuara; jawaban belum tepat dibalas ajakan lembut, tanpa nyawa, batas waktu, atau hukuman.
6. **Jurnal**: Duma memuji dengan suaranya sendiri, stiker baru masuk koleksi.
7. Selesai bab Coba gratis, Duma mengajak orang tua melihat paket lewat gerbang orang tua.

**C. Orang tua membaca legal lalu membeli**
1. Orang tua melewati gerbang orang tua (tantangan hitungan dewasa).
2. Orang tua membuka halaman paket: melihat **harga final**, aturan "tidak ada pengembalian bila berubah pikiran", aturan pembayaran ganda & akses gagal aktif, serta tautan Kebijakan Privasi dan Syarat & Ketentuan.
3. Orang tua menyetujui dokumen legal (versi tercatat), mengisi email, lalu membayar lewat **Midtrans Snap sungguhan**.
4. Setelah pembayaran terkonfirmasi lewat webhook, semua bab terbuka, kode akses tampil di layar, dan **email kode akses benar-benar terkirim**.
5. Orang tua menerima email konfirmasi pembelian berisi ringkasan paket dan masa aktif.

**D. Pembayaran gagal atau kedaluwarsa**
1. Orang tua kembali ke halaman status pesanan dan melihat penjelasan lembut (Gagal / Kedaluwarsa).
2. Bisa mencoba lagi atau membuat pesanan baru; tidak ada akses yang terbuka tanpa pembayaran.

**E. Aktivasi di perangkat baru**
1. Orang tua membuka area orang tua dan memasukkan email terdaftar + kode akses.
2. Bila kode lupa, orang tua menekan "kirim ulang" dan email sungguhan dikirim lagi.
3. Akses keluarga aktif di perangkat baru tanpa meminta data anak.

**F. Masa aktif mendekati habis**
1. Beberapa hari sebelum habis, sistem mengirim email pengingat ke orang tua.
2. Setelah masa aktif berakhir, anak kembali hanya bisa membuka bab Coba gratis (dengan pesan lembut, bukan hukuman), dan orang tua menerima pemberitahuan.
3. Orang tua bisa memperpanjang dari halaman paket yang sama.

**G. Admin menyiapkan bab baru**
1. Admin (Pemilik atau Editor materi) membuat/menyunting bab, mengunggah gambar dan audio suara manusia, mengisi 6 soal.
2. Admin menandai bab "siap ditinjau", lalu mengubahnya menjadi "terbit".
3. Semua perubahan tercatat di jejak audit admin.

**H. Admin masuk ke panel**
1. Admin membuka alamat panel admin dan disambut layar masuk yang meminta **username dan password** — bukan tantangan hitungan seperti gerbang orang tua.
2. Bila password salah, muncul pesan lembut; setelah 5 kali berturut-turut akun dikunci sementara dan pemilik akun bisa mencoba lagi setelah jeda.
3. Setelah berhasil masuk, panel tampil sesuai peran (Pemilik, Editor materi, Dukungan). Menu yang bukan haknya tidak muncul, dan bila alamatnya dibuka langsung tetap ditolak.
4. Admin menekan keluar, atau meninggalkan panel cukup lama, maka sesi berakhir dan panel harus dimasuki ulang.
5. Orang tua yang sedang memakai area orang tua tidak ikut masuk ke panel admin; ia diminta memasukkan username dan password admin.

## 5. Architecture

Gambaran sistem rilis publik: aplikasi tetap monolitik Next.js, ditambah tiga sambungan baru — Midtrans mode produksi, penyedia email transaksional, dan penyimpanan aset (audio/gambar) di object storage agar ringan dipakai banyak keluarga.

```mermaid
sequenceDiagram
    participant Anak as Area Anak (Browser/Ponsel)
    participant OT as Area Orang Tua
    participant App as Next.js Server (Route Handlers)
    participant DB as Basis Data (Drizzle ORM)
    participant Store as Object Storage Aset (Audio & Gambar)
    participant MT as Midtrans Snap (Produksi)
    participant Mail as Layanan Email Transaksional
    participant Admin as Panel Admin

    Admin->>App: Unggah audio suara manusia & ilustrasi bab
    App->>Store: Simpan aset (versi & checksum)
    App->>DB: Catat media_assets + status bab = terbit

    Anak->>App: Minta naskah, soal, dan narasi bab
    App->>DB: Ambil bab, soal, progres
    App->>Store: Ambil berkas audio/gambar
    Store-->>Anak: Streaming narasi suara manusia & ilustrasi

    OT->>App: Verifikasi gerbang orang tua + catat persetujuan
    App->>DB: Simpan consent (versi dokumen legal)
    OT->>App: Buat pesanan (paket + email)
    App->>DB: Simpan orders (Menunggu)
    App->>MT: Minta token Snap
    MT-->>OT: Halaman pembayaran Midtrans
    MT->>App: Webhook status bayar (SHA-512)
    App->>DB: Insert payment_events (validasi tanda tangan)
    App->>DB: Aktifkan access_grants (idempoten), buat access_codes
    App->>DB: Antre email_jobs (konfirmasi + kode akses)
    App->>Mail: Kirim email sungguhan
    Mail-->>OT: Email kode akses & konfirmasi

    Note over App,Mail: Penjadwal memicu pengingat masa aktif (H-7, H-1, setelah berakhir)
    App->>Mail: Kirim pengingat masa aktif
    Mail-->>OT: Email pengingat
    App->>DB: Perbarui status email_jobs & email_logs
```

**Catatan arsitektur**
- **Aset media.** Audio dan gambar dipindahkan ke object storage + CDN agar tidak membebani server aplikasi; basis data hanya menyimpan metadata (kunci, versi, durasi, status final). Bila aset sebuah bab belum final, bab tidak boleh berstatus terbit.
- **Pembayaran.** Webhook tetap satu-satunya sumber kebenaran status bayar. Setiap notifikasi disimpan mentah di `payment_events` sebelum diproses, sehingga notifikasi ganda atau datang bersamaan tetap aman.
- **Email.** Pengiriman lewat antrean `email_jobs` dengan percobaan ulang; kegagalan email tidak pernah membatalkan akses yang sudah dibayar.
- **Penjadwal.** Tugas berkala memeriksa masa aktif yang mendekati habis dan memicu email pengingat.
- **Panel admin.** Kemampuan baru: unggah/ganti aset bab, ubah status draf → ditinjau → terbit, kirim ulang email, dan memantau status pengiriman. Batas hak akses tiga peran tetap seperti Plan 1.
- **Pintu masuk admin.** Panel admin punya pintu sendiri: masuk dengan username dan password yang tersimpan teracak di `admin_users`; sesi disimpan di server (`admin_sessions`) dan dibawa lewat cookie httpOnly + SameSite, berakhir otomatis setelah lama tidak dipakai dan saat keluar. Setiap halaman dan layanan data admin memeriksa sesi admin lebih dulu — sesi orang tua, gerbang orang tua, maupun kode akses keluarga tidak diakui di jalur admin. Percobaan masuk dibatasi (penguncian sementara setelah beberapa kali gagal) dan dicatat di `admin_audit_logs`.
- **Halaman depan.** Halaman publik dirender di server pada alamat utama agar cepat dimuat dan mudah ditemukan mesin pencari; ilustrasinya memakai aset yang sama dengan aplikasi (object storage + CDN), sedangkan harga dibaca dari tabel `plans` supaya tidak pernah berbeda dari halaman paket. Peta penyelaman anak pindah ke alamat sendiri (mis. `/menyelam`), tetap bisa dibuka langsung lewat tautan, dan tombol "Coba bab gratis" di halaman depan menuju ke sana.
- **Privasi.** Progres anak tetap tanpa identitas pribadi; tidak ada tabel baru yang menyimpan nama, tanggal lahir, atau foto anak.

## 6. Database Schema

Tabel inti dari Plan 1 (`levels`, `chapter_parts`, `child_progress`, `chapter_part_progress`, `intip_lessons`, `questions`, `question_options`, `question_progress`, `jurnal_entries`, `plans`, `parents`, `parent_settings`, `access_codes`, `activity_sheets`, `admin_users`, `admin_sessions`, `admin_audit_logs`, `email_logs`) **tetap dipertahankan**. Plan 2 menambah tabel aset, peristiwa pembayaran, antrean email, dan dokumen legal, serta melengkapi beberapa tabel yang sudah ada. Halaman depan tidak memerlukan tabel baru: harga dibaca dari `plans` yang sama, dan tanya-jawab singkat ditulis sebagai bagian dari naskah halaman.

**Tabel baru**

| Tabel | Field utama | Kegunaan |
| --- | --- | --- |
| `media_assets` | `id` (text, PK), `chapter_id` (FK), `jenis` (text: audio/gambar), `bagian` (text: intip/utak-atik/bantu/jurnal/umum), `kunci` (text, mis. `intip-1-1`), `url` (text), `durasi_ms` (integer, untuk audio), `ukuran_bytes` (integer), `checksum` (text), `status` (text: draf/final), `versi` (integer), `diunggah_oleh` (FK admin_users), `dibuat_pada` (timestamp) | Menyimpan metadata aset audio suara manusia & ilustrasi per bab |
| `payment_events` | `id` (text, PK), `order_id` (FK orders), `sumber` (text: webhook/redirect/manual), `transaction_status` (text), `gross_amount` (integer), `signature_valid` (boolean), `raw_payload` (text/JSON), `diterima_pada` (timestamp) | Jejak audit semua notifikasi Midtrans; dasar pemrosesan idempoten |
| `email_jobs` | `id` (text, PK), `parent_id` (FK), `order_id` (FK, opsional), `jenis` (text: konfirmasi/kode_akses/pengingat/kadaluwarsa/kirim_ulang), `ke_email` (text), `status` (text: antre/terkirim/gagal), `percobaan` (integer), `provider_message_id` (text), `jadwal_kirim` (timestamp), `terkirim_pada` (timestamp), `error` (text) | Antrean & status pengiriman email sungguhan |
| `legal_documents` | `id` (text, PK), `slug` (text: privasi/syarat/pembayaran/kontak), `judul` (text), `versi` (text), `isi_markdown` (text), `berlaku_mulai` (timestamp), `status` (text: draf/berlaku), `diperbarui_pada` (timestamp) | Menyimpan halaman legal berversi yang ditampilkan ke publik |

**Tabel yang dilengkapi**

| Tabel | Field yang ditambah/diperjelas | Kegunaan |
| --- | --- | --- |
| `chapters` | `status_terbit` (text: draf/ditinjau/terbit), `versi_naskah` (integer), `terbit_pada` (timestamp) | Mengunci agar hanya bab lengkap yang bisa dimainkan |
| `access_grants` | `mulai_pada` (timestamp), `berakhir_pada` (timestamp), `status` (text: aktif/kedaluwarsa/dicabut), `pengingat_terakhir` (text) | Menjadi dasar pengingat masa aktif |
| `consents` | `legal_document_id` (FK), `versi_dokumen` (text), `jenis` (text: privasi/syarat), `diberikan_pada` (timestamp) | Mencatat persetujuan orang tua merujuk versi dokumen |
| `orders` | `midtrans_transaction_id` (text), `mode` (text: produksi), `dibayar_pada` (timestamp) | Menyambungkan pesanan ke transaksi Midtrans nyata |
| `email_logs` | `email_job_id` (FK), `status_terkirim` (text) | Log tampilan untuk admin |
| `admin_users` | `username` (text, unik), `password_hash` (text), `status_aktif` (boolean), `gagal_masuk` (integer), `terkunci_sampai` (timestamp), `terakhir_masuk_pada` (timestamp) | Kredensial username & password admin (teracak) dan penguncian setelah salah berulang |
| `admin_sessions` | `kedaluwarsa_pada` (timestamp), `terakhir_aktif_pada` (timestamp), `agen_pengguna` (text) | Sesi admin di sisi server; berakhir otomatis dan saat keluar |

**Diagram ER**

```mermaid
erDiagram
    LEVELS ||--o{ CHAPTERS : "memiliki"
    CHAPTERS ||--o{ INTIP_LESSONS : "berisi naskah"
    CHAPTERS ||--o{ QUESTIONS : "berisi 6 soal"
    QUESTIONS ||--o{ QUESTION_OPTIONS : "punya pilihan"
    CHAPTERS ||--o{ MEDIA_ASSETS : "memakai aset"
    CHAPTERS ||--o{ JURNAL_ENTRIES : "memberi stiker"
    ADMIN_USERS ||--o{ ADMIN_SESSIONS : "punya sesi"
    ADMIN_USERS ||--o{ MEDIA_ASSETS : "mengunggah"
    ADMIN_USERS ||--o{ ADMIN_AUDIT_LOGS : "mencatat"
    PARENTS ||--o{ ORDERS : "membeli"
    PLANS ||--o{ ORDERS : "dipilih lewat"
    ORDERS ||--o{ PAYMENT_EVENTS : "menerima notifikasi"
    ORDERS ||--o{ ACCESS_GRANTS : "membuka akses"
    ACCESS_GRANTS ||--o{ ACCESS_CODES : "kode akses"
    ORDERS ||--o{ REFUND_REQUESTS : "bisa diajukan"
    ORDERS ||--o{ EMAIL_JOBS : "memicu email"
    PARENTS ||--o{ EMAIL_JOBS : "menerima"
    EMAIL_JOBS ||--o{ EMAIL_LOGS : "tercatat di"
    PARENTS ||--o{ CONSENTS : "memberi persetujuan"
    LEGAL_DOCUMENTS ||--o{ CONSENTS : "dirujuk versinya"
```

## 7. Tech Stack

Kelanjutan dari tumpukan yang sudah dipakai di Plan 1, ditambah layanan yang dibutuhkan untuk rilis publik.

| Lapisan | Pilihan | Alasan singkat |
| --- | --- | --- |
| Antarmuka | **Next.js (App Router) + React + TypeScript** | Sudah dipakai; tidak perlu pindah |
| Gaya & komponen | **Tailwind CSS + shadcn/ui** | Konsisten dengan kode yang ada, cepat menyesuaikan penyegaran desain karakter |
| Halaman depan | **Halaman Next.js yang dirender di server** pada alamat utama, memakai komponen & aturan visual yang sama dengan aplikasi | Cepat dimuat, mudah diindeks, dan tetap satu rasa dengan halaman di dalam aplikasi |
| Ilustrasi & animasi | **Ilustrasi SVG bergaya gambar tangan** (atau gambar ringan WebP) + animasi CSS ringan, tanpa pustaka 3D berat | Mendukung gaya natural yang tidak kaku dan tetap ringan di ponsel |
| Basis data & ORM | **Drizzle ORM + SQLite** untuk pengembangan, **PostgreSQL** (mis. Neon/Supabase) untuk produksi bila trafik sudah ramai | Skema Drizzle mudah dipindahkan; SQLite tetap cukup untuk satu server |
| Aset audio & gambar | **Object storage + CDN** (mis. Cloudflare R2 atau S3-compatible) | Narasi suara manusia dan ilustrasi jadi ringan & cepat dimuat |
| Pembayaran | **Midtrans Snap (mode produksi)** | Sudah terpasang di Plan 1, tinggal diaktifkan sungguhan |
| Email | **Layanan email transaksional** (mis. Resend atau Postmark) dengan template HTML sederhana | Pengiriman andal, ada status terkirim/gagal |
| Penjadwal | **Cron job** (Vercel Cron atau scheduler server) | Memicu pengingat masa aktif dan percobaan ulang email |
| Autentikasi | **Dua pintu terpisah**: gerbang orang tua (tantangan hitungan dewasa, dipertahankan) untuk area orang tua, dan **username + password admin** dengan sesi sisi server untuk panel admin — password di-hash (bcrypt/argon2); bila ingin basis yang lebih standar, gunakan **Better Auth** | Tidak mengubah pengalaman anak; memastikan panel admin hanya bisa dibuka pemegang kredensial admin |
| Deployment | **Vercel** (atau VPS dengan Docker) + basis data terkelola + object storage | Rilis cepat, mudah di-rollback |
| Pengujian rilis | **ESLint + build produksi + daftar periksa QA manual** | Sesuai skala tim kecil; fokus pada uji alur nyata |

**Catatan.** Semua pilihan di atas adalah rekomendasi yang bisa disesuaikan. Yang tidak boleh berubah: bahasa Indonesia sepenuhnya, tanpa iklan/obrolan/batas waktu, tanpa data pribadi anak, dan semua instruksi anak bersuara.