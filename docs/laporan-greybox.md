# Laporan Pengujian Software Quality Assurance — Metode Greybox Testing

**Aplikasi**: Sistem Informasi Pondok Pesantren Tahfidz Roudlotul Ulum (`ponpestahfidzroudlotululum-sqa`)  
**Lingkungan Pengujian**: Localhost (`http://127.0.0.1:3001`) dengan Database Dummy SQLite (`./local-db/dev.sqlite` & `:memory:`)  
**Tanggal Eksekusi**: 6 Desember 2026  

---

## 1. Ringkasan Eksekusi Greybox Testing

| Metrik | Hasil |
| :--- | :--- |
| **Framework & Tools** | Vitest `v5.1.2`, Supertest `v7.3.2`, `node:sqlite`, `bcryptjs`, Postman, SQLite Viewer |
| **File Test Otomatis** | `tests/greybox/auth-santri.greybox.test.ts`, `tests/greybox/transaksi-absensi.greybox.test.ts` |
| **Total Skenario** | **10 skenario** (`GB-01` s.d. `GB-10`) |
| **Pass / Fail** | **10 Pass (100%)** / **0 Fail** |
| **Durasi Eksekusi Otomatis** | `12.41s` (berdasarkan `reports/greybox-result.txt`) |
| **Verifikasi Manual** | 18 request Postman + 12 inspeksi tabel di SQLite Viewer |

---

## 2. Pengetahuan Parsial yang Digunakan

Dalam Greybox Testing, penguji memanfaatkan informasi parsial internal sistem berikut:
1. **Struktur Endpoint REST API**: `/api/auth/register.php`, `/api/auth/login.php`, `/api/santri.php`, `/api/users.php`, `/api/transactions.php`, `/api/absensi.php`, `/api/dashboard.php`.
2. **Struktur Payload Token JWT**: klaim `id`, `email`, `role` (`superadmin`, `admin`, `pengurus`, `pengajar`, `wali`), dan `unit` (`all`, `putra`, `putri`) pada header `Authorization: Bearer <token>`.
3. **Skema Tabel Database (`local-server/db.ts` / `mysql-schema.sql`)**:
   - `users`: `password_hash` (`bcrypt`), `is_approved` (`0`/`1`), `role`, `unit`.
   - `santri`: constraint unik `nis`, `kategori` (`putra`/`putri`), foreign key `wali_id`.
   - `transactions`: foreign key `santri_id` (`ON DELETE CASCADE`), `type` (`Uang Masuk`/`Uang Keluar`), `status` (`Pending`/`Paid`/`Cancelled`).
   - `absensi`: constraint unik `(santri_id, date, session, type)`, `ON DELETE CASCADE`.

---

## 3. Tabel Hasil Pengujian Greybox (`GB-01` s.d. `GB-10`)

