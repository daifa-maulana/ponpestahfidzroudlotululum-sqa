# Pengujian Software Quality Assurance — Ponpes Tahfidz Roudlotul Ulum

Repository ini merupakan lingkungan pengujian terisolasi (*localhost-only* dengan database SQLite dummy) untuk tugas UAS Software Quality Assurance pada sistem web **Pondok Pesantren Tahfidz Roudlotul Ulum**.

> **Keamanan**: Seluruh pengujian berjalan di `127.0.0.1` menggunakan database dummy `./local-db/dev.sqlite`. Jangan mengarahkan request ke domain produksi dan jangan pernah meng-commit `.env` atau file database lokal.

---

## 1. Persiapan Awal (Semua Anggota Kelompok)

Prasyarat: **Git** dan **Node.js** (v20+ / v24). Tidak memerlukan XAMPP atau Docker.

```powershell
# 1. Clone repo tim
git clone https://github.com/daifa-maulana/ponpestahfidzroudlotululum-sqa.git
cd ponpestahfidzroudlotululum-sqa

# 2. Install dependensi lokal
npm install

# 3. Salin konfigurasi env lokal
Copy-Item .env.example .env

# 4. Siapkan & isi database dummy lokal (./local-db/dev.sqlite)
npm run seed

# 5. Jalankan API lokal (port 3001) & Frontend Vite (port 5173)
npm run dev:all
```

- Frontend: `http://127.0.0.1:5173`
- API Lokal: `http://127.0.0.1:3001`
- Akun dummy lokal (password semua akun: `SqaDummy#2026`):
  - `superadmin.dummy@lokal.test` (`superadmin`)
  - `admin.putra@lokal.test` (`admin` putra)
  - `admin.putri@lokal.test` (`admin` putri)
  - `pengurus.dummy@lokal.test` (`pengurus`)
  - `pengajar.dummy@lokal.test` (`pengajar`)
  - `wali1.dummy@lokal.test` (`wali` putra)
  - `wali2.dummy@lokal.test` (`wali` putri)

---

## 2. Pembagian Tugas Kelompok (6 Orang) & Folder Kerja

| Tim | Anggota | Folder Test | Panduan Lengkap |
| :--- | :--- | :--- | :--- |
| **Blackbox** | 2 Orang | `tests/blackbox/` | [docs/blackbox/panduan-blackbox.md](docs/blackbox/panduan-blackbox.md) |
| **Whitebox** | 2 Orang | `tests/whitebox/` | [docs/whitebox/panduan-whitebox.md](docs/whitebox/panduan-whitebox.md) |
| **Greybox** | 2 Orang *(atau mandiri)* | `tests/greybox/` | [docs/greybox/panduan-greybox.md](docs/greybox/panduan-greybox.md) · [Laporan PDF](docs/greybox/laporan-greybox.pdf) |

Dokumen pendukung lainnya:
- Setup & catatan kendala: [docs/setup.md](docs/setup.md)
- Analisis requirement & peta modul: [docs/01-analisis.md](docs/01-analisis.md)

---

## 3. Cara Menjalankan Pengujian

```powershell
# Jalankan seluruh unit test (Blackbox + Whitebox + Greybox)
npm test

# Jalankan test per tim
npx vitest run tests/blackbox
npx vitest run tests/whitebox
npx vitest run tests/greybox

# Jalankan seluruh test + hasilkan laporan coverage teks & HTML (coverage/index.html)
npm run test:coverage
```

---

## 4. Alur Kolaborasi Git (Agar Tidak Konflik Antar 6 Orang)

1. Sebelum mulai menulis test, selalu tarik update terbaru:
   ```powershell
   git pull origin main
   ```
2. Simpan file test masing-masing di folder & nama file terpisah agar tidak bentrok:
   - Blackbox Anggota 1: `tests/blackbox/auth.blackbox.test.tsx`
   - Blackbox Anggota 2: `tests/blackbox/operasional.blackbox.test.tsx`
   - Whitebox Anggota 1: `tests/whitebox/client-guard.whitebox.test.tsx`
   - Whitebox Anggota 2: `tests/whitebox/service-auth.whitebox.test.ts`
   - Greybox Anggota 1: `tests/greybox/auth-santri.greybox.test.ts`
   - Greybox Anggota 2: `tests/greybox/transaksi-absensi.greybox.test.ts`
3. Setelah selesai & test dijalankan, commit dan push file milik Anda:
   ```powershell
   git add tests/
   git commit -m "test(blackbox): add BB-01 to BB-07 auth UI tests"
   git push origin main
   ```
