# Panduan Pengujian Greybox Testing (`TahfidzRU-SQA-Testing`)

Dokumen ini menjadi panduan lengkap bagi **Tim Greybox (2 orang)** untuk melakukan pengujian dengan **pengetahuan parsial** (struktur endpoint `/api/*.php`, klaim token JWT, dan skema tabel database), serta memverifikasi **response HTTP sekaligus isi tabel database**.

---

## 1. Status Kesiapan Tools

| Tool | Status di Proyek / Sistem | Fungsi |
| :--- | :--- | :--- |
| **Vitest** (`^5.1.2`) | **Sudah terpasang** di `package.json` | Test runner |
| **Supertest** (`^7.3.2`) | **Sudah terpasang** di `package.json` | Mengirim HTTP request otomatis ke `createLocalApp()` tanpa perlu server eksternal |
| **`node:sqlite`** | **Bawaan Node.js `v24.18.0`** | Database test terisolasi (`:memory:`) yang dibersihkan setelah setiap test |
| **`bcryptjs`** (`^3.0.3`) | **Sudah terpasang** di `package.json` | Verifikasi hash password di database |
| **Postman** / **Thunder Client** | GUI Eksternal (opsional untuk demo) | Mengirim request manual ke `http://127.0.0.1:3001/api/...` saat rekaman video |
| **SQLite Viewer** (VS Code) / **DB Browser for SQLite** | GUI Eksternal (opsional untuk demo) | Membuka `./local-db/dev.sqlite` untuk membuktikan isi tabel berubah secara visual |

---

## 2. Pembagian Tugas 2 Orang (Tim Greybox)

| Anggota | Fokus Endpoint & Tabel DB | Skenario Tanggung Jawab | Bagian di Video Tutorial (~5 menit) |
| :--- | :--- | :--- | :--- |
| **Anggota 1 — Greybox** | **Autentikasi, User Approval, & Santri**<br>- `/api/auth/register.php`, `/api/auth/login.php`<br>- `/api/santri.php`<br>- `/api/users.php`<br>- Tabel `users`, `santri`<br>📄 File test: `tests/greybox/auth-santri.greybox.test.ts` | **GB-01 s.d. GB-05**<br>(Verifikasi `password_hash` bcrypt di DB, penolakan `is_approved=0`, isolasi `unit` & `wali_id`, constraint unik `nis`, RBAC `admin` vs `superadmin`) | Menjelaskan konsep Greybox & skema tabel `users`/`santri`, demo Postman + cek `users` di SQLite Viewer, lalu menjalankan suite test `auth-santri.greybox.test.ts` |
| **Anggota 2 — Greybox** | **Transaksi Uang Jajan, Absensi, & Relasi DB**<br>- `/api/transactions.php`<br>- `/api/absensi.php`<br>- `/api/dashboard.php`<br>- Tabel `transactions`, `absensi`<br>📄 File test: `tests/greybox/transaksi-absensi.greybox.test.ts` | **GB-06 s.d. GB-10**<br>(Penolakan uang jajan santri putri, alur `Pending`→`Paid`, proteksi hapus wali, upsert unique key `absensi`, `ON DELETE CASCADE`, integritas statistik dashboard) | Demo Postman transaksi santri putra vs putri + cek tabel `transactions`/`absensi`, menjalankan suite test `transaksi-absensi.greybox.test.ts`, serta menjelaskan temuan bug integrasi backend asli |

---

## 3. Pengetahuan Parsial (Skema Tabel & Akun Dummy Lokal)

### 3.1 Akun Dummy Lokal (`local-server/seed.ts`)
Semua akun dummy menggunakan password: **`SqaDummy#2026`**

| ID | Email | Role | Unit | `is_approved` |
| :--- | :--- | :--- | :--- | :--- |
| `u-super-01` | `superadmin.dummy@lokal.test` | `superadmin` | `all` | `1` |
| `u-admin-putra-01` | `admin.putra@lokal.test` | `admin` | `putra` | `1` |
| `u-admin-putri-01` | `admin.putri@lokal.test` | `admin` | `putri` | `1` |
| `u-pengurus-01` | `pengurus.dummy@lokal.test` | `pengurus` | `putra` | `1` |
| `u-pengajar-01` | `pengajar.dummy@lokal.test` | `pengajar` | `putra` | `1` |
| `u-wali-01` | `wali1.dummy@lokal.test` | `wali` | `putra` | `1` |
| `u-wali-02` | `wali2.dummy@lokal.test` | `wali` | `putri` | `1` |
| `u-pending-01` | `pending.pengajar@lokal.test` | `pengajar` | `putra` | `0` |

