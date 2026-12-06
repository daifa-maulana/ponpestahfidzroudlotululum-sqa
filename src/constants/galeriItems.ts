export interface GaleriItem {
  id: string;
  title: string;
  category: string;
  image: string;
  description?: string;
}

export const FALLBACK_GALERI_ITEMS: GaleriItem[] = [
  { id: 'galeri-1', title: 'Dokumentasi Kegiatan Santri 1', category: 'Kegiatan', image: '/uploads/galeri/1781411983510-5j8osy.jpeg', description: 'Kegiatan harian santri Pondok Pesantren Tahfidz Roudlotul Ulum' },
  { id: 'galeri-2', title: 'Dokumentasi Kegiatan Santri 2', category: 'Kegiatan', image: '/uploads/galeri/1781417210468-y5ukmx.jpeg', description: 'Suasana pembelajaran dan ziarah santri' },
  { id: 'galeri-3', title: 'Dokumentasi Kegiatan Santri 3', category: 'Kegiatan', image: '/uploads/galeri/1784040324518-5ifctr.jpg', description: 'Pembacaan Al-Qur\'an dan sorogan bersama Ustadz' },
  { id: 'galeri-4', title: 'Dokumentasi Kegiatan Santri 4', category: 'Kegiatan', image: '/uploads/galeri/1784040568735-w7pnrz.jpg', description: 'Kebersamaan dan kedisiplinan santri putra' },
  { id: 'galeri-5', title: 'Dokumentasi Kegiatan Santri 5', category: 'Kegiatan', image: '/uploads/galeri/1784573825637-fat9np.png', description: 'Ujian tahfidz dan tasmi\' santri' },
  { id: 'galeri-6', title: 'Dokumentasi Kegiatan Santri 6', category: 'Kegiatan', image: '/uploads/galeri/1784771654926-pvlyvs.png', description: 'Kegiatan ekstrakurikuler dan kebersamaan santri' },
  { id: 'galeri-7', title: 'Dokumentasi Kegiatan Santri 7', category: 'Kegiatan', image: '/uploads/galeri/1785232153802-51q4nb.png', description: 'Kajian kitab kuning dan diniyah' },
  { id: 'galeri-8', title: 'Dokumentasi Kegiatan Santri 8', category: 'Kegiatan', image: '/uploads/galeri/1785846644400-kek71u.jpg', description: 'Penyelenggaraan wisuda dan khataman Al-Qur\'an' },
];

function isRawUploadFilename(str?: string | null): boolean {
  if (!str) return true;
  const s = str.trim();
  return /^\d{10,}[\s_.-]+[a-z0-9_.-]+/i.test(s) || /^\d{10,}/.test(s);
}

export function mapGaleriFromDb(items: any[]): GaleriItem[] {
  return (items || []).map((item, index) => {
    const rawTitle = item.title;
    const rawDesc = item.description || item.caption;

    const title = isRawUploadFilename(rawTitle)
      ? `Dokumentasi Kegiatan Santri ${index + 1}`
      : (rawTitle || `Dokumentasi Kegiatan Santri ${index + 1}`);

    const description = isRawUploadFilename(rawDesc)
      ? 'Dokumentasi kegiatan dan pembelajaran santri Pondok Pesantren Tahfidz Putri Roudlotul Ulum'
      : (rawDesc || 'Dokumentasi kegiatan santri');

    return {
      id: item.id,
      title,
      category: item.category || 'Kegiatan',
      image: item.image_url,
      description,
    };
  });
}

