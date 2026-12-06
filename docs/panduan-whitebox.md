# Panduan Pengujian Whitebox Testing (`TahfidzRU-SQA-Testing`)

Dokumen ini menjadi panduan lengkap bagi **Tim Whitebox (2 orang)** untuk melakukan pengujian struktur kode internal dengan teknik **Statement Coverage, Branch Coverage, Path Testing, Control Flow Graph (CFG), dan Cyclomatic Complexity**.

---

## 1. Status Kesiapan Tools

| Tool | Status di Proyek | Fungsi |
| :--- | :--- | :--- |
| **Vitest** (`^5.1.2`) | **Sudah terpasang** di `package.json` | Test runner unit test pada fungsi TS/React & modul server |
| **`@vitest/coverage-v8`** (`^5.1.2`) | **Sudah terpasang** di `package.json` | Menghasilkan statistik coverage teks + laporan visual HTML (`coverage/index.html`) |
| **`@testing-library/react` + `jsdom`** | **Sudah terpasang** di `package.json` | Untuk memicu seluruh cabang render pada komponen guard (`ProtectedRoute.tsx`) |
| **Browser + Mermaid** | Tersedia | Membuka `coverage/index.html` saat demo dan memvisualisasikan CFG |

---

## 2. Pembagian Tugas 2 Orang (Tim Whitebox)

| Anggota | Fokus File & Fungsi Target | Skenario & Analisis CFG | Bagian di Video Tutorial (~5 menit) |
| :--- | :--- | :--- | :--- |
| **Anggota 1 — Whitebox** | **Lapisan Client Utility & Guard**<br>- `src/lib/api.ts` (`getPhotoUrl`, `setToken`, `getToken`, `removeToken`, `request`)<br>- `src/components/ProtectedRoute.tsx`<br>- `src/utils/format.ts` (`formatRupiah`)<br>📄 File test: `tests/whitebox/client-guard.whitebox.test.tsx` | **WB-01 s.d. WB-06**<br>+ CFG & perhitungan $V(G)$ untuk `getPhotoUrl()` dan `ProtectedRoute()` | Menjelaskan CFG & rumus Cyclomatic Complexity, menjalankan `npm run test:coverage`, lalu membuka `coverage/index.html` untuk `api.ts` dan `ProtectedRoute.tsx` |
| **Anggota 2 — Whitebox** | **Lapisan Data Service & JWT Security**<br>- `src/constants/galeriItems.ts` (`isRawUploadFilename`, `mapGaleriFromDb`)<br>- `src/services/data.ts` (`getSantriList`, `getAgenda`, `getDashboardStats`)<br>- `local-server/auth.ts` (`jwtSign`, `jwtVerify`)<br>📄 File test: `tests/whitebox/service-auth.whitebox.test.ts` | **WB-07 s.d. WB-11**<br>+ CFG & perhitungan $V(G)$ untuk `jwtVerify()` | Menjelaskan branch coverage pada token JWT (`jwtVerify`) & fallback `dataService`, menunjukkan baris hijau/merah di `coverage/index.html`, dan menjelaskan bagian yang belum tercover |

---

## 3. Control Flow Graph (CFG) & Cyclomatic Complexity ($V(G)$)

Rumus: $V(G) = E - N + 2$ atau $V(G) = P + 1$ ($P$ = jumlah node keputusan sederhana).

### 3.1 CFG 1 — `getPhotoUrl(photoUrl)` (`src/lib/api.ts` baris 14–20)
```mermaid
flowchart TD
    N1["1. Entry: photoUrl"] --> N2{"2. !photoUrl?"}
    N2 -- Ya --> N3["3. Return null"]
    N2 -- Tidak --> N4{"4. startsWith('http://')?"}
    N4 -- Ya --> N5["5. Return photoUrl"]
    N4 -- Tidak --> N6{"6. startsWith('https://')?"}
    N6 -- Ya --> N5
    N6 -- Tidak --> N7{"7. startsWith('/uploads/')?"}
    N7 -- Ya --> N8["8. Return photoUrl"]
    N7 -- Tidak --> N9{"9. startsWith('uploads/')?"}
    N9 -- Ya --> N10["10. Return '/' + photoUrl"]
    N9 -- Tidak --> N11["11. Return null"]
```
- Jumlah predikat keputusan ($P$): `5` (`!photoUrl`, `http://`, `https://`, `/uploads/`, `uploads/`).
- **Cyclomatic Complexity**: $V(G) = 5 + 1 = 6$ (minimum **6 jalur independen** untuk 100% branch coverage).

### 3.2 CFG 2 — `ProtectedRoute({ allowedRoles })` (`src/components/ProtectedRoute.tsx` baris 17–50)
```mermaid
flowchart TD
    A["Entry: ProtectedRoute"] --> B{"loading || waitingForRole?"}
    B -- Ya --> C["Return Spinner"]
    B -- Tidak --> D{"!user?"}
    D -- Ya --> E["Redirect /login"]
    D -- Tidak --> F{"!isAllowed && role?"}
    F -- Ya --> G["Redirect roleHome[role]"]
    F -- Tidak --> H{"allowedRoles && !role?"}
    H -- Ya --> I["Redirect /login"]
    H -- Tidak --> J["Return <Outlet />"]
```
- Jalur keputusan utama: 4 percabangan guard utama (ditambah logika `isAllowed` untuk `superadmin` vs `role` spesifik) → minimum **5–6 skenario uji** untuk menutup spinner, guest redirect, role ditolak, `superadmin` akses `/admin`, dan role cocok.