### 3.2 Data Santri Dummy (`local-server/seed.ts`)
- `s-putra-01` (NIS `2026001`, kategori `putra`, `wali_id = u-wali-01`)
- `s-putra-02` (NIS `2026002`, kategori `putra`, `wali_id = u-wali-01`)
- `s-putri-01` (NIS `2026101`, kategori `putri`, `wali_id = u-wali-02`)

---

## 4. Panduan Demo Manual di Postman + SQLite Viewer

### Persiapan
```powershell
npm run seed
npm run dev:api
```
*(API berjalan di `http://127.0.0.1:3001`, DB berada di `./local-db/dev.sqlite`)*

### Skenario Demo Anggota 1 (Postman + Tabel `users` & `santri`)
1. **Register & Cek Hashing Password**:
   - **POST** `http://127.0.0.1:3001/api/auth/register.php`
   - Header: `Content-Type: application/json`
   - Body:
     ```json
     {
       "full_name": "Pengajar Demo Greybox",
       "email": "pengajar.gb@lokal.test",
       "password": "PasswordAman99",
       "role": "pengajar"
     }
     ```
   - **Hasil API**: `201 Created` (`is_approved: false`).
   - **Cek DB (`users`)**: Buka `./local-db/dev.sqlite` → tabel `users` → buktikan kolom `password_hash` bernilai `$2b$10$...` (ter-hash bcrypt, bukan plaintext) dan `is_approved = 0`.
2. **Login Admin Putra & Uji Isolasi Unit**:
   - **POST** `http://127.0.0.1:3001/api/auth/login.php`
   - Body: `{"email": "admin.putra@lokal.test", "password": "SqaDummy#2026"}` → salin `token`.
   - **GET** `http://127.0.0.1:3001/api/santri.php` dengan header `Authorization: Bearer <token>` → hanya menampilkan santri `putra` (`s-putra-01`, `s-putra-02`).

### Skenario Demo Anggota 2 (Postman + Tabel `transactions` & `absensi`)
1. **Uji Penolakan Uang Jajan Santri Putri**:
   - **POST** `http://127.0.0.1:3001/api/transactions.php` (pakai token `admin.putra@lokal.test` atau `superadmin.dummy@lokal.test`)
   - Body:
     ```json
     {
       "santri_id": "s-putri-01",
       "amount": 50000,
       "type": "Uang Masuk",
       "description": "Uji santri putri"
     }
     ```
   - **Hasil API**: `400 Bad Request` (`"Sistem uang jajan hanya berlaku untuk santri putra"`).
   - **Cek DB (`transactions`)**: Pastikan tidak ada transaksi baru untuk `s-putri-01`.
2. **Uji Override Status `Pending` Saat Wali Ajukan Top Up**:
   - Login sebagai `wali1.dummy@lokal.test`, lalu kirim `POST /api/transactions.php` untuk `s-putra-01` dengan mencoba mengirim `"status": "Paid"` dan `"type": "Uang Keluar"` di JSON body.
   - **Cek DB (`transactions`)**: Buktikan server mengabaikan manipulasi input tersebut dan menyimpan `status = 'Pending'` serta `type = 'Uang Masuk'`.

---

## 5. Rancangan Lengkap Skenario Test Otomatis (`tests/greybox/`)

Seluruh test otomatis dijalankan pada DB `:memory:` yang direset sebelum dan dibersihkan setelah setiap test (`beforeEach`/`afterEach`):

