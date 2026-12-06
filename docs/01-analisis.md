# Analisis Aplikasi Web TahfidzRU (`01-analisis.md`)

> [!NOTE]
> **Status Dokumen**: Seluruh kebutuhan fungsional dan non-fungsional di bawah ini merupakan **asumsi hasil analisis source code** (*reverse-engineered requirements* dari `src/`, `backend/`, dan `mysql-schema.sql`), karena tidak terdapat dokumen SRS formal di repository sumber.

---

## 1. Asumsi Requirement

### 1.1 Functional Requirements (Asumsi Hasil Analisis Kode)

| ID | Kategori | Pernyataan Kebutuhan (Asumsi dari Kode) | Sumber Kode Terkait |
| :--- | :--- | :--- | :--- |
| **FR-01** | Autentikasi | Pengguna dapat masuk menggunakan email/username dan kata sandi, menerima token sesi JWT, dan diarahkan ke dashboard sesuai peran (`superadmin`, `admin`, `pengurus`, `pengajar`, `wali`). | `src/pages/Login.tsx`, `src/contexts/AuthContext.tsx`, `backend/api/auth/login.php` |
| **FR-02** | Registrasi | Pengguna baru dapat mendaftar dengan nama lengkap, email unik, dan kata sandi minimal 8 karakter; akun `wali` otomatis disetujui, sedangkan `pengajar`/`pengurus` menunggu persetujuan admin. | `src/pages/Register.tsx`, `backend/api/auth/register.php`, `backend/auth/register.php` |
| **FR-03** | Manajemen Akun & RBAC | `admin` dapat menyetujui/mencabut persetujuan akun pada unitnya (`putra`/`putri`), sedangkan hanya `superadmin` yang dapat mengubah role, unit, mereset password, dan menghapus user. | `src/pages/admin/UserApproval.tsx`, `backend/api/users.php` |
| **FR-04** | Manajemen Data Santri | Admin/pengurus dapat menambah, mencari, memfilter (`Mukim`/`Non-Mukim` & unit `putra`/`putri`), mengubah, menghapus, serta menaikkan tingkat tahfidz santri (`yanbua` -> `binnadzhor` -> `bilghoib`). | `src/pages/admin/SantriManagement.tsx`, `backend/api/santri.php` |
| **FR-05** | Presensi / Absensi | Admin, pengurus, dan pengajar dapat mencatat dan memperbarui presensi santri (`Hadir`, `Izin`, `Sakit`, `Alpa`) berdasarkan tanggal, tipe (`berjamaah`/`tahfidz`), dan sesi waktu sholat/halaqah. | `src/pages/admin/AbsensiManagement.tsx`, `src/pages/admin/AbsensiRecap.tsx`, `backend/api/absensi.php` |
| **FR-06** | Setoran Tahfidz | Pengajar/admin dapat mencatat setoran hafalan santri sesuai tingkat (`Yanbu'a`, `Bin Nadzhor`, `Bil Ghoib`) dengan mode `per_halaman` atau `per_juz` serta melihat rekap riwayat hafalan. | `src/pages/admin/TahfidzManagement.tsx`, `src/pages/admin/TahfidzRecap.tsx`, `backend/api/tahfidz.php` |
| **FR-07** | Kurikulum & Nilai | Admin/pengurus dapat mengelola daftar mata pelajaran kurikulum, sementara pengajar/admin dapat menginput, mengubah, dan menghapus nilai akademik santri. | `src/pages/admin/NilaiManagement.tsx`, `backend/api/kurikulum.php`, `backend/api/nilai.php` |
| **FR-08** | Uang Jajan (Khusus Putra) | Admin/pengurus dapat mencatat `Uang Masuk`/`Uang Keluar` (`Paid`), menyetujui/menolak pengajuan top up `Pending` dari wali, dan melihat saldo per santri; sistem menolak transaksi untuk santri `putri`. | `src/pages/admin/UangJajanManagement.tsx`, `src/pages/wali/UangJajanWali.tsx`, `backend/api/transactions.php` |
| **FR-09** | Portal Wali Santri | Wali hanya dapat melihat data anak tanggungannya sendiri (profil, hafalan, absensi, saldo uang jajan, agenda, ijazah) serta mengajukan top up (`Pending`) atau membatalkan pengajuan `Pending` miliknya. | `src/pages/wali/*.tsx`, `backend/api/santri.php`, `backend/api/transactions.php` |
| **FR-10** | Agenda Pesantren | Pengunjung publik melihat agenda aktif; admin/pengurus/pengajar dapat membuat, mengubah (termasuk toggle `is_active` secara parsial), dan menghapus agenda. | `src/pages/AgendaPage.tsx`, `src/pages/admin/AgendaManagement.tsx`, `backend/api/agenda.php` |
| **FR-11** | Manajemen Konten & Upload | Admin/pengurus dapat mengelola `hero_slides`, `galeri_items`, dan `settings` footer serta mengunggah gambar/video dengan batas ukuran (foto maks 5 MB, video maks 50 MB). | `src/pages/admin/KontenManagement.tsx`, `src/lib/api.ts`, `backend/api/upload.php` |
| **FR-12** | Ijazah / Sertifikat | Admin dapat menyusun dan menerbitkan sertifikat ijazah kelulusan tahfidz per santri; wali dapat melihat/mencetak ijazah yang telah dipublikasikan. | `src/pages/admin/TahfidzDiploma.tsx`, `src/pages/wali/IjazahWali.tsx`, `src/lib/api.ts` |
| **FR-13** | Laporan Terpadu & Dashboard | Sistem menyajikan ringkasan statistik dashboard serta laporan terpadu lintas modul (presensi, setoran, nilai, uang jajan) yang dapat difilter per periode/unit. | `src/pages/admin/AdminDashboard.tsx`, `src/pages/admin/LaporanTerpadu.tsx`, `backend/api/dashboard.php` |
| **FR-14** | Portal Publik | Pengunjung dapat mengakses beranda, profil Pondok Putra/Putri, fitur, tentang, artikel, galeri, dan agenda tanpa login. | `src/pages/Home.tsx`, `src/pages/ArtikelPage.tsx`, `src/pages/GaleriPage.tsx`, `src/App.tsx` |

