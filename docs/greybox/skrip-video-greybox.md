# Naskah Video Tutorial Greybox Testing (`TahfidzRU`)

**Durasi**: ± 5–6 menit (untuk bagian Greybox berdua)  
**Urutan**: **Pembicara 1 (Anda)** tampil penuh dari awal sampai selesai bagian manual Postman & database, lalu dioper ke **Pembicara 2 (Partner)** untuk demo test otomatis & temuan bug.

---

## Persiapan Singkat Sebelum Tekan "Record"
1. **Pembicara 1 (Anda)**:
   - Buka terminal di VS Code, jalankan:
     ```powershell
     npm run seed
     npm run dev:api
     ```
   - Buka tab `local-server/db.ts` dan `local-db/dev.sqlite` (pakai **SQLite Viewer**).
   - Buka **Postman** (koleksi **TahfidzRU Greybox SQA Collection** sudah siap).
2. **Pembicara 2 (Partner)**:
   - Buka VS Code pada `tests/greybox/auth-santri.greybox.test.ts`, `tests/greybox/transaksi-absensi.greybox.test.ts`, dan `docs/greybox/laporan-greybox.md`.
   - Siapkan terminal VS Code di bagian bawah (ketik `cls` supaya bersih).

---

# BAGIAN 1 — PEMBICARA 1 (ANDA)

### 1. Pembukaan & Penjelasan Konsep (`00:00 – 00:45`)
**Layar**: VS Code membuka `local-server/db.ts` (scroll pelan tabel `users`, `santri`, `transactions`, `absensi`).

> **Yang Anda ucapkan**:  
> *"Halo semuanya. Sekarang kita masuk ke bagian ketiga, yaitu **Greybox Testing** pada website Pondok Pesantren Tahfidz Roudlotul Ulum.*  
> *Simpelnya, Greybox Testing itu gabungan dari Blackbox dan Whitebox. Jadi saat mengetes, kami tahu sebagian isi dalam sistemnya—kami tahu alamat API-nya, tahu isi token loginnya, dan tahu bentuk tabel database-nya seperti yang ada di layar ini (tabel `users`, `santri`, `transactions`, dan `absensi`).*  
> *Semua pengetesan ini kami jalankan aman di laptop lokal (`localhost`) pakai database dummy SQLite, jadi tidak mengganggu website aslinya."*

---

### 2. Demo Postman + Cek Database SQLite (`00:45 – 02:55`)
**Layar**: Pindah ke **Postman**.

#### Langkah A — Daftar Akun Baru & Cek Enkripsi Password (`GB-01`)
- **Klik** `GB-01 Register Pengajar Baru` → tunjukkan isi **Body** (`pengajar.gb@lokal.test`, password `"PasswordAman99"`, role `"pengajar"`) → klik **Send**.
- **Tunggu muncul `201 Created`**.

> **Yang Anda ucapkan**:  
> *"Pertama kita coba daftar akun pengajar baru lewat Postman (`GB-01`). Password yang kita ketik di sini adalah `'PasswordAman99'`.*  
> *Hasilnya sukses `201 Created`, dan tertulis `is_approved: false` karena akun pengajar butuh persetujuan admin dulu.*  
> *Sekarang kita cek langsung ke database-nya, apakah password-nya aman atau masih kelihatan tulisan aslinya?"*

- **Pindah layar ke VS Code** → buka `dev.sqlite` → klik tabel **`users`** → klik tombol **Refresh** → tunjuk baris ke-9 (`pengajar.gb@lokal.test`).

> **Yang Anda ucapkan**:  
> *"Nah, bisa dilihat di tabel `users`, akun `pengajar.gb@lokal.test` sudah masuk. Di kolom `password_hash`, password-nya bukan `'PasswordAman99'` lagi, tapi sudah diacak (di-hash pakai `bcrypt`). Dan `is_approved`-nya `0`. Ini membuktikan data password di database tersimpan aman."*

#### Langkah B — Coba Login Salah & Akun Belum Disetujui (`GB-02a` & `GB-02b`)
- **Pindah ke Postman** → klik `GB-02a Login Password Salah` → klik **Send** (tunjukkan `401 Unauthorized`).
- Klik `GB-02b Login Akun Pending` → klik **Send** (tunjukkan `403 Forbidden`).

> **Yang Anda ucapkan**:  
> *"Lanjut ke `GB-02`. Kalau kita login pakai password salah, langsung ditolak `401 Unauthorized`. Dan kalau akun pengajar yang belum disetujui admin tadi mencoba login, sistem juga menolak dengan `403 Forbidden`."*

#### Langkah C — Cek Hak Akses & Aturan Uang Jajan (`Login Admin Putra`, `GB-03b`, `GB-06`, `Login Wali 1`, `GB-07`)
- **Di Postman**:
  1. Klik `Login Admin Putra` → klik **Send** (`200 OK`).
  2. Klik `GB-03b Get Santri Admin Putra` → klik **Send** (tunjukkan isinya cuma santri putra).
  3. Klik `GB-06 Transaksi Uang Jajan Santri Putri` → klik **Send** (tunjukkan **`400 Bad Request`**).
  4. Klik `Login Wali 1` → klik **Send**.
  5. Klik `GB-07 Wali Top Up Coba Paksa Status Paid` → tunjukkan di **Body** ada `"status": "Paid"` → klik **Send** (`201 Created`).
- **Pindah ke VS Code (`dev.sqlite`)** → klik tabel **`transactions`** → klik **Refresh** → tunjuk baris nominal `75000`.

