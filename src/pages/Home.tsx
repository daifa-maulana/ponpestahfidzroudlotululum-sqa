import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Phone,
  Mail,
  Instagram,
  Shield,
  MapPin,
  BookOpen,
  GraduationCap,
  Users,
  ChevronRight,
  Camera,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Clock,
  Heart,
  Award,
  Calendar,
  MessageCircle,
  HelpCircle,
  ChevronDown,
  Building,
  Layers,
  Compass,
  Star,
  Newspaper
} from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';
import HeroSlider from '../components/HeroSlider';
import PublicFooter from '../components/PublicFooter';
import { CAMPUS_FULL_NAME, CAMPUS_SUBTITLE } from '../constants/campus';
import { FALLBACK_GALERI_ITEMS, mapGaleriFromDb, type GaleriItem } from '../constants/galeriItems';
import { INITIAL_ARTIKEL_ITEMS } from '../constants/artikelItems';
import { dataService } from '../services/data';

export default function Home() {
  const [galeri, setGaleri] = useState<GaleriItem[]>(FALLBACK_GALERI_ITEMS);
  const [activeGalleryCat, setActiveGalleryCat] = useState<string>('Semua');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    dataService.getGaleriItems(true)
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setGaleri(mapGaleriFromDb(data));
        } else if (Array.isArray(data) && data.length === 0) {
          setGaleri([]);
        }
      })
      .catch(() => {});
  }, []);

  const stats = [
    { label: 'Santri Mukim Putra', value: '34+', icon: Users, color: 'text-pesantren-blue', bg: 'bg-pesantren-blue/15' },
    { label: 'Santri Mukim Putri', value: '21+', icon: Heart, color: 'text-pesantren-green', bg: 'bg-pesantren-green/20' },
    { label: 'Target Tahfidz Mutqin', value: '30 Juz', icon: BookOpen, color: 'text-[#b48a00]', bg: 'bg-pesantren-yellow/20' },
    { label: 'Asrama Putra & Putri', value: '2 Pondok', icon: Building, color: 'text-pesantren-dark', bg: 'bg-pesantren-green/15' },
  ];

  const tahfidzPillars = [
    {
      step: '01',
      title: "Metode Yanbu'a",
      subtitle: 'Tahsin & Makharijul Huruf',
      desc: 'Penanaman fashahah, kelancaran tajwid, dan bimbingan makhroj huruf secara detail berstandar sanad Yanbu\'a.',
      badge: 'Tingkat Dasar',
      badgeColor: 'bg-amber-100 text-amber-800',
    },
    {
      step: '02',
      title: 'Metode Bin-Nadzhor',
      subtitle: 'Kelancaran Tilawah 30 Juz',
      desc: 'Penguatan tadarrus Al-Qur\'an 30 juz bin-nadzhor secara tartil dan fasih sebelum memasuki tahapan setoran hafalan bil-ghoib.',
      badge: 'Tingkat Menengah',
      badgeColor: 'bg-blue-100 text-blue-800',
    },
    {
      step: '03',
      title: 'Metode Bil-Ghoib',
      subtitle: 'Hafalan Mutqin 30 Juz',
      desc: 'Setoran hafalan harian intensif (Ziyadah) dengan sistem muraja\'ah terstruktur, takrir malam, dan tasmi\' akbar berkala.',
      badge: 'Tingkat Lanjutan',
      badgeColor: 'bg-emerald-100 text-emerald-800',
    },
  ];

  const dailySchedule = [
    { time: '03.30 - 04.30', activity: 'Qiyamul Lail & Doa Sahur/Subuh', desc: 'Tahajud mandiri, istighfar, dan persiapan sholat subuh berjamaah.' },
    { time: '04.30 - 06.30', activity: 'Halaqah Tahfidz Pagi (Ziyadah)', desc: 'Setoran hafalan baru dan bimbingan langsung ustadz/ustadzah.' },
    { time: '07.00 - 14.30', activity: 'Pendidikan Diniyah & Istirahat', desc: 'Kajian kitab salaf, bahasa Arab, adab, serta istirahat qailulah siang.' },
    { time: '15.30 - 17.00', activity: 'Halaqah Ashar & Muraja\'ah', desc: 'Pengulangan hafalan mandiri dan setor muraja\'ah bersama kelompok.' },
    { time: '18.00 - 20.30', activity: 'Maghrib, Isya & Takrir Malam', desc: 'Sholat berjamaah, wirid ratib, dan takrir hafalan berpasangan.' },
    { time: '21.30 - 03.30', activity: 'Istirahat Malam', desc: 'Tidur tertib tepat waktu demi menjaga kesehatan fisik dan kejernihan hafalan.' },
  ];

  const faqs = [
    {
      q: 'Apakah lokasi asrama santri putra dan santri putri terpisah?',
      a: 'Ya, Pondok Pesantren Tahfidz Roudlotul \'Ulum memiliki dua kompleks asrama (Pondok Putra & Pondok Putri) yang terpisah total di Parongpong, Bandung Barat. Hal ini demi menjaga adab, ketertiban syariah, dan kenyamanan fokus belajar santri.'
    },
    {
      q: 'Bagaimana wali santri dapat memantau perkembangan hafalan anaknya?',
      a: 'Melalui portal online TahfidzRU, setiap wali santri memiliki akun khusus untuk memantau rekap setoran hafalan harian, presensi sholat berjamaah, nilai akademik, hingga mutasi uang jajan (khusus putra) secara real-time dari HP masing-masing.'
    },
    {
      q: 'Metode tahfidz apa yang diterapkan di pondok ini?',
      a: 'Kami menerapkan metode berjenjang: dimulai dari pemantapan makhroj dan tajwid metode Yanbu\'a, kemudian Bin-Nadzhor kelancaran membaca 30 juz, dilanjutkan hafalan Bil-Ghoib dengan sistem muraja\'ah terukur.'
    },
    {
      q: 'Bagaimana perizinan sambang/kunjungan bagi orang tua?',
      a: 'Kunjungan wali santri dijadwalkan secara teratur pada hari kunjungan yang telah ditentukan pengurus untuk memastikan ketenangan proses menghafal santri tanpa terganggu.'
    }
  ];

  // Gallery categories
  const categories = ['Semua', ...Array.from(new Set(galeri.map(g => g.category || 'Kegiatan')))];
  const filteredGaleri = activeGalleryCat === 'Semua' 
    ? galeri.slice(0, 6) 
    : galeri.filter(g => g.category === activeGalleryCat).slice(0, 6);

  return (
    <div className="min-h-screen bg-stone-50 text-slate-800 font-sans selection:bg-pesantren-green/30 overflow-x-hidden">
      <PublicNavbar transparent />

      {/* Hero Section */}
      <HeroSlider />

      {/* Dual-Campus Stats Bar */}
      <section className="py-8 bg-white border-b border-stone-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {stats.map((s, idx) => (
              <div 
                key={idx} 
                className="bg-white rounded-2xl border border-stone-200/90 p-3.5 sm:p-5 flex items-center gap-3.5 shadow-2xs hover-lift group"
              >
                <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl ${s.bg} ${s.color} flex items-center justify-center flex-shrink-0 shadow-2xs icon-bounce`}>
                  <s.icon size={20} />
                </div>
                <div>
                  <h3 className="text-lg sm:text-2xl font-display font-black text-slate-900 leading-tight">
                    {s.value}
                  </h3>
                  <p className="text-[11px] sm:text-xs font-medium text-stone-500 mt-0.5">
                    {s.label}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Profil Singkat & Sambutan */}
      <section className="py-20 md:py-24 px-6 bg-white relative">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="inline-block px-3.5 py-1.5 rounded-full bg-pesantren-green/15 text-pesantren-dark text-xs font-bold uppercase tracking-wider mb-3">
              Lembaga Pendidikan Tahfidz Al-Qur&apos;an
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-black text-slate-900 tracking-tight mb-5">
              {CAMPUS_FULL_NAME}
            </h2>
            <p className="text-stone-600 font-normal text-base sm:text-lg leading-relaxed">
              Lembaga pendidikan Islam salafus shalih di bawah naungan 
              <strong className="text-slate-900 font-semibold"> Yayasan Ubaydillah Al Bisyri</strong>, 
              berlokasi di kawasan sejuk Cihanjuang, Parongpong, Bandung Barat. Kami mendidik generasi penghafal Al-Qur&apos;an mutqin 30 juz yang berakhlakul karimah, berilmu amaliyah, dan beradab luhur.
            </p>
          </div>

          {/* Dual Campus Gateway Cards */}
          <div className="mb-14">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* GATEWAY PUTRA */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs hover-lift hover-glow-green transition-all flex flex-col justify-between group">
                <div>
                  <div className="aspect-[16/10] rounded-2xl overflow-hidden mb-6 relative bg-slate-100">
                    <img
                      src="/uploads/galeri/1784040568735-w7pnrz.jpg"
                      alt="Pondok Tahfidz Putra Roudlotul Ulum Parongpong"
                      className="w-full h-full object-cover image-zoom"
                      loading="lazy"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="px-3 py-1 rounded-full bg-pesantren-dark/90 backdrop-blur-sm text-white text-[11px] font-bold tracking-wide">
                        Pondok Santri Putra
                      </span>
                    </div>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-display font-black text-slate-900 mb-2.5 group-hover:text-pesantren-dark transition-colors">
                    Pendidikan Disiplin, Tangguh &amp; Mandiri
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6 font-normal">
                    Membina santri putra dengan kebiasaan sholat berjamaah 5 waktu di masjid jami&apos;, bimbingan intensif 4x halaqah harian, dan asuhan asatidz mukim 24 jam di Parongpong.
                  </p>

                  <div className="space-y-2.5 mb-6 text-xs text-slate-700 font-medium">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 size={15} className="text-pesantren-green flex-shrink-0" />
                      <span>Sholat 5 waktu wajib berjamaah di masjid</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 size={15} className="text-pesantren-green flex-shrink-0" />
                      <span>Target hafalan mutqin 30 juz bersanad Yanbu&apos;a</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 size={15} className="text-pesantren-green flex-shrink-0" />
                      <span>Sistem uang jajan digital santri transparan</span>
                    </div>
                  </div>
                </div>

                <div className="pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-400">34+ Santri Mukim</span>
                  <Link
                    to="/pondok-putra"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-pesantren-dark hover:bg-black text-white hover:text-pesantren-green text-xs font-bold transition-all shadow-xs interactive-pill"
                  >
                    <span>Jelajahi Pondok Putra</span>
                    <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </div>

              {/* GATEWAY PUTRI */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs hover-lift hover-glow-green transition-all flex flex-col justify-between group">
                <div>
                  <div className="aspect-[16/10] rounded-2xl overflow-hidden mb-6 relative bg-slate-100">
                    <img
                      src="/uploads/galeri/1781411983510-5j8osy.jpeg"
                      alt="Pondok Tahfidz Putri Roudlotul Ulum Parongpong"
                      className="w-full h-full object-cover image-zoom"
                      loading="lazy"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="px-3 py-1 rounded-full bg-pesantren-dark/90 backdrop-blur-sm text-white text-[11px] font-bold tracking-wide">
                        Pondok Santri Putri
                      </span>
                    </div>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-display font-black text-slate-900 mb-2.5 group-hover:text-pesantren-dark transition-colors">
                    Suasana Sejuk, Anggun &amp; Penuh Kasih Sayang
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6 font-normal">
                    Asrama santriwati terisolasi aman dan steril di kawasan sejuk Parongpong. Dibimbing langsung oleh ustadzah hafizhah 24 jam dengan pendekatan keibuan yang hangat.
                  </p>

                  <div className="space-y-2.5 mb-6 text-xs text-slate-700 font-medium">
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 size={15} className="text-pesantren-green flex-shrink-0" />
                      <span>Lingkungan asri steril aman terjaga 24 jam</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 size={15} className="text-pesantren-green flex-shrink-0" />
                      <span>Ujian tasmi&apos; bil-ghoib berjenjang hingga 30 juz</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 size={15} className="text-pesantren-green flex-shrink-0" />
                      <span>Kajian fiqih nisa&apos; &amp; pembiasaan akhlak keputrian</span>
                    </div>
                  </div>
                </div>

                <div className="pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-400">21+ Santri Mukim</span>
                  <Link
                    to="/pondok-putri"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-pesantren-dark hover:bg-black text-white hover:text-pesantren-green text-xs font-bold transition-all shadow-xs interactive-pill"
                  >
                    <span>Jelajahi Pondok Putri</span>
                    <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Jenjang Metode Tahfidz Bersanad */}
      <section className="py-20 px-6 bg-stone-100/70 border-y border-stone-200/80 text-slate-900 relative">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2 block">
              Kurikulum & Metode Bersanad
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-black text-slate-900">
              3 Tahapan Menuju Hafidz Mutqin 30 Juz
            </h2>
            <p className="text-stone-600 text-sm md:text-base mt-3 font-normal">
              Sistem pengajaran terpadu memastikan setiap santri tidak hanya hafal lafazh, namun juga fasih tajwid dan makhrajnya.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {tahfidzPillars.map((p) => (
              <div 
                key={p.step}
                className="bg-white border border-stone-200 rounded-2xl p-7 relative flex flex-col justify-between shadow-2xs hover-lift hover-glow-green transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-3xl font-display font-black text-stone-300">
                      {p.step}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700">
                      {p.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">{p.title}</h3>
                  <p className="text-xs font-semibold text-emerald-800 mb-3">{p.subtitle}</p>
                  <p className="text-stone-600 text-xs sm:text-sm leading-relaxed">{p.desc}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-stone-100 flex items-center gap-2 text-xs text-stone-500 font-medium">
                  <CheckCircle2 size={15} className="text-emerald-700" />
                  <span>Bimbingan Asatidz Bersanad</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Rutinitas Harian Santri (Journey) */}
      <section className="py-20 px-6 bg-white relative">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2">
              Kedisiplinan & Barokah Waktu
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-black text-slate-900">
              Runtutan Keseharian Santri Mukim
            </h2>
            <p className="text-stone-600 text-sm mt-3 font-normal">
              Dari sepertiga malam hingga istirahat, seluruh waktu diarahkan pada pembiasaan ibadah dan interaksi bersama Al-Qur&apos;an.
            </p>
          </div>

          <div className="space-y-3">
            {dailySchedule.map((item, idx) => (
              <div 
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:p-5 rounded-2xl bg-stone-50 border border-stone-200/80 hover:bg-stone-100/60 transition-colors gap-3"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white border border-stone-200 flex items-center justify-center text-emerald-800 font-bold shrink-0 shadow-2xs">
                    <Clock size={17} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm sm:text-base">{item.activity}</h4>
                    <p className="text-xs text-stone-500 mt-0.5">{item.desc}</p>
                  </div>
                </div>
                <div className="text-xs font-bold text-slate-700 bg-white px-3 py-1 rounded-full border border-stone-200 shrink-0 w-fit sm:self-center">
                  {item.time}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Showcase Sistem Informasi TahfidzRU untuk Wali */}
      <section className="py-16 px-6 bg-stone-50">
        <div className="max-w-6xl mx-auto">
          <div className="bg-slate-950 rounded-3xl p-8 md:p-12 text-white relative overflow-hidden border border-slate-800 shadow-sm">
            <div className="max-w-2xl relative z-10">
              <span className="inline-block px-3 py-1 bg-white/10 text-emerald-300 text-xs font-medium rounded-full mb-4">
                Sistem Informasi Digital Wali Santri
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-display font-black text-white leading-tight mb-4">
                Pantau Perkembangan Buah Hati Langsung dari Rumah
              </h2>
              <p className="text-slate-300 font-normal text-sm md:text-base leading-relaxed mb-8">
                Sistem Informasi Terpadu TahfidzRU memudahkan orang tua memantau capaian hafalan Al-Qur&apos;an, kedisiplinan sholat berjamaah, nilai rapot santri, dan riwayat mutasi uang jajan secara transparan.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/login"
                  className="px-5 py-3 bg-white text-slate-950 font-bold rounded-xl hover:bg-stone-100 transition-colors flex items-center gap-2 text-xs sm:text-sm shadow-xs"
                >
                  <span>Masuk Portal Wali</span>
                  <ArrowRight size={15} />
                </Link>
                <Link
                  to="/tentang"
                  className="px-5 py-3 bg-white/10 hover:bg-white/15 text-white font-medium rounded-xl transition-colors border border-white/15 text-xs sm:text-sm"
                >
                  Pelajari Profil Pesantren
                </Link>
              </div>
            </div>

            <div className="hidden lg:block absolute -right-12 -bottom-16 w-[400px] opacity-10 pointer-events-none">
              <BookOpen size={380} className="text-white" />
            </div>
          </div>
        </div>
      </section>

      {/* Galeri & Dokumentasi Kegiatan */}
      <section className="py-20 px-6 bg-white relative">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-widest text-[#4a6a18] mb-2">
                <Camera size={14} />
                Galeri & Dokumentasi
              </span>
              <h2 className="text-3xl md:text-4xl font-display font-black text-slate-900">
                Aktivitas & Keseharian Santri
              </h2>
            </div>
            <Link
              to="/galeri"
              className="inline-flex items-center gap-2 text-sm font-bold text-slate-700 hover:text-emerald-700 transition-colors"
            >
              <span>Lihat Seluruh Galeri ({galeri.length})</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveGalleryCat(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeGalleryCat === cat
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Gallery Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {filteredGaleri.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="group relative bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-200 hover:shadow-xl transition-all duration-300"
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-900/5 relative flex items-center justify-center">
                  <div
                    className="absolute inset-0 bg-cover bg-center filter blur-md opacity-25 scale-110 pointer-events-none"
                    style={{ backgroundImage: `url(${item.image})` }}
                  />
                  <img
                    src={item.image}
                    alt={item.title}
                    className="relative z-10 w-full h-full object-contain p-1 group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&auto=format&fit=crop';
                    }}
                  />
                  <span className="absolute top-3 left-3 z-20 text-[9px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-900/85 text-white backdrop-blur-sm shadow-sm">
                    {item.category}
                  </span>
                </div>
                <div className="p-4 sm:p-5">
                  <h3 className="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors line-clamp-1 text-sm md:text-base">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed font-normal">
                      {item.description}
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Kabar & Artikel Terbaru Pesantren */}
      <section className="py-16 px-6 bg-slate-50 border-t border-slate-200/60">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-emerald-800 mb-2">
                <Newspaper size={13} />
                Warta & Artikel
              </span>
              <h2 className="text-2xl sm:text-3xl font-display font-black text-slate-900">
                Kabar Terbaru Pesantren
              </h2>
            </div>
            <Link
              to="/artikel"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-700 hover:text-emerald-700 transition-colors"
            >
              <span>Lihat Semua Artikel</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {INITIAL_ARTIKEL_ITEMS.slice(0, 3).map((art) => (
              <Link
                key={art.id}
                to={`/artikel/${art.slug}`}
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-md hover:border-pesantren-green/50 transition-all flex flex-col group"
              >
                <div className="aspect-[16/10] bg-slate-900/5 relative overflow-hidden flex items-center justify-center">
                  <div
                    className="absolute inset-0 bg-cover bg-center filter blur-md opacity-25 scale-110 pointer-events-none"
                    style={{ backgroundImage: `url(${art.image})` }}
                  />
                  <img
                    src={art.image}
                    alt={art.title}
                    className="relative z-10 w-full h-full object-contain p-1 group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <span className="absolute top-3 left-3 z-20 text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-900/85 text-white backdrop-blur-sm">
                    {art.category}
                  </span>
                </div>
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 block mb-1.5">
                      {art.date} • {art.readTime}
                    </span>
                    <h3 className="font-bold text-slate-900 group-hover:text-pesantren-green transition-colors text-sm sm:text-base leading-snug line-clamp-2 mb-2">
                      {art.title}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                      {art.excerpt}
                    </p>
                  </div>
                  <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-700">
                    <span className="text-slate-500 text-[11px]">{art.author}</span>
                    <span className="text-emerald-700 inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      <span>Baca</span>
                      <ArrowRight size={13} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="py-20 px-6 bg-slate-50 border-t border-slate-200/60">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-xs font-black uppercase tracking-widest text-emerald-700 mb-2 block">
              Pertanyaan yang Sering Diajukan
            </span>
            <h2 className="text-3xl md:text-4xl font-display font-black text-slate-900">
              Informasi Umum Pesantren
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, idx) => (
              <div 
                key={idx}
                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  className="w-full p-5 text-left font-bold text-slate-900 flex items-center justify-between gap-4 hover:bg-slate-50/80 transition-colors"
                >
                  <span className="text-sm md:text-base">{faq.q}</span>
                  <ChevronDown 
                    size={18} 
                    className={`text-slate-400 transition-transform duration-200 flex-shrink-0 ${openFaq === idx ? 'rotate-180 text-emerald-600' : ''}`} 
                  />
                </button>
                <AnimatePresence>
                  {openFaq === idx && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="px-5 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed font-normal border-t border-slate-100 pt-3"
                    >
                      {faq.a}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <PublicFooter />
    </div>
  );
}