### 1.2 Non-Functional Requirements (Asumsi Hasil Analisis Kode)

| ID | Aspek Kualitas | Pernyataan Kebutuhan (Asumsi dari Kode) | Indikasi di Kode |
| :--- | :--- | :--- | :--- |
| **NFR-01** | Keamanan Autentikasi | Password pengguna wajib disimpan dalam bentuk hash (`bcrypt`) dan tidak pernah dikembalikan pada response API; autentikasi memakai token JWT bertanda tangan HS256 dengan masa berlaku 7 hari. | `backend/config.php`, `backend/api/auth/register.php`, `local-server/auth.ts` |
| **NFR-02** | Keamanan Otorisasi & Isolasi | Endpoint terproteksi harus menolak permintaan tanpa token (`401`) atau role tidak sah (`403`), serta mengisolasi data antar unit (`putra`/`putri`) dan antar wali. | `src/components/ProtectedRoute.tsx`, `backend/api/santri.php`, `backend/api/transactions.php` |
| **NFR-03** | Integritas Data Relasional | Penghapusan data induk (`santri`, `kurikulum`) harus menjaga konsistensi relasi (`ON DELETE CASCADE` / `SET NULL`), dan field unik (`users.email`, `santri.nis`) tidak boleh duplikat. | `mysql-schema.sql`, `local-server/db.ts` |
| **NFR-04** | Keamanan Sesi Klien | Jika opsi "Ingat Saya" dimatikan, sistem harus memberi peringatan inaktivitas dan mengakhiri sesi otomatis setelah 30 menit tidak aktif. | `src/contexts/AuthContext.tsx` |
| **NFR-05** | Performa & Optimasi Media | Halaman internal di-load secara *lazy loading* (`React.lazy`), gambar dikompresi di klien sebelum upload (`compressImage`), dan daftar santri di-cache 5 menit di modul manajemen santri. | `src/App.tsx`, `src/utils/imageCompressor.ts`, `src/pages/admin/SantriManagement.tsx` |
| **NFR-06** | Reliabilitas & Fallback | UI publik menyediakan data fallback (`FALLBACK_GALERI_ITEMS`) saat API gagal dijangkau dan menormalisasi URL foto dengan aman (`getPhotoUrl`). | `src/constants/galeriItems.ts`, `src/lib/api.ts`, `src/services/data.ts` |

