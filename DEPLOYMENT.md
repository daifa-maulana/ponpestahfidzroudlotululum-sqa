# 🚀 Panduan Auto Deployment GitHub ke cPanel Rumahweb (TahfidzRU)

Dokumen ini menjelaskan alur kerja, konfigurasi rahasia (*GitHub Secrets*), dan langkah-langkah untuk memperbarui website live di Rumahweb secara otomatis melalui `git push`.

---

## 📌 Ringkasan Arsitektur Deployment

1. **Trigger**: Setiap kali Anda melakukan `git push` ke branch `main`, atau menekan tombol **Run workflow** di tab Actions GitHub.
2. **Build (GitHub Actions Runner)**:
   - Runner menginstal dependensi dengan `npm ci`.
   - Melakukan kompilasi bundle frontend React + Tailwind via `npm run build` ke folder `dist/`.
   - Menggabungkan bundel frontend, file `.htaccess`, dan backend PHP (`/api`, `config.php`, `/backend`) ke dalam payload rilis.
   - Mengecualikan database dump (`*.sql`), `.env`, dan direktori `uploads/`.
3. **Upload (FTP/FTPS ke cPanel)**:
   - File baru atau yang berubah diunggah otomatis ke direktori `public_html/` di hosting Rumahweb.
   - **Mode Aman (`dangerous-clean-slate: false`)**: Tidak menghapus file foto santri/ijazah yang ada di `uploads/` pada cPanel.

---

## 🔑 Langkah 1: Siapkan Informasi FTP di cPanel Rumahweb

Untuk menghubungkan GitHub ke hosting, Anda membutuhkan kredensial FTP:

1. Buka cPanel Rumahweb Anda (`https://namadomain:2083` atau melalui ClientZone Rumahweb).
2. Cari menu **FTP Accounts** (Akun FTP).
3. Anda dapat menggunakan:
   - **Akun FTP Utama cPanel** (username dan password sama dengan login cPanel Anda).
   - ATAU buat akun FTP baru khusus dengan direktori root yang mengarah ke `public_html`.
4. Catat 3 hal penting:
   - **FTP Server / Host**: Biasanya `ftp.namadomainanda.com` atau alamat IP server cPanel Anda.
   - **FTP Username**: Misal `admin@namadomainanda.com` atau username cPanel Anda.
   - **FTP Password**: Password akun FTP tersebut.

---

## 🔒 Langkah 2: Masukkan Kredensial ke GitHub Secrets

GitHub Secrets menjaga password Anda tetap aman dan tidak terlihat di kode publik/log.

1. Buka repositori GitHub Anda di browser:
   `https://github.com/daifa-maulana/TahfidzRU`
2. Klik tab **Settings** (di menu atas repositori).
3. Di bilah sisi kiri, klik **Secrets and variables** ➡️ **Actions**.
4. Klik tombol hijau **New repository secret**.
5. Tambahkan secrets berikut satu per satu:

| Nama Secret | Wajib / Opsional | Contoh Nilai | Keterangan |
| :--- | :--- | :--- | :--- |
| `FTP_SERVER` | **Wajib** | `ftp.ponpestahfidzroudlotululum.ponpes.id` *(atau IP server cPanel)* | Alamat host FTP server Rumahweb |
| `FTP_USERNAME` | **Wajib** | `ftp_user_anda` *(atau username FTP Anda)* | Username untuk login FTP |
| `FTP_PASSWORD` | **Wajib** | `PasswordHostingAnda` | Password akun FTP |
| `FTP_REMOTE_DIR` | *Opsional* | `public_html/` | Direktori tujuan di cPanel (default: `public_html/`) |
| `FTP_PROTOCOL` | *Opsional* | `ftps` *(atau `ftp`)* | Protokol transfer (default: `ftps`) |

> ⚠️ **Catatan Penting**:
> Jika Rumahweb Anda belum mengaktifkan TLS untuk FTP port 21, Anda dapat membuat secret `FTP_PROTOCOL` dengan nilai `ftp`.

---

## 🧪 Langkah 3: Menjalankan Deployment Pertama

Setelah secrets diatur di GitHub:

### Opsi A: Uji Coba Manual via GitHub Actions (Rekomendasi Pertama Kali)
1. Buka tab **Actions** di repositori GitHub Anda.
2. Di sebelah kiri, pilih workflow **Deploy to Rumahweb cPanel**.
3. Klik menu dropdown **Run workflow** di sebelah kanan.
4. Pilih branch `main`, lalu klik tombol hijau **Run workflow**.
5. Tunggu proses build dan upload selesai (ditandai dengan centang hijau).

### Opsi B: Otomatis via `git push`
Setiap kali Anda membuat perubahan kode di komputer:
```bash
git add .
git commit -m "feat: pembaruan fitur baru"
git push origin main
```
Workflow akan otomatis berjalan dan memperbarui website live Anda dalam 1-2 menit.

---

## 🔍 Cara Memantau & Menangani Masalah

1. **Melihat Log Deployment**:
   - Buka tab **Actions** di GitHub.
   - Klik proses deployment yang sedang berjalan untuk melihat log langkah per langkah (*Build*, *Prepare Payload*, *Deploy via FTP*).
2. **Jika Muncul Error "Connection Refused" atau "Timeout"**:
   - Pastikan nilai `FTP_SERVER` sudah benar (coba gunakan alamat IP cPanel jika nama domain belum sepenuhnya resolve).
   - Pastikan port 21 tidak terblokir firewall hosting.
3. **Jika Muncul Error "Certificate Unknown" pada FTPS**:
   - Tambahkan secret `FTP_PROTOCOL` dengan nilai `ftp` untuk menggunakan FTP standar.
4. **Proteksi Data Pengguna**:
   - Konfigurasi `exclude` di workflow secara eksplisit menjaga agar direktori `uploads/` di server hosting **TIDAK** tertimpa atau terhapus.

---

## ⏪ Cara Rollback Jika Ada Masalah

Jika ada update yang menyebabkan tampilan atau fungsi website error:
1. Anda cukup melakukan revert commit di git:
   ```bash
   git revert HEAD
   git push origin main
   ```
2. GitHub Actions akan otomatis meng-compile versi sebelumnya dan mengunggahnya kembali ke cPanel.