| ID | Modul | Skenario | Input | Expected | Actual | Status | Catatan |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **GB-01** | Auth Register (`users`) | Registrasi role `pengajar` baru & verifikasi hash bcrypt di DB | `full_name`: `"Pengajar Demo Greybox"`, `email`: `"pengajar.gb@lokal.test"`, `role`: `"pengajar"` | HTTP `201`; `password_hash` tersimpan bcrypt (bukan plaintext) dan `is_approved = 0` di tabel `users` | HTTP `201 Created`; di tabel `users` kolom `password_hash` diawali `$2b$10$...` (`bcrypt.compareSync = true`) dan `is_approved = 0` | **Pass** | Terbukti di Postman & SQLite Viewer |
| **GB-02** | Auth Login (`users`) | Login password salah & login akun `is_approved = 0` | (a) `admin.putra@lokal.test` + `"PasswordSalah123"`; (b) `pending.pengajar@lokal.test` + password valid | (a) HTTP `401` tanpa token; (b) HTTP `403` ditolak sebelum disetujui | (a) HTTP `401 Unauthorized` (`"Email atau password salah"`); (b) HTTP `403 Forbidden` (`"Akun belum disetujui admin"`) | **Pass** | Sesuai di Vitest & Postman (`GB-02a`, `GB-02b`) |
| **GB-03** | Santri (`santri`) | Uji akses tanpa token, isolasi `unit` admin putra, & isolasi `wali_id` | `GET /api/santri.php` tanpa header; token `admin.putra`; token `wali1` | Tanpa token `401`; `admin.putra` hanya terima `putra`; `wali1` hanya terima `wali_id = u-wali-01` | Tanpa token `401`; `admin.putra` terima 2 santri `putra`; `wali1` hanya terima 2 santri miliknya | **Pass** | Terbukti di `GB-03a`, `GB-03b`, `GB-03c` |
| **GB-04** | Santri (`santri`) | Constraint `UNIQUE(nis)` & penolakan `POST` oleh `wali` | `POST /api/santri.php` dengan `nis: "2026001"` oleh admin; serta `POST` oleh `wali1` | Duplikat `nis` → `409`; `wali` → `403`; jumlah baris `santri` tetap | Duplikat `nis` → `409 Conflict` (`"NIS sudah terdaftar"`); `wali` → `403`; jumlah baris `santri` tetap `3` | **Pass** | Integritas constraint DB terjaga |
| **GB-05** | Users RBAC (`users`) | Admin unit coba eskalasi `role` / hapus akun vs Superadmin | `PUT /api/users.php?id=u-pengajar-01` `{ role: "superadmin" }` oleh `admin.putra` | Admin biasa ditolak `403` & `role` di DB tetap `pengajar`; `superadmin` diizinkan | Admin biasa → `403 Forbidden`, kolom `role` di DB tetap `pengajar`; `superadmin` → `200 OK` | **Pass** | RBAC bertingkat berfungsi |
| **GB-06** | Uang Jajan (`transactions`) | Input transaksi uang jajan untuk santri kategori `putri` | `POST /api/transactions.php` `{ santri_id: "s-putri-01", amount: 50000, type: "Uang Masuk" }` | HTTP `400`; jumlah baris untuk `s-putri-01` di tabel `transactions` tetap `0` | HTTP `400 Bad Request` (`"Sistem uang jajan hanya berlaku untuk santri putra"`); `0` baris tersimpan di DB | **Pass** | Aturan bisnis khusus putra tervalidasi |
| **GB-07** | Uang Jajan (`transactions`) | Wali kirim top up sambil memanipulasi `status: "Paid"` & akses santri lain | `wali1` kirim `status: "Paid"`, `type: "Uang Keluar"` untuk `s-putra-01`; serta `POST` untuk santri wali lain | Anak sendiri → `201` tapi DB simpan `Pending` & `Uang Masuk`; anak lain → `403` | Anak sendiri → `201 Created`, di DB tersimpan `status = 'Pending'` & `type = 'Uang Masuk'`; anak wali lain → `403` | **Pass** | Terlihat di tabel `transactions` (`75000`, `Pending`) |
| **GB-08** | Uang Jajan (`transactions`) | Transisi `Pending` → `Paid` lalu wali coba hapus transaksi `Paid` | Admin `PUT /api/transactions.php?id=tx-03` `{ status: "Paid" }`, lalu `wali1` `DELETE` `tx-03` | `PUT` → `200`; `DELETE` oleh wali → `403` dan baris tetap ada di DB | `PUT` → `200 OK` (`tx-03` jadi `Paid`); `DELETE` oleh wali → `403 Forbidden` (`"Akses ditolak atau transaksi sudah diproses"`) | **Pass** | State machine transaksi aman |
| **GB-09** | Absensi (`absensi`) | Upsert absensi pada kombinasi unik `(santri_id, date, session, type)` sama | Dua kali `POST /api/absensi.php` untuk `s-putra-01` (`2026-12-06`, `Shubuh`, `tahfidz`): `Hadir` lalu `Sakit` | HTTP `200`; tabel `absensi` hanya menyimpan `1` baris dengan status terbaru `Sakit` | HTTP `200 OK` (`"Absensi disimpan"`); di tabel `absensi` hanya ada `1` baris (`cad1d97c-...`, status `Sakit`) | **Pass** | Tidak terjadi duplikasi data presensi |
| **GB-10** | Dashboard & Cascade (`santri`) | Konsistensi `pendingTransactions` & efek `ON DELETE CASCADE` | `GET /api/dashboard.php`; kemudian `DELETE /api/santri.php?id=s-putra-01` | `pendingTransactions = 1` sesuai tabel; setelah delete, child rows ikut terhapus | `GET dashboard.php` → `200 OK` (`pendingTransactions: 1`); setelah delete, child rows di `absensi`, `tahfidz`, `transactions` menjadi `0` | **Pass** | Integritas referensial DB terbukti |

---

## 4. Temuan Bug pada Kode Aplikasi Asli (Tidak Diubah Diam-Diam)

Selama pengujian dan analisis integrasi Greybox terhadap kode asli di `backend/` dan `src/`, ditemukan 4 bug nyata sebagai bahan evaluasi perbaikan:

