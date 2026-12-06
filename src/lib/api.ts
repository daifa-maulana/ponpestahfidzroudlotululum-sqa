// TahfidzRU - HTTP API Client (pengganti Supabase)
// Mengirim request ke PHP backend di /api/

const API_BASE = import.meta.env.VITE_API_URL || '/api';

/**
 * Normalize a photo_url from the database into a usable <img> src.
 * Handles:
 *  - Full URL (http/https)             → returned as-is
 *  - Path starting with /uploads       → returned as-is (relative to origin)
 *  - Path starting with uploads/       → prepend "/"
 *  - Anything else / falsy             → null (no image)
 */
export function getPhotoUrl(photoUrl: string | null | undefined): string | null {
  if (!photoUrl) return null;
  if (photoUrl.startsWith('http://') || photoUrl.startsWith('https://')) return photoUrl;
  if (photoUrl.startsWith('/uploads/')) return photoUrl;
  if (photoUrl.startsWith('uploads/')) return '/' + photoUrl;
  return null; // unrecognized format – skip rendering
}

// --- Token Management ---
export function getToken(): string | null {
  return localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token');
}

export function setToken(token: string, remember = true): void {
  if (remember) {
    localStorage.setItem('auth_token', token);
    sessionStorage.removeItem('auth_token');
  } else {
    sessionStorage.setItem('auth_token', token);
    localStorage.removeItem('auth_token');
  }
}

export function removeToken(): void {
  localStorage.removeItem('auth_token');
  sessionStorage.removeItem('auth_token');
  localStorage.removeItem('auth_user');
}

export function getStoredUser(): any | null {
  try {
    const raw = localStorage.getItem('auth_user') || sessionStorage.getItem('auth_user');
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function setStoredUser(user: any, remember = true): void {
  const json = JSON.stringify(user);
  if (remember) {
    localStorage.setItem('auth_user', json);
  } else {
    sessionStorage.setItem('auth_user', json);
  }
}

// --- Core HTTP Client ---
async function request<T = any>(
  method: string,
  endpoint: string,
  body?: any,
  params?: Record<string, string | number | boolean | undefined>
): Promise<T> {
  const cleanEndpoint = endpoint.replace(/^\/?(api\/)?/, '');
  const url = new URL(`${API_BASE}/${cleanEndpoint}`, window.location.origin);

  if (params) {
    if (typeof params === 'object' && !Array.isArray(params)) {
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
      });
    } else if (typeof params === 'string') {
      url.searchParams.set('santri_id', params);
    }
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const opts: RequestInit = { method, headers };
  if (body !== undefined && method !== 'GET') {
    opts.body = JSON.stringify(body);
  }

  const res = await fetch(url.toString(), opts);
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401) {
      removeToken();
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    const msg = data?.error || `HTTP ${res.status}`;
    throw new Error(msg);
  }

  return data as T;
}

// --- Upload Helper ---
export async function uploadFile(
  file: File,
  folder: 'santri' | 'hero' | 'galeri' | 'agenda' | 'ijazah' | 'umum'
): Promise<string> {
  const isVideo = file.type.startsWith('video/');
  const maxSize = isVideo ? 50 * 1024 * 1024 : 5 * 1024 * 1024;
  if (file.size > maxSize) {
    throw new Error(isVideo ? 'Video maksimal 50 MB' : 'Foto maksimal 5 MB');
  }

  const form = new FormData();
  form.append('file', file);
  form.append('folder', folder);

  const token = getToken();
  const res = await fetch(`${API_BASE}/upload.php`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error || 'Gagal upload file');
  return data.url as string;
}

