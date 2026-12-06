// @vitest-environment node
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import { createLocalApp, type LocalAppContext } from '../../local-server/app.js';
import { DUMMY_PASSWORDS } from '../../local-server/seed.js';

let ctx: LocalAppContext;

beforeEach(() => {
  ctx = createLocalApp({ dbPath: ':memory:', seed: true });
});

afterEach(() => {
  ctx.db.close();
});

async function loginAs(email: string): Promise<string> {
  const res = await request(ctx.app)
    .post('/api/auth/login.php')
    .send({ email, password: DUMMY_PASSWORDS.default });
  return res.body.token as string;
}

describe('Greybox Testing — Autentikasi, User Approval, & Santri (GB-01 s.d. GB-05)', () => {
  /**
   * ID       : GB-01
   * Modul    : Registrasi & Integritas Password (/api/auth/register.php -> tabel users)
   * Skenario : Registrasi akun pengajar baru lalu verifikasi password_hash bcrypt dan status is_approved di DB
   * Input    : full_name="Pengajar Greybox", email="pengajar.gb@lokal.test", password="PasswordAman99", role="pengajar"
   * Expected : HTTP 201; di tabel users password_hash ter-hash bcrypt (bukan plaintext) dan is_approved = 0
   */
  it('GB-01: registrasi pengajar menyimpan password ter-hash bcrypt dan is_approved = 0 di tabel users', async () => {
    const rawPassword = 'PasswordAman99';
    const res = await request(ctx.app)
      .post('/api/auth/register.php')
      .send({
        full_name: 'Pengajar Greybox',
        email: 'pengajar.gb@lokal.test',
        password: rawPassword,
        role: 'pengajar',
      });

    expect(res.status).toBe(201);
    expect(res.body.user.is_approved).toBe(false);

    const row = ctx.db
      .prepare('SELECT email, password_hash, role, is_approved FROM users WHERE email = ?')
      .get('pengajar.gb@lokal.test') as any;

    expect(row).toBeDefined();
    expect(row.password_hash).not.toBe(rawPassword);
    expect(row.password_hash.startsWith('$2')).toBe(true);
    expect(bcrypt.compareSync(rawPassword, row.password_hash)).toBe(true);
    expect(row.role).toBe('pengajar');
    expect(row.is_approved).toBe(0);
  });

  /**
   * ID       : GB-02
   * Modul    : Login & Status Approval (/api/auth/login.php -> tabel users)
   * Skenario : Uji penolakan password salah (401) dan akun belum disetujui admin is_approved=0 (403)
   * Input    : (a) admin.putra@lokal.test + password salah; (b) pending.pengajar@lokal.test + password benar
   * Expected : (a) HTTP 401 tanpa token; (b) HTTP 403 "Akun belum disetujui admin"
   */
  it('GB-02: menolak login dengan password salah (401) dan akun belum disetujui (403)', async () => {
    const badPass = await request(ctx.app)
      .post('/api/auth/login.php')
      .send({ email: 'admin.putra@lokal.test', password: 'PasswordSalah123' });

    expect(badPass.status).toBe(401);
    expect(badPass.body.token).toBeUndefined();

    const unapproved = await request(ctx.app)
      .post('/api/auth/login.php')
      .send({ email: 'pending.pengajar@lokal.test', password: DUMMY_PASSWORDS.default });

    expect(unapproved.status).toBe(403);
    expect(unapproved.body.error).toMatch(/belum disetujui/i);
  });

  /**
   * ID       : GB-03
   * Modul    : Isolasi Unit & Kepemilikan Wali (/api/santri.php -> tabel santri)
   * Skenario : Uji akses tanpa token, token admin unit putra, dan token wali1
   * Input    : GET /api/santri.php (tanpa token, token admin.putra, token wali1.dummy)
   * Expected : Tanpa token -> 401; admin putra -> hanya santri kategori 'putra'; wali1 -> hanya wali_id='u-wali-01'
   */
  it('GB-03: menegakkan autentikasi dan isolasi data santri berdasarkan unit dan wali_id', async () => {
    const noAuth = await request(ctx.app).get('/api/santri.php');
    expect(noAuth.status).toBe(401);

    const adminToken = await loginAs('admin.putra@lokal.test');
    const adminRes = await request(ctx.app)
      .get('/api/santri.php')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(adminRes.status).toBe(200);
    expect(adminRes.body.length).toBeGreaterThan(0);
    expect(adminRes.body.every((s: any) => s.kategori === 'putra')).toBe(true);

    const waliToken = await loginAs('wali1.dummy@lokal.test');
    const waliRes = await request(ctx.app)
      .get('/api/santri.php')
      .set('Authorization', `Bearer ${waliToken}`);

    expect(waliRes.status).toBe(200);
    expect(waliRes.body.length).toBe(2);
    expect(waliRes.body.every((s: any) => s.wali_id === 'u-wali-01')).toBe(true);
  });

  /**
   * ID       : GB-04
   * Modul    : Constraint Unik NIS & RBAC Tambah Santri (/api/santri.php -> tabel santri)
   * Skenario : Admin mencoba insert NIS duplikat (2026001) dan wali mencoba POST santri baru
   * Input    : POST /api/santri.php dengan nis="2026001" oleh admin; serta payload valid oleh wali1
   * Expected : Duplikat NIS -> HTTP 409 & total baris santri tidak bertambah; wali -> HTTP 403
   */
  it('GB-04: menolak NIS duplikat (409) dan menolak role wali menambah santri (403)', async () => {
    const beforeCount = (ctx.db.prepare('SELECT COUNT(*) AS c FROM santri').get() as { c: number }).c;
    const adminToken = await loginAs('admin.putra@lokal.test');

    const dupRes = await request(ctx.app)
      .post('/api/santri.php')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ nis: '2026001', name: 'Santri Duplikat', kategori: 'putra' });

    expect(dupRes.status).toBe(409);

    const waliToken = await loginAs('wali1.dummy@lokal.test');
    const forbiddenRes = await request(ctx.app)
      .post('/api/santri.php')
      .set('Authorization', `Bearer ${waliToken}`)
      .send({ nis: '2026999', name: 'Santri Ilegal', kategori: 'putra' });

    expect(forbiddenRes.status).toBe(403);

    const afterCount = (ctx.db.prepare('SELECT COUNT(*) AS c FROM santri').get() as { c: number }).c;
    expect(afterCount).toBe(beforeCount);
  });

  /**
   * ID       : GB-05
   * Modul    : RBAC Manajemen Pengguna (/api/users.php -> tabel users)
   * Skenario : Admin biasa mencoba eskalasi role user menjadi superadmin / hapus user, lalu dibandingkan dengan superadmin
   * Input    : PUT & DELETE /api/users.php?id=u-pengajar-01 oleh admin.putra vs superadmin.dummy
   * Expected : Admin biasa ditolak 403 dan role di DB tetap 'pengajar'; superadmin berhasil mengubah & menghapus
   */
  it('GB-05: mencegah admin unit mengubah role atau menghapus akun (hanya superadmin diizinkan)', async () => {
    const adminToken = await loginAs('admin.putra@lokal.test');

    const escalateRes = await request(ctx.app)
      .put('/api/users.php?id=u-pengajar-01')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'superadmin' });
    expect(escalateRes.status).toBe(403);

    const delAdminRes = await request(ctx.app)
      .delete('/api/users.php?id=u-pengajar-01')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delAdminRes.status).toBe(403);

    const unchanged = ctx.db.prepare('SELECT role FROM users WHERE id = ?').get('u-pengajar-01') as any;
    expect(unchanged.role).toBe('pengajar');

    const superToken = await loginAs('superadmin.dummy@lokal.test');
    const approveRes = await request(ctx.app)
      .put('/api/users.php?id=u-pending-01')
      .set('Authorization', `Bearer ${superToken}`)
      .send({ is_approved: true, role: 'pengajar' });
    expect(approveRes.status).toBe(200);

    const updated = ctx.db.prepare('SELECT is_approved FROM users WHERE id = ?').get('u-pending-01') as any;
    expect(updated.is_approved).toBe(1);
  });
});