> **Yang Anda ucapkan**:  
> *"Berikutnya kita login sebagai Admin Putra. Saat kita panggil data santri (`GB-03b`), yang keluar hanya santri putra saja, santri putri tidak ikut terbawa.*  
> *Terus di `GB-06`, karena fitur uang jajan ini khusus santri putra, saat kita coba kirim transaksi untuk santri putri (`s-putri-01`), sistem langsung menolak dengan `400 Bad Request`.*  
> *Terakhir dari sisi Wali (`GB-07`), misalnya ada wali yang iseng mencoba memaksa kirim `status: 'Paid'` lewat API supaya saldo langsung masuk tanpa dicek admin. Walau responsenya `201 Created`, pas kita cek ke tabel `transactions` di database, sistem tetap menyimpan statusnya sebagai `'Pending'` dan jenisnya `'Uang Masuk'`. Jadi sistem tidak bisa diakali dari luar."*

#### Kalimat Operan ke Pembicara 2
> **Yang Anda ucapkan**:  
> *"Oke, itu tadi demo manual lewat Postman dan pengecekan tabel database langsung. Sekarang untuk pengetesan otomatisnya dari `GB-01` sampai `GB-10` beserta temuan bug-nya akan dilanjutkan oleh rekan saya. Silakan."*

---
---

# BAGIAN 2 — PEMBICARA 2 (PARTNER)

*(Pembicara 1 Stop Share Screen → Pembicara 2 Share Screen menampilkan **VS Code**)*

### 1. Penjelasan Singkat Test Otomatis (`02:55 – 03:45`)
**Layar**: VS Code membuka `tests/greybox/auth-santri.greybox.test.ts` (tunjukkan bagian atas `beforeEach` & `afterEach`), lalu pindah sebentar ke `tests/greybox/transaksi-absensi.greybox.test.ts` (scroll ke `GB-09` & `GB-10`).

> **Yang Partner ucapkan**:  
> *"Terima kasih. Saya lanjutkan untuk bagian pengetesan otomatis Greybox-nya.*  
> *Kalau tadi di Postman kita klik satu-satu secara manual, di sini kita buatkan script test otomatis pakai **Vitest** dan **Supertest** supaya seluruh skenario `GB-01` sampai `GB-10` bisa dites sekaligus hanya dengan satu perintah.*  
> *Di tiap test, kita pakai database sementara di memori (`:memory:`). Jadi sebelum satu test jalan, database-nya diisi data dummy baru (`beforeEach`), lalu setelah selesai langsung ditutup/dibersihkan (`afterEach`). Dengan cara ini, test tidak saling mengganggu dan hasilnya selalu konsisten.*  
> *Selain skenario login dan transaksi tadi, di file kedua ini juga ada `GB-09` untuk memastikan absen di tanggal dan sesi yang sama tidak membuat data ganda, dan `GB-10` untuk memastikan kalau data santri dihapus, data absen serta transaksinya ikut terhapus otomatis."*

---

### 2. Menjalankan Test Live di Terminal (`03:45 – 04:30`)
**Layar**: Fokus ke Terminal di bawah VS Code. Ketik perintah berikut dan tekan **Enter**:
```powershell
npx vitest run tests/greybox
```
*(Tunggu beberapa detik sampai muncul `Test Files 2 passed (2)` dan `Tests 10 passed (10)`.)*

> **Yang Partner ucapkan**:  
> *"Sekarang kita coba jalankan langsung di terminal dengan mengetik `npx vitest run tests/greybox`.*  
> *(Tunggu proses selesai)*  
> *Bisa kita lihat hasilnya: kedua file test berhasil jalan, dan seluruh **10 skenario (`GB-01` sampai `GB-10`) berstatus PASS** semua tanpa ada yang gagal."*

---

### 3. Penjelasan Temuan Bug & Penutup (`04:30 – 05:30`)
**Layar**: Buka `docs/greybox/laporan-greybox.md`, scroll ke bagian **4. Temuan Bug pada Kode Aplikasi Asli**.

> **Yang Partner ucapkan**:  
> *"Terakhir, dari hasil pemeriksaan kode asli aplikasi ini (di folder `backend/` dan `src/`), kami menemukan **4 bug nyata** yang kami catat di laporan untuk bahan perbaikan ke depannya:*  
> *1. **`BUG-01` (Bahaya/Critical)**: Di file login PHP asli (`backend/api/auth/login.php`), password apa saja yang diketik untuk akun terdaftar malah diterima dan langsung menimpa password lama di database.*  
> *2. **`BUG-02` (High)**: Di frontend ada pemanggilan fitur ijazah ke `api/ijazah.php`, tapi file `backend/api/ijazah.php`-nya belum ada di folder backend.*  
> *3. **`BUG-03` (Medium)**: Di halaman `AdminDashboard.tsx`, hitungan transaksi tertunda memakai tulisan huruf kecil `'pending'`, padahal di database tertulis `'Pending'` pakai huruf besar, jadi angkanya selalu 0.*  
> *4. **`BUG-04` (Medium)**: Di `backend/api/dashboard.php`, jumlah transaksi pending malah mengambil hitungan dari tabel `users`, bukan tabel `transactions`.*  
> *Semua hasil pengujian, log terminal, dan 30 screenshot bukti sudah kami rangkum rapi di `docs/greybox/laporan-greybox.pdf`.*  
> *Sekian penjelasan dan demo Greybox Testing dari kami berdua. Terima kasih!"*

---

## Catatan Kecil Biar Rekaman Mulus
- Kalau mau ulang *take* dari awal di Pembicara 1, jalankan `Remove-Item local-db\dev.sqlite` lalu `npm run seed` dulu supaya akun `pengajar.gb@lokal.test` belum terdaftar (kalau masih ada nanti muncul `409` bukan `201`).
- Baca dengan tempo santai saja; kalau salah ucap, diam 2 detik lalu ulangi kalimatnya supaya mudah dipotong saat editing video.
