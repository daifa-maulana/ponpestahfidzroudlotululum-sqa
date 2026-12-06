# Dokumentasi Setup Lingkungan Lokal (`TahfidzRU-SQA-Testing`)

Dokumen ini mencatat seluruh langkah setup, perintah yang dijalankan, kendala yang ditemui, serta solusi agar aplikasi dan pengujian dapat berjalan **100% di localhost dengan database dummy** tanpa mengakses server produksi.

---

## 1. Informasi Stack yang Terdeteksi

| Komponen | Teknologi / Versi | Sumber Deteksi |
| :--- | :--- | :--- |
| **Frontend** | React `19.0.1`, TypeScript `~5.8.2`, Vite `6.2.3`, Tailwind CSS `4.1.14`, React Router `7.15.0` | `package.json`, `vite.config.ts`, `tsconfig.json` |
| **Backend Asli (Repo Sumber)** | Native PHP (vanilla PHP + PDO) + MySQL | `backend/config.php`, `backend/api/*.php`, `mysql-schema.sql` |
| **Sisa Legacy** | Konfigurasi client Supabase (sudah diganti ke REST API `/api/`) | `src/lib/supabase.ts`, `database-schema.sql` |
| **Server Lokal Pengujian** | Express `4.21.2` + `node:sqlite` (`DatabaseSync` bawaan Node.js `v24.18.0`) + `bcryptjs` | `local-server/` |
| **Framework Testing** | Vitest + `@vitest/coverage-v8` + Supertest + Testing Library + `jsdom` | `package.json` (`devDependencies`) |
| **Package Manager** | `npm` (`11.16.0`) dengan Node.js `v24.18.0` | `package-lock.json` |

---

## 2. Langkah Inisialisasi Repo Baru (Terisolasi dari Repo Asli)

```powershell
# 1. Clone repo sumber ke folder sementara (read-only)
git clone https://github.com/daifa-maulana/TahfidzRU.git _tmp_TahfidzRU

# 2. Salin seluruh file kecuali .git ke folder kerja baru TahfidzRU-SQA-Testing
# 3. Hapus folder sementara _tmp_TahfidzRU

# 4. Inisialisasi repository git baru (tanpa remote origin)
cd TahfidzRU-SQA-Testing
git init
git remote -v   # Pastikan kosong
```

---

## 3. Catatan Keamanan & Temuan Kredensial di Kode Sumber

Sebelum menjalankan aplikasi, pemeriksaan kode sumber menemukan item sensitif berikut (yang **tidak dipakai** dan **tidak di-commit** ke `.env`):

1. `vite.config.ts` awalnya mengarahkan dev proxy `/api` dan `/uploads` ke server live produksi (`https://ponpestahfidzroudlotululum.ponpes.id`). Proxy telah diubah agar mengarah ke `http://localhost:3001` (`VITE_API_TARGET`).
2. `backend/config.php` pada kode sumber awal memiliki fallback kredensial database, `JWT_SECRET`, serta bypass mock token hardcoded; seluruh nilai sensitif tersebut telah disanitasi pada repository SQA publik ini.
3. `backend/run_migration_putri.php` pada kode sumber awal memiliki secret key query parameter hardcoded (telah dinonaktifkan).
4. `backend/migrate_putri_supabase.sql`, `backend/putri_data_backup.json`, dan daftar santri non-dummy pada `src/data/mockPutriSantri.ts` telah dihapus/diganti data fiktif agar aman di repository publik; seluruh pengujian lokal hanya memakai data dummy fiktif dari `local-server/seed.ts`.
5. `.env` dan `local-db/*.sqlite*` dipastikan masuk ke `.gitignore`, sedangkan `.env.example` hanya berisi placeholder lokal.

---

## 4. Perintah Setup & Instalasi Lokal

```powershell
# 1. Install dependensi proyek (lokal ke node_modules)
npm install

# 2. Install dependensi pengujian & server lokal (devDependencies lokal)
npm install --save-dev vitest @vitest/coverage-v8 supertest @types/supertest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom bcryptjs @types/bcryptjs concurrently

# 3. Salin .env.example ke .env (isi nilai dummy lokal)
Copy-Item .env.example .env

# 4. Siapkan & isi database dummy SQLite lokal (./local-db/dev.sqlite)
npm run seed

# 5. Verifikasi type-checking TypeScript
npm run lint

# 6. Jalankan API lokal (port 3001) & Vite frontend (port 5173) bersamaan
npm run dev:all
```

---

## 5. Masalah yang Ditemui dan Solusinya

| No | Masalah | Penyebab | Solusi |
| :--- | :--- | :--- | :--- |
| 1 | `php`, `mysql`, dan `composer` tidak ditemukan di sistem lokal Windows (dan XAMPP tidak digunakan) | Mesin pengujian hanya memiliki Node.js `v24.18.0`, Python `3.12.10`, dan Docker CLI (daemon mati) | Atas persetujuan pemilik proyek, dijalankan mirror server API lokal menggunakan **Express + `node:sqlite`** (`local-server/`) yang mengikuti kontrak `/api/*.php` dan skema `mysql-schema.sql`, serta framework **Vitest + Supertest** agar ringan untuk seluruh tim (6 orang). Temuan bug di `backend/*.php` asli tetap didokumentasikan. |
| 2 | `vite.config.ts` mem-proxy `/api` ke domain live pesantren | Konfigurasi dev bawaan repo sumber mengarah ke produksi | Diubah ke `env.VITE_API_TARGET \|\| 'http://localhost:3001'` agar terisolasi 100% di localhost. |
| 3 | Instalasi & binding socket lokal terblokir di mode sandbox tanpa jaringan | Pembatasan akses jaringan/port pada environment terisolasi | Menjalankan `npm install` dan verifikasi server lokal di luar sandbox jaringan, serta memakai Supertest in-process untuk test otomatis sehingga test suite tetap deterministik. |

---

## 6. Hasil Verifikasi Aplikasi Berjalan Lokal

Verifikasi dijalankan dengan menyalakan `local-server/server.ts` (`127.0.0.1:3001`) dan `vite` (`127.0.0.1:5173`) menggunakan database dummy `./local-db/dev.sqlite`:

- `GET http://127.0.0.1:3001/api/health` -> `{"status":"ok","mode":"localhost-sqlite","santriCount":3}`
- `GET http://127.0.0.1:5173/` -> `HTTP 200` (Frontend React + Vite aktif)
- `GET http://127.0.0.1:5173/api/health` -> `{"status":"ok","mode":"localhost-sqlite","santriCount":3}` (Vite proxy ke API lokal berfungsi)
- `POST http://127.0.0.1:5173/api/auth/login.php` (`admin.putra@lokal.test`) -> `HTTP 200`, role `admin`
- `GET http://127.0.0.1:5173/api/santri.php` (Bearer token admin putra) -> `2` santri unit `putra` (filter unit aktif)