// --- Exported API Object ---
export const api = {
  // Auth
  login:    (email: string, password: string) => request('POST', 'auth/login.php', { email, password }),
  logout:   () => request('POST', 'auth/logout.php'),
  me:       () => request('GET',  'auth/me.php'),
  register: (data: any) => request('POST', 'auth/register.php', data),

  // Santri
  getSantriList:  (params?: any) => request('GET',    'api/santri.php', undefined, params),
  getSantriById:  (id: string)   => request('GET',    'api/santri.php', undefined, { id }),
  createSantri:   (data: any)    => request('POST',   'api/santri.php', data),
  updateSantri:   (id: string, data: any) => request('PUT', 'api/santri.php', data, { id }),
  deleteSantri:   (id: string)   => request('DELETE', 'api/santri.php', undefined, { id }),

  // Absensi
  getAbsensiList: (params?: any) => request('GET',  'api/absensi.php', undefined, params),
  saveAbsensi:    (data: any[])  => request('POST', 'api/absensi.php', data),
  deleteAbsensi:  (id: string)   => request('DELETE','api/absensi.php', undefined, { id }),

  // Tahfidz
  getTahfidzList:     (params?: any) => request('GET',    'api/tahfidz.php', undefined, params),
  getTahfidzBySantri: (santri_id: string) => request('GET', 'api/tahfidz.php', undefined, { santri_id }),
  createTahfidz:      (data: any)    => request('POST',   'api/tahfidz.php', data),
  updateTahfidz:      (id: string, data: any) => request('PUT', 'api/tahfidz.php', data, { id }),
  deleteTahfidz:      (id: string)   => request('DELETE', 'api/tahfidz.php', undefined, { id }),

  // Transaksi / Uang Jajan
  getTransactions:  (params?: any) => request('GET',    'api/transactions.php', undefined, params),
  createTransaction:(data: any)    => request('POST',   'api/transactions.php', data),
  updateTransaction:(id: string, data: any) => request('PUT', 'api/transactions.php', data, { id }),
  deleteTransaction:(id: string)   => request('DELETE', 'api/transactions.php', undefined, { id }),

  // Agenda
  getAgenda:    (active = true)  => request('GET',    'api/agenda.php', undefined, { active: active ? '1' : '0' }),
  createAgenda: (data: any)      => request('POST',   'api/agenda.php', data),
  updateAgenda: (id: string, data: any) => request('PUT', 'api/agenda.php', data, { id }),
  deleteAgenda: (id: string)     => request('DELETE', 'api/agenda.php', undefined, { id }),

  // Galeri
  getGaleriItems:   (active = true) => request('GET',    'api/galeri.php', undefined, { active: active ? '1' : '0' }),
  createGaleriItem: (data: any)     => request('POST',   'api/galeri.php', data),
  updateGaleriItem: (id: string, data: any) => request('PUT', 'api/galeri.php', data, { id }),
  deleteGaleriItem: (id: string)    => request('DELETE', 'api/galeri.php', undefined, { id }),

  // Hero Slides
  getHeroSlides:   (active = true) => request('GET',    'api/hero.php', undefined, { active: active ? '1' : '0' }),
  createHeroSlide: (data: any)     => request('POST',   'api/hero.php', data),
  updateHeroSlide: (id: string, data: any) => request('PUT', 'api/hero.php', data, { id }),
  deleteHeroSlide: (id: string)    => request('DELETE', 'api/hero.php', undefined, { id }),

  // Nilai
  getNilai:    (params?: any) => request('GET',    'api/nilai.php', undefined, params),
  createNilai: (data: any)    => request('POST',   'api/nilai.php', data),
  updateNilai: (id: string, data: any) => request('PUT', 'api/nilai.php', data, { id }),
  deleteNilai: (id: string)   => request('DELETE', 'api/nilai.php', undefined, { id }),

  // Ijazah
  getIjazahBySantri:  (santri_id: string) => request('GET',  'api/ijazah.php', undefined, { santri_id }),
  saveIjazah:         (data: any)         => request('POST', 'api/ijazah.php', data),
  getIjazahListByWali:(wali_id?: string) => request('GET', 'api/ijazah.php', undefined, wali_id ? { wali_id } : undefined),

  // Settings
  getSettings:  () => request('GET',  'api/settings.php'),
  saveSettings: (data: any) => request('PUT', 'api/settings.php', data),

  // Users / Approval
  getUsers:   () => request('GET',    'api/users.php'),
  updateUser: (id: string, data: any) => request('PUT', 'api/users.php', data, { id }),
  deleteUser: (id: string) => request('DELETE', 'api/users.php', undefined, { id }),

  // Dashboard
  getDashboardStats: () => request('GET', 'api/dashboard.php'),

  // Kurikulum
  getKurikulum:    () => request('GET', 'api/kurikulum.php'),
  createKurikulum: (data: any) => request('POST', 'api/kurikulum.php', data),
  updateKurikulum: (id: string, data: any) => request('PUT', 'api/kurikulum.php', data, { id }),
  deleteKurikulum: (id: string) => request('DELETE', 'api/kurikulum.php', undefined, { id }),

  // Generic helpers (for data.ts legacy compat)
  get:  <T = any>(endpoint: string, params?: any) => request<T>('GET',    endpoint, undefined, params),
  post: <T = any>(endpoint: string, body?: any)   => request<T>('POST',   endpoint, body),
  put:  <T = any>(endpoint: string, body?: any, params?: any) => request<T>('PUT', endpoint, body, params),
  del:  <T = any>(endpoint: string, params?: any) => request<T>('DELETE', endpoint, undefined, params),

  // Upload
  uploadFile,
};

