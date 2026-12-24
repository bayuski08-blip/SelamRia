# Admin & Operasional

Tim mengelola materi, pesanan, dan email otomatis sesuai peran masing-masing dengan aman.

## Spesifikasi

### Tujuan
Memberi tim SelamRia area kerja yang aman untuk mengelola materi, pesanan, dan email otomatis sesuai peran masing-masing, tanpa menyentuh data pribadi anak.

### Selesai bila
- Tersedia tiga peran admin (Pemilik, Editor materi, Dukungan) dan tiap peran hanya melihat menu serta tombol yang sesuai tugasnya.
- Editor materi bisa mengelola bab, soal, dan media, tetapi data pembeli tidak pernah terlihat olehnya.
- Dukungan bisa melihat dan menangani pesanan serta akses, tetapi tidak bisa mengubah harga atau materi.
- Pengembalian dana hanya bisa diproses untuk kasus yang berhak, yaitu pembayaran ganda atau akses gagal aktif.
- Email ke orang tua terkirim otomatis untuk konfirmasi pembelian, kode akses, dan pengingat masa akses, serta tercatat di riwayat pengiriman.

## Sub-fitur: Akses sesuai peran

Pemilik, Editor materi, dan Dukungan hanya bisa membuka kemampuan yang menjadi tugasnya.

### Tujuan
Memastikan setiap anggota tim hanya membuka kemampuan yang menjadi tugasnya, sehingga perubahan penting tidak bisa dilakukan oleh orang yang salah.

### Selesai bila
- Setelah masuk, admin langsung melihat area sesuai perannya; menu atau tombol di luar tugasnya tidak muncul atau ditolak dengan pesan yang jelas.
- Pemilik bisa membuka semua kemampuan, Editor materi hanya area materi, dan Dukungan hanya area pesanan serta akses.
- Upaya membuka halaman di luar peran ditolak dan tidak mengubah data apa pun.

## Sub-fitur: Kelola materi & bab

Editor materi mengelola bab, soal, dan media tanpa bisa melihat data pembeli.

### Tujuan
Memberi Editor materi cara memperbarui isi belajar anak tanpa pernah bisa melihat atau menyentuh data pembeli.

### Selesai bila
- Editor materi bisa melihat, menambah, mengubah, dan mengatur urutan bab, soal, pilihan jawaban, serta media dan audio untuk tiap jenjang.
- Perubahan materi tersimpan dan langsung dipakai pada tampilan belajar anak.
- Email orang tua, data pesanan, dan data pembeli lain tidak terlihat serta tidak bisa diakses oleh Editor materi.

## Sub-fitur: Tangani pesanan & akses

Dukungan melihat dan menangani pesanan serta akses tanpa bisa mengubah harga atau materi.

### Tujuan
Membantu tim Dukungan menangani pertanyaan orang tua soal pesanan dan akses, tanpa bisa mengubah harga atau isi materi.

### Selesai bila
- Dukungan bisa mencari dan melihat daftar pesanan beserta statusnya (menunggu, lunas, gagal, kedaluwarsa, dibatalkan, dikembalikan) dan detail akses keluarga.
- Dukungan bisa melakukan tindakan bantuan seperti mengirim ulang kode akses atau mengaktifkan kembali akses, dan setiap tindakan tercatat.
- Harga paket dan isi materi tidak bisa diubah dari area Dukungan.

## Sub-fitur: Pengembalian dana

Dana dikembalikan hanya untuk kasus yang berhak, seperti pembayaran ganda atau akses gagal aktif.

### Tujuan
Memastikan dana hanya dikembalikan untuk kasus yang berhak dan setiap keputusan pengembalian tercatat dengan jelas.

### Selesai bila
- Pengembalian dana hanya tersedia untuk pesanan dengan kasus pembayaran ganda atau akses gagal aktif; kasus lain ditolak dengan penjelasan.
- Setelah diproses, status pesanan berubah menjadi "Dikembalikan" dan status akses ditampilkan sesuai.
- Setiap pengembalian tercatat siapa yang memproses, kapan, dan alasannya, tanpa mengubah harga atau materi.

## Sub-fitur: Email otomatis

Email ke orang tua dikirim otomatis untuk konfirmasi pembelian, kode akses, dan pengingat masa akses.

### Tujuan
Memastikan orang tua selalu menerima informasi penting soal pembelian dan akses secara otomatis, tanpa perlu diminta tim.

### Selesai bila
- Email konfirmasi pembelian dan kode akses terkirim otomatis setelah pembayaran dinyatakan lunas.
- Pengingat masa akses terkirim otomatis sebelum masa akses berakhir.
- Semua email hanya dikirim ke email orang tua yang terdaftar dan tercatat di riwayat pengiriman (jenis email dan waktu kirim).

## Task

### 1. Bangun halaman utama admin dengan data tiruan

### 2. Terapkan penjagaan menu dan rute sesuai peran

### 3. Buat halaman daftar dan urutan bab materi

### 4. Buat editor soal, pilihan jawaban, dan media

### 5. Buat halaman daftar dan detail pesanan Dukungan

### 6. Buat aksi bantuan kirim ulang kode akses

### 7. Buat alur pengembalian dana dengan validasi kasus

### 8. Buat halaman riwayat pengiriman email otomatis

### 9. Buat migrasi skema peran admin dan audit

### 10. Buat autentikasi dan otorisasi API berbasis peran

### 11. Buat API kelola bab, soal, dan media

### 12. Buat API pesanan dan detail akses keluarga

### 13. Buat API aksi bantuan akses dengan audit

### 14. Buat API pengembalian dana dengan validasi kasus

### 15. Buat layanan email konfirmasi dan kode akses

### 16. Buat penjadwal pengingat masa akses berakhir

### 17. Buat pencatatan riwayat email dan API daftar
