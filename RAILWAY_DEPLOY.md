# Panduan Deploy Database SelamRia di Railway

SelamRia memakai **SQLite (`better-sqlite3`) + Drizzle ORM** (dengan 9 migrasi SQL di `drizzle/0000` s.d. `0008`) serta sistem *auto-migrate* dan *auto-seed* saat server dijalankan.

> **Penting:** Jangan menambahkan service PostgreSQL / MySQL untuk `DATABASE_URL` karena skema SelamRia memakai dialek SQLite. Gunakan **Railway Volume** agar file database SQLite dan file unggahan media tetap tersimpan permanen setiap kali deploy ulang.

---

## Langkah 1 — Pastikan Root Directory di Railway
Jika Anda menghubungkan repository git ini ke Railway:
- Bila repo di GitHub root-nya langsung isi folder `SelamRia` (`package.json` ada di `/`), biarkan **Root Directory** kosong (`/`).
- Bila repo di GitHub adalah folder induk (`Vibes Coding`), set **Root Directory** di Settings Railway ke `SelamRia`.

## Langkah 2 — Pasang Railway Volume untuk Database
1. Buka proyek Anda di **Railway Dashboard** → klik service **SelamRia**.
2. Tekan `Ctrl + K` (atau klik kanan kanvas → **+ Volume**) → pilih **Attach Volume**.
3. Isi **Mount Path**:
   ```text
   /data
   ```
4. Simpan perubahan volume. Railway akan otomatis menyuntikkan variabel `RAILWAY_VOLUME_MOUNT_PATH=/data` saat runtime.

## Langkah 3 — Atur Environment Variables di Tab `Variables`
Minimal tambahkan variabel berikut di **Variables**:

```env
DATABASE_URL=/data/selamria.db
SESSION_SECRET=<isi-string-acak-minimal-32-karakter>
PARENT_GATE_SECRET=<isi-string-acak-minimal-32-karakter>
ACCESS_CODE_PEPPER=<isi-string-acak-minimal-32-karakter>
FAMILY_ACCESS_SECRET=<isi-string-acak-minimal-32-karakter>
```

Opsional (isi saat siap rilis publik dengan pembayaran & email asli):
- `MIDTRANS_IS_PRODUCTION=true` (atau `false` untuk sandbox)
- `MIDTRANS_SERVER_KEY=...`
- `RESEND_API_KEY=...`
- `EMAIL_FROM=SelamRia <halo@selamria.com>`

## Langkah 4 — Yang Terjadi Otomatis Saat Deploy
Saat Railway menjalankan `npm start` (`scripts/railway-start.mjs`):
1. Aplikasi otomatis mendeteksi `/data/selamria.db` (dari `DATABASE_URL` atau `RAILWAY_VOLUME_MOUNT_PATH`).
2. Jika database masih kosong, seluruh tabel SQLite (27 tabel dari `drizzle/0000` s.d. `0008`) dibuat otomatis.
3. Railway memeriksa `GET /api/health`, yang otomatis mengisi data awal (*seed*):
   - 3 jenjang laut (`PAUD`, `TK A`, `TK B`), 18 bab, 72 bagian bab, 54 slide Intip, 108 soal Bantu, 18 entri Jurnal.
   - 4 paket keluarga final (`Coba Gratis`, `Bulanan Rp29.000`, `Semester Rp129.000`, `Tahunan Rp219.000`).
   - 4 dokumen legal `v2.0`, 6 lembar aktivitas, 36 aset media awal.
   - Akun admin Pemilik tunggal (`username: bayust`, `email: bayu.ski08@gmail.com`) + staf default (`raka.editor`, `sinta.dukungan`).
4. Unggahan audio/gambar dari admin otomatis tersimpan ke `/data/uploads` dan dilayani lewat `/api/uploads/...` agar tidak hilang saat redeploy.

## Langkah 5 — Verifikasi Setelah Deploy Sukses
1. Buka `https://<domain-railway-anda>/api/health` → pastikan respons HTTP `200` dengan `"ok": true, "levels": 3, "chapters": 18, "admins": 3`.
2. Buka `https://<domain-railway-anda>/admin/masuk` → masuk dengan username **`bayust`** dan kata sandi **`T34m1tb4l1!`**.
3. Setelah masuk sebagai `bayust`, segera buka **Tim Admin** (`/admin/akun`) jika ingin mengganti kata sandi produksi atau menambah/mengubah staf `Editor Materi` / `Dukungan`.