### 1.3 Catatan Temuan Awal dari Analisis Kode (Akan Diverifikasi pada Tahap 3)
Analisis statis awal mengidentifikasi beberapa indikasi cacat nyata pada kode asli (belum diperbaiki sesuai aturan SQA agar terdokumentasi sebagai temuan pengujian):
1. `backend/api/auth/login.php` (baris 122–132): Menerima password apa saja untuk user terdaftar dan langsung menimpa `password_hash` di database.
2. `backend/config.php` & `src/contexts/AuthContext.tsx` (pada kode sumber awal sebelum sanitasi): Terdapat bypass login dengan token mock hardcoded tanpa validasi password ke backend.
3. `src/pages/admin/UserApproval.tsx` (`getKnownPassword`, disanitasi di repo publik): Hardcoded plaintext password admin di kode frontend.
4. `backend/api/ijazah.php`: File endpoint **tidak ditemukan** di `backend/api/`, padahal `src/lib/api.ts` memanggil `api/ijazah.php`.
5. `src/pages/admin/AdminDashboard.tsx` (baris 57): Memfilter `tr.status === 'pending'` (huruf kecil), padahal status di database & API bertuliskan `'Pending'` (huruf kapital).
6. `backend/api/dashboard.php` (baris 8): Menghitung `pendingTransactions` dari tabel `users` (`is_approved=0`), bukan dari tabel `transactions`.

---

## 2. Daftar Fitur dan Modul

