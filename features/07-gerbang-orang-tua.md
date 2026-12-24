# Gerbang Orang Tua

Orang tua membuka area khusus untuk memilih paket, membayar, dan memakai kode akses tanpa mengisi data anak.

## Spesifikasi

### Tujuan
Gerbang Orang Tua adalah pintu masuk area khusus orang tua di SelamRia, tempat orang tua memilih paket, membayar, dan memakai kode akses untuk membuka semua bab, tanpa perlu mengisi data pribadi anak.
### Selesai bila
- Area orang tua hanya bisa dibuka setelah melewati tantangan yang sulit dijawab anak usia 3–6 tahun, dan tidak pernah meminta nama, tanggal lahir, atau foto anak.
- Halaman paket menampilkan empat pilihan (Coba, Bulanan, Semester, Tahunan) beserta harga dan lama akses, dengan aturan "tidak ada pengembalian dana bila berubah pikiran" terbaca jelas sebelum orang tua membayar.
- Orang tua bisa membayar lewat Midtrans dan melihat status pesanan dengan istilah yang mudah dipahami: Menunggu, Lunas, Gagal, Kedaluwarsa, Dibatalkan, dan Dikembalikan.
- Setelah pembayaran Lunas, kode akses muncul di layar dan dikirim ke email orang tua, lalu bisa dipakai masuk di perangkat baru tanpa data anak.
- Dari area orang tua, orang tua bisa mengunduh lembar aktivitas cetak untuk anak.

## Sub-fitur: Tantangan orang tua

Area orang tua dibuka lewat pertanyaan yang sulit dijawab anak usia 3–6 tahun tanpa mengumpulkan data anak.

### Tujuan
Membuka area khusus orang tua lewat tantangan yang sulit dijawab anak usia 3–6 tahun, agar area pembelian dan pengaturan tidak terbuka sembarangan tanpa mengumpulkan data anak.
### Selesai bila
- Layar gerbang menampilkan satu tantangan yang hanya bisa dijawab orang dewasa, dengan tombol besar dan petunjuk yang jelas.
- Anak 3–6 tahun tidak bisa melewati tantangan itu, dan tidak ada data anak (nama, tanggal lahir, foto) yang diminta di layar mana pun.
- Setelah tantangan dijawab benar, orang tua masuk ke area orang tua, dan tersedia cara mudah untuk kembali ke tampilan anak.

## Sub-fitur: Paket & aturan pembelian

Orang tua membaca pilihan paket dan aturan tidak ada pengembalian dana dengan jelas sebelum membayar.

### Tujuan
Menampilkan pilihan paket dan aturan pembelian dengan jelas agar orang tua bisa memutuskan sebelum membayar tanpa kaget di kemudian hari.
### Selesai bila
- Empat paket tampil lengkap: Coba (1 bab lengkap, Rp0), Bulanan (30 hari, Rp29.000), Semester (180 hari, Rp129.000), dan Tahunan (365 hari, Rp219.000), masing-masing dengan keterangan lama aksesnya.
- Aturan "tidak ada pengembalian dana bila berubah pikiran" tampil jelas di layar sebelum orang tua menekan tombol bayar, disertai penjelasan bahwa pembayaran ganda dan akses yang gagal aktif dikembalikan penuh.
- Setelah memilih paket, orang tua diarahkan ke langkah pengisian email dan pembayaran.

## Sub-fitur: Pembayaran & status pesanan

Orang tua membayar lewat Midtrans dan melihat status pesanan yang mudah dipahami, lalu menerima email konfirmasi.

### Tujuan
Membantu orang tua membayar lewat Midtrans dan memahami status pesanannya tanpa istilah teknis, lalu menerima konfirmasi lewat email.
### Selesai bila
- Orang tua bisa menyelesaikan pembayaran lewat Midtrans setelah mengisi email, lalu kembali ke halaman status pesanan.
- Status pesanan ditampilkan dengan enam istilah tetap (Menunggu, Lunas, Gagal, Kedaluwarsa, Dibatalkan, Dikembalikan) beserta penjelasan singkat yang mudah dipahami, termasuk batas waktu pembayaran pada status Menunggu serta ajakan mencoba lagi atau membuat pesanan baru pada status Gagal dan Kedaluwarsa.
- Saat status Lunas, kode akses muncul di layar dan email konfirmasi pembelian terkirim ke email orang tua.

## Sub-fitur: Kode akses & perangkat baru

Kode akses dikirim ke email orang tua, bisa dipakai masuk di perangkat baru, dan bisa diminta kirim ulang.

### Tujuan
Mengantarkan kode akses ke email orang tua dan memungkinkannya dipakai masuk di perangkat baru atau diminta ulang bila hilang, tanpa data anak.
### Selesai bila
- Setelah pembayaran Lunas, kode akses tampil di layar dan dikirim ke email orang tua yang terdaftar.
- Orang tua bisa masuk di perangkat baru dengan memasukkan email terdaftar dan kode akses, lalu akses semua bab langsung aktif tanpa ada data anak yang diminta.
- Di area orang tua tersedia tombol kirim ulang kode akses yang mengirim kode baru ke email terdaftar, dan kode sebelumnya tidak bisa dipakai lagi.

## Sub-fitur: Lembar aktivitas cetak

Orang tua bisa mengunduh lembar mewarnai dan aktivitas untuk dicetak di rumah.

### Tujuan
Memberi orang tua lembar mewarnai dan aktivitas yang bisa diunduh dan dicetak di rumah sebagai kegiatan pendamping belajar anak.
### Selesai bila
- Di area orang tua ada bagian "Lembar aktivitas" berisi daftar lembar mewarnai dan aktivitas yang bisa diunduh.
- Setiap lembar bisa diunduh sebagai berkas cetak dan tampil rapi saat dicetak di rumah.
- Semua gambar dan teks lembar aktivitas orisinal dan berbahasa Indonesia, serta tidak memuat data pribadi anak.

## Task

### 1. Bangun halaman gerbang tantangan orang tua

### 2. Buat alur lolos tantangan orang tua

### 3. Tambah tombol kembali ke tampilan anak

### 4. Bangun halaman daftar empat paket

### 5. Tampilkan aturan tanpa pengembalian dana

### 6. Buat alur pilih paket ke email

### 7. Bangun halaman status pesanan enam status

### 8. Buat tampilan simulasi pembayaran Midtrans

### 9. Tampilkan kode akses saat pesanan lunas

### 10. Bangun halaman masuk perangkat baru

### 11. Tambah tombol kirim ulang kode akses

### 12. Bangun bagian lembar aktivitas orang tua

### 13. Buat tampilan cetak lembar aktivitas

### 14. Buat skema paket, pesanan, dan kode akses

### 15. Buat endpoint verifikasi tantangan orang tua

### 16. Buat endpoint daftar paket

### 17. Integrasikan pembuatan transaksi Midtrans

### 18. Buat webhook status pembayaran Midtrans

### 19. Petakan status Midtrans ke enam istilah

### 20. Buat layanan email konfirmasi dan kode

### 21. Buat endpoint tukar kode akses perangkat baru

### 22. Buat endpoint kirim ulang kode akses

### 23. Buat data dan endpoint lembar aktivitas