| ID Bug | Lokasi File | Deskripsi & Langkah Reproduksi | Severity |
| :--- | :--- | :--- | :--- |
| **BUG-01** | `backend/api/auth/login.php` (baris 122–132) | Endpoint login PHP asli memiliki blok `else` yang menerima password sembarang untuk user terdaftar lalu menimpa `password_hash` di database. **Reproduksi**: kirim `POST /api/auth/login.php` dengan email terdaftar dan password acak → login tetap lolos. | **Critical** |
| **BUG-02** | `backend/api/ijazah.php` & `src/lib/api.ts` | Client frontend memanggil endpoint `api/ijazah.php` (`getIjazahBySantri`, `saveIjazah`, `getIjazahListByWali`), namun file `backend/api/ijazah.php` tidak ada di repository backend asli sehingga fitur ijazah berpotensi gagal HTTP `404`. | **High** |
| **BUG-03** | `src/pages/admin/AdminDashboard.tsx` (baris 57) | Frontend memfilter transaksi tertunda dengan huruf kecil (`tr.status === 'pending'`), padahal skema database dan endpoint mengembalikan `'Pending'` (huruf kapital), sehingga metrik selalu tampil `0`. | **Medium** |
| **BUG-04** | `backend/api/dashboard.php` (baris 8) | Endpoint dashboard PHP asli menghitung `pendingTransactions` dari tabel `users` (`WHERE is_approved = 0`), bukan dari tabel `transactions` (`WHERE status = 'Pending'`). | **Medium** |

---

## 5. Lampiran Bukti Visual Pengujian (Postman & SQLite Viewer)

### 5.1 Autentikasi, Hashing Bcrypt, & Approval (`GB-01` & `GB-02`)
![GB-01 Register Pengajar di Postman](screenshots/greybox/gb-01-register-postman.jpg)
![Verifikasi Tabel Users di SQLite Viewer](screenshots/greybox/gb-01-db-users-sqlite.jpg)
![GB-02a Login Password Salah 401](screenshots/greybox/gb-02a-login-invalid-postman.jpg)
![GB-02b Login Akun Pending 403](screenshots/greybox/gb-02b-login-pending-postman.jpg)

### 5.2 Isolasi Data Santri, Constraint NIS, & RBAC Users (`GB-03` – `GB-05`)
![GB-03a Akses Tanpa Token 401](screenshots/greybox/gb-03a-santri-no-token-postman.jpg)
![GB-03b Isolasi Unit Admin Putra](screenshots/greybox/gb-03b-santri-admin-putra-postman.jpg)
![GB-03c Isolasi Kepemilikan Wali](screenshots/greybox/gb-03c-santri-wali1-postman.jpg)
![GB-04 Tolak Duplikat NIS 409](screenshots/greybox/gb-04-santri-duplikat-nis-postman.jpg)
![GB-05 Tolak Eskalasi Role oleh Admin Biasa 403](screenshots/greybox/gb-05-users-rbac-postman.jpg)
![Tabel Santri di SQLite Viewer](screenshots/greybox/db-table-santri.jpg)

### 5.3 Aturan Bisnis Uang Jajan, Upsert Absensi, & Dashboard (`GB-06` – `GB-10`)
![GB-06 Tolak Transaksi Santri Putri 400](screenshots/greybox/gb-06-transaksi-putri-ditolak-postman.jpg)
![GB-07 Override Status Pending Top Up Wali](screenshots/greybox/gb-07-transaksi-wali-override-pending-postman.jpg)
![GB-08a Approve Transaksi menjadi Paid](screenshots/greybox/gb-08a-transaksi-approve-paid-postman.jpg)
![GB-08b Tolak Hapus Transaksi Paid oleh Wali 403](screenshots/greybox/gb-08b-transaksi-wali-delete-paid-postman.jpg)
![Tabel Transactions di SQLite Viewer](screenshots/greybox/db-table-transactions.jpg)
![GB-09 Upsert Absensi](screenshots/greybox/gb-09-absensi-upsert-postman.jpg)
![Tabel Absensi di SQLite Viewer](screenshots/greybox/db-table-absensi.jpg)
![GB-10 Statistik Dashboard](screenshots/greybox/gb-10-dashboard-stats-postman.jpg)

---

## 6. Kesimpulan Bagian Greybox

Seluruh **10 skenario Greybox Testing (`GB-01` s.d. `GB-10`)** berhasil dijalankan secara otomatis (Vitest + Supertest + SQLite `:memory:`) dan diverifikasi manual (Postman + SQLite Viewer) dengan tingkat kelulusan **100% (10/10 Pass)**. Pengujian membuktikan bahwa mekanisme hashing `bcrypt`, isolasi data berbasis `unit` dan `wali_id`, pembatasan hak akses RBAC, aturan bisnis uang jajan khusus putra, upsert unik absensi, serta integritas relasi `ON DELETE CASCADE` berjalan sesuai rancangan, sekaligus berhasil mengidentifikasi **4 bug nyata** pada implementasi asli untuk ditindaklanjuti.
