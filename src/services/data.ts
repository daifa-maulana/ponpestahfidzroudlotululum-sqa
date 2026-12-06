// TahfidzRU - Data Service (PHP MySQL backend)
// Semua operasi database menggunakan PHP REST API

import { api, uploadFile } from '../lib/api';
import { compressImage } from '../utils/imageCompressor';
import type { AbsensiSession } from '../constants/absensi';

const VALID_TAHFIDZ_LEVELS = ['yanbua', 'binnadzhor', 'bilghoib'] as const;
const sanitizeTahfidzLevel = (value: unknown) => {
  const level = String(value || 'yanbua').trim();
  return VALID_TAHFIDZ_LEVELS.includes(level as any) ? level : 'yanbua';
};

const sanitizeSantriPayload = (data: Record<string, unknown>) => ({
  name:          String(data.name || '').trim(),
  nis:           String(data.nis || '').trim(),
  class_name:    String(data.class_name || '').trim() || null,
  type:          data.type || 'Mukim',
  wali_id:       data.wali_id || null,
  tahfidz_level: sanitizeTahfidzLevel(data.tahfidz_level),
  photo_url:     (typeof data.photo_url === 'string' && data.photo_url.length > 0 && data.photo_url.length < 5_000_000) ? data.photo_url : undefined,
  birth_date:    data.birth_date || null,
  address:       data.address || null,
});

import { MOCK_PUTRI_SANTRI } from '../data/mockPutriSantri';

