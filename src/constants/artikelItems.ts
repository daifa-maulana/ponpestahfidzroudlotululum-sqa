export interface ArtikelItem {
  id: string;
  title: string;
  slug: string;
  category: 'Prestasi' | 'Tips Tahfidz' | 'Pengumuman' | 'Kajian';
  image: string;
  excerpt: string;
  content: string;
  author: string;
  date: string;
  readTime: string;
}

export const INITIAL_ARTIKEL_ITEMS: ArtikelItem[] = [
  {
    id: 'art-1',
    title: "Kanza Aulia Sukses Selesaikan Tasmi' Al-Qur'an 3 Juz Sekali Duduk",
    slug: 'kanza-aulia-tasmi-3-juz',
    category: 'Prestasi',
    image: '/uploads/galeri/1781411983510-5j8osy.jpeg',
    excerpt: 'Kerja keras dan keikhlasan berbuah manis. Santriwati Pondok Tahfidz Putri berhasil menuntaskan tasmi bil-ghoib dengan predikat jayyid jiddan.',
    content: `Alhamdulillah, segala puji bagi Allah SWT. Salah satu santriwati Pondok Pesantren Tahfidz Roudlotul 'Ulum Putri, Kanza Aulia, berhasil menuntaskan ujian Tasmi' Al-Qur'an Juz 1 hingga Juz 3 sekali duduk tanpa kesalahan hafalan.

Kegiatan tasmi' ini disaksikan langsung oleh jajaran Asatidz dan teman-teman santriwati di aula pondok. Ujian tasmi' merupakan salah satu tahapan wajib dalam sistem penjaminan mutu tahfidz di Pondok Pesantren Roudlotul 'Ulum, guna memastikan kelancaran makharijul huruf, tajwid, serta kekuatan hafalan (mutqin).

Pengasuh pondok menyampaikan rasa bangga dan doa: "Kerja keras, doa orang tua, dan lelahmu dalam menghafal akhirnya membuahkan hasil. Tetaplah tawadhu, semangat, dan teruslah menjaga ayat-ayat suci Al-Qur'an dengan hati."

Semoga prestasi ini menjadi motivasi bagi seluruh santri putra maupun putri untuk terus istiqomah dalam memuliakan Al-Qur'an Al-Karim.`,
    author: 'Bidang Tahfidz Putri',
    date: '24 Oktober 2026',
    readTime: '3 menit',
  },
  {
    id: 'art-2',
    title: 'Adab dan Tips Efektif Menghafal Al-Qur’an bagi Santri Pemula',
    slug: 'tips-menghafal-al-quran-santri',
    category: 'Tips Tahfidz',
    image: '/uploads/galeri/1784040324518-5ifctr.jpg',
    excerpt: 'Menghafal Al-Qur’an bukan sekadar mengingat huruf, melainkan mendekatkan jiwa kepada Kalamullah. Simak kunci istiqomah dan metode tikror.',
    content: `Menghafal Al-Qur’an adalah perjalanan seumur hidup yang menuntut kesucian niat, kedisiplinan waktu, dan ketekunan mengulang (tikror). Bagi santri yang baru memasuki jenjang Yanbu'a atau Bin-Nadzhor, ada beberapa prinsip dasar yang sangat ditekankan:

1. **Ikhlas Karena Allah Ta'ala**: Niatkan semata-mata mencari ridho Allah dan mengamalkan isi Al-Qur'an, bukan untuk pujian atau gelar.
2. **Kekuatan Tikror (Pengulangan)**: Rahasia mutqin adalah mengulang satu ayat minimal 20 hingga 40 kali sebelum beranjak ke ayat berikutnya.
3. **Satu Mushaf Standar**: Gunakan satu mushaf Al-Qur'an pojok standar Utsmani agar memori visual letak ayat di otak tidak bingung.
4. **Menjaga Pandangan dan Perilaku**: Menghafal adalah cahaya, dan cahaya Allah tidak akan menetap pada hati yang lalai.

Semoga Allah SWT memudahkan lisan dan hati para santri dalam menjaga hafalan hingga 30 juz khatam.`,
    author: 'Dewan Asatidz RU',
    date: '18 Oktober 2026',
    readTime: '4 menit',
  },
  {
    id: 'art-3',
    title: 'Informasi Pendaftaran Santri Baru (PSB) Pondok Putra & Putri Tahun 2026/2027',
    slug: 'informasi-psb-putra-putri-2026-2027',
    category: 'Pengumuman',
    image: '/uploads/galeri/1784040568735-w7pnrz.jpg',
    excerpt: 'Penerimaan Santri Baru Pondok Pesantren Tahfidz Roudlotul \'Ulum telah resmi dibuka untuk asrama putra dan putri dengan kuota terbatas.',
    content: `Yayasan Ubaydillah Al-Bisyri mengumumkan bahwa Penerimaan Santri Baru (PSB) Pondok Pesantren Tahfidz Roudlotul 'Ulum untuk Tahun Ajaran 2026/2027 telah dibuka secara resmi.

Pondok menyelenggarakan pendidikan tahfidzul Qur'an terpadu dengan kurikulum diniyah salaf, pembinaan akhlak asrama, serta fasilitas mukim terpisah antara santri putra dan santri putri.

**Syarat Pendaftaran:**
1. Mengisi formulir pendaftaran online atau langsung di sekretariat.
2. Membawa fotokopi Akta Kelahiran dan Kartu Keluarga (KK).
3. Mengikuti tes wawancara dan tes kemampuan membaca Al-Qur'an (makharij dan tajwid dasar).
4. Komitmen santri dan wali santri untuk menaati tata tertib asrama.

Untuk informasi biaya pendaftaran, seragam, dan jadwal tes seleksi, silakan menghubungi layanan informasi pondok melalui nomor WhatsApp resmi panitia PSB.`,
    author: 'Sekretariat PSB',
    date: '12 Oktober 2026',
    readTime: '5 menit',
  },
  {
    id: 'art-4',
    title: 'Kajian Kitab Ta’limul Muta’allim: Adab Santri Menuntut Ilmu',
    slug: 'kajian-kitab-talimul-mutaallim',
    category: 'Kajian',
    image: '/uploads/galeri/1785232153802-51q4nb.png',
    excerpt: 'Mempelajari nilai-nilai takzim kepada guru, kebersihan hati, dan adab bersama kitab suci dalam rutinitas malam santri.',
    content: `Setiap bakda Maghrib, santri Pondok Pesantren Roudlotul 'Ulum rutin mengikuti halaqoh kajian kitab kuning. Salah satu kitab rujukan utama dalam pembentukan karakter santri adalah Kitab Ta'limul Muta'allim karangan Syaikh Az-Zarnuji.

Dalam salah satu bab yang dibahas pekan ini, ditekankan pentingnya "Ta'dzimul Ilmi wa Ahlihi" (mengagungkan ilmu dan para ulama). Ilmu tidak akan bermanfaat secara hakiki tanpa disertai adab, penghormatan kepada ustadz, dan ketulusan dalam mengamalkannya.

Pendidikan di Roudlotul 'Ulum tidak hanya berorientasi pada cepatnya santri menambah juz hafalan, tetapi juga keanggunan akhlak santri di tengah masyarakat kelak.`,
    author: 'Ustadz Pembina Santri',
    date: '08 Oktober 2026',
    readTime: '4 menit',
  },
];

const STORAGE_KEY = 'tahfidz_articles_data';

export function getStoredArticles(): ArtikelItem[] {
  if (typeof window === 'undefined') return INITIAL_ARTIKEL_ITEMS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_ARTIKEL_ITEMS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_ARTIKEL_ITEMS;
  } catch {
    return INITIAL_ARTIKEL_ITEMS;
  }
}

export function saveArticles(articles: ArtikelItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(articles));
  } catch {}
}