| ID | PIC | Endpoint & Tabel | Skenario Uji | Expected Response & Kondisi DB |
| :--- | :--- | :--- | :--- | :--- |
| **GB-01** | Anggota 1 | `POST /api/auth/register.php` → `users` | Registrasi role `pengajar` baru | HTTP `201`; di tabel `users`, `password_hash` valid bcrypt (`bcrypt.compareSync` true, bukan plaintext) dan `is_approved = 0` |
| **GB-02** | Anggota 1 | `POST /api/auth/login.php` → `users` | Login dengan password salah & login akun `pending.pengajar@lokal.test` | Password salah → `401`; akun `is_approved=0` → `403` |
| **GB-03** | Anggota 1 | `GET /api/santri.php` → `santri` | Request tanpa token, token `admin.putra`, token `wali1` | Tanpa token → `401`; `admin.putra` hanya lihat `putra`; `wali1` hanya lihat `wali_id = u-wali-01` |
| **GB-04** | Anggota 1 | `POST /api/santri.php` → `santri` | Admin tambah santri dengan `nis` duplikat (`2026001`); wali mencoba tambah santri | Duplikat `nis` → `409` dan jumlah baris `santri` tidak bertambah; wali → `403` |
| **GB-05** | Anggota 1 | `PUT & DELETE /api/users.php` → `users` | `admin` biasa ubah `role` user menjadi `superadmin` atau hapus user; lalu uji oleh `superadmin` | `admin` ditolak `403` & DB tidak berubah; `superadmin` berhasil (`200`) |
| **GB-06** | Anggota 2 | `POST /api/transactions.php` → `transactions` | Input transaksi untuk santri `putri` (`s-putri-01`) | HTTP `400`; `SELECT COUNT(*) FROM transactions WHERE santri_id='s-putri-01'` tetap `0` |
| **GB-07** | Anggota 2 | `POST /api/transactions.php` → `transactions` | `wali1` ajukan top up untuk anaknya dengan mencoba menyisipkan `status: 'Paid'` vs untuk anak wali lain (`s-putri-01` / santri milik `wali2`) | Untuk anak sendiri → `201` dengan `status='Pending'` & `type='Uang Masuk'` di DB; untuk santri lain → `403` |
| **GB-08** | Anggota 2 | `PUT & DELETE /api/transactions.php` → `transactions` | Admin approve `tx-03` (`Pending` → `Paid`), lalu `wali1` mencoba menghapus `tx-03` | Approve → `200` (`status='Paid'` di DB); hapus oleh wali setelah `Paid` → `403` & baris tetap ada |
| **GB-09** | Anggota 2 | `POST /api/absensi.php` → `absensi` | Kirim absensi `Hadir` lalu kirim ulang tanggal/sesi/tipe sama dengan `Sakit` | HTTP `200`; di tabel `absensi` tetap hanya `1` baris dengan `status='Sakit'` |
| **GB-10** | Anggota 2 | `DELETE /api/santri.php` & `GET /api/dashboard.php` | Verifikasi statistik `pendingTransactions` lalu `admin` menghapus santri `s-putra-01` | `pendingTransactions` cocok dengan jumlah `status='Pending'` di tabel `transactions`; setelah delete, baris anak di `absensi`, `tahfidz`, `transactions` ikut terhapus (`CASCADE`) |

---

## 6. Daftar Indikasi Bug Asli untuk Dicatat Tim (Jangan Diperbaiki Diam-Diam)

Sesuai standar SQA, jika pengujian atau inspeksi menemukan bug nyata pada kode aplikasi asli, **catat sebagai temuan bug** (ID Bug, langkah reproduksi, severity) untuk dimasukkan ke laporan akhir:
1. `backend/api/auth/login.php` (baris 122–132): Menerima password sembarang untuk user terdaftar lalu menimpa `password_hash` di database (*Critical*).
2. `backend/api/ijazah.php`: File endpoint tidak ada di folder `backend/api/`, meskipun dipanggil oleh `src/lib/api.ts` (*High*).
3. `src/pages/admin/AdminDashboard.tsx` (baris 57): Memfilter `tr.status === 'pending'` (huruf kecil), padahal status tersimpan `'Pending'` (huruf kapital) sehingga counter selalu `0` (*Medium*).
4. `backend/api/dashboard.php` (baris 8): Menghitung `pendingTransactions` dari tabel `users` (`is_approved=0`), bukan dari tabel `transactions` (*Medium*).