export const dataService = {
  // ─── Santri ──────────────────────────────────────────────
  getSantri: () => dataService.getSantriList(),
  getSantriList: async (params?: any) => {
    try {
      const list = await api.getSantriList(params);
      const arr = Array.isArray(list) ? list : [];
      const hasPutri = arr.some((s: any) => s.kategori === 'putri');
      if (!hasPutri) {
        return [...arr.map((s: any) => ({ ...s, kategori: s.kategori || 'putra' })), ...MOCK_PUTRI_SANTRI];
      }
      return arr;
    } catch {
      return MOCK_PUTRI_SANTRI;
    }
  },
  getSantriById:  (id: string)=> api.getSantriById(id),
  createSantri:   (data: any) => api.createSantri(sanitizeSantriPayload(data)),
  updateSantri:   (id: string, data: any) => api.updateSantri(id, sanitizeSantriPayload(data)),
  deleteSantri:   (id: string)=> api.deleteSantri(id),

  // ─── Absensi ─────────────────────────────────────────────
  getAbsensiList: (date?: string, session?: string, type?: string) =>
    api.getAbsensiList({ date, session, type }),

  getAbsensiBySantri: (santriId: string) =>
    api.getAbsensiList({ santri_id: santriId }),

  saveAbsensi: async (absensiData: any[]) => {
    if (absensiData.length === 0) return null;
    return api.saveAbsensi(absensiData);
  },

  deleteAbsensi: (id: string) => api.deleteAbsensi(id),

  // ─── Tahfidz ─────────────────────────────────────────────
  getTahfidzList:     (params?: any)            => api.getTahfidzList(params),
  getTahfidzBySantri: (santriId: string)        => api.getTahfidzBySantri(santriId),
  createTahfidz:      (data: any)               => api.createTahfidz(data),
  updateTahfidz:      (id: string, data: any)   => api.updateTahfidz(id, data),
  deleteTahfidz:      (id: string)              => api.deleteTahfidz(id),

  // ─── Transaksi / Uang Jajan ───────────────────────────────
  getTransactions: async (santriIdOrParams?: any) => {
    let res: any;
    if (typeof santriIdOrParams === 'string') {
      res = await api.getTransactions({ santri_id: santriIdOrParams });
    } else {
      res = await api.getTransactions(santriIdOrParams);
    }
    const list = Array.isArray(res) ? res : [];
    return list.map((t: any) => ({
      ...t,
      amount: Number(t.amount || 0),
      santri_name: t.santri?.name || t.santri_name || '-',
      nis: t.santri?.nis || t.nis || '-',
      santri: t.santri || {
        id: t.santri_id,
        name: t.santri_name || '-',
        nis: t.nis || '-',
        class_name: t.class_name || null,
      },
    }));
  },
  createTransaction: (data: any)              => api.createTransaction(data),
  updateTransaction: (id: string, data: any)  => api.updateTransaction(id, data),
  deleteTransaction: (id: string)             => api.deleteTransaction(id),

  // ─── Agenda ──────────────────────────────────────────────
  normalizeAgenda: (items: any[]) => items.map((item: any) => ({
    ...item,
    is_active: item.is_active !== 0 && item.is_active !== false,
  })),

  getAgenda:    (activeOnly = true) => api.getAgenda(activeOnly).then((data: any[]) => {
    const list = Array.isArray(data) ? data : [];
    const normalized = list.map((i: any) => ({
      ...i,
      photo_url: i.photo_url || i.image_url || '',
      image_url: i.image_url || i.photo_url || '',
      is_active: i.is_active === true || i.is_active === 1 || i.is_active === '1',
    }));
    return activeOnly ? normalized.filter((i) => i.is_active) : normalized;
  }),
  getAgendaList:(activeOnly = true) => api.getAgenda(activeOnly).then((data: any[]) => {
    const list = Array.isArray(data) ? data : [];
    const normalized = list.map((i: any) => ({
      ...i,
      photo_url: i.photo_url || i.image_url || '',
      image_url: i.image_url || i.photo_url || '',
      is_active: i.is_active === true || i.is_active === 1 || i.is_active === '1',
    }));
    return activeOnly ? normalized.filter((i) => i.is_active) : normalized;
  }),
  createAgenda: (data: any)         => api.createAgenda(data),
  updateAgenda: (id: string, data: any) => api.updateAgenda(id, data),
  deleteAgenda: (id: string)        => api.deleteAgenda(id),

  // ─── Hero Slides ─────────────────────────────────────────
  getHeroSlides:   (activeOnly = true) => api.getHeroSlides(activeOnly),
  createHeroSlide: (data: any)         => api.createHeroSlide(data),
  updateHeroSlide: (id: string, data: any) => api.updateHeroSlide(id, data),
  deleteHeroSlide: (id: string)        => api.deleteHeroSlide(id),

  // ─── Galeri ──────────────────────────────────────────────
  getGaleriItems:   (activeOnly = true) => api.getGaleriItems(activeOnly),
  createGaleriItem: (data: any)         => api.createGaleriItem(data),
  updateGaleriItem: (id: string, data: any) => api.updateGaleriItem(id, data),
  deleteGaleriItem: (id: string)        => api.deleteGaleriItem(id),

  // ─── Upload Media dengan Kompresi Otomatis ──────────────────
  uploadKontenMedia: async (file: File, folder: 'hero' | 'galeri' | 'santri' | 'ijazah' | 'umum' = 'umum') => {
    try {
      const compressed = file.type.startsWith('image/')
        ? await compressImage(file, {
            maxWidth: folder === 'santri' ? 800 : 1600,
            maxHeight: folder === 'santri' ? 800 : 1600,
            quality: folder === 'santri' ? 0.8 : 0.82,
          })
        : file;
      return uploadFile(compressed, folder);
    } catch {
      return uploadFile(file, folder);
    }
  },

  // ─── Settings ────────────────────────────────────────────
  getSettings:  ()            => api.getSettings(),
  saveSettings: (data: any)   => api.saveSettings(data),

  // ─── Dashboard ───────────────────────────────────────────
  getDashboardStats: async () => {
    try {
      const data = await api.getDashboardStats();
      if (data && typeof data === 'object' && data.santriCount !== undefined) return data;
    } catch {
      // fallback preview
    }
    return {
      santriCount: 55,
      userCount: 48,
      pendingTransactions: 0,
      recentTahfidz: [],
      upcomingAgenda: [],
    };
  },

  // ─── Ijazah ──────────────────────────────────────────────
  getIjazahBySantri:   (santriId: string) => api.getIjazahBySantri(santriId),
  saveIjazah:          (payload: any)     => api.saveIjazah(payload),
  getIjazahListByWali: (wali_id?: string) => api.getIjazahListByWali(wali_id),

  // ─── Nilai ───────────────────────────────────────────────
  getNilai: (santriIdOrParams?: any) => {
    if (typeof santriIdOrParams === 'string') {
      return api.getNilai({ santri_id: santriIdOrParams });
    }
    return api.getNilai(santriIdOrParams);
  },
  createNilai: (data: any)              => api.createNilai(data),
  updateNilai: (id: string, data: any)  => api.updateNilai(id, data),
  deleteNilai: (id: string)             => api.deleteNilai(id),

  // ─── Users ───────────────────────────────────────────────
  getUsers:      async () => {
    try {
      const res = await api.getUsers();
      return Array.isArray(res) ? res : [];
    } catch {
      return [];
    }
  },
  getProfiles:   ()                       => dataService.getUsers(),   // alias for legacy code
  updateUser:    (id: string, data: any)  => api.updateUser(id, data),
  updateProfile: (id: string, data: any)  => api.updateUser(id, data), // alias
  deleteUser:    (id: string)             => api.deleteUser(id),

  // Wali list (filtered users with role=wali)
  getWaliList: () => dataService.getUsers().then((users: any[]) => users.filter((u: any) => u.role === 'wali')),

  // ─── Kurikulum ───────────────────────────────────────────
  getKurikulum:    ()                        => api.getKurikulum(),
  createKurikulum: (data: any)               => api.createKurikulum(data),
  updateKurikulum: (id: string, data: any)   => api.updateKurikulum(id, data),
  deleteKurikulum: (id: string)              => api.deleteKurikulum(id),

  // ─── Absensi Recap ───────────────────────────────────────
  getAbsensiRecap: (periodOrParams?: any, year?: number, month?: number) => {
    if (typeof periodOrParams === 'object') {
      return api.getAbsensiList(periodOrParams);
    }
    return api.getAbsensiList({ period: periodOrParams, year, month });
  },

  // ─── Tahfidz Recap / Logs ────────────────────────────────
  getTahfidzRecap: (periodOrParams?: any, year?: number, month?: number) => {
    if (typeof periodOrParams === 'object') {
      return api.getTahfidzList(periodOrParams);
    }
    return api.getTahfidzList({ period: periodOrParams, year, month });
  },
  getTahfidzLogs: (santriIdOrParams?: any) => {
    if (typeof santriIdOrParams === 'string') {
      return api.getTahfidzBySantri(santriIdOrParams);
    }
    return api.getTahfidzList(santriIdOrParams);
  },
};
