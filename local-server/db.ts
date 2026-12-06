import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Initialize a SQLite database instance matching the TahfidzRU MySQL schema.
 * Uses ":memory:" for isolated tests or a file path for local dev persistence.
 */
export function openDatabase(dbPath: string = ':memory:'): DatabaseSync {
  if (dbPath !== ':memory:') {
    const dir = path.dirname(path.resolve(dbPath));
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  initSchema(db);
  return db;
}

/**
 * Create all tables corresponding to mysql-schema.sql and patch_missing_tables.sql.
 */
export function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id            TEXT PRIMARY KEY,
      email         TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      full_name     TEXT,
      phone         TEXT,
      role          TEXT NOT NULL DEFAULT 'wali' CHECK (role IN ('superadmin','admin','pengurus','pengajar','wali')),
      unit          TEXT NOT NULL DEFAULT 'putra' CHECK (unit IN ('all','putra','putri')),
      is_approved   INTEGER NOT NULL DEFAULT 0,
      created_at    TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS santri (
      id            TEXT PRIMARY KEY,
      nis           TEXT NOT NULL UNIQUE,
      name          TEXT NOT NULL,
      gender        TEXT,
      kategori      TEXT NOT NULL DEFAULT 'putra' CHECK (kategori IN ('putra','putri')),
      class_name    TEXT,
      room_name     TEXT,
      type          TEXT NOT NULL DEFAULT 'Mukim' CHECK (type IN ('Mukim','Non-Mukim')),
      birth_date    TEXT,
      father_name   TEXT,
      mother_name   TEXT,
      phone_number  TEXT,
      address       TEXT,
      wali_id       TEXT REFERENCES users(id) ON DELETE SET NULL,
      photo_url     TEXT,
      tahfidz_level TEXT NOT NULL DEFAULT 'yanbua' CHECK (tahfidz_level IN ('yanbua','binnadzhor','bilghoib')),
      created_at    TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS absensi (
      id         TEXT PRIMARY KEY,
      santri_id  TEXT NOT NULL REFERENCES santri(id) ON DELETE CASCADE,
      date       TEXT NOT NULL,
      session    TEXT NOT NULL DEFAULT 'Shubuh' CHECK (session IN ('Shubuh','Subuh','Dzuhur','Ashar','Maghrib','Isya')),
      type       TEXT NOT NULL DEFAULT 'tahfidz' CHECK (type IN ('berjamaah','tahfidz')),
      status     TEXT NOT NULL CHECK (status IN ('Hadir','Izin','Sakit','Alpa')),
      note       TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE (santri_id, date, session, type)
    );

    CREATE TABLE IF NOT EXISTS tahfidz (
      id            TEXT PRIMARY KEY,
      santri_id     TEXT NOT NULL REFERENCES santri(id) ON DELETE CASCADE,
      session       TEXT NOT NULL DEFAULT 'Shubuh' CHECK (session IN ('Shubuh','Subuh','Ashar','Maghrib')),
      setoran_level TEXT,
      surah         TEXT NOT NULL,
      from_ayat     INTEGER,
      to_ayat       INTEGER,
      type          TEXT,
      fluency       TEXT,
      setoran_mode  TEXT NOT NULL DEFAULT 'per_halaman' CHECK (setoran_mode IN ('per_juz','per_halaman')),
      note          TEXT,
      created_by    TEXT,
      created_at    TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS kurikulum (
      id          TEXT PRIMARY KEY,
      subject     TEXT NOT NULL,
      description TEXT,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS nilai (
      id           TEXT PRIMARY KEY,
      santri_id    TEXT NOT NULL REFERENCES santri(id) ON DELETE CASCADE,
      kurikulum_id TEXT NOT NULL REFERENCES kurikulum(id) ON DELETE CASCADE,
      score        REAL NOT NULL,
      description  TEXT,
      date         TEXT NOT NULL,
      created_at   TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id          TEXT PRIMARY KEY,
      santri_id   TEXT NOT NULL REFERENCES santri(id) ON DELETE CASCADE,
      amount      REAL NOT NULL,
      type        TEXT NOT NULL CHECK (type IN ('Uang Masuk','Uang Keluar')),
      status      TEXT NOT NULL DEFAULT 'Paid' CHECK (status IN ('Pending','Paid','Cancelled')),
      description TEXT,
      date        TEXT NOT NULL,
      created_by  TEXT,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ijazah (
      id               TEXT PRIMARY KEY,
      santri_id        TEXT NOT NULL UNIQUE REFERENCES santri(id) ON DELETE CASCADE,
      school_name      TEXT,
      school_subtitle  TEXT,
      certificate_type TEXT DEFAULT 'Ijazah Kehormatan',
      intro_text       TEXT,
      title            TEXT NOT NULL,
      statement_text   TEXT,
      pencapaian       TEXT,
      predikat         TEXT DEFAULT 'Mumtaz',
      location         TEXT DEFAULT 'Cihanjuang, Parongpong',
      left_sign_name   TEXT,
      left_sign_title  TEXT DEFAULT 'Pengasuh Pesantren',
      right_sign_name  TEXT,
      right_sign_title TEXT DEFAULT 'Ketua Program Tahfidz',
      is_published     INTEGER NOT NULL DEFAULT 0,
      issue_date       TEXT NOT NULL,
      created_at       TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS agenda (
      id          TEXT PRIMARY KEY,
      title       TEXT NOT NULL,
      description TEXT,
      date        TEXT NOT NULL,
      time        TEXT DEFAULT '08:00:00',
      location    TEXT,
      image_url   TEXT,
      photo_url   TEXT,
      category    TEXT DEFAULT 'Umum',
      is_active   INTEGER NOT NULL DEFAULT 1,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS hero_slides (
      id         TEXT PRIMARY KEY,
      type       TEXT NOT NULL DEFAULT 'image' CHECK (type IN ('image','video')),
      media_url  TEXT NOT NULL,
      poster_url TEXT,
      alt        TEXT NOT NULL,
      caption    TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active  INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS galeri_items (
      id          TEXT PRIMARY KEY,
      title       TEXT NOT NULL,
      category    TEXT NOT NULL DEFAULT 'Kegiatan',
      image_url   TEXT NOT NULL,
      description TEXT,
      caption     TEXT,
      sort_order  INTEGER NOT NULL DEFAULT 0,
      is_active   INTEGER NOT NULL DEFAULT 1,
      created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS settings (
      key        TEXT PRIMARY KEY,
      value      TEXT,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}
