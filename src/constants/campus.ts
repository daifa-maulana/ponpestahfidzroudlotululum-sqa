/** Konfigurasi kampus terpadu (Putra & Putri) */
export type CampusType = 'general' | 'putra' | 'putri';
export const CAMPUS_TYPE: CampusType = 'general';
export const CAMPUS_LABEL = 'Putra & Putri';
export const CAMPUS_GENDER_LABEL = 'Santri Putra & Putri';
export const CAMPUS_FULL_NAME = "Pondok Pesantren Tahfidz Roudlotul 'Ulum";
export const CAMPUS_SUBTITLE = 'Tahfidz Putra & Putri · Parongpong';

/** Sesi presensi: putra = Shubuh/Ashar/Maghrib/Isya, putri = Shubuh/Ashar/Isya */
export const CAMPUS_ABSENSI_SESSIONS =
  (CAMPUS_TYPE as string) === 'putra'
    ? (['Shubuh', 'Ashar', 'Maghrib', 'Isya'] as const)
    : (['Shubuh', 'Ashar', 'Maghrib', 'Isya'] as const);

export type CampusAbsensiSession = (typeof CAMPUS_ABSENSI_SESSIONS)[number];

export const CAMPUS_ABSENSI_SESSION_LABEL = CAMPUS_ABSENSI_SESSIONS.join(', ');

const emptySessionStats = () => ({ hadir: 0, izin: 0, sakit: 0, alpa: 0, total: 0 });

export type SessionStats = ReturnType<typeof emptySessionStats>;

export function createEmptySessionStats(): Record<CampusAbsensiSession, SessionStats> {
  return Object.fromEntries(
    CAMPUS_ABSENSI_SESSIONS.map((s) => [s, emptySessionStats()])
  ) as Record<CampusAbsensiSession, SessionStats>;
}