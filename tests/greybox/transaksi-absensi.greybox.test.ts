// @vitest-environment node
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import request from 'supertest';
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

describe('Greybox Testing — Uang Jajan, Absensi, & Integritas Relasi DB (GB-06 s.d. GB-10)', () => {
  /**
   * ID       : GB-06
   * Modul    : Aturan Bisnis Uang Jajan Khusus Putra (/api/transactions.php -> tabel transactions & santri)
   * Skenario : Admin mencoba membuat transaksi untuk santri kategori 'putri' (s-putri-01)
   * Input    : POST /api/transactions.php { santri_id: "s-putri-01", amount: 50000, type: "Uang Masuk" }
   * Expected : HTTP 400 "Sistem uang jajan hanya berlaku untuk santri putra"; tabel transactions untuk s-putri-01 tetap 0 baris
   */
  it('GB-06: menolak transaksi uang jajan untuk santri putri dan tidak menyimpan ke tabel transactions', async () => {
    const superToken = await loginAs('superadmin.dummy@lokal.test');

    const res = await request(ctx.app)
      .post('/api/transactions.php')
      .set('Authorization', `Bearer ${superToken}`)
      .send({
        santri_id: 's-putri-01',
        amount: 50000,
        type: 'Uang Masuk',
        description: 'Uji santri putri',
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/santri putra/i);

    const countRow = ctx.db
      .prepare('SELECT COUNT(*) AS c FROM transactions WHERE santri_id = ?')
      .get('s-putri-01') as { c: number };
    expect(countRow.c).toBe(0);
  });

  /**
   * ID       : GB-07
   * Modul    : Otorisasi Wali & Override Status Transaksi (/api/transactions.php -> tabel transactions)
   * Skenario : Wali mencoba memanipulasi status='Paid' untuk anaknya dan mengajukan transaksi untuk anak wali lain
   * Input    : wali1 POST dengan status='Paid' untuk s-putra-01; lalu POST untuk s-putra milik wali2
   * Expected : Anak sendiri -> HTTP 201 namun DB menyimpan status='Pending' & type='Uang Masuk'; anak lain -> HTTP 403
   */
  it('GB-07: memaksa status Pending untuk top up wali dan menolak akses ke santri wali lain', async () => {
    const waliToken = await loginAs('wali1.dummy@lokal.test');

    const ownRes = await request(ctx.app)
      .post('/api/transactions.php')
      .set('Authorization', `Bearer ${waliToken}`)
      .send({
        santri_id: 's-putra-01',
        amount: 80000,
        type: 'Uang Keluar',
        status: 'Paid',
        description: 'Top up uji override',
      });

    expect(ownRes.status).toBe(201);
    const saved = ctx.db
      .prepare('SELECT status, type, amount FROM transactions WHERE id = ?')
      .get(ownRes.body.id) as any;

    expect(saved.status).toBe('Pending');
    expect(saved.type).toBe('Uang Masuk');
    expect(saved.amount).toBe(80000);

    // Tambah santri putra milik wali2 untuk uji isolasi kepemilikan wali
    ctx.db
      .prepare("INSERT INTO santri (id, nis, name, kategori, wali_id) VALUES ('s-putra-other', '2026998', 'Anak Wali Lain', 'putra', 'u-wali-02')")
      .run();

    const otherRes = await request(ctx.app)
      .post('/api/transactions.php')
      .set('Authorization', `Bearer ${waliToken}`)
      .send({
        santri_id: 's-putra-other',
        amount: 50000,
        type: 'Uang Masuk',
      });

    expect(otherRes.status).toBe(403);
  });

  /**
   * ID       : GB-08
   * Modul    : Transisi Status Transaksi & Proteksi Hapus (/api/transactions.php -> tabel transactions)
   * Skenario : Admin menyetujui tx-03 (Pending -> Paid), lalu wali1 mencoba menghapus tx-03
   * Input    : PUT /api/transactions.php?id=tx-03 { status: "Paid" }, diikuti DELETE oleh wali1
   * Expected : PUT -> HTTP 200 (status DB menjadi 'Paid'); DELETE oleh wali -> HTTP 403 & baris tetap ada di DB
   */
  it('GB-08: melarang wali menghapus transaksi setelah status diubah menjadi Paid oleh admin', async () => {
    const adminToken = await loginAs('admin.putra@lokal.test');
    const waliToken = await loginAs('wali1.dummy@lokal.test');

    const approveRes = await request(ctx.app)
      .put('/api/transactions.php?id=tx-03')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Paid' });

    expect(approveRes.status).toBe(200);
    const afterApprove = ctx.db.prepare('SELECT status FROM transactions WHERE id = ?').get('tx-03') as any;
    expect(afterApprove.status).toBe('Paid');

    const delRes = await request(ctx.app)
      .delete('/api/transactions.php?id=tx-03')
      .set('Authorization', `Bearer ${waliToken}`);

    expect(delRes.status).toBe(403);
    const stillExists = ctx.db.prepare('SELECT id FROM transactions WHERE id = ?').get('tx-03');
    expect(stillExists).toBeDefined();
  });

  /**
   * ID       : GB-09
   * Modul    : Upsert Unique Key Absensi (/api/absensi.php -> tabel absensi)
   * Skenario : Simpan presensi Hadir lalu kirim ulang pada tanggal, sesi, dan tipe yang sama dengan status Sakit
   * Input    : Dua kali POST /api/absensi.php untuk s-putra-01 pada 2026-12-06, Shubuh, tahfidz
   * Expected : HTTP 200; di tabel absensi hanya ada 1 baris untuk kombinasi tersebut dengan status terbaru 'Sakit'
   */
  it('GB-09: melakukan upsert absensi tanpa menduplikasi baris pada kombinasi unik yang sama', async () => {
    const pengajarToken = await loginAs('pengajar.dummy@lokal.test');

    const first = await request(ctx.app)
      .post('/api/absensi.php')
      .set('Authorization', `Bearer ${pengajarToken}`)
      .send([{ santri_id: 's-putra-01', date: '2026-12-06', session: 'Shubuh', type: 'tahfidz', status: 'Hadir' }]);
    expect(first.status).toBe(200);

    const second = await request(ctx.app)
      .post('/api/absensi.php')
      .set('Authorization', `Bearer ${pengajarToken}`)
      .send([{ santri_id: 's-putra-01', date: '2026-12-06', session: 'Shubuh', type: 'tahfidz', status: 'Sakit', note: 'Demam' }]);
    expect(second.status).toBe(200);

    const rows = ctx.db
      .prepare("SELECT status, note FROM absensi WHERE santri_id = 's-putra-01' AND date = '2026-12-06' AND session = 'Shubuh' AND type = 'tahfidz'")
      .all() as any[];

    expect(rows).toHaveLength(1);
    expect(rows[0].status).toBe('Sakit');
    expect(rows[0].note).toBe('Demam');
  });

  /**
   * ID       : GB-10
   * Modul    : Konsistensi Dashboard & ON DELETE CASCADE (/api/dashboard.php & /api/santri.php)
   * Skenario : Cek pendingTransactions cocok dengan DB, lalu admin hapus santri s-putra-01
   * Input    : GET /api/dashboard.php; kemudian DELETE /api/santri.php?id=s-putra-01
   * Expected : pendingTransactions === 1; setelah delete, s-putra-01 dan seluruh child rows (absensi, tahfidz, transactions) terhapus
   */
  it('GB-10: statistik dashboard konsisten dengan tabel dan penghapusan santri memicu ON DELETE CASCADE', async () => {
    const adminToken = await loginAs('admin.putra@lokal.test');

    const dashRes = await request(ctx.app)
      .get('/api/dashboard.php')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.pendingTransactions).toBe(1);

    const delRes = await request(ctx.app)
      .delete('/api/santri.php?id=s-putra-01')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delRes.status).toBe(200);

    const santriRow = ctx.db.prepare("SELECT id FROM santri WHERE id = 's-putra-01'").get();
    const absensiCnt = (ctx.db.prepare("SELECT COUNT(*) AS c FROM absensi WHERE santri_id = 's-putra-01'").get() as { c: number }).c;
    const tahfidzCnt = (ctx.db.prepare("SELECT COUNT(*) AS c FROM tahfidz WHERE santri_id = 's-putra-01'").get() as { c: number }).c;
    const txCnt = (ctx.db.prepare("SELECT COUNT(*) AS c FROM transactions WHERE santri_id = 's-putra-01'").get() as { c: number }).c;

    expect(santriRow).toBeUndefined();
    expect(absensiCnt).toBe(0);
    expect(tahfidzCnt).toBe(0);
    expect(txCnt).toBe(0);
  });
});
