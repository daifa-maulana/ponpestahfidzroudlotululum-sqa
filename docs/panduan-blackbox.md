# Panduan Pengujian Blackbox Testing (`TahfidzRU-SQA-Testing`)

Dokumen ini menjadi panduan lengkap bagi **Tim Blackbox (2 orang)** untuk memahami tools, teknik, pembagian tugas per anggota, langkah demo browser, hingga rancangan skenario test otomatis di `tests/blackbox/`.

---

## 1. Status Kesiapan Tools (Sudah Terpasang vs GUI Eksternal)

| Tool | Status di Proyek | Fungsi |
| :--- | :--- | :--- |
| **Vitest** (`^5.1.2`) | **Sudah terpasang** di `package.json` | Test runner utama (`npm test`) |
| **React Testing Library** (`^16.3.3`) | **Sudah terpasang** di `package.json` | Render komponen React dan query elemen UI |
| **`@testing-library/user-event`** (`^14.6.14`) | **Sudah terpasang** di `package.json` | Simulasi ketikan & klik pengguna |
| **`@testing-library/jest-dom`** (`^8.0.0`) | **Sudah terpasang** di `package.json` | Assertion DOM (`toBeInTheDocument`, dll.) |
| **`jsdom`** (`^31.0.1`) | **Sudah terpasang** di `package.json` | Environment DOM virtual di Node.js |
| **Browser (Chrome / Edge) + DevTools** | Tersedia di OS Windows | Demo live manual di `http://localhost:5173` saat video tutorial |

---

## 2. Pembagian Tugas 2 Orang (Tim Blackbox)

Agar kedua anggota memegang bagian yang jelas dan tidak tumpang tindih:

| Anggota | Fokus Modul & File | Skenario Tanggung Jawab | Bagian di Video Tutorial (~4 menit) |
| :--- | :--- | :--- | :--- |
| **Anggota 1 — Blackbox** | **Autentikasi & Registrasi UI**<br>- `src/pages/Login.tsx`<br>- `src/pages/Register.tsx`<br>📄 File test: `tests/blackbox/auth.blackbox.test.tsx` | **BB-01 s.d. BB-07**<br>(Login valid/invalid, network error, toggle password, checkbox Ingat Saya, BVA password 7/8/9 karakter, duplikasi email) | Menjelaskan konsep Blackbox (EP & BVA), demo manual `/register` & `/login` di browser, serta menjalankan test `auth.blackbox.test.tsx` |
| **Anggota 2 — Blackbox** | **Form Operasional & Filter UI**<br>- `src/pages/admin/SantriManagement.tsx`<br>- `src/pages/admin/TahfidzManagement.tsx`<br>- `src/pages/wali/UangJajanWali.tsx` / `UangJajanManagement.tsx`<br>📄 File test: `tests/blackbox/operasional.blackbox.test.tsx` | **BB-08 s.d. BB-12**<br>(Pencarian/filter tipe santri, validasi wajib nama/NIS, pagination BVA 10/11 data, validasi setoran tanpa santri & mode `Yanbu'a`/`per_juz`, BVA nominal top up `0`/`-1`/`1`) | Demo manual filter Santri & input nominal `0` pada Uang Jajan di browser, menjalankan test `operasional.blackbox.test.tsx`, serta melaporkan temuan bug UI |

---

## 3. Teknik Pengujian Blackbox

### 3.1 Equivalence Partitioning (EP)
Membagi input menjadi kelas partisi **Valid** dan **Invalid** tanpa melihat percabangan internal kode:

| Modul & Field | Partisi Valid | Partisi Invalid |
| :--- | :--- | :--- |
| **Login — Email** | Email terdaftar (`admin.putra@lokal.test`) | Kosong (`""`), tanpa `@` (`admin`), belum terdaftar (`x@lokal.test`) |
| **Login — Password** | Sesuai akun (`SqaDummy#2026`) | Salah (`Salah123`), kosong (`""`) |
| **Register — Nama Lengkap** | Non-kosong (`"Budi Santoso"`) | Kosong (`""`) |
| **Register — Email** | Email baru valid (`wali.baru@lokal.test`) | Sudah terdaftar (`wali1.dummy@lokal.test`), format invalid |
| **Santri — Tipe & Search** | Tipe `Semua` / `Mukim` / `Non-Mukim`; keyword cocok nama/NIS | Keyword tidak cocok satu pun santri (`"ZZZZZ"`) |
| **Tahfidz — Pilih Santri** | Santri sudah dipilih | Belum memilih santri (`selectedSantri === ""`) |
| **Uang Jajan — Nominal** | Angka `> 0` (`1`, `50000`) | `<= 0` (`0`, `-5000`), kosong (`""`) |

### 3.2 Boundary Value Analysis (BVA)
Menguji nilai tepat di **batas bawah - 1**, **tepat batas**, dan **batas + 1**:

| Target Aturan | Batas di UI | Nilai Uji BVA | Expected Result |
| :--- | :--- | :--- | :--- |
| **Password Register** (`minLength={8}`) | `8` karakter | `7` char (`"1234567"`), `8` char (`"12345678"`), `9` char (`"123456789"`) | `7` ditolak validasi form; `8` & `9` lolos |
| **Nominal Top Up Wali** (`Number(formAmount) <= 0`) | `> 0` (batas minimum `1`) | `-1`, `0`, `1`, `10000` | `-1` & `0` ditolak pesan *"Mohon masukkan nominal yang valid"*; `1` & `10000` diterima |
| **Pagination Tabel Santri** (`PAGE_SIZE = 10`) | `10` baris per halaman | `10` santri, `11` santri | `10` santri = 1 halaman; `11` santri = 2 halaman (baris ke-11 di halaman 2) |