| Kode | Nama Modul | File Terkait (Frontend & Backend) | Fungsi Utama | Deskripsi Singkat |
| :--- | :--- | :--- | :--- | :--- |
| **M-01** | Autentikasi & Manajemen Sesi | `src/pages/Login.tsx`, `src/pages/Register.tsx`, `src/contexts/AuthContext.tsx`, `src/components/ProtectedRoute.tsx`, `backend/api/auth/*.php`, `local-server/auth.ts` | `login()`, `register()`, `me()`, `signOut()`, `ProtectedRoute()`, `jwtSign()`, `jwtVerify()` | Mengelola login, registrasi akun baru, penyimpanan token (`localStorage`/`sessionStorage`), proteksi rute berbasis role, dan timeout inaktivitas. |
| **M-02** | HTTP Client & Media Helper | `src/lib/api.ts`, `src/utils/imageCompressor.ts`, `backend/api/upload.php` | `request()`, `getPhotoUrl()`, `uploadFile()`, `compressImage()`, `getToken()`, `setToken()` | Abstraksi komunikasi HTTP ke `/api/`, injeksi header Bearer JWT, penanganan 401 redirect, validasi ukuran upload, dan kompresi gambar. |
| **M-03** | Data Service & Normalisasi | `src/services/data.ts`, `src/utils/format.ts`, `src/constants/galeriItems.ts`, `src/constants/campus.ts` | `sanitizeSantriPayload()`, `normalizeAgenda()`, `formatRupiah()`, `mapGaleriFromDb()`, `createEmptySessionStats()` | Lapisan layanan data yang menyaring payload sebelum dikirim ke API, memformat mata uang Rupiah, dan menormalisasi data dari DB. |
| **M-04** | Manajemen Pengguna & Approval | `src/pages/admin/UserApproval.tsx`, `backend/api/users.php` | `GET/PUT/DELETE /api/users.php`, `handleApproval()`, `handleRoleChange()` | Persetujuan pendaftaran akun oleh admin unit, serta perubahan role/unit/password dan penghapusan user oleh superadmin. |
| **M-05** | Manajemen Santri | `src/pages/admin/SantriManagement.tsx`, `src/pages/pengajar/SantriPengajar.tsx`, `src/pages/wali/ProfilSantri.tsx`, `backend/api/santri.php` | `GET/POST/PUT/DELETE /api/santri.php`, `handlePromote()`, `filteredSantri` | CRUD data santri, isolasi filter unit (`putra`/`putri`), pengelompokan tipe mukim, dan promosi tingkat tahfidz. |
| **M-06** | Presensi & Rekap Absensi | `src/pages/admin/AbsensiManagement.tsx`, `src/pages/admin/AbsensiRecap.tsx`, `src/pages/pengajar/AbsensiPengajar.tsx`, `src/pages/wali/AbsensiWali.tsx`, `backend/api/absensi.php` | `GET/POST/DELETE /api/absensi.php`, `handleSave()`, `setAllToHadir()` | Pencatatan kehadiran sholat berjamaah & halaqah tahfidz per tanggal/sesi dengan mekanisme upsert unik per `(santri_id, date, session, type)`. |
| **M-07** | Manajemen & Rekap Tahfidz | `src/pages/admin/TahfidzManagement.tsx`, `src/pages/admin/TahfidzRecap.tsx`, `src/pages/pengajar/TahfidzPengajar.tsx`, `src/pages/wali/HafalanWali.tsx`, `backend/api/tahfidz.php` | `GET/POST/PUT/DELETE /api/tahfidz.php`, `handleSubmit()` | Pencatatan setoran hafalan (`yanbua`, `binnadzhor`, `bilghoib`), mode per halaman/juz, dan evaluasi kelancaran. |
| **M-08** | Uang Jajan (Keuangan Santri) | `src/pages/admin/UangJajanManagement.tsx`, `src/pages/wali/UangJajanWali.tsx`, `backend/api/transactions.php` | `GET/POST/PUT/DELETE /api/transactions.php`, `handleCreateTransaction()`, `handleRequestTopUp()` | Pengelolaan saldo masuk/keluar santri putra, alur pengajuan `Pending` wali -> persetujuan `Paid`/`Cancelled` oleh admin/pengurus. |
| **M-09** | Kurikulum, Nilai & Ijazah | `src/pages/admin/NilaiManagement.tsx`, `src/pages/admin/TahfidzDiploma.tsx`, `src/pages/wali/IjazahWali.tsx`, `backend/api/kurikulum.php`, `backend/api/nilai.php` | `GET/POST/PUT/DELETE /api/kurikulum.php` & `nilai.php`, `getIjazahBySantri()` | Pengelolaan mata pelajaran, input nilai santri, serta pembuatan dan penerbitan ijazah kelulusan tahfidz. |
| **M-10** | Konten, Agenda & Portal Publik | `src/pages/Home.tsx`, `src/pages/AgendaPage.tsx`, `src/pages/GaleriPage.tsx`, `src/pages/ArtikelPage.tsx`, `src/pages/admin/AgendaManagement.tsx`, `src/pages/admin/KontenManagement.tsx`, `src/pages/admin/ArtikelManagement.tsx`, `backend/api/agenda.php`, `galeri.php`, `hero.php`, `settings.php` | `GET/POST/PUT/DELETE /api/agenda.php`, `galeri.php`, `hero.php`, `settings.php` | Halaman publik pesantren dan panel manajemen CMS untuk hero slider, galeri, agenda kegiatan, artikel, dan footer. |
| **M-11** | Dashboard & Laporan Terpadu | `src/pages/admin/AdminDashboard.tsx`, `src/pages/pengurus/PengurusDashboard.tsx`, `src/pages/pengajar/PengajarDashboard.tsx`, `src/pages/wali/WaliDashboard.tsx`, `src/pages/admin/LaporanTerpadu.tsx`, `backend/api/dashboard.php` | `GET /api/dashboard.php`, agregasi statistik & laporan terpadu | Ringkasan KPI per role dan penyusunan laporan terpadu santri lintas modul. |

---

## 3. Peta Modul & Pembagian Tugas Tim (6 Orang — Tidak Tumpang Tindih)

Pembagian area pengujian dirancang agar ketiga tim (masing-masing 2 orang) memegang cakupan modul dan lapisan yang **berbeda dan saling melengkapi**:

