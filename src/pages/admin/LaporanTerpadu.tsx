import React, { useState, useEffect } from 'react';
import { dataService } from '../../services/data';
import { 
  FileText, 
  Download, 
  Printer, 
  Loader2, 
  Users, 
  BookOpen, 
  GraduationCap, 
  ClipboardCheck, 
  BarChart3, 
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  User,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Eye,
  History,
  FileSpreadsheet
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { useToast } from '../../hooks/useToast';
import { Toast } from '../../components/Toast';
import { cn } from '../../utils/cn';
import { formatRupiah } from '../../utils/format';
import {
  CAMPUS_ABSENSI_SESSIONS,
  CAMPUS_LABEL,
  createEmptySessionStats,
  type CampusAbsensiSession,
} from '../../constants/campus';
import { useAuth } from '../../contexts/AuthContext';

export default function LaporanTerpadu() {
  const { activeUnitFilter, canAccessUangJajan } = useAuth();
  const [reportType, setReportType] = useState<'keseluruhan' | 'satu-santri' | 'rekap-berjamaah' | 'rekap-presensi' | 'rekap-setoran' | 'rekap-uang-jajan'>('keseluruhan');
  const [selectedSantriId, setSelectedSantriId] = useState<string>('');
  const [uangJajanViewMode, setUangJajanViewMode] = useState<'semua' | 'per-santri'>('semua');
  const [selectedUangJajanSantriId, setSelectedUangJajanSantriId] = useState<string>('');
  
  const [recapPeriod, setRecapPeriod] = useState<'month' | 'year'>('month');
  const [recapMonth, setRecapMonth] = useState(new Date().getMonth() + 1);
  const [recapYear, setRecapYear] = useState(new Date().getFullYear());
  const [selectedClass, setSelectedClass] = useState('All');
  const [loading, setLoading] = useState(false);

  const [santriList, setSantriList] = useState<any[]>([]);
  const [absensiLogs, setAbsensiLogs] = useState<any[]>([]);
  const [tahfidzLogs, setTahfidzLogs] = useState<any[]>([]);
  const [gradesList, setGradesList] = useState<any[]>([]);
  const [transactionsLogs, setTransactionsLogs] = useState<any[]>([]);
  const [setoranViewMode, setoranSetViewMode] = useState<'per-santri' | 'semua-riwayat'>('per-santri');
  const [expandedSantriSetoran, setExpandedSantriSetoran] = useState<Record<string, boolean>>({});
  const { toast, showToast } = useToast();

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const [santris, absensi, tahfidz, grades, txData] = await Promise.all([
        dataService.getSantriList(),
        dataService.getAbsensiRecap(recapPeriod, recapYear, recapPeriod === 'month' ? recapMonth : undefined),
        dataService.getTahfidzRecap(recapPeriod, recapYear, recapPeriod === 'month' ? recapMonth : undefined),
        dataService.getNilai(),
        dataService.getTransactions()
      ]);

      setSantriList(santris || []);
      setAbsensiLogs(absensi || []);
      setTahfidzLogs(tahfidz || []);
      setGradesList(grades || []);
      setTransactionsLogs(txData || []);
    } catch (err) {
      showToast('Gagal memuat data laporan terpadu. Periksa koneksi.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, []);

  const classes = ['All', ...new Set(santriList.map(s => s.class_name).filter(Boolean))];

  // Process data per student
  const thirdSession = CAMPUS_ABSENSI_SESSIONS[2];

  const processedData = santriList
    .filter(s => selectedClass === 'All' || s.class_name === selectedClass)
    .map(student => {
      const studentAbsensi = absensiLogs.filter(a => a.santri_id === student.id);
      
      const sholatBerjamaahSummary: Record<string, { hadir: number; total: number }> = {
        Subuh: { hadir: 0, total: 0 },
        Dzuhur: { hadir: 0, total: 0 },
        Ashar: { hadir: 0, total: 0 },
        Maghrib: { hadir: 0, total: 0 },
        Isya: { hadir: 0, total: 0 }
      };

      const attendanceSummary = createEmptySessionStats();

      studentAbsensi.forEach(a => {
        const isBerjamaah = a.type === 'berjamaah' || (a.type !== 'tahfidz' && ['Subuh', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'].includes(a.session));
        if (isBerjamaah) {
          const session = (a.session || 'Subuh') as string;
          if (sholatBerjamaahSummary[session]) {
            sholatBerjamaahSummary[session].total++;
            if (a.status === 'Hadir') sholatBerjamaahSummary[session].hadir++;
          }
        }
        
        const isTahfidz = a.type === 'tahfidz' || (a.type !== 'berjamaah' && (CAMPUS_ABSENSI_SESSIONS as readonly string[]).includes(a.session));
        if (isTahfidz) {
          const session = a.session as CampusAbsensiSession;
          if (attendanceSummary[session]) {
            attendanceSummary[session].total++;
            if (a.status === 'Hadir') attendanceSummary[session].hadir++;
            else if (a.status === 'Izin') attendanceSummary[session].izin++;
            else if (a.status === 'Sakit') attendanceSummary[session].sakit++;
            else if (a.status === 'Alpa') attendanceSummary[session].alpa++;
          }
        }
      });

      // Filter student's tahfidz setoran records
      const studentTahfidz = tahfidzLogs.filter(t => t.santri_id === student.id);
      
      // Get latest setoran details
      const sortedTahfidz = [...studentTahfidz].sort(
        (a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
      );
      const latestSetoran = sortedTahfidz.length > 0 ? sortedTahfidz[0] : null;

      const setoranBaruCount = studentTahfidz.filter(t => t.type === 'Setoran Baru').length;
      const murojaahCount = studentTahfidz.filter(t => t.type === 'Murojaah').length;

      return {
        ...student,
        sholatBerjamaahSummary,
        attendanceSummary,
        tahfidzCount: studentTahfidz.length,
        setoranBaruCount,
        murojaahCount,
        latestSetoran
      };
    });

  const getMonthName = (m: number) => {
    return format(new Date(2000, m - 1, 1), 'MMMM', { locale: id });
  };

  const getPeriodLabel = () => {
    return recapPeriod === 'month' 
      ? `Bulan ${getMonthName(recapMonth)} ${recapYear}`
      : `Tahun ${recapYear}`;
  };

  const getAbsensiRecapGrouped = (targetType: 'berjamaah' | 'tahfidz' = 'tahfidz') => {
    const grouped: Record<string, { name: string; nis: string; class_name: string; sessions: Record<string, { hadir: number; izin: number; sakit: number; alpa: number; total: number }> }> = {};
    
    const logsToUse = absensiLogs.filter((r: any) => {
      if (targetType === 'berjamaah') {
        return r.type === 'berjamaah' || (r.type !== 'tahfidz' && ['Subuh', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'].includes(r.session));
      }
      return r.type === 'tahfidz' || (r.type !== 'berjamaah' && (CAMPUS_ABSENSI_SESSIONS as readonly string[]).includes(r.session));
    });

    logsToUse.forEach((r: any) => {
      const sid = r.santri_id;
      if (!grouped[sid]) {
        grouped[sid] = {
          name: r.santri?.name || '-',
          nis: r.santri?.nis || '-',
          class_name: r.santri?.class_name || '-',
          sessions: {}
        };
      }
      const sess = (r.session || 'Subuh') as string;
      if (!grouped[sid].sessions[sess]) {
        grouped[sid].sessions[sess] = { hadir: 0, izin: 0, sakit: 0, alpa: 0, total: 0 };
      }
      grouped[sid].sessions[sess].total++;
      if (r.status === 'Hadir') grouped[sid].sessions[sess].hadir++;
      else if (r.status === 'Izin') grouped[sid].sessions[sess].izin++;
      else if (r.status === 'Sakit') grouped[sid].sessions[sess].sakit++;
      else if (r.status === 'Alpa') grouped[sid].sessions[sess].alpa++;
    });
    return Object.values(grouped).filter(s => selectedClass === 'All' || s.class_name === selectedClass);
  };

  const filteredTahfidzLogs = tahfidzLogs.filter(
    (t: any) => selectedClass === 'All' || t.santri?.class_name === selectedClass
  );

  // Word Export for Collective Report
  const exportToWord = () => {
    const periodLabel = getPeriodLabel();
    let rowsHtml = '';
    
    processedData.forEach((row, idx) => {
      const subuh = `${row.sholatBerjamaahSummary.Subuh.hadir}/${row.sholatBerjamaahSummary.Subuh.total}`;
      const dzuhur = `${row.sholatBerjamaahSummary.Dzuhur.hadir}/${row.sholatBerjamaahSummary.Dzuhur.total}`;
      const ashar = `${row.sholatBerjamaahSummary.Ashar.hadir}/${row.sholatBerjamaahSummary.Ashar.total}`;
      const maghrib = `${row.sholatBerjamaahSummary.Maghrib.hadir}/${row.sholatBerjamaahSummary.Maghrib.total}`;
      const isya = `${row.sholatBerjamaahSummary.Isya.hadir}/${row.sholatBerjamaahSummary.Isya.total}`;

      const shubuh = `${row.attendanceSummary.Shubuh.hadir}/${row.attendanceSummary.Shubuh.total}`;
      const tAshar = `${row.attendanceSummary.Ashar.hadir}/${row.attendanceSummary.Ashar.total}`;
      const thirdSess = `${row.attendanceSummary[thirdSession].hadir}/${row.attendanceSummary[thirdSession].total}`;
      
      const latestStr = row.latestSetoran 
        ? `${row.latestSetoran.surah} Halaman ${row.latestSetoran.from_ayat}-${row.latestSetoran.to_ayat} (${row.latestSetoran.fluency})` 
        : '-';

      const levelStr = row.tahfidz_level === 'bilghoib' ? 'Bil Ghoib' : 'Bin Nadzhor';

      rowsHtml += `
        <tr>
          <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${idx + 1}</td>
          <td style="border: 1px solid #ddd; padding: 6px; font-weight: bold;">${row.name}<br/><span style="color: #666; font-size: 10px;">NIS: ${row.nis}</span></td>
          <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${row.class_name || '-'}</td>
          <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${levelStr}</td>
          <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${subuh}</td>
          <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${dzuhur}</td>
          <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${ashar}</td>
          <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${maghrib}</td>
          <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${isya}</td>
          <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${shubuh}</td>
          <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${tAshar}</td>
          <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${thirdSess}</td>
          <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${row.setoranBaruCount} / ${row.murojaahCount}</td>
          <td style="border: 1px solid #ddd; padding: 6px; font-size: 11px;">${latestStr}</td>
        </tr>
      `;
    });

    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <title>Laporan Perkembangan Santri</title>
        <style>
          body { font-family: Arial, sans-serif; font-size: 12px; }
          h2 { text-align: center; margin-bottom: 5px; }
          h3 { text-align: center; margin-top: 0; color: #555; }
          table { border-collapse: collapse; width: 100%; margin-top: 15px; }
          th { border: 1px solid #ddd; padding: 6px; background-color: #f2f2f2; font-weight: bold; text-align: center; font-size: 11px; }
          td { border: 1px solid #ddd; padding: 6px; }
          .footer { margin-top: 40px; text-align: right; }
        </style>
      </head>
      <body>
        <h2>LAPORAN PERKEMBANGAN SANTRI TERPADU</h2>
        <h3>PONDOK PESANTREN ROUDHLATUL ULUM</h3>
        <p style="text-align: center; font-weight: bold;">Periode: ${periodLabel} | Rombel: ${selectedClass === 'All' ? 'Semua Kelas' : selectedClass} (Santri ${CAMPUS_LABEL})</p>
        
        <table>
          <thead>
            <tr>
              <th rowspan="2" style="width: 4%">No</th>
              <th rowspan="2" style="width: 16%">Nama Santri</th>
              <th rowspan="2" style="width: 6%">Kelas</th>
              <th rowspan="2" style="width: 8%">Tingkat</th>
              <th colspan="5">Presensi Sholat Berjamaah</th>
              <th colspan="3">Presensi Ngaji</th>
              <th colspan="2">Perkembangan Tahfidz</th>
            </tr>
            <tr>
              <th>Subuh</th>
              <th>Dzuhur</th>
              <th>Ashar</th>
              <th>Maghrib</th>
              <th>Isya</th>
              <th>Shubuh</th>
              <th>Ashar</th>
              <th>${thirdSession}</th>
              <th>Baru / Murojaah</th>
              <th>Setoran Terakhir</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <div class="footer">
          <p>Bandung Barat, ${format(new Date(), 'dd MMMM yyyy', { locale: id })}</p>
          <br/><br/><br/>
          <p><strong>Ustadz Pembimbing</strong></p>
        </div>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan_Terpadu_Santri_${periodLabel.replace(/\s+/g, '_')}.doc`;
    a.click();
    showToast('Laporan Word berhasil diunduh', 'success');
  };

  // Word Export for Individual Rapor
  const exportIndividualToWord = (student: any, studentGrades: any[]) => {
    const periodLabel = getPeriodLabel();
    const shubuh = student.attendanceSummary.Shubuh;
    const ashar = student.attendanceSummary.Ashar;
    const thirdSessData = student.attendanceSummary[thirdSession];

    const shubuhStr = `${shubuh.hadir}/${shubuh.total}`;
    const asharStr = `${ashar.hadir}/${ashar.total}`;
    const thirdSessStr = `${thirdSessData.hadir}/${thirdSessData.total}`;

    const totalHadir = shubuh.hadir + ashar.hadir + thirdSessData.hadir;
    const totalSession = shubuh.total + ashar.total + thirdSessData.total;
    const attendancePercentage = totalSession > 0 ? Math.round((totalHadir / totalSession) * 100) : 0;

    let gradesRowsHtml = '';
    if (studentGrades.length > 0) {
      studentGrades.forEach((g, idx) => {
        gradesRowsHtml += `
          <tr>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${idx + 1}</td>
            <td style="border: 1px solid #ddd; padding: 6px; font-weight: bold;">${g.kurikulum?.subject || 'Mata Pelajaran'}</td>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: center; font-weight: bold; font-size: 13px;">${g.score}</td>
            <td style="border: 1px solid #ddd; padding: 6px;">${g.description || '-'}</td>
          </tr>
        `;
      });
    } else {
      gradesRowsHtml = `<tr><td colspan="4" style="border: 1px solid #ddd; padding: 12px; text-align: center; color: #888; font-style: italic;">Belum ada nilai akademik pada periode ini</td></tr>`;
    }

    const studentTahfidz = tahfidzLogs.filter(t => t.santri_id === student.id);
    let tahfidzRowsHtml = '';
    if (studentTahfidz.length > 0) {
      studentTahfidz.forEach((t, idx) => {
        const dateStr = t.created_at ? format(new Date(t.created_at), 'dd MMM yyyy', { locale: id }) : '-';
        tahfidzRowsHtml += `
          <tr>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${idx + 1}</td>
            <td style="border: 1px solid #ddd; padding: 6px; font-weight: bold;">${t.surah}</td>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">Hal. ${t.from_ayat} - ${t.to_ayat}</td>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${t.type}</td>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${t.fluency}</td>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${dateStr}</td>
          </tr>
        `;
      });
    } else {
      tahfidzRowsHtml = `<tr><td colspan="6" style="border: 1px solid #ddd; padding: 12px; text-align: center; color: #888; font-style: italic;">Belum ada setoran hafalan pada periode ini</td></tr>`;
    }

    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <title>Rapor Perkembangan Santri</title>
        <style>
          body { font-family: Arial, sans-serif; font-size: 12px; color: #333; }
          h2 { text-align: center; margin-bottom: 2px; }
          h3 { text-align: center; margin-top: 0; color: #555; }
          .header-table { width: 100%; margin-bottom: 20px; border: none; }
          .header-table td { border: none; padding: 3px; }
          .section-title { font-size: 13px; font-weight: bold; margin-top: 15px; margin-bottom: 5px; border-bottom: 1px solid #333; padding-bottom: 2px; }
          table { border-collapse: collapse; width: 100%; margin-bottom: 15px; }
          th { border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; font-weight: bold; text-align: center; }
          td { border: 1px solid #ddd; padding: 8px; }
          .footer { margin-top: 40px; text-align: right; }
        </style>
      </head>
      <body>
        <h2>LAPORAN PERKEMBANGAN SANTRI INDIVIDU (RAPOR)</h2>
        <h3>PONDOK PESANTREN ROUDHLATUL ULUM</h3>
        <p style="text-align: center; font-weight: bold; margin-bottom: 20px;">Periode: ${periodLabel}</p>

        <table class="header-table">
          <tr>
            <td style="width: 15%"><strong>Nama Santri</strong></td>
            <td style="width: 2%">:</td>
            <td style="width: 33%"><strong>${student.name}</strong></td>
            <td style="width: 15%"><strong>Kelas</strong></td>
            <td style="width: 2%">:</td>
            <td style="width: 33%">${student.class_name || '-'}</td>
          </tr>
          <tr>
            <td><strong>NIS</strong></td>
            <td>:</td>
            <td>${student.nis}</td>
            <td><strong>Tingkat Tahfidz</strong></td>
            <td>:</td>
            <td>${student.tahfidz_level === 'bilghoib' ? 'Bil Ghoib (Atas)' : 'Bin Nadzhor (Bawah)'}</td>
          </tr>
          <tr>
            <td><strong>Status</strong></td>
            <td>:</td>
            <td>${student.type}</td>
            <td><strong>Jenis Kelamin</strong></td>
            <td>:</td>
            <td>Laki-laki (Putra)</td>
          </tr>
        </table>

        <div class="section-title">I. REKAP KEHADIRAN (Presensi Harian)</div>
        <table>
          <thead>
            <tr>
              <th>Sesi Kehadiran</th>
              <th>Hadir</th>
              <th>Izin</th>
              <th>Sakit</th>
              <th>Alpa</th>
              <th>Total Sesi</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style="text-align: center; font-weight: bold;">Shubuh</td>
              <td style="text-align: center;">${shubuh.hadir}</td>
              <td style="text-align: center;">${shubuh.izin}</td>
              <td style="text-align: center;">${shubuh.sakit}</td>
              <td style="text-align: center;">${shubuh.alpa}</td>
              <td style="text-align: center;">${shubuh.total}</td>
            </tr>
            <tr>
              <td style="text-align: center; font-weight: bold;">Ashar</td>
              <td style="text-align: center;">${ashar.hadir}</td>
              <td style="text-align: center;">${ashar.izin}</td>
              <td style="text-align: center;">${ashar.sakit}</td>
              <td style="text-align: center;">${ashar.alpa}</td>
              <td style="text-align: center;">${ashar.total}</td>
            </tr>
            <tr>
              <td style="text-align: center; font-weight: bold;">${thirdSession}</td>
              <td style="text-align: center;">${thirdSessData.hadir}</td>
              <td style="text-align: center;">${thirdSessData.izin}</td>
              <td style="text-align: center;">${thirdSessData.sakit}</td>
              <td style="text-align: center;">${thirdSessData.alpa}</td>
              <td style="text-align: center;">${thirdSessData.total}</td>
            </tr>
            <tr style="background-color: #f9f9f9; font-weight: bold;">
              <td style="text-align: center;">Persentase Kehadiran</td>
              <td colspan="5" style="text-align: center; font-size: 13px; color: #1e3a5f;">${attendancePercentage}%</td>
            </tr>
          </tbody>
        </table>

        <div class="section-title">II. PERKEMBANGAN TAHFIDZ AL-QUR'AN</div>
        <p style="margin: 5px 0;"><strong>Ringkasan Setoran:</strong> Baru (${student.setoranBaruCount}) | Murojaah (${student.murojaahCount})</p>
        <table>
          <thead>
            <tr>
              <th style="width: 5%">No</th>
              <th style="width: 25%">Surah / Juz / Jilid</th>
              <th style="width: 20%">Halaman / Ayat</th>
              <th style="width: 15%">Jenis</th>
              <th style="width: 15%">Kelancaran</th>
              <th style="width: 20%">Tanggal</th>
            </tr>
          </thead>
          <tbody>
            ${tahfidzRowsHtml}
          </tbody>
        </table>

        <div class="section-title">III. LAPORAN NILAI AKADEMIK (Rapor)</div>
        <table>
          <thead>
            <tr>
              <th style="width: 8%">No</th>
              <th style="width: 42%">Mata Pelajaran</th>
              <th style="width: 15%">Nilai</th>
              <th style="width: 35%">Keterangan</th>
            </tr>
          </thead>
          <tbody>
            ${gradesRowsHtml}
          </tbody>
        </table>

        <div class="footer">
          <p>Bandung Barat, ${format(new Date(), 'dd MMMM yyyy', { locale: id })}</p>
          <br/><br/><br/>
          <p><strong>Ustadz Pembimbing</strong></p>
        </div>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rapor_Perkembangan_${student.name.replace(/\s+/g, '_')}_${periodLabel.replace(/\s+/g, '_')}.doc`;
    a.click();
    showToast('Rapor Word berhasil diunduh', 'success');
  };

  const exportAbsensiToWord = (type: 'berjamaah' | 'tahfidz' = 'tahfidz') => {
    const rows = getAbsensiRecapGrouped();
    const periodLabel = getPeriodLabel();
    let rowsHtml = '';
    const SESSIONS = type === 'berjamaah'
      ? (['Subuh', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'] as const)
      : ([...CAMPUS_ABSENSI_SESSIONS] as string[]);
    const title = type === 'berjamaah' ? 'REKAP PRESENSI SHOLAT BERJAMAAH 5 WAKTU' : 'REKAP PRESENSI KEGIATAN TAHFIDZ';
    rows.forEach((s, idx) => {
      SESSIONS.forEach((sess, si) => {
        const st = s.sessions[sess] || { hadir: 0, izin: 0, sakit: 0, alpa: 0, total: 0 };
        const pct = st.total > 0 ? Math.round((st.hadir / st.total) * 100) : 0;
        rowsHtml += `<tr>${si === 0 ? `<td rowspan="${SESSIONS.length}" style="border:1px solid #ddd;padding:6px;text-align:center;">${idx+1}</td><td rowspan="${SESSIONS.length}" style="border:1px solid #ddd;padding:6px;font-weight:bold;">${s.name} (${s.nis})</td><td rowspan="${SESSIONS.length}" style="border:1px solid #ddd;padding:6px;text-align:center;">${s.class_name}</td>` : ''}<td style="border:1px solid #ddd;padding:6px;text-align:center;">${sess}</td><td style="border:1px solid #ddd;padding:6px;text-align:center;">${st.hadir}</td><td style="border:1px solid #ddd;padding:6px;text-align:center;">${st.izin}</td><td style="border:1px solid #ddd;padding:6px;text-align:center;">${st.sakit}</td><td style="border:1px solid #ddd;padding:6px;text-align:center;">${st.alpa}</td><td style="border:1px solid #ddd;padding:6px;text-align:center;">${st.total}</td><td style="border:1px solid #ddd;padding:6px;text-align:center;font-weight:bold;">${pct}%</td></tr>`;
      });
    });
    const html = `<html><head><title>${title}</title><style>body{font-family:Arial,sans-serif;font-size:12px;}table{border-collapse:collapse;width:100%;}th{border:1px solid #ddd;padding:8px;background:#f2f2f2;}</style></head><body><h2 style="text-align:center;">${title}</h2><h3 style="text-align:center;">PONDOK PESANTREN ROUDHLATUL ULUM</h3><p style="text-align:center;">${periodLabel}</p><table><thead><tr><th>No</th><th>Nama</th><th>Kelas</th><th>Sesi</th><th>Hadir</th><th>Izin</th><th>Sakit</th><th>Alpa</th><th>Total</th><th>%</th></tr></thead><tbody>${rowsHtml}</tbody></table></body></html>`;
    const blob = new Blob(['\ufeff'+html], { type: 'application/msword' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `${title.replace(/\s+/g,'_')}_${periodLabel.replace(/\s+/g,'_')}.doc`; a.click();
    showToast('File Word berhasil diunduh', 'success');
  };

  const exportTahfidzToWord = () => {
    const periodLabel = getPeriodLabel();
    const logsToExport = filteredTahfidzLogs;
    let rowsHtml = '';
    logsToExport.forEach((r, idx) => {
      const dateStr = r.created_at ? format(new Date(r.created_at), 'dd MMM yyyy', { locale: id }) : '-';
      const countAyat = r.from_ayat && r.to_ayat ? r.to_ayat - r.from_ayat + 1 : '-';
      rowsHtml += `
        <tr>
          <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${idx + 1}</td>
          <td style="border: 1px solid #ddd; padding: 6px; font-weight: bold;">${r.santri?.name || '-'} (${r.santri?.nis || '-'})</td>
          <td style="border: 1px solid #ddd; padding: 6px;">${r.surah}</td>
          <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${r.from_ayat ?? '-'}</td>
          <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${r.to_ayat ?? '-'}</td>
          <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${countAyat}</td>
          <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${r.type}</td>
          <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${r.setoran_mode === 'per_juz' ? 'Per Juz' : 'Per Halaman'}</td>
          <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${r.fluency || '-'}</td>
          <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${dateStr}</td>
        </tr>
      `;
    });
    
    const htmlContent = `
      <html>
      <head>
        <title>Rekap Setoran Hafalan</title>
        <style>
          body { font-family: Arial, sans-serif; font-size: 12px; }
          h2 { text-align: center; margin-bottom: 5px; }
          h3 { text-align: center; margin-top: 0; color: #555; }
          table { border-collapse: collapse; width: 100%; margin-top: 15px; }
          th { border: 1px solid #ddd; padding: 8px; background-color: #f2f2f2; font-weight: bold; text-align: center; }
          td { border: 1px solid #ddd; padding: 8px; }
        </style>
      </head>
      <body>
        <h2>REKAP SETORAN HAFALAN SANTRI</h2>
        <h3>PONDOK PESANTREN ROUDHLATUL ULUM</h3>
        <p style="text-align: center; font-weight: bold;">Periode: ${periodLabel} | Rombel: ${selectedClass === 'All' ? 'Semua Kelas' : selectedClass}</p>
        
        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Nama Santri</th>
              <th>Surah/Juz/Jilid</th>
              <th>Dari Halaman/Ayat</th>
              <th>Sampai Halaman/Ayat</th>
              <th>Jumlah</th>
              <th>Jenis</th>
              <th>Skema</th>
              <th>Kelancaran</th>
              <th>Tanggal</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml || '<tr><td colspan="10" style="text-align:center; padding:10px;">Belum ada data setoran</td></tr>'}
          </tbody>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rekap_Setoran_${periodLabel.replace(/\s+/g, '_')}.doc`;
    a.click();
    showToast('Laporan Word berhasil diunduh', 'success');
  };

  const getDateRange = () => {
    let startDateStr: string;
    let endDateStr: string;
    if (recapPeriod === 'month') {
      const monthStr = String(recapMonth).padStart(2, '0');
      startDateStr = `${recapYear}-${monthStr}-01`;
      const lastDay = new Date(recapYear, recapMonth, 0).getDate();
      const lastDayStr = String(lastDay).padStart(2, '0');
      endDateStr = `${recapYear}-${monthStr}-${lastDayStr}`;
    } else {
      startDateStr = `${recapYear}-01-01`;
      endDateStr = `${recapYear}-12-31`;
    }
    return { startDateStr, endDateStr, periodLabel: getPeriodLabel() };
  };

  const getCollectiveFinanceData = () => {
    const { startDateStr, endDateStr } = getDateRange();
    return santriList
      .filter(s => selectedClass === 'All' || s.class_name === selectedClass)
      .map(student => {
        const studentTx = transactionsLogs.filter(t => t.santri_id === student.id && t.status === 'Paid');

        // Saldo Awal (sebelum awal periode)
        const priorTx = studentTx.filter(t => (t.date || '').slice(0, 10) < startDateStr);
        const priorIn = priorTx.filter(t => t.type === 'Uang Masuk').reduce((sum, t) => sum + Number(t.amount || 0), 0);
        const priorOut = priorTx.filter(t => t.type === 'Uang Keluar').reduce((sum, t) => sum + Number(t.amount || 0), 0);
        const saldoAwal = priorIn - priorOut;

        // Transaksi di periode ini
        const periodTx = studentTx.filter(t => {
          const d = (t.date || '').slice(0, 10);
          return d >= startDateStr && d <= endDateStr;
        });
        const masuk = periodTx.filter(t => t.type === 'Uang Masuk').reduce((sum, t) => sum + Number(t.amount || 0), 0);
        const keluar = periodTx.filter(t => t.type === 'Uang Keluar').reduce((sum, t) => sum + Number(t.amount || 0), 0);

        // Saldo Akhir
        const saldoAkhir = saldoAwal + masuk - keluar;

        return {
          ...student,
          saldoAwal,
          masuk,
          keluar,
          saldoAkhir,
          txCount: periodTx.length
        };
      });
  };

  const getStudentUangJajanDetail = (santriId: string) => {
    const { startDateStr, endDateStr } = getDateRange();
    const studentTx = transactionsLogs.filter(t => t.santri_id === santriId && t.status === 'Paid');

    // Saldo Awal
    const priorTx = studentTx.filter(t => (t.date || '').slice(0, 10) < startDateStr);
    const priorIn = priorTx.filter(t => t.type === 'Uang Masuk').reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const priorOut = priorTx.filter(t => t.type === 'Uang Keluar').reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const saldoAwal = priorIn - priorOut;

    // Transaksi di periode ini (diurutkan kronologis tanggal dan jam)
    const periodTx = studentTx
      .filter(t => {
        const d = (t.date || '').slice(0, 10);
        return d >= startDateStr && d <= endDateStr;
      })
      .sort((a, b) => {
        const dComp = (a.date || '').localeCompare(b.date || '');
        if (dComp !== 0) return dComp;
        return new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
      });

    let currentBalance = saldoAwal;
    const txWithRunning = periodTx.map(t => {
      const amt = Number(t.amount || 0);
      if (t.type === 'Uang Masuk') {
        currentBalance += amt;
      } else {
        currentBalance -= amt;
      }
      return {
        ...t,
        running: currentBalance
      };
    });

    const totalIn = periodTx.filter(t => t.type === 'Uang Masuk').reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const totalOut = periodTx.filter(t => t.type === 'Uang Keluar').reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const saldoAkhir = saldoAwal + totalIn - totalOut;

    return {
      saldoAwal,
      totalIn,
      totalOut,
      saldoAkhir,
      txWithRunning,
      periodTx
    };
  };

  const exportUangJajanToWord = () => {
    const periodLabel = getPeriodLabel();
    const isPerSantri = uangJajanViewMode === 'per-santri';
    
    let htmlContent = '';
    let fileName = '';

    if (isPerSantri) {
      const student = santriList.find(s => s.id === (selectedUangJajanSantriId || santriList[0]?.id));
      if (!student) {
        showToast('Pilih santri terlebih dahulu', 'error');
        return;
      }
      
      const { saldoAwal, totalIn, totalOut, saldoAkhir, txWithRunning } = getStudentUangJajanDetail(student.id);

      let rowsHtml = '';
      if (saldoAwal !== 0) {
        rowsHtml += `
          <tr style="background-color: #f8fafc; font-style: italic;">
            <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">-</td>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">-</td>
            <td style="border: 1px solid #ddd; padding: 6px; font-weight: bold;">Saldo Awal Periode</td>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">Saldo Awal</td>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: right;">-</td>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: right;">-</td>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: right; font-weight: bold;">${formatRupiah(saldoAwal)}</td>
          </tr>
        `;
      }

      txWithRunning.forEach((t, idx) => {
        const dateStr = t.date ? format(new Date(t.date), 'dd/MM/yyyy') : '-';
        const isMasuk = t.type === 'Uang Masuk';
        rowsHtml += `
          <tr>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${idx + 1}</td>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${dateStr}</td>
            <td style="border: 1px solid #ddd; padding: 6px;">${t.description || '-'}</td>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: center; color: ${isMasuk ? '#16a34a' : '#e11d48'}; font-weight: bold;">${t.type}</td>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: right; color: #16a34a;">${isMasuk ? formatRupiah(t.amount) : '-'}</td>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: right; color: #e11d48;">${!isMasuk ? formatRupiah(t.amount) : '-'}</td>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: right; font-weight: bold; color: ${t.running < 0 ? '#e11d48' : '#0f172a'};">
              ${formatRupiah(t.running)}${t.running < 0 ? ' (Kasbon)' : ''}
            </td>
          </tr>
        `;
      });

      htmlContent = `
        <html>
        <head>
          <title>Mutasi Uang Jajan - ${student.name}</title>
          <style>
            body { font-family: Arial, sans-serif; font-size: 11px; color: #1e293b; }
            h2 { text-align: center; margin-bottom: 3px; }
            h3 { text-align: center; margin-top: 0; color: #475569; }
            table { border-collapse: collapse; width: 100%; margin-top: 12px; }
            th { border: 1px solid #cbd5e1; padding: 6px; background-color: #f1f5f9; font-weight: bold; text-align: center; }
            td { border: 1px solid #e2e8f0; padding: 6px; }
            .box { border: 1px solid #cbd5e1; padding: 8px; border-radius: 6px; margin-bottom: 12px; }
          </style>
        </head>
        <body>
          <h2>LAPORAN BUKU TABUNGAN & MUTASI UANG JAJAN SANTRI</h2>
          <h3>PONDOK PESANTREN ROUDHLATUL ULUM</h3>
          <p style="text-align: center; font-size: 10px;">Periode: ${periodLabel} (Santri Putra)</p>
          
          <div class="box">
            <table style="border: none; margin: 0; width: 100%;">
              <tr style="border: none;">
                <td style="border: none; width: 50%;"><strong>Nama Santri:</strong> ${student.name}</td>
                <td style="border: none; width: 50%;"><strong>Total Pemasukan:</strong> <span style="color: #16a34a; font-weight: bold;">+ ${formatRupiah(totalIn)}</span></td>
              </tr>
              <tr style="border: none;">
                <td style="border: none;"><strong>NIS:</strong> ${student.nis} | <strong>Kelas:</strong> ${student.class_name || '-'}</td>
                <td style="border: none;"><strong>Total Pengeluaran:</strong> <span style="color: #e11d48; font-weight: bold;">- ${formatRupiah(totalOut)}</span></td>
              </tr>
              <tr style="border: none;">
                <td style="border: none;"><strong>Status Santri:</strong> ${student.type || 'Mukim'}</td>
                <td style="border: none;"><strong>Sisa Saldo Akhir:</strong> <span style="font-weight: bold; color: ${saldoAkhir < 0 ? '#e11d48' : '#0f172a'};">${formatRupiah(saldoAkhir)} ${saldoAkhir < 0 ? '(Kasbon/Defisit)' : ''}</span></td>
              </tr>
            </table>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 5%;">No</th>
                <th style="width: 12%;">Tanggal</th>
                <th style="width: 33%;">Keterangan</th>
                <th style="width: 12%;">Jenis</th>
                <th style="width: 12%;">Pemasukan (+)</th>
                <th style="width: 12%;">Pengeluaran (-)</th>
                <th style="width: 14%;">Saldo Berjalan</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml || '<tr><td colspan="7" style="text-align:center; padding:12px;">Tidak ada transaksi pada periode ini</td></tr>'}
            </tbody>
            <tfoot>
              <tr style="background-color: #f8fafc; font-weight: bold;">
                <td colspan="4" style="text-align: right; border: 1px solid #cbd5e1; padding: 6px;">TOTAL AKUMULASI:</td>
                <td style="text-align: right; color: #16a34a; border: 1px solid #cbd5e1; padding: 6px;">+ ${formatRupiah(totalIn)}</td>
                <td style="text-align: right; color: #e11d48; border: 1px solid #cbd5e1; padding: 6px;">- ${formatRupiah(totalOut)}</td>
                <td style="text-align: right; border: 1px solid #cbd5e1; padding: 6px; color: ${saldoAkhir < 0 ? '#e11d48' : '#0f172a'};">${formatRupiah(saldoAkhir)}</td>
              </tr>
            </tfoot>
          </table>
        </body>
        </html>
      `;
      fileName = `Mutasi_Uang_Jajan_${student.name.replace(/\s+/g, '_')}_${periodLabel.replace(/\s+/g, '_')}.doc`;
    } else {
      // Collective Word Export
      const financeData = getCollectiveFinanceData();
      const grandAwal = financeData.reduce((s, r) => s + r.saldoAwal, 0);
      const grandIn = financeData.reduce((s, r) => s + r.masuk, 0);
      const grandOut = financeData.reduce((s, r) => s + r.keluar, 0);
      const grandAkhir = financeData.reduce((s, r) => s + r.saldoAkhir, 0);

      let rowsHtml = '';
      financeData.forEach((s, idx) => {
        rowsHtml += `
          <tr>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${idx + 1}</td>
            <td style="border: 1px solid #ddd; padding: 6px; font-weight: bold;">${s.name} (${s.nis})</td>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: center;">${s.class_name || '-'}</td>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: right;">${formatRupiah(s.saldoAwal)}</td>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: right; color: #16a34a;">${s.masuk > 0 ? '+ ' + formatRupiah(s.masuk) : 'Rp 0'}</td>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: right; color: #e11d48;">${s.keluar > 0 ? '- ' + formatRupiah(s.keluar) : 'Rp 0'}</td>
            <td style="border: 1px solid #ddd; padding: 6px; text-align: right; font-weight: bold; color: ${s.saldoAkhir < 0 ? '#e11d48' : '#0f172a'};">${formatRupiah(s.saldoAkhir)}${s.saldoAkhir < 0 ? ' (Kasbon)' : ''}</td>
          </tr>
        `;
      });

      htmlContent = `
        <html>
        <head>
          <title>Rekap Keuangan Uang Jajan Santri</title>
          <style>
            body { font-family: Arial, sans-serif; font-size: 11px; }
            h2 { text-align: center; margin-bottom: 3px; }
            h3 { text-align: center; margin-top: 0; color: #555; }
            table { border-collapse: collapse; width: 100%; margin-top: 15px; }
            th { border: 1px solid #ddd; padding: 6px; background-color: #f2f2f2; font-weight: bold; text-align: center; }
            td { border: 1px solid #ddd; padding: 6px; }
            tfoot td { border: 1px solid #ddd; padding: 6px; font-weight: bold; background-color: #f9f9f9; }
          </style>
        </head>
        <body>
          <h2>REKAP KEUANGAN UANG JAJAN SANTRI</h2>
          <h3>PONDOK PESANTREN ROUDHLATUL ULUM</h3>
          <p style="text-align: center; font-weight: bold;">Periode: ${periodLabel} | Rombel: ${selectedClass === 'All' ? 'Semua Kelas' : selectedClass} (Santri Putra)</p>
          
          <table>
            <thead>
              <tr>
                <th>No</th>
                <th>Nama Santri</th>
                <th>Kelas</th>
                <th>Saldo Awal</th>
                <th>Uang Masuk (Deposit)</th>
                <th>Uang Keluar (Jajan)</th>
                <th>Saldo Akhir</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
            <tfoot>
              <tr>
                <td colspan="3" style="text-align: right;">TOTAL KESELURUHAN:</td>
                <td style="text-align: right;">${formatRupiah(grandAwal)}</td>
                <td style="text-align: right; color: #16a34a;">+ ${formatRupiah(grandIn)}</td>
                <td style="text-align: right; color: #e11d48;">- ${formatRupiah(grandOut)}</td>
                <td style="text-align: right;">${formatRupiah(grandAkhir)}</td>
              </tr>
            </tfoot>
          </table>
        </body>
        </html>
      `;
      fileName = `Rekap_Uang_Jajan_${periodLabel.replace(/\s+/g, '_')}.doc`;
    }

    const blob = new Blob(['\ufeff' + htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    showToast('Laporan Word berhasil diunduh', 'success');
  };

  const handleExcelExport = () => {
    let csvContent = '\uFEFF';
    let fileName = '';

    if (reportType === 'keseluruhan') {
      fileName = `Laporan_Terpadu_Keseluruhan_${recapPeriod}_${recapYear}.csv`;
      csvContent += 'No;NIS;Nama Santri;Unit;Kelas;Tingkat;Subuh;Dzuhur;Ashar;Maghrib;Isya;Ngaji Shubuh;Ngaji Ashar;Ngaji ' + thirdSession + ';Setoran Terakhir\n';
      processedData.forEach((s, idx) => {
        csvContent += [
          idx + 1,
          `"${s.nis || '-'}"`,
          `"${s.name}"`,
          `"${s.kategori === 'putri' ? 'Putri' : 'Putra'}"`,
          `"${s.class_name || '-'}"`,
          `"${s.tahfidz_level || '-'}"`,
          `"${s.sholatBerjamaahSummary.Subuh.hadir}/${s.sholatBerjamaahSummary.Subuh.total}"`,
          `"${s.sholatBerjamaahSummary.Dzuhur.hadir}/${s.sholatBerjamaahSummary.Dzuhur.total}"`,
          `"${s.sholatBerjamaahSummary.Ashar.hadir}/${s.sholatBerjamaahSummary.Ashar.total}"`,
          `"${s.sholatBerjamaahSummary.Maghrib.hadir}/${s.sholatBerjamaahSummary.Maghrib.total}"`,
          `"${s.sholatBerjamaahSummary.Isya.hadir}/${s.sholatBerjamaahSummary.Isya.total}"`,
          `"${s.kegiatanTahfidzSummary.Shubuh.hadir}/${s.kegiatanTahfidzSummary.Shubuh.total}"`,
          `"${s.kegiatanTahfidzSummary.Ashar.hadir}/${s.kegiatanTahfidzSummary.Ashar.total}"`,
          `"${s.kegiatanTahfidzSummary[thirdSession]?.hadir || 0}/${s.kegiatanTahfidzSummary[thirdSession]?.total || 0}"`,
          `"${s.latestSetoran ? `${s.latestSetoran.juz ? `Juz ${s.latestSetoran.juz} ` : ''}${s.latestSetoran.surah_name || ''}` : '-'}"`,
        ].join(';') + '\n';
      });
    } else if (reportType === 'rekap-setoran') {
      fileName = `Rekap_Setoran_Tahfidz_${recapPeriod}_${recapYear}.csv`;
      csvContent += 'No;Tanggal;Nama Santri;Unit;Kelas;Juz;Surah;Ayat;Kategori;Nilai;Ustadz/Pengampu\n';
      filteredTahfidzLogs.forEach((t, idx) => {
        csvContent += [
          idx + 1,
          `"${t.date ? format(new Date(t.date), 'dd/MM/yyyy') : '-'}"`,
          `"${t.santri_name || '-'}"`,
          `"${t.kategori === 'putri' ? 'Putri' : 'Putra'}"`,
          `"${t.class_name || '-'}"`,
          `"${t.juz || '-'}"`,
          `"${t.surah_name || '-'}"`,
          `"${t.ayat || '-'}"`,
          `"${t.type || 'Ziyadah'}"`,
          `"${t.grade || '-'}"`,
          `"${t.teacher_name || '-'}"`,
        ].join(';') + '\n';
      });
    } else if (reportType === 'rekap-uang-jajan') {
      fileName = `Rekap_Keuangan_Uang_Jajan_${recapPeriod}_${recapYear}.csv`;
      if (uangJajanViewMode === 'per-santri' && activeUangJajanSantri) {
        const { saldoAwal, txWithRunning } = getStudentUangJajanDetail(activeUangJajanSantri.id);
        csvContent += `Laporan Mutasi Uang Jajan: ${activeUangJajanSantri.name} (${activeUangJajanSantri.nis})\n\n`;
        csvContent += 'No;Tanggal;Keterangan;Tipe;Pemasukan (Rp);Pengeluaran (Rp);Saldo Berjalan (Rp)\n';
        if (saldoAwal !== 0) {
          csvContent += `-;-;Saldo Awal Periode;-;-;-;${saldoAwal}\n`;
        }
        txWithRunning.forEach((t, idx) => {
          csvContent += [
            idx + 1,
            `"${t.date ? format(new Date(t.date), 'dd/MM/yyyy') : '-'}"`,
            `"${(t.description || '-').replace(/"/g, '""')}"`,
            `"${t.type}"`,
            t.type === 'Uang Masuk' ? t.amount : 0,
            t.type !== 'Uang Masuk' ? t.amount : 0,
            t.running,
          ].join(';') + '\n';
        });
      } else {
        csvContent += 'No;NIS;Nama Santri;Kelas;Total Masuk (Rp);Total Keluar (Rp);Saldo Saat Ini (Rp)\n';
        collectiveFinanceData.forEach((row, idx) => {
          csvContent += [
            idx + 1,
            `"${row.nis || '-'}"`,
            `"${row.name}"`,
            `"${row.class_name || '-'}"`,
            row.totalIn,
            row.totalOut,
            row.currentBalance,
          ].join(';') + '\n';
        });
      }
    } else {
      fileName = `Rekap_Presensi_${reportType}_${recapPeriod}_${recapYear}.csv`;
      const grouped = getAbsensiRecapGrouped();
      csvContent += 'No;NIS;Nama Santri;Kelas;Total Hadir;Total Izin;Total Sakit;Total Alpa;Persentase Kehadiran\n';
      grouped.forEach((g: any, idx) => {
        const sessValues = Object.values(g.sessions || {}) as any[];
        const totHadir = sessValues.reduce((sum, s) => sum + (s.hadir || 0), 0);
        const totIzin = sessValues.reduce((sum, s) => sum + (s.izin || 0), 0);
        const totSakit = sessValues.reduce((sum, s) => sum + (s.sakit || 0), 0);
        const totAlpa = sessValues.reduce((sum, s) => sum + (s.alpa || 0), 0);
        const totAll = sessValues.reduce((sum, s) => sum + (s.total || 0), 0);
        const pct = totAll > 0 ? Math.round((totHadir / totAll) * 100) : 0;
        csvContent += [
          idx + 1,
          `"${g.nis || '-'}"`,
          `"${g.name}"`,
          `"${g.class_name || '-'}"`,
          totHadir,
          totIzin,
          totSakit,
          totAlpa,
          `"${pct}%"`,
        ].join(';') + '\n';
      });
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    link.click();
    showToast('Laporan Excel (.csv) berhasil diunduh', 'success');
  };

  const handleWordExport = () => {
    if (reportType === 'keseluruhan') {
      exportToWord();
    } else if (reportType === 'satu-santri') {
      const student = processedData.find(s => s.id === selectedSantriId);
      if (student) {
        const studentGrades = gradesList.filter(g => g.santri_id === selectedSantriId);
        exportIndividualToWord(student, studentGrades);
      } else {
        showToast('Silakan pilih santri terlebih dahulu', 'error');
      }
    } else if (reportType === 'rekap-berjamaah') {
      exportAbsensiToWord('berjamaah');
    } else if (reportType === 'rekap-presensi') {
      exportAbsensiToWord('tahfidz');
    } else if (reportType === 'rekap-setoran') {
      exportTahfidzToWord();
    } else if (reportType === 'rekap-uang-jajan') {
      exportUangJajanToWord();
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Find selected student data for display
  const activeStudent = reportType === 'satu-santri' ? processedData.find(s => s.id === selectedSantriId) : null;
  const activeStudentGrades = activeStudent ? gradesList.filter(g => g.santri_id === activeStudent.id) : [];
  const activeStudentTahfidz = activeStudent ? tahfidzLogs.filter(t => t.santri_id === activeStudent.id) : [];
  
  // Active student for Uang Jajan
  const activeUangJajanSantri = santriList.find(s => s.id === (selectedUangJajanSantriId || (santriList[0]?.id)));
  const collectiveFinanceData = reportType === 'rekap-uang-jajan' ? getCollectiveFinanceData() : [];

  return (
    <div className="space-y-5 print:space-y-0 print:p-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="page-header">Laporan Terpadu Santri</h1>
          <p className="text-sm text-slate-500 mt-0.5">Integrasi rekap presensi harian, capaian tahfidz, nilai akademik, dan uang jajan</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={handleExcelExport} 
            disabled={loading || (
              reportType === 'keseluruhan' ? processedData.length === 0 :
              reportType === 'satu-santri' ? !selectedSantriId :
              (reportType === 'rekap-presensi' || reportType === 'rekap-berjamaah') ? getAbsensiRecapGrouped().length === 0 :
              reportType === 'rekap-setoran' ? filteredTahfidzLogs.length === 0 :
              reportType === 'rekap-uang-jajan' ? (uangJajanViewMode === 'per-santri' ? !activeUangJajanSantri : collectiveFinanceData.length === 0) :
              false
            )} 
            className="btn-secondary text-xs sm:text-sm py-2 px-3"
            title="Unduh format spreadsheet Excel"
          >
            <FileSpreadsheet size={15} className="text-emerald-600" /> Excel (.csv)
          </button>
          <button 
            onClick={handleWordExport} 
            disabled={loading || (
              reportType === 'keseluruhan' ? processedData.length === 0 :
              reportType === 'satu-santri' ? !selectedSantriId :
              (reportType === 'rekap-presensi' || reportType === 'rekap-berjamaah') ? getAbsensiRecapGrouped().length === 0 :
              reportType === 'rekap-setoran' ? filteredTahfidzLogs.length === 0 :
              reportType === 'rekap-uang-jajan' ? (uangJajanViewMode === 'per-santri' ? !activeUangJajanSantri : collectiveFinanceData.length === 0) :
              false
            )} 
            className="btn-secondary text-xs sm:text-sm py-2 px-3"
            title="Unduh dokumen Microsoft Word"
          >
            <Download size={15} className="text-blue-600" /> Word (.doc)
          </button>
          <button 
            onClick={handlePrint} 
            disabled={loading || (
              reportType === 'keseluruhan' ? processedData.length === 0 :
              reportType === 'satu-santri' ? !selectedSantriId :
              (reportType === 'rekap-presensi' || reportType === 'rekap-berjamaah') ? getAbsensiRecapGrouped().length === 0 :
              reportType === 'rekap-setoran' ? filteredTahfidzLogs.length === 0 :
              reportType === 'rekap-uang-jajan' ? (uangJajanViewMode === 'per-santri' ? !activeUangJajanSantri : collectiveFinanceData.length === 0) :
              false
            )} 
            className="btn-primary text-xs sm:text-sm py-2 px-3.5"
            title="Cetak langsung atau simpan sebagai PDF"
          >
            <Printer size={15} /> Cetak / PDF
          </button>
        </div>
      </div>

      {/* Tab Switcher - Hidden in print */}
      <div className="flex flex-wrap border-b border-slate-200 print:hidden gap-1">
        <button
          onClick={() => setReportType('keseluruhan')}
          className={cn(
            "py-2.5 px-5 text-sm font-semibold border-b-2 -mb-px transition-colors flex items-center gap-2 cursor-pointer",
            reportType === 'keseluruhan'
              ? "border-[#1e3a5f] text-[#1e3a5f] font-bold"
              : "border-transparent text-slate-500 hover:text-slate-700"
          )}
        >
          <Users size={16} />
          Laporan Terpadu
        </button>
        <button
          onClick={() => {
            setReportType('satu-santri');
            if (processedData.length > 0 && !selectedSantriId) {
              setSelectedSantriId(processedData[0].id);
            }
          }}
          className={cn(
            "py-2.5 px-5 text-sm font-semibold border-b-2 -mb-px transition-colors flex items-center gap-2 cursor-pointer",
            reportType === 'satu-santri'
              ? "border-[#1e3a5f] text-[#1e3a5f] font-bold"
              : "border-transparent text-slate-500 hover:text-slate-700"
          )}
        >
          <FileText size={16} />
          Rapor Individu
        </button>
        <button
          onClick={() => setReportType('rekap-berjamaah')}
          className={cn(
            "py-2.5 px-5 text-sm font-semibold border-b-2 -mb-px transition-colors flex items-center gap-2 cursor-pointer",
            reportType === 'rekap-berjamaah'
              ? "border-[#1e3a5f] text-[#1e3a5f] font-bold"
              : "border-transparent text-slate-500 hover:text-slate-700"
          )}
        >
          <ClipboardCheck size={16} />
          Rekap Sholat Berjamaah
        </button>
        <button
          onClick={() => setReportType('rekap-presensi')}
          className={cn(
            "py-2.5 px-5 text-sm font-semibold border-b-2 -mb-px transition-colors flex items-center gap-2 cursor-pointer",
            reportType === 'rekap-presensi'
              ? "border-[#1e3a5f] text-[#1e3a5f] font-bold"
              : "border-transparent text-slate-500 hover:text-slate-700"
          )}
        >
          <ClipboardCheck size={16} />
          Rekap Presensi Tahfidz
        </button>
        <button
          onClick={() => setReportType('rekap-setoran')}
          className={cn(
            "py-2.5 px-5 text-sm font-semibold border-b-2 -mb-px transition-colors flex items-center gap-2 cursor-pointer",
            reportType === 'rekap-setoran'
              ? "border-[#1e3a5f] text-[#1e3a5f] font-bold"
              : "border-transparent text-slate-500 hover:text-slate-700"
          )}
        >
          <BookOpen size={16} />
          Rekap Setoran
        </button>
        {canAccessUangJajan && (
          <button
            onClick={() => setReportType('rekap-uang-jajan')}
            className={cn(
              "py-2.5 px-5 text-sm font-semibold border-b-2 -mb-px transition-colors flex items-center gap-2 cursor-pointer",
              reportType === 'rekap-uang-jajan'
                ? "border-[#1e3a5f] text-[#1e3a5f] font-bold"
                : "border-transparent text-slate-500 hover:text-slate-700"
            )}
          >
            <Wallet size={16} />
            Rekap Uang Jajan (Putra)
          </button>
        )}
      </div>

      {/* Filter Control - Hidden in Print */}
      <div className="card p-5 space-y-4 border-[#1e3a5f]/10 print:hidden">
        {reportType === 'rekap-uang-jajan' && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-slate-50 p-2.5 rounded-2xl border border-slate-200">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Wallet size={15} className="text-[#1e3a5f]" />
              Tampilan Laporan Uang Jajan
            </span>
            <div className="flex bg-slate-200/70 p-1 rounded-xl gap-1">
              <button
                type="button"
                onClick={() => setUangJajanViewMode('semua')}
                className={cn(
                  'py-1.5 px-3.5 rounded-lg text-xs font-bold transition-all',
                  uangJajanViewMode === 'semua' ? 'bg-[#1e3a5f] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                )}
              >
                Rekap Semua Santri (Kolektif)
              </button>
              <button
                type="button"
                onClick={() => {
                  setUangJajanViewMode('per-santri');
                  if (!selectedUangJajanSantriId && santriList.length > 0) {
                    setSelectedUangJajanSantriId(santriList[0].id);
                  }
                }}
                className={cn(
                  'py-1.5 px-3.5 rounded-lg text-xs font-bold transition-all',
                  uangJajanViewMode === 'per-santri' ? 'bg-[#1e3a5f] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                )}
              >
                Buku Rekening / Mutasi Per Santri
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Periode Rekap</label>
            <select className="input-field w-auto" value={recapPeriod} onChange={(e) => setRecapPeriod(e.target.value as 'month' | 'year')}>
              <option value="month">Per Bulan</option>
              <option value="year">Per Tahun</option>
            </select>
          </div>
          
          {recapPeriod === 'month' && (
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Bulan</label>
              <select className="input-field w-auto" value={recapMonth} onChange={(e) => setRecapMonth(Number(e.target.value))}>
                {Array.from({ length: 12 }, (_, i) => (
                  <option key={i + 1} value={i + 1}>{format(new Date(2000, i, 1), 'MMMM', { locale: id })}</option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Tahun</label>
            <input type="number" className="input-field w-24" value={recapYear} onChange={(e) => setRecapYear(Number(e.target.value))} min="2000" max="2100" />
          </div>
          
          {!(reportType === 'rekap-uang-jajan' && uangJajanViewMode === 'per-santri') && (
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Kelas</label>
              <select className="input-field w-auto" value={selectedClass} onChange={(e) => {
                setSelectedClass(e.target.value);
                setSelectedSantriId('');
              }}>
                <option value="All">Semua Kelas</option>
                {classes.filter(c => c !== 'All').map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          )}

          {reportType === 'satu-santri' && (
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Pilih Santri</label>
              <select 
                className="input-field w-56" 
                value={selectedSantriId} 
                onChange={(e) => setSelectedSantriId(e.target.value)}
              >
                <option value="">-- Pilih Santri --</option>
                {processedData.map(s => (
                  <option key={s.id} value={s.id}>{s.name} ({s.nis})</option>
                ))}
              </select>
            </div>
          )}

          {reportType === 'rekap-uang-jajan' && uangJajanViewMode === 'per-santri' && (
            <div>
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Pilih Santri</label>
              <select 
                className="input-field w-64" 
                value={selectedUangJajanSantriId || (santriList[0]?.id || '')} 
                onChange={(e) => setSelectedUangJajanSantriId(e.target.value)}
              >
                {santriList
                  .filter(s => selectedClass === 'All' || s.class_name === selectedClass)
                  .map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.nis})</option>
                  ))}
              </select>
            </div>
          )}
          
          <button onClick={fetchReportData} className="btn-primary w-auto h-[38px] px-5 flex items-center gap-2 cursor-pointer self-end">
            {loading ? <Loader2 size={15} className="animate-spin" /> : <FileText size={15} />}
            {loading ? 'Memuat...' : 'Tampilkan Laporan'}
          </button>
        </div>
      </div>

      {/* Print Paper Layout - Displayed as a premium card in web, and styled nicely for print */}
      <div className="card p-8 border-[#1e3a5f]/10 bg-white print:border-0 print:p-0 print:shadow-none min-h-[600px] flex flex-col justify-between">
        <div>
          {/* Kop Laporan Resmi Pesantren */}
          <div className="pb-5 border-b-[3px] border-double border-slate-900 mb-6">
            <div className="flex items-center justify-between gap-4">
              <img 
                src="/logo.png" 
                alt="Logo Pesantren" 
                className="w-16 h-16 md:w-20 md:h-20 object-contain flex-shrink-0" 
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
              <div className="text-center flex-1">
                <p className="text-[11px] font-black tracking-widest uppercase text-slate-600">YAYASAN UBAYDILLAH AL-BISYRI</p>
                <h1 className="text-xl md:text-2xl font-serif font-black text-slate-900 uppercase tracking-tight">
                  PONDOK PESANTREN TAHFIDZ ROUDLOTUL 'ULUM
                </h1>
                <p className="text-xs text-slate-600 font-medium">
                  Kampus Putra & Kampus Putri · Jl. Cihanjuang, Parongpong, Kabupaten Bandung Barat
                </p>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                  Layanan Digital Terpadu TahfidzRU · ponpestahfidzroudlotululum.ponpes.id
                </p>
              </div>
              <div className="w-16 md:w-20 flex-shrink-0 hidden sm:block" />
            </div>
            <div className="border-t border-slate-300 mt-3 pt-3 text-center">
              <h2 className="text-base md:text-lg font-extrabold text-slate-900 uppercase tracking-wide">
                {reportType === 'keseluruhan' 
                  ? 'Laporan Perkembangan Santri Terpadu'
                  : reportType === 'satu-santri' 
                  ? `Rapor Perkembangan Santri - ${activeStudent?.name || ''}`
                  : reportType === 'rekap-berjamaah'
                  ? 'Rekap Kehadiran Sholat Berjamaah'
                  : reportType === 'rekap-presensi' 
                  ? 'Rekap Presensi Kegiatan Tahfidz'
                  : reportType === 'rekap-uang-jajan'
                  ? (uangJajanViewMode === 'per-santri' ? `Laporan Mutasi Uang Jajan - ${activeUangJajanSantri?.name || ''}` : 'Rekap Keuangan Uang Jajan Santri')
                  : 'Rekap Logs Setoran Hafalan'}
              </h2>
              <p className="text-xs font-bold text-slate-700 mt-1">
                Periode: {getPeriodLabel()} {(reportType !== 'satu-santri' && !(reportType === 'rekap-uang-jajan' && uangJajanViewMode === 'per-santri')) && `· Rombel: ${selectedClass === 'All' ? 'Semua Kelas' : selectedClass}`} · Kampus: {CAMPUS_LABEL}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <Loader2 size={36} className="animate-spin text-emerald-500 mb-3" />
              <p className="text-sm font-semibold">Menyusun data laporan terpadu...</p>
            </div>
          ) : reportType === 'keseluruhan' ? (
            /* COLLECTIVE REPORT VIEW */
            processedData.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100/80 text-slate-700 border-b border-slate-200">
                      <th className="px-3 py-3 font-extrabold text-[10px] uppercase tracking-wider text-center border border-slate-200" rowSpan={2}>No</th>
                      <th className="px-3 py-3 font-extrabold text-[10px] uppercase tracking-wider border border-slate-200" rowSpan={2}>Nama Santri</th>
                      <th className="px-3 py-3 font-extrabold text-[10px] uppercase tracking-wider text-center border border-slate-200" rowSpan={2}>Kelas</th>
                      <th className="px-3 py-3 font-extrabold text-[10px] uppercase tracking-wider text-center border border-slate-200" rowSpan={2}>Tingkat</th>
                      <th className="px-3 py-2 font-extrabold text-[10px] uppercase tracking-wider text-center border border-slate-200" colSpan={5}>Presensi Sholat Berjamaah (Hadir/Total)</th>
                      <th className="px-3 py-2 font-extrabold text-[10px] uppercase tracking-wider text-center border border-slate-200" colSpan={3}>Presensi Ngaji (Hadir/Total)</th>
                      <th className="px-3 py-2 font-extrabold text-[10px] uppercase tracking-wider text-center border border-slate-200" colSpan={2}>Tahfidz</th>
                    </tr>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <th className="px-2 py-2 font-bold text-[9px] uppercase text-center border border-slate-200">Subuh</th>
                      <th className="px-2 py-2 font-bold text-[9px] uppercase text-center border border-slate-200">Dzuhur</th>
                      <th className="px-2 py-2 font-bold text-[9px] uppercase text-center border border-slate-200">Ashar</th>
                      <th className="px-2 py-2 font-bold text-[9px] uppercase text-center border border-slate-200">Maghrib</th>
                      <th className="px-2 py-2 font-bold text-[9px] uppercase text-center border border-slate-200">Isya</th>
                      <th className="px-2 py-2 font-bold text-[9px] uppercase text-center border border-slate-200">Shubuh</th>
                      <th className="px-2 py-2 font-bold text-[9px] uppercase text-center border border-slate-200">Ashar</th>
                      <th className="px-2 py-2 font-bold text-[9px] uppercase text-center border border-slate-200">{thirdSession}</th>
                      <th className="px-2 py-2 font-bold text-[9px] uppercase text-center border border-slate-200">Baru/Murojaah</th>
                      <th className="px-3 py-2 font-bold text-[9px] uppercase border border-slate-200">Setoran Terakhir</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-800">
                    {processedData.map((row, idx) => {
                      const subuh = row.sholatBerjamaahSummary.Subuh;
                      const dzuhur = row.sholatBerjamaahSummary.Dzuhur;
                      const ashar = row.sholatBerjamaahSummary.Ashar;
                      const maghrib = row.sholatBerjamaahSummary.Maghrib;
                      const isya = row.sholatBerjamaahSummary.Isya;

                      const shubuh = row.attendanceSummary.Shubuh;
                      const tAshar = row.attendanceSummary.Ashar;
                      const thirdSessRow = row.attendanceSummary[thirdSession];

                      return (
                        <tr key={row.id} className="hover:bg-slate-50/50">
                          <td className="px-3 py-3 text-center border border-slate-200 font-medium">{idx + 1}</td>
                          <td className="px-3 py-3 border border-slate-200">
                            <p className="font-bold text-slate-900 leading-snug">{row.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono mt-0.5">NIS: {row.nis}</p>
                          </td>
                          <td className="px-3 py-3 text-center border border-slate-200 font-medium">{row.class_name || '-'}</td>
                          <td className="px-3 py-3 text-center border border-slate-200">
                            <span className={cn(
                              "px-2 py-0.5 rounded-full text-[9px] font-black uppercase border",
                              row.tahfidz_level === 'bilghoib' 
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                            )}>
                              {row.tahfidz_level === 'bilghoib' ? 'Bil Ghoib' : 'Bin Nadzhor'}
                            </span>
                          </td>
                          {/* Presensi Sholat Berjamaah (5 Waktu) */}
                          <td className="px-2 py-3 text-center border border-slate-200">
                            <span className="font-semibold text-slate-700">{subuh.hadir}</span>
                            <span className="text-slate-400 font-light">/{subuh.total}</span>
                          </td>
                          <td className="px-2 py-3 text-center border border-slate-200">
                            <span className="font-semibold text-slate-700">{dzuhur.hadir}</span>
                            <span className="text-slate-400 font-light">/{dzuhur.total}</span>
                          </td>
                          <td className="px-2 py-3 text-center border border-slate-200">
                            <span className="font-semibold text-slate-700">{ashar.hadir}</span>
                            <span className="text-slate-400 font-light">/{ashar.total}</span>
                          </td>
                          <td className="px-2 py-3 text-center border border-slate-200">
                            <span className="font-semibold text-slate-700">{maghrib.hadir}</span>
                            <span className="text-slate-400 font-light">/{maghrib.total}</span>
                          </td>
                          <td className="px-2 py-3 text-center border border-slate-200">
                            <span className="font-semibold text-slate-700">{isya.hadir}</span>
                            <span className="text-slate-400 font-light">/{isya.total}</span>
                          </td>
                          {/* Presensi Ngaji (3 Sesi) */}
                          <td className="px-2 py-3 text-center border border-slate-200">
                            <span className="font-semibold text-slate-700">{shubuh.hadir}</span>
                            <span className="text-slate-400 font-light">/{shubuh.total}</span>
                          </td>
                          <td className="px-2 py-3 text-center border border-slate-200">
                            <span className="font-semibold text-slate-700">{tAshar.hadir}</span>
                            <span className="text-slate-400 font-light">/{tAshar.total}</span>
                          </td>
                          <td className="px-2 py-3 text-center border border-slate-200">
                            <span className="font-semibold text-slate-700">{thirdSessRow.hadir}</span>
                            <span className="text-slate-400 font-light">/{thirdSessRow.total}</span>
                          </td>
                          <td className="px-2 py-3 text-center border border-slate-200 font-bold text-slate-700">
                            <span className="text-blue-600">{row.setoranBaruCount}</span>
                            <span className="text-slate-300 font-normal"> / </span>
                            <span className="text-sky-600">{row.murojaahCount}</span>
                          </td>
                          <td className="px-3 py-3 border border-slate-200 leading-normal max-w-[200px] truncate">
                            {row.latestSetoran ? (
                              <div>
                                <p className="font-semibold text-slate-800">{row.latestSetoran.surah}</p>
                                <p className="text-[10px] text-slate-500 mt-0.5">
                                  Halaman {row.latestSetoran.from_ayat}-{row.latestSetoran.to_ayat} 
                                  <span className="ml-1 text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-black uppercase">
                                    {row.latestSetoran.fluency}
                                  </span>
                                </p>
                              </div>
                            ) : (
                              <span className="text-slate-300 italic">Belum ada setoran</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-20 text-slate-400">
                <Users size={40} className="mx-auto text-slate-200 mb-3" />
                <p className="text-sm font-semibold">Tidak ada data santri {CAMPUS_LABEL.toLowerCase()} ditemukan untuk rombel ini</p>
              </div>
            )
          ) : reportType === 'satu-santri' ? (
            /* INDIVIDUAL RAPOR VIEW */
            activeStudent ? (
              <div className="space-y-6">
                {/* 1. Identity Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-5 rounded-2xl border border-slate-200/60 text-xs text-slate-800 font-medium">
                  <div className="space-y-2.5">
                    <div className="flex justify-between border-b border-slate-200 pb-1.5">
                      <span className="text-slate-400">Nama Lengkap</span>
                      <span className="font-bold text-slate-900">{activeStudent.name}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-200 pb-1.5">
                      <span className="text-slate-400">Nomor Induk Santri (NIS)</span>
                      <span className="font-mono text-slate-900">{activeStudent.nis}</span>
                    </div>
                    <div className="flex justify-between border-none">
                      <span className="text-slate-400">Status Santri</span>
                      <span className="font-semibold text-slate-900">{activeStudent.type}</span>
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    <div className="flex justify-between border-b border-slate-200 pb-1.5">
                      <span className="text-slate-400">Kelas / Rombel</span>
                      <span className="font-semibold text-slate-900">{activeStudent.class_name || '-'}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-200 pb-1.5">
                      <span className="text-slate-400">Tingkat Tahfidz</span>
                      <span className="font-extrabold text-[#1e3a5f] uppercase">
                        {activeStudent.tahfidz_level === 'bilghoib' ? 'Bil Ghoib (Atas)' : 'Bin Nadzhor (Bawah)'}
                      </span>
                    </div>
                    <div className="flex justify-between border-none">
                      <span className="text-slate-400">Jenis Kelamin</span>
                      <span className="font-semibold text-slate-900">Laki-laki (Putra)</span>
                    </div>
                  </div>
                </div>

                {/* 2. Attendance Summary Section */}
                <div>
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2.5 pb-1 border-b border-slate-200 flex items-center gap-1.5">
                    <ClipboardCheck size={14} className="text-[#1e3a5f]" />
                    I. Rekap Kehadiran Harian
                  </h4>
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                        <th className="px-3 py-2 border border-slate-200 font-bold text-center">Sesi</th>
                        <th className="px-3 py-2 border border-slate-200 font-bold text-center">Hadir</th>
                        <th className="px-3 py-2 border border-slate-200 font-bold text-center">Izin</th>
                        <th className="px-3 py-2 border border-slate-200 font-bold text-center">Sakit</th>
                        <th className="px-3 py-2 border border-slate-200 font-bold text-center">Alpa</th>
                        <th className="px-3 py-2 border border-slate-200 font-bold text-center">Total Sesi</th>
                      </tr>
                    </thead>
                    <tbody className="text-slate-700">
                      {CAMPUS_ABSENSI_SESSIONS.map(sessionKey => {
                        const s = activeStudent.attendanceSummary[sessionKey];
                        return (
                          <tr key={sessionKey} className="hover:bg-slate-50/50">
                            <td className="px-3 py-2 border border-slate-200 font-bold text-center">{sessionKey}</td>
                            <td className="px-3 py-2 border border-slate-200 text-center">{s.hadir}</td>
                            <td className="px-3 py-2 border border-slate-200 text-center">{s.izin}</td>
                            <td className="px-3 py-2 border border-slate-200 text-center">{s.sakit}</td>
                            <td className="px-3 py-2 border border-slate-200 text-center">{s.alpa}</td>
                            <td className="px-3 py-2 border border-slate-200 text-center">{s.total}</td>
                          </tr>
                        );
                      })}
                      {(() => {
                        const totHadir = (CAMPUS_ABSENSI_SESSIONS as readonly string[]).reduce((sum: number, key: string) => sum + ((activeStudent.attendanceSummary as any)[key]?.hadir ?? 0), 0);
                        const totSess = (CAMPUS_ABSENSI_SESSIONS as readonly string[]).reduce((sum: number, key: string) => sum + ((activeStudent.attendanceSummary as any)[key]?.total ?? 0), 0);
                        const percent = totSess > 0 ? Math.round((totHadir / totSess) * 100) : 0;
                        return (
                          <tr className="bg-slate-50 font-bold">
                            <td className="px-3 py-2.5 border border-slate-200 text-center">Persentase Kehadiran</td>
                            <td className="px-3 py-2.5 border border-slate-200 text-center text-[#1e3a5f] text-sm" colSpan={5}>
                              {percent}%
                            </td>
                          </tr>
                        );
                      })()}
                    </tbody>
                  </table>
                </div>

                {/* 3. Tahfidz Progress Section */}
                <div>
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2.5 pb-1 border-b border-slate-200 flex items-center gap-1.5">
                    <BookOpen size={14} className="text-[#1e3a5f]" />
                    II. Perkembangan Tahfidz Al-Qur'an
                  </h4>
                  <div className="flex justify-between items-center bg-slate-50 border border-slate-200 p-3 rounded-xl mb-3 text-xs">
                    <p className="font-semibold text-slate-700">Ringkasan Setoran Periode Ini:</p>
                    <div className="flex gap-2">
                      <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md font-bold">Setoran Baru: {activeStudent.setoranBaruCount}</span>
                      <span className="bg-sky-50 text-sky-700 px-2 py-0.5 rounded-md font-bold">Murojaah: {activeStudent.murojaahCount}</span>
                    </div>
                  </div>
                  {activeStudentTahfidz.length > 0 ? (
                    <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-xl">
                      <table className="w-full text-left text-[11px] border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 sticky top-0">
                            <th className="px-3 py-2 border-b border-slate-200 font-bold">No</th>
                            <th className="px-3 py-2 border-b border-slate-200 font-bold">Surah/Juz/Jilid</th>
                            <th className="px-3 py-2 border-b border-slate-200 font-bold text-center">Halaman/Ayat</th>
                            <th className="px-3 py-2 border-b border-slate-200 font-bold text-center">Jenis</th>
                            <th className="px-3 py-2 border-b border-slate-200 font-bold text-center">Kelancaran</th>
                            <th className="px-3 py-2 border-b border-slate-200 font-bold text-center">Tanggal</th>
                          </tr>
                        </thead>
                        <tbody className="text-slate-700">
                          {activeStudentTahfidz.map((t, idx) => (
                            <tr key={t.id || idx} className="hover:bg-slate-50/50">
                              <td className="px-3 py-1.5 border-b border-slate-100">{idx + 1}</td>
                              <td className="px-3 py-1.5 border-b border-slate-100 font-semibold">{t.surah}</td>
                              <td className="px-3 py-1.5 border-b border-slate-100 text-center">Hal. {t.from_ayat} - {t.to_ayat}</td>
                              <td className="px-3 py-1.5 border-b border-slate-100 text-center">{t.type}</td>
                              <td className="px-3 py-1.5 border-b border-slate-100 text-center">
                                <span className={cn(
                                  "px-2 py-0.5 rounded text-[10px] font-bold",
                                  t.fluency === 'Lancar' ? 'bg-emerald-50 text-emerald-700' : t.fluency === 'Cukup' ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'
                                )}>
                                  {t.fluency}
                                </span>
                              </td>
                              <td className="px-3 py-1.5 border-b border-slate-100 text-center text-slate-500">
                                {t.created_at ? format(new Date(t.created_at), 'dd MMM yyyy', { locale: id }) : '-'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-xs italic text-slate-400 py-4 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                      Tidak ada catatan setoran tahfidz pada periode ini.
                    </p>
                  )}
                </div>

                {/* 4. Academic Grades Section (Rapor) */}
                <div>
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2.5 pb-1 border-b border-slate-200 flex items-center gap-1.5">
                    <GraduationCap size={14} className="text-[#1e3a5f]" />
                    III. Laporan Nilai Akademik
                  </h4>
                  {activeStudentGrades.length > 0 ? (
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                          <th className="px-3 py-2 border border-slate-200 font-bold text-center" style={{ width: '8%' }}>No</th>
                          <th className="px-3 py-2 border border-slate-200 font-bold" style={{ width: '42%' }}>Mata Pelajaran</th>
                          <th className="px-3 py-2 border border-slate-200 font-bold text-center" style={{ width: '15%' }}>Nilai</th>
                          <th className="px-3 py-2 border border-slate-200 font-bold" style={{ width: '35%' }}>Keterangan</th>
                        </tr>
                      </thead>
                      <tbody className="text-slate-700">
                        {activeStudentGrades.map((g, idx) => (
                          <tr key={g.id || idx} className="hover:bg-slate-50/50">
                            <td className="px-3 py-2 border border-slate-200 text-center">{idx + 1}</td>
                            <td className="px-3 py-2 border border-slate-200 font-bold">{g.kurikulum?.subject}</td>
                            <td className="px-3 py-2 border border-slate-200 text-center">
                              <span className={cn(
                                "inline-flex items-center justify-center w-8 h-8 rounded-lg font-bold text-xs",
                                g.score >= 85 ? 'bg-emerald-50 text-emerald-700' : g.score >= 70 ? 'bg-blue-50 text-blue-700' : g.score >= 60 ? 'bg-amber-50 text-amber-700' : 'bg-red-50 text-red-700'
                              )}>
                                {g.score}
                              </span>
                            </td>
                            <td className="px-3 py-2 border border-slate-200">{g.description || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="text-xs italic text-slate-400 py-4 text-center bg-slate-50 border border-dashed border-slate-200 rounded-xl">
                      Belum ada nilai akademik yang diinput untuk santri ini pada periode ini.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="text-center py-20 text-slate-400">
                <FileText size={40} className="mx-auto text-slate-200 mb-3" />
                <p className="text-sm font-semibold">Pilih santri terlebih dahulu untuk menampilkan rapor individu</p>
              </div>
            )
          ) : reportType === 'rekap-berjamaah' || reportType === 'rekap-presensi' ? (
            /* REKAP PRESENSI & REKAP BERJAMAAH VIEW */
            (() => {
              const isBerjamaah = reportType === 'rekap-berjamaah';
              const rows = getAbsensiRecapGrouped(isBerjamaah ? 'berjamaah' : 'tahfidz');
              const SESSIONS = isBerjamaah
                ? (['Subuh', 'Dzuhur', 'Ashar', 'Maghrib', 'Isya'] as const)
                : ([...CAMPUS_ABSENSI_SESSIONS] as string[]);
              return rows.length > 0 ? (
                <div className="overflow-x-auto">
                  <div className="p-3 bg-slate-50 border-b border-slate-200 font-bold text-slate-700 text-xs flex justify-between">
                    <span>{isBerjamaah ? 'REKAP SHOLAT BERJAMAAH 5 WAKTU' : 'REKAP PRESENSI TAHFIDZ & KEGIATAN'}</span>
                    <span className="text-slate-400">{getPeriodLabel()}</span>
                  </div>
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="px-3 py-2.5 text-left text-[10px] font-bold text-slate-500 uppercase border border-slate-200">Santri</th>
                        <th className="px-2 py-2.5 text-center text-[10px] font-bold text-slate-500 uppercase border border-slate-200">Kelas</th>
                        <th className="px-2 py-2.5 text-center text-[10px] font-bold text-slate-500 uppercase border border-slate-200">Sesi</th>
                        <th className="px-2 py-2.5 text-center text-[10px] font-bold text-emerald-600 uppercase border border-slate-200">Hadir</th>
                        <th className="px-2 py-2.5 text-center text-[10px] font-bold text-sky-600 uppercase border border-slate-200">Izin</th>
                        <th className="px-2 py-2.5 text-center text-[10px] font-bold text-amber-600 uppercase border border-slate-200">Sakit</th>
                        <th className="px-2 py-2.5 text-center text-[10px] font-bold text-red-600 uppercase border border-slate-200">Alpa</th>
                        <th className="px-2 py-2.5 text-center text-[10px] font-bold text-slate-500 uppercase border border-slate-200">Total</th>
                        <th className="px-2 py-2.5 text-center text-[10px] font-bold text-slate-500 uppercase border border-slate-200">%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((s) => (
                        SESSIONS.map((sess, si) => {
                          const st = s.sessions[sess] || { hadir: 0, izin: 0, sakit: 0, alpa: 0, total: 0 };
                          const pct = st.total > 0 ? Math.round((st.hadir / st.total) * 100) : 0;
                          return (
                            <tr key={`${s.nis}-${sess}`} className={cn('hover:bg-slate-50/60', si === SESSIONS.length - 1 ? 'border-b-2 border-slate-200' : 'border-b border-slate-50')}>
                              {si === 0 && (
                                <>
                                  <td className="px-3 py-2 font-semibold text-slate-800 border border-slate-200" rowSpan={SESSIONS.length}>
                                    {s.name}
                                    <span className="text-slate-400 font-mono ml-1.5 text-[10px]">{s.nis}</span>
                                  </td>
                                  <td className="px-2 py-2 text-center text-slate-500 text-[11px] border border-slate-200" rowSpan={SESSIONS.length}>
                                    {s.class_name}
                                  </td>
                                </>
                              )}
                              <td className="px-2 py-2 text-center border border-slate-200">
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-100 text-slate-700">
                                  {sess}
                                </span>
                              </td>
                              <td className="px-2 py-2 text-center font-bold text-emerald-600 border border-slate-200">{st.hadir}</td>
                              <td className="px-2 py-2 text-center font-bold text-sky-600 border border-slate-200">{st.izin}</td>
                              <td className="px-2 py-2 text-center font-bold text-amber-600 border border-slate-200">{st.sakit}</td>
                              <td className="px-2 py-2 text-center font-bold text-red-600 border border-slate-200">{st.alpa}</td>
                              <td className="px-2 py-2 text-center text-slate-600 font-semibold border border-slate-200">{st.total}</td>
                              <td className="px-2 py-2 text-center border border-slate-200">
                                {st.total > 0 ? (
                                  <span className={cn('font-bold', pct >= 80 ? 'text-emerald-600' : pct >= 50 ? 'text-amber-600' : 'text-red-600')}>
                                    {pct}%
                                  </span>
                                ) : (
                                  <span className="text-slate-300">—</span>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-20 text-slate-400">
                  <ClipboardCheck size={40} className="mx-auto text-slate-200 mb-3" />
                  <p className="text-sm font-semibold">Tidak ada data presensi untuk periode ini</p>
                </div>
              );
            })()
          ) : reportType === 'rekap-setoran' ? (
            /* REKAP SETORAN VIEW */
            (() => {
              if (filteredTahfidzLogs.length === 0) {
                return (
                  <div className="text-center py-20 text-slate-400">
                    <BookOpen size={40} className="mx-auto text-slate-200 mb-3" />
                    <p className="text-sm font-semibold">Tidak ada data setoran tahfidz untuk periode ini</p>
                  </div>
                );
              }

              // Group logs per santri
              const grouped: Record<string, {
                santri: any;
                logs: any[];
                totalBaru: number;
                totalMurojaah: number;
                latestSurah: string;
              }> = {};

              filteredTahfidzLogs.forEach((log) => {
                const sid = log.santri_id || log.santri?.id || log.santri?.name || 'unknown';
                if (!grouped[sid]) {
                  grouped[sid] = {
                    santri: log.santri || { name: 'Santri', nis: '-' },
                    logs: [],
                    totalBaru: 0,
                    totalMurojaah: 0,
                    latestSurah: '-',
                  };
                }
                grouped[sid].logs.push(log);
                if (log.type === 'Setoran Baru') grouped[sid].totalBaru++;
                else grouped[sid].totalMurojaah++;
              });

              Object.values(grouped).forEach((group) => {
                if (group.logs.length > 0) {
                  const sorted = [...group.logs].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
                  const latest = sorted[0];
                  group.latestSurah = `${latest.surah || ''} (${latest.from_ayat || ''}-${latest.to_ayat || ''})`;
                }
              });

              const groupedList = Object.values(grouped);

              return (
                <div className="space-y-4">
                  {/* View Mode Toggle Header */}
                  <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                    <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Tampilan Rekap Setoran</span>
                    <div className="flex bg-slate-200/60 p-0.5 rounded-lg gap-1">
                      <button
                        onClick={() => setoranSetViewMode('per-santri')}
                        className={cn(
                          'py-1 px-3 rounded-md text-xs font-bold transition-all',
                          setoranViewMode === 'per-santri' ? 'bg-[#1e3a5f] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                        )}
                      >
                        Per Santri ({groupedList.length})
                      </button>
                      <button
                        onClick={() => setoranSetViewMode('semua-riwayat')}
                        className={cn(
                          'py-1 px-3 rounded-md text-xs font-bold transition-all',
                          setoranViewMode === 'semua-riwayat' ? 'bg-[#1e3a5f] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                        )}
                      >
                        Semua Riwayat ({filteredTahfidzLogs.length})
                      </button>
                    </div>
                  </div>

                  {setoranViewMode === 'per-santri' ? (
                    <div className="space-y-3">
                      {groupedList.map((group, idx) => {
                        const sid = group.santri?.id || idx.toString();
                        const isExpanded = !!expandedSantriSetoran[sid];

                        return (
                          <div key={sid} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                            <div
                              onClick={() => setExpandedSantriSetoran((prev) => ({ ...prev, [sid]: !prev[sid] }))}
                              className="p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-pointer hover:bg-slate-50/80 transition-colors"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-700 font-bold flex items-center justify-center text-xs border border-emerald-100 flex-shrink-0">
                                  {idx + 1}
                                </div>
                                <div>
                                  <h4 className="font-bold text-slate-900 text-sm">
                                    {group.santri?.name}
                                    <span className="text-slate-400 font-mono text-xs font-normal ml-2">NIS: {group.santri?.nis || '-'}</span>
                                  </h4>
                                  <p className="text-xs text-slate-500 mt-0.5">
                                    Capaian Terakhir: <strong className="text-slate-700">{group.latestSurah}</strong>
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center justify-between md:justify-end gap-3">
                                <div className="flex items-center gap-1.5 text-xs">
                                  <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold text-[10px] border border-blue-100">
                                    {group.totalBaru} Setoran Baru
                                  </span>
                                  <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 font-bold text-[10px] border border-sky-100">
                                    {group.totalMurojaah} Murojaah
                                  </span>
                                </div>
                                <span className="text-xs text-slate-400 font-bold">{isExpanded ? '▲' : '▼'}</span>
                              </div>
                            </div>

                            {isExpanded && (
                              <div className="border-t border-slate-200 bg-slate-50/50 p-3">
                                <table className="w-full text-xs border-collapse">
                                  <thead>
                                    <tr className="bg-slate-100 text-slate-500 text-[10px] uppercase font-bold">
                                      <th className="px-2 py-1.5 text-center border border-slate-200">No</th>
                                      <th className="px-2 py-1.5 text-left border border-slate-200">Surah</th>
                                      <th className="px-2 py-1.5 text-center border border-slate-200">Dari</th>
                                      <th className="px-2 py-1.5 text-center border border-slate-200">Sampai</th>
                                      <th className="px-2 py-1.5 text-center border border-slate-200">Jenis</th>
                                      <th className="px-2 py-1.5 text-center border border-slate-200">Kelancaran</th>
                                      <th className="px-2 py-1.5 text-center border border-slate-200">Tanggal</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {group.logs.map((log, lIdx) => (
                                      <tr key={log.id || lIdx} className="hover:bg-white bg-white/70">
                                        <td className="px-2 py-1.5 text-center border border-slate-200 font-medium text-slate-400">{lIdx + 1}</td>
                                        <td className="px-2 py-1.5 font-bold text-slate-800 border border-slate-200">{log.surah}</td>
                                        <td className="px-2 py-1.5 text-center border border-slate-200">{log.from_ayat ?? '-'}</td>
                                        <td className="px-2 py-1.5 text-center border border-slate-200">{log.to_ayat ?? '-'}</td>
                                        <td className="px-2 py-1.5 text-center border border-slate-200">
                                          <span className={cn('text-[10px] font-bold px-1.5 py-0.5 rounded-full border', log.type === 'Setoran Baru' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-sky-50 text-sky-600 border-sky-100')}>
                                            {log.type}
                                          </span>
                                        </td>
                                        <td className="px-2 py-1.5 text-center border border-slate-200">
                                          <span className={cn('text-[10px] font-bold px-1.5 py-0.5 rounded-full border', log.fluency === 'Lancar' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : log.fluency === 'Cukup' ? 'bg-amber-50 text-amber-700 border-amber-100' : 'bg-red-50 text-red-700 border-red-100')}>
                                            {log.fluency || '-'}
                                          </span>
                                        </td>
                                        <td className="px-2 py-1.5 text-center text-slate-500 border border-slate-200">
                                          {log.created_at ? format(new Date(log.created_at), 'dd MMM yyyy', { locale: id }) : '-'}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200">
                            <th className="px-3 py-2.5 text-left text-[10px] font-bold text-slate-500 uppercase border border-slate-200">No</th>
                            <th className="px-3 py-2.5 text-left text-[10px] font-bold text-slate-500 uppercase border border-slate-200">Santri</th>
                            <th className="px-3 py-2.5 text-left text-[10px] font-bold text-slate-500 uppercase border border-slate-200">Surah</th>
                            <th className="px-3 py-2.5 text-center text-[10px] font-bold text-slate-500 uppercase border border-slate-200">Dari Ayat/Hal</th>
                            <th className="px-3 py-2.5 text-center text-[10px] font-bold text-slate-500 uppercase border border-slate-200">Sampai Ayat/Hal</th>
                            <th className="px-3 py-2.5 text-center text-[10px] font-bold text-slate-500 uppercase border border-slate-200">Jumlah</th>
                            <th className="px-3 py-2.5 text-center text-[10px] font-bold text-slate-500 uppercase border border-slate-200">Jenis</th>
                            <th className="px-3 py-2.5 text-center text-[10px] font-bold text-slate-500 uppercase border border-slate-200">Skema</th>
                            <th className="px-3 py-2.5 text-center text-[10px] font-bold text-slate-500 uppercase border border-slate-200">Kelancaran</th>
                            <th className="px-3 py-2.5 text-center text-[10px] font-bold text-slate-500 uppercase border border-slate-200">Tanggal</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-800">
                          {filteredTahfidzLogs.map((r: any, idx: number) => {
                            const countAyat = r.from_ayat && r.to_ayat ? r.to_ayat - r.from_ayat + 1 : '-';
                            return (
                              <tr key={r.id || idx} className="hover:bg-slate-50/50">
                                <td className="px-3 py-2 text-center border border-slate-200 font-medium">{idx + 1}</td>
                                <td className="px-3 py-2 font-semibold text-slate-800 border border-slate-200">
                                  {r.santri?.name || '-'}
                                  <span className="text-slate-400 font-mono ml-1.5 text-[10px]">{r.santri?.nis || '-'}</span>
                                </td>
                                <td className="px-3 py-2 text-slate-600 border border-slate-200 font-medium">{r.surah}</td>
                                <td className="px-3 py-2 text-center text-slate-600 border border-slate-200">{r.from_ayat ?? '-'}</td>
                                <td className="px-3 py-2 text-center text-slate-600 border border-slate-200">{r.to_ayat ?? '-'}</td>
                                <td className="px-3 py-2 text-center text-slate-600 border border-slate-200 font-bold">{countAyat}</td>
                                <td className="px-3 py-2 text-center border border-slate-200">
                                  <span className={cn(
                                    'text-[10px] font-bold px-2 py-0.5 rounded-full border',
                                    r.type === 'Setoran Baru' 
                                      ? 'bg-blue-50 text-blue-600 border-blue-100' 
                                      : 'bg-sky-50 text-sky-600 border-sky-100'
                                  )}>
                                    {r.type}
                                  </span>
                                </td>
                                <td className="px-3 py-2 text-center text-slate-500 border border-slate-200">
                                  {r.setoran_mode === 'per_juz' ? 'Per Juz' : 'Per Halaman'}
                                </td>
                                <td className="px-3 py-2 text-center border border-slate-200">
                                  <span className={cn(
                                    'text-[10px] font-bold px-2 py-0.5 rounded-full border',
                                    r.fluency === 'Lancar' 
                                      ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                                      : r.fluency === 'Cukup' 
                                      ? 'bg-amber-50 text-amber-700 border-amber-100' 
                                      : 'bg-red-50 text-red-700 border-red-100'
                                  )}>
                                    {r.fluency || '-'}
                                  </span>
                                </td>
                                <td className="px-3 py-2 text-center text-slate-500 border border-slate-200">
                                  {r.created_at ? format(new Date(r.created_at), 'dd MMM yyyy', { locale: id }) : '-'}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })()
          ) : reportType === 'rekap-uang-jajan' ? (
            /* REKAP UANG JAJAN VIEW */
            uangJajanViewMode === 'per-santri' ? (
              /* VIEW MODE 1: LAPORAN PER SATU SANTRI (BUKU REKENING / MUTASI TRANSAKSI LENGKAP) */
              (() => {
                if (!activeUangJajanSantri) {
                  return (
                    <div className="text-center py-20 text-slate-400">
                      <User size={40} className="mx-auto text-slate-200 mb-3" />
                      <p className="text-sm font-semibold">Silakan pilih santri terlebih dahulu untuk menampilkan buku mutasi</p>
                    </div>
                  );
                }

                const { saldoAwal, totalIn, totalOut, saldoAkhir, txWithRunning } = getStudentUangJajanDetail(activeUangJajanSantri.id);

                return (
                  <div className="space-y-6">
                    {/* Header Identitas Santri */}
                    <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-2xl bg-[#1e3a5f] text-white font-extrabold flex items-center justify-center text-lg shadow-sm flex-shrink-0">
                          {activeUangJajanSantri.name.charAt(0)}
                        </div>
                        <div>
                          <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                            {activeUangJajanSantri.name}
                          </h3>
                          <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500 font-medium">
                            <span className="font-mono bg-white px-2 py-0.5 rounded border border-slate-200">NIS: {activeUangJajanSantri.nis}</span>
                            <span>&bull;</span>
                            <span>Kelas: <strong className="text-slate-700">{activeUangJajanSantri.class_name || '-'}</strong></span>
                            <span>&bull;</span>
                            <span>Status: <strong className="text-slate-700">{activeUangJajanSantri.type || 'Mukim'}</strong></span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 print:hidden">
                        <button
                          type="button"
                          onClick={() => setUangJajanViewMode('semua')}
                          className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 hover:text-slate-900 font-bold text-xs rounded-xl shadow-xs transition-colors"
                        >
                          &larr; Kembali ke Rekap Semua
                        </button>
                      </div>
                    </div>

                    {/* Ringkasan Finansial Santri */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-100/80">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider">Total Uang Masuk</p>
                          <ArrowDownRight size={16} className="text-emerald-600" />
                        </div>
                        <p className="text-lg font-black text-emerald-600">
                          + {formatRupiah(totalIn)}
                        </p>
                        <p className="text-[10px] text-emerald-700 mt-1">Akumulasi deposit disetujui</p>
                      </div>

                      <div className="p-4 bg-rose-50/70 rounded-2xl border border-rose-100/80">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-[10px] font-bold text-rose-800 uppercase tracking-wider">Total Pengeluaran</p>
                          <ArrowUpRight size={16} className="text-rose-600" />
                        </div>
                        <p className="text-lg font-black text-rose-600">
                          - {formatRupiah(totalOut)}
                        </p>
                        <p className="text-[10px] text-rose-700 mt-1">Total belanja / jajan santri</p>
                      </div>

                      <div className={cn(
                        "p-4 rounded-2xl border",
                        saldoAkhir < 0 ? "bg-amber-50/80 border-amber-200" : "bg-[#1e3a5f]/5 border-[#1e3a5f]/15"
                      )}>
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-[10px] font-bold text-slate-700 uppercase tracking-wider">Sisa Saldo Akhir</p>
                          <Wallet size={16} className={saldoAkhir < 0 ? "text-rose-500" : "text-[#1e3a5f]"} />
                        </div>
                        <p className={cn(
                          "text-lg font-black",
                          saldoAkhir < 0 ? "text-rose-600" : "text-[#1e3a5f]"
                        )}>
                          {formatRupiah(saldoAkhir)}
                        </p>
                        <p className="text-[10px] font-semibold mt-1">
                          {saldoAkhir < 0 ? (
                            <span className="text-rose-600 font-bold bg-rose-100/80 px-2 py-0.5 rounded-full inline-block">
                              Ada Kasbon / Talangan Rp {Math.abs(saldoAkhir).toLocaleString('id-ID')}
                            </span>
                          ) : saldoAkhir === 0 ? (
                            <span className="text-slate-500">Saldo Pas (Nol)</span>
                          ) : (
                            <span className="text-emerald-700">Saldo Tersedia</span>
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Tabel Mutasi Lengkap Transaksi */}
                    <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                      <table className="w-full text-xs border-collapse text-left">
                        <thead>
                          <tr className="bg-slate-100/90 border-b border-slate-200 text-slate-700">
                            <th className="px-3 py-3 text-[10px] font-extrabold uppercase border border-slate-200 text-center w-10">No</th>
                            <th className="px-3 py-3 text-[10px] font-extrabold uppercase border border-slate-200 text-center w-28">Tanggal</th>
                            <th className="px-4 py-3 text-[10px] font-extrabold uppercase border border-slate-200">Keterangan / Keperluan</th>
                            <th className="px-3 py-3 text-[10px] font-extrabold uppercase border border-slate-200 text-center w-28">Jenis</th>
                            <th className="px-3 py-3 text-[10px] font-extrabold uppercase border border-slate-200 text-right w-32">Masuk (+)</th>
                            <th className="px-3 py-3 text-[10px] font-extrabold uppercase border border-slate-200 text-right w-32">Keluar (-)</th>
                            <th className="px-3 py-3 text-[10px] font-extrabold uppercase border border-slate-200 text-right w-36">Saldo Berjalan</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-800">
                          {saldoAwal !== 0 && (
                            <tr className="bg-slate-50/70 font-semibold italic text-slate-600">
                              <td className="px-3 py-2 text-center border border-slate-200">-</td>
                              <td className="px-3 py-2 text-center border border-slate-200 text-slate-400">-</td>
                              <td className="px-4 py-2 border border-slate-200 font-bold text-slate-700">
                                Saldo Awal (Akumulasi Sebelum Periode Ini)
                              </td>
                              <td className="px-3 py-2 text-center border border-slate-200 text-slate-400">Saldo Awal</td>
                              <td className="px-3 py-2 text-right border border-slate-200 text-slate-400">-</td>
                              <td className="px-3 py-2 text-right border border-slate-200 text-slate-400">-</td>
                              <td className="px-3 py-2 text-right border border-slate-200 font-extrabold text-slate-900">
                                {formatRupiah(saldoAwal)}
                              </td>
                            </tr>
                          )}

                          {txWithRunning.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="px-4 py-12 text-center text-slate-400 font-medium">
                                Tidak ada transaksi yang tercatat untuk santri ini pada periode yang dipilih.
                              </td>
                            </tr>
                          ) : (
                            txWithRunning.map((t, idx) => {
                              const isMasuk = t.type === 'Uang Masuk';
                              return (
                                <tr key={t.id || idx} className="hover:bg-slate-50/60 transition-colors">
                                  <td className="px-3 py-2 text-center border border-slate-200 font-medium text-slate-500">{idx + 1}</td>
                                  <td className="px-3 py-2 text-center border border-slate-200 whitespace-nowrap font-medium text-slate-600">
                                    {t.date ? format(new Date(t.date), 'dd MMM yyyy', { locale: id }) : '-'}
                                  </td>
                                  <td className="px-4 py-2 border border-slate-200 font-medium text-slate-800">
                                    {t.description || (isMasuk ? 'Deposit Uang Jajan' : 'Belanja / Jajan')}
                                  </td>
                                  <td className="px-3 py-2 text-center border border-slate-200 whitespace-nowrap">
                                    <span className={cn(
                                      "px-2 py-0.5 rounded-full text-[10px] font-extrabold border",
                                      isMasuk ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-rose-50 text-rose-700 border-rose-200"
                                    )}>
                                      {t.type}
                                    </span>
                                  </td>
                                  <td className="px-3 py-2 text-right border border-slate-200 whitespace-nowrap font-bold text-emerald-600">
                                    {isMasuk ? `+ ${formatRupiah(t.amount)}` : '-'}
                                  </td>
                                  <td className="px-3 py-2 text-right border border-slate-200 whitespace-nowrap font-bold text-rose-600">
                                    {!isMasuk ? `- ${formatRupiah(t.amount)}` : '-'}
                                  </td>
                                  <td className="px-3 py-2 text-right border border-slate-200 whitespace-nowrap font-extrabold">
                                    <span className={cn(
                                      t.running < 0 ? "text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-200" : "text-slate-900"
                                    )}>
                                      {formatRupiah(t.running)}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                        <tfoot className="bg-slate-50/90 border-t-2 border-slate-300 font-extrabold text-slate-800">
                          <tr>
                            <td colSpan={4} className="px-4 py-3 text-right uppercase tracking-wider text-slate-600 border border-slate-200">
                              Total Akumulasi Periode:
                            </td>
                            <td className="px-3 py-3 text-right text-emerald-600 border border-slate-200 whitespace-nowrap">
                              + {formatRupiah(totalIn)}
                            </td>
                            <td className="px-3 py-3 text-right text-rose-600 border border-slate-200 whitespace-nowrap">
                              - {formatRupiah(totalOut)}
                            </td>
                            <td className={cn(
                              "px-3 py-3 text-right border border-slate-200 whitespace-nowrap text-sm",
                              saldoAkhir < 0 ? "text-rose-600 font-black" : "text-[#1e3a5f] font-black"
                            )}>
                              {formatRupiah(saldoAkhir)}
                            </td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                );
              })()
            ) : (
              /* VIEW MODE 2: REKAP SEMUA SANTRI (KOLEKTIF) */
              (() => {
                const financeData = collectiveFinanceData;
                const grandAwal = financeData.reduce((s, r) => s + r.saldoAwal, 0);
                const grandIn = financeData.reduce((s, r) => s + r.masuk, 0);
                const grandOut = financeData.reduce((s, r) => s + r.keluar, 0);
                const grandAkhir = financeData.reduce((s, r) => s + r.saldoAkhir, 0);
                const deficitCount = financeData.filter(s => s.saldoAkhir < 0).length;

                return financeData.length > 0 ? (
                  <div className="space-y-6">
                    {/* Ringkasan Finansial Pondok */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 print:grid-cols-4">
                      <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Saldo Awal Kas</p>
                        <p className="text-base font-extrabold text-slate-800 mt-1">{formatRupiah(grandAwal)}</p>
                      </div>
                      <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-100">
                        <p className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">Total Masuk (Deposit)</p>
                        <p className="text-base font-black text-emerald-600 mt-1">+ {formatRupiah(grandIn)}</p>
                      </div>
                      <div className="p-3.5 bg-rose-50 rounded-2xl border border-rose-100">
                        <p className="text-[10px] font-bold text-rose-700 uppercase tracking-wider">Total Pengeluaran (Jajan)</p>
                        <p className="text-base font-black text-rose-600 mt-1">- {formatRupiah(grandOut)}</p>
                      </div>
                      <div className="p-3.5 bg-sky-50 rounded-2xl border border-sky-100">
                        <p className="text-[10px] font-bold text-[#0d557c] uppercase tracking-wider">Saldo Kas Mengendap</p>
                        <p className="text-base font-black text-[#0d557c] mt-1">{formatRupiah(grandAkhir)}</p>
                      </div>
                    </div>

                    {deficitCount > 0 && (
                      <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs font-medium print:hidden">
                        <AlertCircle size={16} className="text-amber-600 flex-shrink-0" />
                        <span>Terdapat <strong>{deficitCount} santri</strong> dengan saldo kasbon (minus). Nilai kasbon otomatis diperhitungkan pada kas total mengendap.</span>
                      </div>
                    )}

                    {/* Tabel Rekap Santri */}
                    <div className="overflow-x-auto border border-slate-200 rounded-2xl">
                      <table className="w-full text-xs border-collapse text-left">
                        <thead>
                          <tr className="bg-slate-100/80 border-b border-slate-200 text-slate-700">
                            <th className="px-3 py-3 text-[10px] font-extrabold uppercase border border-slate-200 text-center w-10">No</th>
                            <th className="px-3 py-3 text-[10px] font-extrabold uppercase border border-slate-200">Santri</th>
                            <th className="px-3 py-3 text-[10px] font-extrabold uppercase border border-slate-200 text-center w-20">Kelas</th>
                            <th className="px-3 py-3 text-[10px] font-extrabold uppercase border border-slate-200 text-right w-28">Saldo Awal</th>
                            <th className="px-3 py-3 text-[10px] font-extrabold uppercase border border-slate-200 text-right w-32">Uang Masuk</th>
                            <th className="px-3 py-3 text-[10px] font-extrabold uppercase border border-slate-200 text-right w-32">Uang Keluar</th>
                            <th className="px-3 py-3 text-[10px] font-extrabold uppercase border border-slate-200 text-right w-32">Saldo Akhir</th>
                            <th className="px-2 py-3 text-[10px] font-extrabold uppercase border border-slate-200 text-center w-24 print:hidden">Rincian</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-800">
                          {financeData.map((s, idx) => (
                            <tr key={s.id || idx} className="hover:bg-slate-50/60 transition-colors">
                              <td className="px-3 py-2 text-center border border-slate-200 font-medium text-slate-500">{idx + 1}</td>
                              <td className="px-3 py-2 font-semibold text-slate-900 border border-slate-200">
                                {s.name}
                                <span className="text-slate-400 font-mono ml-1.5 text-[10px] font-normal">NIS: {s.nis}</span>
                              </td>
                              <td className="px-3 py-2 text-center border border-slate-200 font-medium text-slate-600">
                                {s.class_name || '-'}
                              </td>
                              <td className="px-3 py-2 text-right border border-slate-200 text-slate-600 font-semibold">
                                {formatRupiah(s.saldoAwal)}
                              </td>
                              <td className="px-3 py-2 text-right border border-slate-200 text-emerald-600 font-bold">
                                {s.masuk > 0 ? `+ ${formatRupiah(s.masuk)}` : 'Rp 0'}
                              </td>
                              <td className="px-3 py-2 text-right border border-slate-200 text-rose-600 font-bold">
                                {s.keluar > 0 ? `- ${formatRupiah(s.keluar)}` : 'Rp 0'}
                              </td>
                              <td className="px-3 py-2 text-right border border-slate-200 font-extrabold">
                                {s.saldoAkhir < 0 ? (
                                  <span className="inline-flex items-center gap-1 font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                                    {formatRupiah(s.saldoAkhir)}
                                    <span className="text-[9px] font-semibold text-rose-500">(Kasbon)</span>
                                  </span>
                                ) : s.saldoAkhir === 0 ? (
                                  <span className="text-slate-400 font-semibold">Rp 0</span>
                                ) : (
                                  <span className="text-slate-900">{formatRupiah(s.saldoAkhir)}</span>
                                )}
                              </td>
                              <td className="px-2 py-2 text-center border border-slate-200 print:hidden">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedUangJajanSantriId(s.id);
                                    setUangJajanViewMode('per-santri');
                                  }}
                                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1e3a5f] hover:text-[#0d557c] bg-[#1e3a5f]/5 hover:bg-[#1e3a5f]/10 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                                  title="Lihat Buku Tabungan / Mutasi Santri Ini"
                                >
                                  <Eye size={12} /> Mutasi
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot className="bg-slate-100/90 border-t-2 border-slate-300 font-extrabold text-slate-800">
                          <tr>
                            <td colSpan={3} className="px-4 py-3 text-right uppercase tracking-wider text-slate-600 border border-slate-200">
                              TOTAL KESELURUHAN ({financeData.length} SANTRI):
                            </td>
                            <td className="px-3 py-3 text-right border border-slate-200 whitespace-nowrap">
                              {formatRupiah(grandAwal)}
                            </td>
                            <td className="px-3 py-3 text-right text-emerald-600 border border-slate-200 whitespace-nowrap font-black">
                              + {formatRupiah(grandIn)}
                            </td>
                            <td className="px-3 py-3 text-right text-rose-600 border border-slate-200 whitespace-nowrap font-black">
                              - {formatRupiah(grandOut)}
                            </td>
                            <td className="px-3 py-3 text-right text-[#1e3a5f] border border-slate-200 whitespace-nowrap font-black text-sm">
                              {formatRupiah(grandAkhir)}
                            </td>
                            <td className="px-2 py-3 border border-slate-200 print:hidden"></td>
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-20 text-slate-400">
                    <Wallet size={40} className="mx-auto text-slate-200 mb-3" />
                    <p className="text-sm font-semibold">Tidak ada data transaksi uang jajan untuk periode ini</p>
                  </div>
                );
              })()
            )
          ) : null}
        </div>

        {/* Signature Area */}
        {!loading && (
          (reportType === 'keseluruhan' && processedData.length > 0) || 
          (reportType === 'satu-santri' && !!selectedSantriId) ||
          (reportType === 'rekap-presensi' && getAbsensiRecapGrouped().length > 0) ||
          (reportType === 'rekap-setoran' && filteredTahfidzLogs.length > 0) ||
          (reportType === 'rekap-uang-jajan' && (uangJajanViewMode === 'per-santri' ? !!activeUangJajanSantri : collectiveFinanceData.length > 0))
        ) && (
          <div className="mt-14 pt-6 border-t border-slate-200 text-slate-800 text-xs">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
              <div className="text-center min-w-[220px]">
                <p className="font-medium text-slate-500">Mengetahui,</p>
                <p className="font-bold text-slate-900 mt-0.5">Pengasuh Pondok Pesantren</p>
                <div className="h-16" />
                <p className="border-t border-slate-800 font-bold text-slate-900 inline-block px-4">
                  KH. Pengasuh Pesantren
                </p>
              </div>

              <div className="text-center min-w-[220px]">
                <p className="font-medium text-slate-500">Bandung Barat, {format(new Date(), 'dd MMMM yyyy', { locale: id })}</p>
                <p className="font-bold text-slate-900 mt-0.5">Kepala Bidang Tahfidz & Administrasi</p>
                <div className="h-16" />
                <p className="border-t border-slate-800 font-bold text-slate-900 inline-block px-4">
                  Ustadz / Pengurus
                </p>
              </div>
            </div>
            <p className="text-[10px] text-slate-400 mt-6 text-center italic print:block">
              Dokumen ini disahkan & dicetak resmi melalui Sistem Informasi Akademik & Tahfidz Terpadu Roudlotul 'Ulum.
            </p>
          </div>
        )}
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => {}} />}
    </div>
  );
}