---

## 4. Langkah Pengujian Manual di Browser (Untuk Demo Video)

1. Jalankan aplikasi lokal (pastikan database dummy sudah ter-seed):
   ```powershell
   npm run seed
   npm run dev:all
   ```
2. Buka `http://localhost:5173`.
3. **Demo Anggota 1** (`/register` & `/login`):
   - Masuk ke `/register` → isi nama, email `uji.bb@lokal.test`, password `1234567` (7 karakter) → klik **Daftar Sekarang** → tunjukkan validasi browser menolak submit.
   - Ganti password menjadi `12345678` (8 karakter) → klik **Daftar Sekarang** → tampil layar *"Pendaftaran Berhasil!"*.
   - Masuk ke `/login` → uji password salah → tampil alert error merah; uji `admin.putra@lokal.test` + `SqaDummy#2026` → masuk ke `/admin`.
   - *(Catatan keamanan)*: sebelumnya di kode sumber terdapat mock bypass hardcoded di `AuthContext.tsx`, namun telah disanitasi untuk kebutuhan repository publik.
4. **Demo Anggota 2** (`/admin/santri` & `/wali/uang-jajan`):
   - Login admin (`admin.putra@lokal.test`), buka menu **Data Santri**, uji filter `Mukim` / `Non-Mukim` dan kolom pencarian nama/NIS.
   - Login wali (`wali1.dummy@lokal.test`), buka **Uang Jajan**, klik Top Up lalu masukkan nominal `0` → tunjukkan toast error muncul dan request tidak terkirim.

---

## 5. Rancangan Lengkap Skenario Unit Test (`tests/blackbox/`)

| ID | PIC | Modul | Teknik | Input & Langkah Uji | Expected Output |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **BB-01** | Anggota 1 | `Login.tsx` | EP (Valid) | Ketik `admin.putra@lokal.test` & `SqaDummy#2026`, klik submit | Fungsi `login` terpanggil dan navigasi berpindah ke `/admin` |
| **BB-02** | Anggota 1 | `Login.tsx` | EP (Invalid) | Submit email valid + password salah (mock reject `"Email atau password salah"`) | Teks error `"Email atau password salah"` tampil di form |
| **BB-03** | Anggota 1 | `Login.tsx` | EP (Invalid) | Simulasi error `"Failed to fetch"` saat submit | Teks `"Gagal menghubungi server. Periksa koneksi internet Anda."` tampil |
| **BB-04** | Anggota 1 | `Login.tsx` | EP (UI Toggle & Remember Me) | Klik tombol toggle mata dan ubah checkbox `"Ingat Saya"` lalu submit | Atribut `type` berubah `"password"` ↔ `"text"` dan `localStorage.getItem('remember_me')` mencerminkan pilihan |
| **BB-05** | Anggota 1 | `Register.tsx` | BVA (`min-1`) | Ketik nama, email, dan password 7 karakter (`1234567`), serta uji format email tanpa `@` | Input gagal validasi HTML5 (`validity.tooShort === true` / `typeMismatch === true`) & `api.register` tidak dipanggil |
| **BB-06** | Anggota 1 | `Register.tsx` | BVA (`min`) | Ketik nama, email baru, dan password tepat 8 karakter (`12345678`), klik daftar | `api.register` dipanggil dan layar menampilkan `"Pendaftaran Berhasil!"` |
| **BB-07** | Anggota 1 | `Register.tsx` | EP (Duplicate) | Daftar saat `api.register` melempar error HTTP 409 | Pesan error duplikasi email tampil di form |
| **BB-08** | Anggota 2 | `SantriManagement.tsx` | EP & BVA (Filter/Pagination) | Render 11 santri dummy, filter `Non-Mukim`, lalu cari `"Zaid"` | Pagination awalnya membatasi 10 baris di hal 1; setelah filter hanya menampilkan santri cocok |
| **BB-09** | Anggota 2 | `SantriManagement.tsx` | EP (Required Input) | Buka modal tambah santri, kosongkan `name`/`nis` vs isi data valid | Input wajib menolak submit jika kosong; data valid memanggil `createSantri` |
| **BB-10** | Anggota 2 | `TahfidzManagement.tsx` | EP (Invalid & Mode) | Submit form setoran saat belum memilih santri; lalu pilih santri `yanbua` vs `bilghoib` (`per_juz`) | Belum pilih santri → toast `"Pilih santri terlebih dahulu"`; field input menyesuaikan tingkat/mode |
| **BB-11** | Anggota 2 | `UangJajanWali.tsx` | BVA (`-1`, `0`, `1`) | Buka modal top up, submit nominal `-1` dan `0`, lalu ulangi dengan nominal `1` | `-1` dan `0` memicu toast `"Mohon masukkan nominal yang valid"`; nominal `1` memanggil `createTransaction` |

*(Sertakan komentar di atas tiap test berisi: ID, Modul, Skenario, Input/Partisi/BVA, dan Expected Result.)*