| Tim (2 Orang) | Metode | Folder Test | Modul / Area yang Dipegang | Alasan Pemilihan Metode & Teknik |
| :--- | :--- | :--- | :--- | :--- |
| **Tim 1 (2 Orang)** | **Blackbox Testing** | `tests/blackbox/` | **UI Form & Input-Output Halaman**:<br>- `Login.tsx` (Form Masuk)<br>- `Register.tsx` (Form Pendaftaran)<br>- `SantriManagement.tsx` (Form Tambah/Cari/Filter Santri)<br>- `UangJajanWali.tsx` / `UangJajanManagement.tsx` (Form Nominal Top Up / Transaksi)<br>- `TahfidzManagement.tsx` (Form Setoran & Validasi Pilih Santri) | Fokus pada pengujian perilaku eksternal dari sudut pandang pengguna akhir terhadap form yang menerima input. Menggunakan **Equivalence Partitioning (EP)** (email valid/invalid, panjang password, tipe santri, kategori nominal) dan **Boundary Value Analysis (BVA)** (password 7/8/9 karakter, nominal transaksi `-1`, `0`, `1`, `10000`, halaman pagination `1`/`max`). |
| **Tim 2 (2 Orang)** | **Whitebox Testing** | `tests/whitebox/` | **Logika Internal Fungsi, Guard, & Utility**:<br>- `ProtectedRoute.tsx` (logika otorisasi rute & redirect role)<br>- `src/lib/api.ts` (`getPhotoUrl`, `request` URL & error handling)<br>- `src/services/data.ts` (`getSantriList` fallback, `getAgenda` normalisasi)<br>- `src/constants/galeriItems.ts` (`isRawUploadFilename`, `mapGaleriFromDb`)<br>- `src/utils/format.ts` (`formatRupiah`)<br>- `local-server/auth.ts` (`jwtSign`, `jwtVerify`) | Modul-modul ini berisi percabangan keputusan, sanitasi, fallback, dan validasi kriptografi/JWT murni yang ideal diukur dengan **Statement Coverage, Branch Coverage, Path Testing**, perhitungan **Cyclomatic Complexity ($V(G) = E - N + 2$)**, dan **Control Flow Graph (CFG)**. |
| **Tim 3 (2 Orang)** | **Greybox Testing** | `tests/greybox/` | **Integrasi API + Skema Database + RBAC + Integritas Data**:<br>- `POST /api/auth/register.php` & `login.php` (verifikasi `password_hash` bcrypt tersimpan ter-hash di tabel `users` & penolakan password salah)<br>- `/api/santri.php` (isolasi unit `putra`/`putri`, kepemilikan `wali_id`, constraint unik `nis`)<br>- `/api/transactions.php` (aturan bisnis uang jajan khusus putra, alur `Pending` -> `Paid`/`Cancelled`, pembatasan hapus milik wali)<br>- `/api/absensi.php` (aturan upsert unique key `(santri_id, date, session, type)` & `ON DELETE CASCADE`)<br>- `/api/users.php` & `/api/dashboard.php` (uji hak akses `admin` vs `superadmin`, verifikasi integritas hitungan `pendingTransactions`) | Penguji memanfaatkan pengetahuan parsial berupa skema tabel SQL (`users`, `santri`, `absensi`, `transactions`), klaim payload JWT (`role`, `unit`), dan kontrak endpoint REST untuk mengirim request HTTP via Supertest lalu memverifikasi **baik response HTTP maupun keadaan baris tabel SQLite test** (dan membersihkan database setelah tiap pengujian). |

### Matriks Anti-Tumpang Tindih
- **Tim Blackbox** menguji **komponen UI/Form** (render DOM, simulasi ketikan/klik user, validasi pesan error/sukses di layar, tanpa menyentuh tabel SQL atau branch internal helper).
- **Tim Whitebox** menguji **fungsi internal, komponen guard, dan helper logika** (semua branch `if/else`, nilai batas internal, CFG, dan coverage HTML).
- **Tim Greybox** menguji **lapisan API + Database + RBAC** (HTTP request/response melalui `local-server/app.ts` sekaligus query langsung ke tabel database test terisolasi).
