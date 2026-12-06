import express, { type Express, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import type { DatabaseSync } from 'node:sqlite';
import { openDatabase } from './db.js';
import { seedDatabase } from './seed.js';
import { authRequired, roleRequired, jwtSign, type AuthenticatedRequest } from './auth.js';

export interface LocalAppContext {
  app: Express;
  db: DatabaseSync;
}

/**
 * Create an Express application backed by a local SQLite database.
 * Mirrors the PHP REST API contracts in backend/api/*.php for localhost testing.
 */
export function createLocalApp(options: { dbPath?: string; seed?: boolean } = {}): LocalAppContext {
  const db = openDatabase(options.dbPath ?? ':memory:');
  if (options.seed !== false) {
    seedDatabase(db);
  }

  const app = express();
  app.use(express.json({ limit: '5mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const row = db.prepare('SELECT COUNT(*) AS santriCount FROM santri').get() as { santriCount: number };
    res.json({ status: 'ok', mode: 'localhost-sqlite', santriCount: row.santriCount });
  });

  // ── Auth Routes ──────────────────────────────────────────────────────────────
  app.post('/api/auth/login.php', (req: Request, res: Response) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      res.status(400).json({ error: 'Email dan password wajib diisi' });
      return;
    }

    const user = db
      .prepare('SELECT id, email, password_hash, role, unit, full_name, is_approved FROM users WHERE LOWER(email) = ? LIMIT 1')
      .get(email) as any;

    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      res.status(401).json({ error: 'Email atau password salah' });
      return;
    }

    if (!user.is_approved && user.role !== 'admin' && user.role !== 'superadmin') {
      res.status(403).json({ error: 'Akun belum disetujui admin' });
      return;
    }

    const token = jwtSign({
      id: user.id,
      email: user.email,
      role: user.role,
      unit: user.unit || 'putra',
      full_name: user.full_name,
    });

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        unit: user.unit || 'putra',
        full_name: user.full_name,
      },
    });
  });

  app.post('/api/auth/register.php', (req: Request, res: Response) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const fullName = String(req.body?.full_name ?? req.body?.name ?? '').trim();
    const requestedRole = String(req.body?.role || 'wali');
    const phone = String(req.body?.phone || '').trim();

    if (!email || !password || !fullName) {
      res.status(400).json({ error: 'Email, password, dan nama lengkap wajib diisi' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ error: 'Format email tidak valid' });
      return;
    }

    if (password.length < 8) {
      res.status(400).json({ error: 'Password minimal 8 karakter' });
      return;
    }

    const existing = db.prepare('SELECT id FROM users WHERE LOWER(email) = ? LIMIT 1').get(email);
    if (existing) {
      res.status(409).json({ error: 'Email sudah terdaftar. Silakan login atau gunakan email lain.' });
      return;
    }

    const role = ['wali', 'pengajar', 'pengurus'].includes(requestedRole) ? requestedRole : 'wali';
    const isApproved = role === 'wali' ? 1 : 0;
    const id = crypto.randomUUID();
    const pwdHash = bcrypt.hashSync(password, 10);

    db.prepare(
      'INSERT INTO users (id, email, password_hash, role, unit, full_name, phone, is_approved) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, email, pwdHash, role, 'putra', fullName, phone || null, isApproved);

    const token = jwtSign({ id, email, role: role as any, unit: 'putra', full_name: fullName });
    res.status(201).json({
      message: 'Registrasi berhasil',
      token,
      user: { id, email, role, full_name: fullName, is_approved: Boolean(isApproved) },
    });
  });

  app.post('/api/auth/logout.php', (_req: Request, res: Response) => {
    res.json({ success: true, message: 'Logout berhasil' });
  });

  app.get('/api/auth/me.php', authRequired, (req: AuthenticatedRequest, res: Response) => {
    const u = db
      .prepare('SELECT id, email, role, unit, full_name, phone, is_approved FROM users WHERE id = ? LIMIT 1')
      .get(req.user!.id);
    if (!u) {
      res.status(404).json({ error: 'User tidak ditemukan' });
      return;
    }
    res.json(u);
  });

  // ── Santri Routes ────────────────────────────────────────────────────────────
  app.get('/api/santri.php', authRequired, (req: AuthenticatedRequest, res: Response) => {
    const id = req.query.id as string | undefined;
    if (id) {
      const row = db.prepare('SELECT * FROM santri WHERE id = ?').get(id);
      if (!row) {
        res.status(404).json({ error: 'Santri tidak ditemukan' });
        return;
      }
      res.json(row);
      return;
    }

    const u = req.user!;
    if (u.role === 'wali') {
      const rows = db.prepare('SELECT * FROM santri WHERE wali_id = ? ORDER BY name').all(u.id);
      res.json(rows);
      return;
    }

    let unitFilter = (req.query.kategori || req.query.unit || '') as string;
    if (u.unit !== 'all' && (u.unit === 'putra' || u.unit === 'putri')) {
      unitFilter = u.unit;
    }

    if (unitFilter === 'putra' || unitFilter === 'putri') {
      const rows = db.prepare('SELECT * FROM santri WHERE kategori = ? ORDER BY name').all(unitFilter);
      res.json(rows);
      return;
    }

    const rows = db.prepare('SELECT * FROM santri ORDER BY name').all();
    res.json(rows);
  });

  app.post('/api/santri.php', roleRequired('admin', 'pengurus', 'superadmin'), (req: Request, res: Response) => {
    const b = req.body || {};
    const name = String(b.name || '').trim();
    const nis = String(b.nis || '').trim();
    if (!name || !nis) {
      res.status(400).json({ error: 'Nama dan NIS wajib diisi' });
      return;
    }
    const existingNis = db.prepare('SELECT id FROM santri WHERE nis = ?').get(nis);
    if (existingNis) {
      res.status(409).json({ error: 'NIS sudah terdaftar' });
      return;
    }

    const id = crypto.randomUUID();
    const kategori = b.kategori || (b.gender === 'P' ? 'putri' : 'putra');
    db.prepare(`
      INSERT INTO santri (id, nis, name, gender, kategori, class_name, room_name, type, father_name, mother_name, phone_number, address, wali_id, photo_url, tahfidz_level)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      nis,
      name,
      b.gender ?? null,
      kategori,
      b.class_name ?? null,
      b.room_name ?? null,
      b.type || 'Mukim',
      b.father_name ?? null,
      b.mother_name ?? null,
      b.phone_number ?? null,
      b.address ?? null,
      b.wali_id ?? null,
      b.photo_url ?? null,
      b.tahfidz_level || 'yanbua'
    );

    const created = db.prepare('SELECT * FROM santri WHERE id = ?').get(id);
    res.status(201).json(created);
  });

  app.put('/api/santri.php', authRequired, (req: AuthenticatedRequest, res: Response) => {
    const id = req.query.id as string | undefined;
    if (!id) {
      res.status(400).json({ error: 'ID wajib ada' });
      return;
    }
    const u = req.user!;
    const b = req.body || {};

    if (u.role === 'wali') {
      const owned = db.prepare('SELECT id FROM santri WHERE id = ? AND wali_id = ?').get(id, u.id);
      if (!owned) {
        res.status(403).json({ error: 'Akses ditolak atau santri tidak ditemukan' });
        return;
      }
      db.prepare('UPDATE santri SET address = ?, phone_number = ? WHERE id = ?').run(
        b.address ?? null,
        b.phone_number ?? null,
        id
      );
    } else if (['admin', 'pengurus', 'superadmin'].includes(u.role)) {
      const curr = db.prepare('SELECT * FROM santri WHERE id = ?').get(id) as any;
      if (!curr) {
        res.status(404).json({ error: 'Santri tidak ditemukan' });
        return;
      }
      db.prepare(`
        UPDATE santri SET nis=?, name=?, gender=?, kategori=?, class_name=?, room_name=?, type=?, address=?, wali_id=?, tahfidz_level=?
        WHERE id=?
      `).run(
        b.nis ?? curr.nis,
        b.name ?? curr.name,
        b.gender ?? curr.gender,
        b.kategori ?? curr.kategori,
        b.class_name ?? curr.class_name,
        b.room_name ?? curr.room_name,
        b.type ?? curr.type,
        b.address ?? curr.address,
        b.wali_id ?? curr.wali_id,
        b.tahfidz_level ?? curr.tahfidz_level,
        id
      );
    } else {
      res.status(403).json({ error: 'Akses ditolak' });
      return;
    }

    res.json(db.prepare('SELECT * FROM santri WHERE id = ?').get(id));
  });

  app.delete('/api/santri.php', roleRequired('admin'), (req: Request, res: Response) => {
    const id = req.query.id as string | undefined;
    if (!id) {
      res.status(400).json({ error: 'ID wajib ada' });
      return;
    }
    db.prepare('DELETE FROM santri WHERE id = ?').run(id);
    res.json({ success: true, message: 'Santri dihapus' });
  });

  // ── Absensi Routes ───────────────────────────────────────────────────────────
  app.get('/api/absensi.php', authRequired, (req: AuthenticatedRequest, res: Response) => {
    const clauses: string[] = ['1=1'];
    const params: any[] = [];
    if (req.user!.role === 'wali') {
      clauses.push('s.wali_id = ?');
      params.push(req.user!.id);
    }
    if (req.query.date) {
      clauses.push('a.date = ?');
      params.push(String(req.query.date));
    }
    if (req.query.type) {
      clauses.push('a.type = ?');
      params.push(String(req.query.type));
    }
    if (req.query.santri_id) {
      clauses.push('a.santri_id = ?');
      params.push(String(req.query.santri_id));
    }
    if (req.query.session) {
      const sess = String(req.query.session);
      if (sess === 'Subuh' || sess === 'Shubuh') {
        clauses.push("(a.session = 'Subuh' OR a.session = 'Shubuh')");
      } else {
        clauses.push('a.session = ?');
        params.push(sess);
      }
    }

    const sql = `
      SELECT a.*, s.name AS santri_name, s.nis AS santri_nis, s.class_name AS santri_class
      FROM absensi a
      LEFT JOIN santri s ON s.id = a.santri_id
      WHERE ${clauses.join(' AND ')}
      ORDER BY a.date DESC, s.name
    `;
    const rows = db.prepare(sql).all(...params) as any[];
    res.json(
      rows.map((r) => ({
        ...r,
        santri: {
          id: r.santri_id,
          name: r.santri_name || '-',
          nis: r.santri_nis || '-',
          class_name: r.santri_class || '-',
        },
      }))
    );
  });

  app.post('/api/absensi.php', roleRequired('admin', 'pengurus', 'pengajar'), (req: Request, res: Response) => {
    const records = Array.isArray(req.body) ? req.body : [req.body];
    for (const rec of records) {
      if (!rec?.santri_id || !rec?.status) continue;
      const date = rec.date || new Date().toISOString().slice(0, 10);
      const sess = rec.session || 'Shubuh';
      const type = rec.type || 'tahfidz';
      db.prepare('DELETE FROM absensi WHERE santri_id = ? AND date = ? AND session = ? AND type = ?').run(
        rec.santri_id,
        date,
        sess,
        type
      );
      db.prepare('INSERT INTO absensi (id, santri_id, date, session, type, status, note) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
        crypto.randomUUID(),
        rec.santri_id,
        date,
        sess,
        type,
        rec.status,
        rec.note ?? null
      );
    }
    res.json({ success: true, message: 'Absensi disimpan' });
  });

  // ── Tahfidz Routes ───────────────────────────────────────────────────────────
  app.get('/api/tahfidz.php', authRequired, (req: AuthenticatedRequest, res: Response) => {
    const clauses: string[] = ['1=1'];
    const params: any[] = [];
    if (req.query.santri_id) {
      clauses.push('t.santri_id = ?');
      params.push(String(req.query.santri_id));
    }
    if (req.user!.role === 'wali') {
      clauses.push('s.wali_id = ?');
      params.push(req.user!.id);
    }
    const rows = db
      .prepare(
        `SELECT t.*, s.name AS santri_name, s.nis AS santri_nis, s.class_name AS santri_class
         FROM tahfidz t
         LEFT JOIN santri s ON s.id = t.santri_id
         WHERE ${clauses.join(' AND ')}
         ORDER BY t.created_at DESC`
      )
      .all(...params) as any[];
    res.json(
      rows.map((r) => ({
        ...r,
        santri: {
          id: r.santri_id,
          name: r.santri_name || 'Santri',
          nis: r.santri_nis || '-',
          class_name: r.santri_class || '-',
        },
      }))
    );
  });

  app.post('/api/tahfidz.php', roleRequired('admin', 'pengurus', 'pengajar'), (req: AuthenticatedRequest, res: Response) => {
    const b = req.body || {};
    if (!b.santri_id || !b.surah) {
      res.status(400).json({ error: 'santri_id dan surah wajib diisi' });
      return;
    }
    const id = crypto.randomUUID();
    db.prepare(`
      INSERT INTO tahfidz (id, santri_id, session, setoran_level, surah, from_ayat, to_ayat, type, fluency, setoran_mode, note, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      b.santri_id,
      b.session || 'Shubuh',
      b.setoran_level || 'binnadzhor',
      b.surah,
      b.from_ayat ?? 1,
      b.to_ayat ?? 1,
      b.type || 'Setoran Baru',
      b.fluency || 'Lancar',
      b.setoran_mode || 'per_halaman',
      b.note ?? null,
      req.user!.id
    );
    res.status(201).json(db.prepare('SELECT * FROM tahfidz WHERE id = ?').get(id));
  });

  // ── Transactions (Uang Jajan) Routes ─────────────────────────────────────────
  app.get('/api/transactions.php', authRequired, (req: AuthenticatedRequest, res: Response) => {
    const clauses: string[] = ["(s.kategori = 'putra' OR s.kategori IS NULL)"];
    const params: any[] = [];
    if (req.user!.role === 'wali') {
      clauses.push('s.wali_id = ?');
      params.push(req.user!.id);
    }
    if (req.query.santri_id) {
      clauses.push('t.santri_id = ?');
      params.push(String(req.query.santri_id));
    }
    const rows = db
      .prepare(
        `SELECT t.*, s.name AS santri_name, s.nis, s.class_name
         FROM transactions t
         LEFT JOIN santri s ON s.id = t.santri_id
         WHERE ${clauses.join(' AND ')}
         ORDER BY t.date DESC, t.created_at DESC`
      )
      .all(...params) as any[];
    res.json(
      rows.map((r) => ({
        ...r,
        amount: Number(r.amount || 0),
        santri: { id: r.santri_id, name: r.santri_name || '-', nis: r.nis || '-', class_name: r.class_name || null },
      }))
    );
  });

  app.post('/api/transactions.php', authRequired, (req: AuthenticatedRequest, res: Response) => {
    const b = req.body || {};
    if (!b.santri_id || !b.amount || !b.type) {
      res.status(400).json({ error: 'santri_id, amount, type wajib diisi' });
      return;
    }
    const santri = db.prepare('SELECT id, kategori, wali_id FROM santri WHERE id = ?').get(b.santri_id) as any;
    if (!santri) {
      res.status(404).json({ error: 'Santri tidak ditemukan' });
      return;
    }
    if (santri.kategori === 'putri') {
      res.status(400).json({ error: 'Sistem uang jajan hanya berlaku untuk santri putra' });
      return;
    }

    const u = req.user!;
    let status = b.status || 'Paid';
    let type = b.type;

    if (u.role === 'wali') {
      if (santri.wali_id !== u.id) {
        res.status(403).json({ error: 'Akses ditolak: Santri bukan tanggungan Anda' });
        return;
      }
      status = 'Pending';
      type = 'Uang Masuk';
    } else if (!['admin', 'pengurus', 'superadmin'].includes(u.role)) {
      res.status(403).json({ error: 'Akses ditolak' });
      return;
    }

    const id = crypto.randomUUID();
    const date = b.date || new Date().toISOString().slice(0, 10);
    db.prepare(
      'INSERT INTO transactions (id, santri_id, amount, type, status, description, date, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    ).run(id, b.santri_id, Number(b.amount), type, status, b.description ?? null, date, u.id);

    const created = db.prepare('SELECT * FROM transactions WHERE id = ?').get(id) as any;
    res.status(201).json({ ...created, amount: Number(created.amount) });
  });

  app.put('/api/transactions.php', roleRequired('admin', 'pengurus'), (req: Request, res: Response) => {
    const id = req.query.id as string | undefined;
    if (!id) {
      res.status(400).json({ error: 'ID wajib ada' });
      return;
    }
    const curr = db.prepare('SELECT * FROM transactions WHERE id = ?').get(id) as any;
    if (!curr) {
      res.status(404).json({ error: 'Transaksi tidak ditemukan' });
      return;
    }
    const b = req.body || {};
    db.prepare('UPDATE transactions SET amount=?, type=?, status=?, description=?, date=? WHERE id=?').run(
      b.amount ?? curr.amount,
      b.type ?? curr.type,
      b.status ?? curr.status,
      b.description ?? curr.description,
      b.date ?? curr.date,
      id
    );
    res.json(db.prepare('SELECT * FROM transactions WHERE id = ?').get(id));
  });

  app.delete('/api/transactions.php', authRequired, (req: AuthenticatedRequest, res: Response) => {
    const id = req.query.id as string | undefined;
    if (!id) {
      res.status(400).json({ error: 'ID wajib ada' });
      return;
    }
    const u = req.user!;
    if (u.role === 'wali') {
      const ownPending = db
        .prepare(
          "SELECT t.id FROM transactions t JOIN santri s ON s.id = t.santri_id WHERE t.id = ? AND s.wali_id = ? AND t.status = 'Pending'"
        )
        .get(id, u.id);
      if (!ownPending) {
        res.status(403).json({ error: 'Akses ditolak atau transaksi sudah diproses' });
        return;
      }
    } else if (!['admin', 'pengurus', 'superadmin'].includes(u.role)) {
      res.status(403).json({ error: 'Akses ditolak' });
      return;
    }
    db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
    res.json({ success: true, message: 'Transaksi dihapus' });
  });

  // ── Users / Approval Routes ──────────────────────────────────────────────────
  app.get('/api/users.php', roleRequired('admin', 'superadmin'), (req: AuthenticatedRequest, res: Response) => {
    const u = req.user!;
    const isSuper = u.role === 'superadmin' || u.unit === 'all';
    if (isSuper) {
      res.json(db.prepare('SELECT id, email, full_name, role, unit, is_approved, created_at FROM users ORDER BY created_at DESC').all());
    } else {
      res.json(
        db
          .prepare('SELECT id, email, full_name, role, unit, is_approved, created_at FROM users WHERE unit = ? ORDER BY created_at DESC')
          .all(u.unit || 'putra')
      );
    }
  });

  app.put('/api/users.php', roleRequired('admin', 'superadmin'), (req: AuthenticatedRequest, res: Response) => {
    const id = req.query.id as string | undefined;
    if (!id) {
      res.status(400).json({ error: 'ID wajib ada' });
      return;
    }
    const u = req.user!;
    const isSuper = u.role === 'superadmin' || u.unit === 'all';
    const b = req.body || {};

    if (!isSuper && (b.role !== undefined || b.unit !== undefined || b.password)) {
      res.status(403).json({ error: 'Hanya Super Administrator yang berhak mengubah peran atau password pengguna' });
      return;
    }

    const updates: string[] = [];
    const params: any[] = [];
    if (b.is_approved !== undefined) {
      updates.push('is_approved = ?');
      params.push(b.is_approved ? 1 : 0);
    }
    if (isSuper) {
      if (b.role !== undefined) { updates.push('role = ?'); params.push(b.role); }
      if (b.full_name !== undefined) { updates.push('full_name = ?'); params.push(b.full_name); }
      if (b.unit !== undefined) { updates.push('unit = ?'); params.push(b.unit); }
      if (b.password) { updates.push('password_hash = ?'); params.push(bcrypt.hashSync(String(b.password), 10)); }
    }

    if (updates.length === 0) {
      res.status(400).json({ error: 'Tidak ada data yang diupdate' });
      return;
    }
    params.push(id);
    db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...params);
    res.json({ success: true, message: 'User diperbarui' });
  });

  app.delete('/api/users.php', roleRequired('superadmin'), (req: Request, res: Response) => {
    const id = req.query.id as string | undefined;
    if (!id) {
      res.status(400).json({ error: 'ID wajib ada' });
      return;
    }
    db.prepare('DELETE FROM users WHERE id = ?').run(id);
    res.json({ success: true, message: 'User dihapus' });
  });

  // ── Kurikulum, Nilai, Agenda, Galeri, Hero, Settings, Dashboard ──────────────
  app.get('/api/kurikulum.php', authRequired, (_req: Request, res: Response) => {
    res.json(db.prepare('SELECT * FROM kurikulum ORDER BY subject').all());
  });

  app.get('/api/nilai.php', authRequired, (req: Request, res: Response) => {
    if (req.query.santri_id) {
      res.json(
        db
          .prepare('SELECT n.*, k.subject FROM nilai n JOIN kurikulum k ON k.id = n.kurikulum_id WHERE n.santri_id = ? ORDER BY n.date DESC')
          .all(String(req.query.santri_id))
      );
      return;
    }
    res.json(
      db
        .prepare('SELECT n.*, s.name AS santri_name, k.subject FROM nilai n JOIN santri s ON s.id = n.santri_id JOIN kurikulum k ON k.id = n.kurikulum_id ORDER BY n.date DESC LIMIT 200')
        .all()
    );
  });

  app.get('/api/agenda.php', (req: Request, res: Response) => {
    const activeOnly = (req.query.active ?? '1') === '1';
    const sql = activeOnly ? 'SELECT * FROM agenda WHERE is_active = 1 ORDER BY date ASC' : 'SELECT * FROM agenda ORDER BY date ASC';
    res.json(db.prepare(sql).all());
  });

  app.get('/api/galeri.php', (req: Request, res: Response) => {
    const activeOnly = (req.query.active ?? '1') === '1';
    const sql = activeOnly ? 'SELECT * FROM galeri_items WHERE is_active = 1 ORDER BY sort_order ASC' : 'SELECT * FROM galeri_items ORDER BY sort_order ASC';
    res.json(db.prepare(sql).all());
  });

  app.get('/api/hero.php', (req: Request, res: Response) => {
    const activeOnly = (req.query.active ?? '1') === '1';
    const sql = activeOnly ? 'SELECT * FROM hero_slides WHERE is_active = 1 ORDER BY sort_order ASC' : 'SELECT * FROM hero_slides ORDER BY sort_order ASC';
    res.json(db.prepare(sql).all());
  });

  app.get('/api/settings.php', (_req: Request, res: Response) => {
    const rows = db.prepare('SELECT key, value FROM settings').all() as Array<{ key: string; value: string }>;
    const out: Record<string, string> = {};
    for (const r of rows) out[r.key] = r.value;
    res.json(out);
  });

  app.get('/api/ijazah.php', authRequired, (req: Request, res: Response) => {
    if (req.query.santri_id) {
      const row = db.prepare('SELECT * FROM ijazah WHERE santri_id = ?').get(String(req.query.santri_id));
      res.json(row || null);
      return;
    }
    res.json(db.prepare('SELECT * FROM ijazah').all());
  });

  app.get('/api/dashboard.php', authRequired, (_req: Request, res: Response) => {
    const sc = (db.prepare('SELECT COUNT(*) AS c FROM santri').get() as { c: number }).c;
    const uc = (db.prepare('SELECT COUNT(*) AS c FROM users').get() as { c: number }).c;
    const pt = (db.prepare("SELECT COUNT(*) AS c FROM transactions WHERE status = 'Pending'").get() as { c: number }).c;
    const recentTahfidz = db
      .prepare('SELECT t.*, s.name AS santri_name, s.nis AS santri_nis FROM tahfidz t JOIN santri s ON s.id = t.santri_id ORDER BY t.created_at DESC LIMIT 5')
      .all();
    const upcomingAgenda = db.prepare('SELECT * FROM agenda WHERE is_active = 1 ORDER BY date ASC LIMIT 3').all();
    res.json({ santriCount: sc, userCount: uc, pendingTransactions: pt, recentTahfidz, upcomingAgenda });
  });

  return { app, db };
}
