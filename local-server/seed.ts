import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { openDatabase } from './db.js';

export const DUMMY_PASSWORDS = {
  default: 'SqaDummy#2026',
};

/**
 * Populate deterministic dummy data into the local SQLite database.
 * Uses strictly fictional dummy accounts/records (never production data).
 */
export function seedDatabase(db: DatabaseSync): void {
  const existingUsers = db.prepare('SELECT COUNT(*) AS cnt FROM users').get() as { cnt: number };
  if (existingUsers.cnt > 0) return;

  const hash = bcrypt.hashSync(DUMMY_PASSWORDS.default, 10);

  const insertUser = db.prepare(`
    INSERT INTO users (id, email, password_hash, full_name, phone, role, unit, is_approved)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const dummyUsers = [
    ['u-super-01', 'superadmin.dummy@lokal.test', hash, 'Superadmin Dummy', '0811000001', 'superadmin', 'all', 1],
    ['u-admin-putra-01', 'admin.putra@lokal.test', hash, 'Admin Putra Dummy', '0811000002', 'admin', 'putra', 1],
    ['u-admin-putri-01', 'admin.putri@lokal.test', hash, 'Admin Putri Dummy', '0811000003', 'admin', 'putri', 1],
    ['u-pengurus-01', 'pengurus.dummy@lokal.test', hash, 'Pengurus Dummy', '0811000004', 'pengurus', 'putra', 1],
    ['u-pengajar-01', 'pengajar.dummy@lokal.test', hash, 'Ustadz Pengajar Dummy', '0811000005', 'pengajar', 'putra', 1],
    ['u-wali-01', 'wali1.dummy@lokal.test', hash, 'Bapak Wali Satu', '0811000006', 'wali', 'putra', 1],
    ['u-wali-02', 'wali2.dummy@lokal.test', hash, 'Ibu Wali Dua', '0811000007', 'wali', 'putri', 1],
    ['u-pending-01', 'pending.pengajar@lokal.test', hash, 'Calon Pengajar Pending', '0811000008', 'pengajar', 'putra', 0],
  ];
  for (const u of dummyUsers) {
    insertUser.run(...u);
  }

  const insertSantri = db.prepare(`
    INSERT INTO santri (id, nis, name, gender, kategori, class_name, room_name, type, address, wali_id, tahfidz_level)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertSantri.run('s-putra-01', '2026001', 'Ahmad Fulan Dummy', 'L', 'putra', 'Kelas 1 Putra', 'Kamar A1', 'Mukim', 'Jl. Dummy No. 1', 'u-wali-01', 'binnadzhor');
  insertSantri.run('s-putra-02', '2026002', 'Zaid Hasan Dummy', 'L', 'putra', 'Kelas 2 Putra', 'Kamar A2', 'Non-Mukim', 'Jl. Dummy No. 2', 'u-wali-01', 'yanbua');
  insertSantri.run('s-putri-01', '2026101', 'Fatimah Azzahra Dummy', 'P', 'putri', 'Kelas 1 Putri', 'Kamar B1', 'Mukim', 'Jl. Dummy No. 3', 'u-wali-02', 'bilghoib');

  const insertKurikulum = db.prepare('INSERT INTO kurikulum (id, subject, description) VALUES (?, ?, ?)');
  insertKurikulum.run('k-01', 'Tahfidz Al-Quran', 'Hafalan harian 30 juz');
  insertKurikulum.run('k-02', 'Tajwid & Makhraj', 'Ilmu tajwid standar Yanbua');

  const insertNilai = db.prepare('INSERT INTO nilai (id, santri_id, kurikulum_id, score, description, date) VALUES (?, ?, ?, ?, ?, ?)');
  insertNilai.run('n-01', 's-putra-01', 'k-01', 92.5, 'Setoran sangat lancar', '2026-12-01');

  const insertAbsensi = db.prepare('INSERT INTO absensi (id, santri_id, date, session, type, status, note) VALUES (?, ?, ?, ?, ?, ?, ?)');
  insertAbsensi.run('ab-01', 's-putra-01', '2026-12-05', 'Shubuh', 'tahfidz', 'Hadir', null);
  insertAbsensi.run('ab-02', 's-putra-02', '2026-12-05', 'Subuh', 'berjamaah', 'Izin', 'Sakit ringan');

  const insertTahfidz = db.prepare(`
    INSERT INTO tahfidz (id, santri_id, session, setoran_level, surah, from_ayat, to_ayat, type, fluency, setoran_mode, note, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertTahfidz.run('t-01', 's-putra-01', 'Shubuh', 'binnadzhor', 'Al-Baqarah', 1, 15, 'Setoran Baru', 'Lancar', 'per_halaman', 'Bagus', 'u-pengajar-01');

  const insertTx = db.prepare(`
    INSERT INTO transactions (id, santri_id, amount, type, status, description, date, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertTx.run('tx-01', 's-putra-01', 150000, 'Uang Masuk', 'Paid', 'Titipan Awal Bulan', '2026-12-01', 'u-admin-putra-01');
  insertTx.run('tx-02', 's-putra-01', 25000, 'Uang Keluar', 'Paid', 'Beli Kitab', '2026-12-02', 'u-pengurus-01');
  insertTx.run('tx-03', 's-putra-01', 100000, 'Uang Masuk', 'Pending', 'Pengajuan Top Up Wali', '2026-12-05', 'u-wali-01');

  const insertAgenda = db.prepare('INSERT INTO agenda (id, title, description, date, time, location, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)');
  insertAgenda.run('ag-01', 'Kajian Ahad Pagi Dummy', 'Kajian kitab & tasmi rutin', '2026-12-20', '08:00:00', 'Masjid Pesantren', 1);

  const insertSetting = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)');
  insertSetting.run('footer_desc', 'Pondok Pesantren Tahfidz Roudlotul Ulum (Lingkungan Pengujian Lokal)');
  insertSetting.run('footer_email', 'dummy@lokal.test');
}

// Allow running directly via `npm run seed`
const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  const dbPath = process.env.LOCAL_DB_PATH || './local-db/dev.sqlite';
  const db = openDatabase(dbPath);
  seedDatabase(db);
  console.log(`Database dummy lokal berhasil disiapkan di ${dbPath}`);
  db.close();
}
