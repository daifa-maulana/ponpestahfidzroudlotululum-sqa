import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { 
  Users, CheckCircle2, BookOpen, Clock, Shield, 
  MapPin, Phone, MessageCircle, ArrowRight, Building, Award, 
  Compass, ChevronRight, Check, Heart, Wallet, Sparkles,
  Sun, Moon, Sunrise, Sunset, FileText, ArrowUpRight, Zap
} from 'lucide-react';

export default function PondokPutraPage() {
  const [activePhase, setActivePhase] = useState<'fajar' | 'diniyah' | 'ashar' | 'malam'>('fajar');

  useEffect(() => {
    document.title = "Pondok Tahfidz Putra | Roudlotul 'Ulum Parongpong Bandung Barat";
    window.scrollTo(0, 0);

    const setOrCreateMeta = (attr: string, key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    setOrCreateMeta('name', 'description', "Pondok Pesantren Tahfidz Putra Roudlotul 'Ulum Parongpong Bandung Barat. Pembinaan santri mandiri, disiplin sholat 5 waktu berjamaah di masjid, dan target mutqin 30 juz bersanad.");
    setOrCreateMeta('name', 'geo.region', 'ID-JB');
    setOrCreateMeta('name', 'geo.placename', 'Cihanjuang, Parongpong, Kabupaten Bandung Barat, Jawa Barat');
    setOrCreateMeta('name', 'geo.position', '-6.8510244;107.5666892');
    setOrCreateMeta('name', 'ICBM', '-6.8510244, 107.5666892');
    setOrCreateMeta('property', 'og:title', "Pondok Tahfidz Putra Roudlotul 'Ulum Parongpong");
    setOrCreateMeta('property', 'og:description', "Pembinaan santri mukim mandiri, sholat 5 waktu di masjid, dan tahfidz mutqin 30 juz di Parongpong Bandung Barat.");
    setOrCreateMeta('property', 'og:url', "https://ponpestahfidzroudlotululum.ponpes.id/pondok-putra");

    // Local SEO & Breadcrumb JSON-LD Structured Data
    const existingScript = document.getElementById('jsonld-putra');
    if (existingScript) existingScript.remove();
    const schemaScript = document.createElement('script');
    schemaScript.type = 'application/ld+json';
    schemaScript.id = 'jsonld-putra';
    schemaScript.text = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "EducationalOrganization",
          "@id": "https://ponpestahfidzroudlotululum.ponpes.id/pondok-putra#campus",
          "name": "Pondok Pesantren Tahfidz Putra Roudlotul 'Ulum",
          "description": "Kampus mukim santri tahfidz putra 30 juz berkarakter salaf di Parongpong Bandung Barat.",
          "url": "https://ponpestahfidzroudlotululum.ponpes.id/pondok-putra",
          "telephone": "+6281222334455",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": "SD Roudlotul ulum, Kp, Jl. Cisasawi, RT.01/RW.06, Cihanjuang",
            "addressLocality": "Kec. Parongpong, Kabupaten Bandung Barat",
            "addressRegion": "Jawa Barat",
            "postalCode": "40559",
            "addressCountry": "ID"
          },
          "geo": {
            "@type": "GeoCoordinates",
            "latitude": -6.8510244,
            "longitude": 107.5666892
          }
        },
        {
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Beranda", "item": "https://ponpestahfidzroudlotululum.ponpes.id/" },
            { "@type": "ListItem", "position": 2, "name": "Pondok Santri Putra", "item": "https://ponpestahfidzroudlotululum.ponpes.id/pondok-putra" }
          ]
        }
      ]
    });
    document.head.appendChild(schemaScript);

    return () => {
      document.getElementById('jsonld-putra')?.remove();
    };
  }, []);

  const dailyPhases = {
    fajar: {
      label: 'Fajar & Subuh',
      time: '03.30 - 07.30 WIB',
      icon: Sunrise,
      badge: 'Fokus: Ziyadah Baru',
      highlight: 'Setoran hafalan baru langsung di hadapan Asatidz pembina setelah Qiyamul Lail dan Sholat Subuh berjamaah.',
      steps: [
        { time: '03.30 - 04.30', title: 'Qiyamul Lail & Doa Sahur', desc: 'Bangun sepertiga malam, tahajud mandiri, istighfar, dan pemanasan muraja\'ah.' },
        { time: '04.30 - 05.00', title: 'Sholat Subuh Berjamaah di Masjid', desc: 'Wajib sholat berjamaah di Masjid Jami\' Ubaydillah dengan wirid dan doa ma\'tsurat.' },
        { time: '05.00 - 06.30', title: 'Halaqah Ziyadah Pagi', desc: 'Setoran hafalan ayat baru (minimal 1 halaman/hari) dengan bimbingan makhroj ketat.' },
        { time: '06.30 - 07.30', title: 'Piket Mandiri & Sarapan Gizi', desc: 'Membersihkan kamar asrama secara mandiri, mandi, dan sarapan bersama santri.' },
      ]
    },
    diniyah: {
      label: 'Diniyah & Siang',
      time: '08.00 - 15.00 WIB',
      icon: Sun,
      badge: 'Fokus: Dirasah Salaf',
      highlight: 'Penguatan khazanah keilmuan Islam melalui kajian kitab kuning salafus shalih dan adab penuntut ilmu.',
      steps: [
        { time: '08.00 - 09.30', title: 'Kelas Tahsin Yanbu\'a & Tajwid', desc: 'Pendalaman fashahah lafazh, sifatul huruf, dan hukum tajwid bersanad.' },
        { time: '09.30 - 11.30', title: 'Madrasah Diniyah (Fiqih & Nahwu)', desc: 'Kajian Kitab Fiqih Safinatun Najah, Fathul Qorib, dan dasar Nahwu Shorof.' },
        { time: '11.45 - 13.00', title: 'Sholat Dzuhur & Makan Siang', desc: 'Sholat berjamaah di masjid dilanjutkan makan siang higienis di ruang makan.' },
        { time: '13.00 - 14.30', title: 'Qailulah (Tidur Siang Sunnah)', desc: 'Istirahat siang tertib untuk menyegarkan stamina fisik dan kejernihan memori.' },
      ]
    },
    ashar: {
      label: 'Sore & Kebugaran',
      time: '15.30 - 17.45 WIB',
      icon: Sunset,
      badge: 'Fokus: Muraja\'ah & Sunnah',
      highlight: 'Mengulang hafalan yang telah disetor serta menjaga kebugaran jasmani melalui olahraga sunnah.',
      steps: [
        { time: '15.30 - 16.00', title: 'Sholat Ashar Berjamaah', desc: 'Sholat berjamaah fardhu di masjid dan pembacaan wirid ratib al-haddad.' },
        { time: '16.00 - 17.00', title: 'Halaqah Muraja\'ah Berpasangan', desc: 'Saling menyimak hafalan antar teman se-halaqah untuk memperkokoh ingatan mutqin.' },
        { time: '17.00 - 17.45', title: 'Olahraga Sunnah & Waktu Mandiri', desc: 'Futsal santri, latihan memanah di area terbuka, mencuci pakaian, dan persiapan Maghrib.' },
      ]
    },
    malam: {
      label: 'Malam & Takrir',
      time: '18.00 - 22.00 WIB',
      icon: Moon,
      badge: 'Fokus: Takrir Bil-Ghoib',
      highlight: 'Mengunci hafalan harian sebelum tidur dengan pengulangan intensif dan muthala\'ah kitab.',
      steps: [
        { time: '18.00 - 19.30', title: 'Sholat Maghrib & Takrir Mandiri', desc: 'Membaca Al-Qur\'an bil-ghoib secara khusyuk menjelang masuknya waktu Isya.' },
        { time: '19.30 - 20.30', title: 'Sholat Isya & Makan Malam Berjamaah', desc: 'Sholat Isya berjamaah di masjid dan makan malam hangat penuh kekeluargaan.' },
        { time: '20.30 - 21.30', title: 'Muthala\'ah Kitab & Adab Ta\'lim', desc: 'Kajian Kitab Ta\'limul Muta\'allim bimbingan langsung ustadz mukim.' },
        { time: '22.00 - 03.30', title: 'Istirahat Malam (Lampu Padam)', desc: 'Tidur tertib demi regenerasi energi untuk Qiyamul Lail esok hari.' },
      ]
    }
  };

  const facilities = [
    {
      name: "Masjid Jami' Ubaydillah",
      category: 'Pusat Ibadah',
      desc: 'Masjid utama berlantai dua tempat sholat 5 waktu wajib berjamaah, wirid harian, tasmi\' akbar 30 juz, dan kajian kitab salaf.',
      image: '/uploads/galeri/1784040568735-w7pnrz.jpg',
      tag: 'Kapasitas 300+ Jamaah'
    },
    {
      name: 'Asrama Putra Sejuk & Mandiri',
      category: 'Hunian Mukim',
      desc: 'Kamar representatif dengan sirkulasi udara alami Parongpong yang sejuk, ranjang bertingkat kokoh, lemari pribadi, dan rak mushaf.',
      image: '/uploads/galeri/1784040324518-5ifctr.jpg',
      tag: 'Kamar Bersih & Teratur'
    },
    {
      name: 'Ruang Halaqah Al-Qur\'an',
      category: 'Sarana Belajar',
      desc: 'Ruang interaksi Al-Qur\'an berkarpet empuk yang didesain khusus agar halaqah tahfidz berlangsung fokus, hening, dan kondusif.',
      image: '/uploads/galeri/1784771654926-pvlyvs.png',
      tag: '6 Kelompok Halaqah'
    },
    {
      name: 'Area Olahraga & Rihlah Sunnah',
      category: 'Kebugaran Jasmani',
      desc: 'Lapangan serbaguna untuk olahraga futsal santri, arena panahan sunnah, dan ruang terbuka untuk tadabbur alam perbukitan Cihanjuang.',
      image: '/uploads/galeri/1785846644400-kek71u.jpg',
      tag: 'Outdoor & Asri'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-pesantren-green selection:text-pesantren-dark overflow-x-hidden">
      <PublicNavbar />

      {/* 1. HERO SECTION: CLEAN, BRIGHT & PRESTIGIOUS */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 md:px-8 overflow-hidden bg-gradient-to-b from-emerald-50/40 via-white to-slate-50 border-b border-slate-200/60">
        {/* Soft Ambient Radiance */}
        <div className="absolute -top-24 -left-20 w-[500px] h-[500px] bg-pesantren-green/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/2 -right-24 w-[450px] h-[450px] bg-pesantren-yellow/15 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto w-full relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Headline & Action */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-pesantren-green/20 border border-pesantren-green/35 text-pesantren-dark text-xs font-bold uppercase tracking-wider mb-6 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                <span>Kampus Santri Mukim Putra • Parongpong</span>
              </div>

              <h1 className="text-3xl sm:text-5xl md:text-6xl font-display font-black text-slate-900 leading-[1.08] tracking-tight mb-5">
                Menempa Generasi Rabbani: <br />
                <span className="text-pesantren-dark">Tangguh, Mandiri, &amp; </span>
                <span className="text-emerald-700">Mutqin 30 Juz.</span>
              </h1>

              <p className="text-slate-600 text-sm sm:text-base md:text-lg leading-relaxed mb-8 max-w-xl font-normal">
                Pendidikan berasrama berkarakter salaf di kawasan sejuk Cihanjuang. Wajib sholat 5 waktu berjamaah di masjid jami&apos;, 4x halaqah intensif harian, dan asuhan asatidz mukim 24 jam.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 mb-10">
                <a
                  href="https://wa.me/6281234567890?text=Assalamu%27alaikum,%20saya%20ingin%20konsultasi%20pendaftaran%20Pondok%20Tahfidz%20Putra"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3.5 rounded-full bg-pesantren-green hover:bg-[#b5db69] text-pesantren-dark font-black text-xs sm:text-sm flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-pesantren-green/25"
                >
                  <MessageCircle size={17} />
                  <span>Daftar PSB Santri Putra</span>
                </a>
                <a
                  href="#jadwal-santri"
                  className="px-6 py-3.5 rounded-full bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs sm:text-sm border border-slate-200 shadow-xs transition-all hover:scale-[1.02]"
                >
                  Lihat Keseharian Santri ↓
                </a>
              </div>

              {/* Live Status Indicators */}
              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-200 max-w-lg">
                <div>
                  <p className="text-2xl sm:text-3xl font-display font-black text-slate-900">34+</p>
                  <p className="text-slate-500 text-xs font-medium mt-0.5">Santri Mukim Aktif</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-display font-black text-emerald-700">30 Juz</p>
                  <p className="text-slate-500 text-xs font-medium mt-0.5">Metode Yanbu&apos;a</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-display font-black text-slate-900">24 Jam</p>
                  <p className="text-slate-500 text-xs font-medium mt-0.5">Asatidz Mukim</p>
                </div>
              </div>
            </div>

            {/* Right Column: Visualizer HUD Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden border border-slate-200 shadow-xl bg-white group">
                <img
                  src="/uploads/galeri/1784040568735-w7pnrz.jpg"
                  alt="Suasana Santri Putra di Cihanjuang"
                  className="w-full aspect-[4/5] object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

                {/* Floating Clean Badges */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                  <span className="px-3.5 py-1 rounded-full bg-white/95 backdrop-blur-md border border-slate-200 text-slate-900 text-[11px] font-bold shadow-sm">
                    🕌 Masjid Jami&apos; Ubaydillah
                  </span>
                  <span className="px-3.5 py-1 rounded-full bg-pesantren-green text-pesantren-dark text-[11px] font-black uppercase tracking-wider shadow-sm">
                    Mukim 100%
                  </span>
                </div>

                <div className="absolute bottom-5 left-5 right-5 space-y-2.5">
                  <div className="p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-lg">
                    <p className="text-xs font-bold text-pesantren-dark mb-0.5 flex items-center gap-1.5">
                      <CheckCircle2 size={14} className="text-emerald-600" />
                      Disiplin Sholat Jamaah &amp; Adab Mandiri
                    </p>
                    <p className="text-xs text-slate-600 font-medium">
                      Wajib 5 waktu di masjid, zikir ratib harian, dan takrir hafalan berpasangan setiap malam.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CREATIVE BENTO GRID: 4 PILAR KEPEMIMPINAN SANTRI PUTRA */}
      <section className="py-20 px-4 sm:px-6 md:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-2 block">
            Karakteristik Pembinaan Putra
          </span>
          <h2 className="text-3xl sm:text-4xl font-display font-black text-slate-900 tracking-tight">
            Fondasi Kepribadian Pemuda Muslim
          </h2>
          <p className="text-slate-600 text-sm mt-2 font-normal">
            Bukan sekadar menghafal lafazh, namun membangun mental tangguh, mandiri, dan beradab salaf.
          </p>
        </div>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Tahfidz Mutqin Bersanad (Spans 2 columns) */}
          <div className="md:col-span-2 p-8 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover-lift hover-glow-green transition-all flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-pesantren-green/10 rounded-full blur-2xl pointer-events-none" />
            <div>
              <div className="w-12 h-12 rounded-2xl bg-pesantren-green/20 text-pesantren-dark flex items-center justify-center mb-6 icon-bounce">
                <BookOpen size={24} />
              </div>
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700 block mb-1">
                Kurikulum Berjenjang Yanbu&apos;a
              </span>
              <h3 className="text-2xl font-display font-black text-slate-900 mb-3">
                Tahfidz 30 Juz Bersanad dengan Tasmi&apos; Akbar
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed mb-6 max-w-xl font-normal">
                Dimulai dari perbaikan makharijul huruf metode Yanbu&apos;a, penguatan kelancaran Bin-Nadzhor 30 juz, hingga setoran Bil-Ghoib intensif yang diuji secara tasmi&apos; bil-ghoib berkala di hadapan dewan asatidz.
              </p>
            </div>

            {/* Visual Progress Steps */}
            <div className="grid grid-cols-3 gap-3 pt-5 border-t border-slate-100 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover-lift-sm">
                <span className="text-emerald-700 font-black block mb-1">Tingkat 1</span>
                <p className="text-slate-700 font-medium">Yanbu&apos;a &amp; Makhroj</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover-lift-sm">
                <span className="text-amber-600 font-black block mb-1">Tingkat 2</span>
                <p className="text-slate-700 font-medium">Bin-Nadzhor 30 Juz</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover-lift-sm">
                <span className="text-sky-600 font-black block mb-1">Tingkat 3</span>
                <p className="text-slate-700 font-medium">Bil-Ghoib Mutqin</p>
              </div>
            </div>
          </div>

          {/* Card 2: Kemandirian Asrama Tanpa Gadget */}
          <div className="p-8 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover-lift hover-glow-yellow transition-all flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-pesantren-yellow/30 text-amber-900 flex items-center justify-center mb-6 icon-bounce">
                <Shield size={24} />
              </div>
              <span className="text-[11px] font-black uppercase tracking-wider text-amber-600 block mb-1">
                Adab &amp; Karakter Mandiri
              </span>
              <h3 className="text-xl font-display font-black text-slate-900 mb-2">
                Bebas Gadget &amp; Asrama Mandiri
              </h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-normal">
                Santri putra dibina mencuci pakaian sendiri, menjaga kebersihan kamar, merapikan ranjang, dan hidup bersahaja tanpa distraksi smartphone.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-600 font-medium">
              <CheckCircle2 size={16} className="text-emerald-600" />
              <span>Fokus Hafalan 100% Maksimal</span>
            </div>
          </div>

          {/* Card 3: Uang Jajan Digital Transparan */}
          <div className="p-8 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover-lift hover-glow-blue transition-all flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-800 flex items-center justify-center mb-6 icon-bounce">
                <Wallet size={24} />
              </div>
              <span className="text-[11px] font-black uppercase tracking-wider text-sky-700 block mb-1">
                Khusus Santri Putra
              </span>
              <h3 className="text-xl font-display font-black text-slate-900 mb-2">
                Uang Jajan Digital SantriRU
              </h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-normal">
                Sistem dompet saku santri non-tunai yang aman. Setiap transaksi jajan di kantin tercatat rapi dan dapat dipantau langsung oleh wali santri secara real-time.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-600 font-medium">
              <CheckCircle2 size={16} className="text-emerald-600" />
              <span>Transparan &amp; Mencegah Kehilangan</span>
            </div>
          </div>

          {/* Card 4: Sholat 5 Waktu & Diniyah Salaf (Spans 2 columns) */}
          <div className="md:col-span-2 p-8 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover-lift hover-glow-green transition-all flex flex-col justify-between relative overflow-hidden group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-pesantren-green/20 text-pesantren-dark flex items-center justify-center mb-6 icon-bounce">
                <Building size={24} />
              </div>
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700 block mb-1">
                Ibadah &amp; Pembiasaan Rutin
              </span>
              <h3 className="text-2xl font-display font-black text-slate-900 mb-3">
                Sholat 5 Waktu di Masjid &amp; Kajian Diniyah Salaf
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed mb-4 max-w-xl font-normal">
                Santri putra wajib sholat fardhu berjamaah di masjid jami&apos;, dirangkai dengan zikir ratib, qiyamul lail, serta kajian kitab kuning (Fiqih Ibadah, Nahwu Shorof, dan Ta&apos;limul Muta&apos;allim).
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-100 text-xs">
              <span className="px-3 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-700 font-medium hover-lift-sm">
                ✓ Presensi Sholat Berjamaah
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-700 font-medium hover-lift-sm">
                ✓ Ratib Al-Haddad Harian
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-700 font-medium hover-lift-sm">
                ✓ Olahraga Sunnah Memanah &amp; Futsal
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE 24-HOUR JOURNEY: "SEHARI BERSAMA SANTRI PUTRA" */}
      <section id="jadwal-santri" className="py-20 px-4 sm:px-6 md:px-8 bg-slate-100/70 border-y border-slate-200/80">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-2 block">
              Kedisiplinan &amp; Keberkahan Waktu
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-black text-slate-900 tracking-tight">
              24 Jam Keseharian Santri Mukim Putra
            </h2>
            <p className="text-slate-600 text-sm mt-2 font-normal">
              Pilih fase waktu di bawah ini untuk melihat jadwal runtutan ibadah dan belajar harian santri.
            </p>
          </div>

          {/* Interactive Phase Tab Switcher */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-1.5 rounded-2xl bg-white border border-slate-200 shadow-xs mb-8 max-w-2xl mx-auto">
            {(Object.keys(dailyPhases) as Array<keyof typeof dailyPhases>).map((key) => {
              const phase = dailyPhases[key];
              const Icon = phase.icon;
              const isActive = activePhase === key;
              return (
                <button
                  key={key}
                  onClick={() => setActivePhase(key)}
                  className={`p-3 rounded-xl text-xs font-bold transition-all flex flex-col items-center gap-1.5 cursor-pointer interactive-pill ${
                    isActive
                      ? 'bg-pesantren-green text-pesantren-dark shadow-sm scale-[1.02] font-black'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-bold'
                  }`}
                >
                  <Icon size={16} />
                  <span>{phase.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Phase Display Card */}
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm animate-in fade-in duration-300 hover-lift">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-3 mb-6">
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-pesantren-dark bg-pesantren-green/20 px-3 py-1 rounded-full inline-block mb-2">
                  {dailyPhases[activePhase].badge}
                </span>
                <h3 className="text-xl sm:text-2xl font-display font-black text-slate-900">
                  Fase {dailyPhases[activePhase].label}
                </h3>
              </div>
              <div className="px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700 font-mono text-xs w-fit font-bold">
                {dailyPhases[activePhase].time}
              </div>
            </div>

            <p className="text-slate-700 text-sm leading-relaxed mb-6 font-medium italic">
              &ldquo;{dailyPhases[activePhase].highlight}&rdquo;
            </p>

            {/* Phase Step Timeline */}
            <div className="space-y-3">
              {dailyPhases[activePhase].steps.map((st, i) => (
                <div
                  key={i}
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover-lift-sm hover:bg-emerald-50/40 hover:border-pesantren-green/40 transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-3.5">
                    <span className="w-8 h-8 rounded-xl bg-pesantren-green/20 text-pesantren-dark font-black text-xs flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
                      0{i + 1}
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{st.title}</h4>
                      <p className="text-xs text-slate-500 mt-0.5 font-normal">{st.desc}</p>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold text-pesantren-dark bg-pesantren-green/20 px-3 py-1 rounded-full shrink-0 w-fit">
                    {st.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. VIRTUAL CAMPUS SHOWCASE: FASILITAS ASRAMA PUTRA */}
      <section className="py-20 px-4 sm:px-6 md:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-2 block">
              Sarana Ibadah &amp; Belajar
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-black text-slate-900 tracking-tight">
              Fasilitas Kompleks Kampus Putra
            </h2>
          </div>
          <p className="text-slate-600 text-xs sm:text-sm max-w-md font-normal">
            Berlokasi di kawasan asri Cihanjuang, Parongpong. Dirancang mendukung ketenangan hafalan Al-Qur&apos;an dan kesehatan santri.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {facilities.map((fac, idx) => (
            <div
              key={idx}
              className="rounded-3xl bg-white border border-slate-200/90 shadow-xs overflow-hidden group hover-lift hover-glow-green transition-all flex flex-col justify-between"
            >
              <div className="aspect-[16/10] overflow-hidden relative">
                <img
                  src={fac.image}
                  alt={fac.name}
                  className="w-full h-full object-cover image-zoom"
                  loading="lazy"
                />
                <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/90 backdrop-blur-md text-[10px] font-bold text-slate-900 border border-slate-200 shadow-xs">
                  {fac.category}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="text-base font-bold text-slate-900 mb-1.5">{fac.name}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-normal">{fac.desc}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] font-bold text-pesantren-dark bg-pesantren-green/20 px-2.5 py-1 rounded-md w-fit">
                  {fac.tag}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. PSB ADMISSION CTA BANNER */}
      <section className="py-20 px-4 sm:px-6 md:px-8 max-w-5xl mx-auto">
        <div className="p-8 sm:p-14 rounded-3xl bg-gradient-to-br from-pesantren-dark to-[#243d1a] border border-pesantren-green/30 text-center relative overflow-hidden shadow-2xl hover-lift">
          <div className="relative z-10 max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-pesantren-yellow/20 text-pesantren-yellow text-xs font-bold uppercase tracking-wider mb-5 border border-pesantren-yellow/30">
              <Zap size={13} /> Pendaftaran Santri Baru 2026/2027 Dibuka
            </span>
            <h3 className="text-2xl sm:text-4xl font-display font-black text-white mb-4">
              Siap Menitipkan Ananda Menjadi Penghafal Al-Qur&apos;an Tangguh?
            </h3>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed mb-8 font-normal">
              Kuota asrama santri putra terbatas untuk menjaga intensitas bimbingan satu per satu. Hubungi panitia PSB untuk jadwal survei lokasi dan tes kemampuan membaca Al-Qur&apos;an.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <a
                href="https://wa.me/6281234567890?text=Assalamu%27alaikum,%20saya%20ingin%20konsultasi%20PSB%20Pondok%20Tahfidz%20Putra"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 rounded-full bg-pesantren-green hover:bg-[#b5db69] text-pesantren-dark font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-pesantren-green/25 transition-all interactive-pill"
              >
                <MessageCircle size={16} />
                <span>Konsultasi Panitia PSB Putra</span>
              </a>
              <Link
                to="/pondok-putri"
                className="px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm border border-white/20 transition-all interactive-pill"
              >
                Lihat Kampus Putri →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