### 3.3 CFG 3 — `jwtVerify(token)` (`local-server/auth.ts` baris 54–76)
```mermaid
flowchart TD
    S["Start: jwtVerify"] --> C1{"!token || typeof !== 'string'?"}
    C1 -- Ya --> R1["Return null"]
    C1 -- Tidak --> C2{"parts.length !== 3?"}
    C2 -- Ya --> R2["Return null"]
    C2 -- Tidak --> C3{"timingSafeEqual valid?"}
    C3 -- Tidak --> R3["Return null"]
    C3 -- Ya --> C4{"JSON parse valid object?"}
    C4 -- Tidak --> R4["Return null"]
    C4 -- Ya --> C5{"exp < now?"}
    C5 -- Ya --> R5["Return null"]
    C5 -- Tidak --> OK["Return decoded payload"]
```
- Jumlah predikat kondisi utama: 5 blok `if` (di dalamnya terdapat kondisi majemuk pada tipe/panjang buffer) → membutuhkan minimal **6 jalur independen** (`null/empty`, format bukan 3 segmen, signature palsu, payload bukan JSON valid, token kadaluarsa, token valid).

---

## 4. Cara Menjalankan Whitebox Test & Membaca Coverage

1. Jalankan perintah coverage lengkap:
   ```powershell
   npm run test:coverage
   ```
   *(Atau khusus folder whitebox saat pengembangan: `npx vitest run tests/whitebox --coverage`)*
2. Periksa tabel ringkasan teks di terminal:
   - `% Stmts` (Statement coverage)
   - `% Branch` (Branch coverage)
   - `% Funcs` (Function coverage)
   - `% Lines` (Line coverage)
   - `Uncovered Line #s` (nomor baris yang belum dieksekusi)
3. Buka laporan HTML di browser:
   - Buka file `coverage/index.html`
   - Klik `src/lib/api.ts`, `src/components/ProtectedRoute.tsx`, `local-server/auth.ts`
   - Baris **hijau** = tercover; **merah/kuning** = belum tercover (wajib dijelaskan di laporan & video mengapa belum tercover, misalnya fungsi UI/DOM tertentu atau cabang fallback).

---

## 5. Rancangan Lengkap Skenario Unit Test (`tests/whitebox/`)

| ID | PIC | Fungsi Target | Teknik | Jalur / Cabang yang Diuji | Expected Result |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **WB-01** | Anggota 1 | `getPhotoUrl` | Branch & Path | `null`, `""`, `http://...`, `https://...`, `/uploads/a.jpg`, `uploads/a.jpg`, `foo/bar.jpg` | Mengembalikan output sesuai ke-6 jalur pada CFG |
| **WB-02** | Anggota 1 | `setToken`, `getToken`, `removeToken` | Branch Coverage | `remember=true` (localStorage), `remember=false` (sessionStorage), `removeToken()` | Token berpindah storage sesuai flag dan terhapus dari kedua storage |
| **WB-03** | Anggota 1 | `request()` via `api.getSantriList` | Path & Error Handling | HTTP `200`, HTTP `401` (token invalid), HTTP `500` dengan `error` JSON, JSON parse gagal | `401` memanggil `removeToken()`; `500` melempar pesan error server |
| **WB-04** | Anggota 1 | `ProtectedRoute` | Branch Coverage | `loading=true`; dan `loading=false, user=null` | Spinner dirender saat loading; redirect ke `/login` saat `user=null` |
| **WB-05** | Anggota 1 | `ProtectedRoute` | Branch & RBAC Path | `role='wali'` akses `['admin']`; `role='superadmin'` akses `['admin']`; `role='admin'` akses `['admin']` | `wali` diarahkan ke `/wali`; `superadmin` dan `admin` merender `<Outlet />` |
| **WB-06** | Anggota 1 | `formatRupiah` | Statement & Branch | `0`, `150000`, `-25000` | Mengembalikan string mata uang IDR terformat (`Rp 0`, `Rp 150.000`, `-Rp 25.000`) |
| **WB-07** | Anggota 2 | `mapGaleriFromDb` | Branch Coverage | `title` angka timestamp `1781411983510-abc.jpg` vs judul normal vs input `[]` | Timestamp otomatis diubah ke `"Dokumentasi Kegiatan Santri 1"` |
| **WB-08** | Anggota 2 | `dataService.getSantriList` | Branch & Catch Path | Array hanya `putra`, array sudah ada `putri`, dan API melempar exception | Menggabungkan `MOCK_PUTRI_SANTRI` jika belum ada putri; fallback saat error |
| **WB-09** | Anggota 2 | `dataService.getAgenda` | Branch Coverage | `activeOnly=true` vs `false` dengan nilai `is_active` `1`, `'1'`, `0`, `false` | `activeOnly=true` memfilter hanya agenda aktif; `false` mengembalikan semua |
| **WB-10** | Anggota 2 | `jwtSign` & `jwtVerify` | Path Testing (CFG) | `""`, `"abc"`, signature diubah, base64 non-JSON, `exp=-10`, token sah | 5 jalur invalid mengembalikan `null`; 1 jalur sah mengembalikan payload user |
| **WB-11** | Anggota 2 | `dataService.getDashboardStats` | Catch Fallback Path | API sukses mengembalikan objek stats vs API throw error | Mengembalikan data API saat sukses; fallback default (`santriCount: 55`) saat error |

*(Sertakan komentar di atas tiap test berisi: ID, Modul, Skenario, Input, Expected Result, dan cabang/jalur yang ditutup.)*
