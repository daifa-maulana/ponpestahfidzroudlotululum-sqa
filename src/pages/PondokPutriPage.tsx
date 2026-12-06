import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { 
  Heart, CheckCircle2, BookOpen, Clock, Shield, 
  MapPin, Phone, MessageCircle, ArrowRight, Building, Award, 
  Compass, ChevronRight, Check, Sparkles,
  Sun, Moon, Sunrise, Sunset, Flower2, Zap
} from 'lucide-react';

export default function PondokPutriPage() {
  const [activePhase, setActivePhase] = useState<'fajar' | 'dhuha' | 'ashar' | 'malam'>('fajar');

  useEffect(() => {
    document.title = "Pondok Tahfidz Putri | Roudlotul 'Ulum Parongpong Bandung Barat";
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

    setOrCreateMeta('name', 'description', "Pondok Pesantren Tahfidz Putri Roudlotul 'Ulum Parongpong Bandung Barat. Lingkungan asrama putri asri, terjaga, steril, dengan target mutqin 30 juz dan pembekalan adab muslimah.");
    setOrCreateMeta('name', 'geo.region', 'ID-JB');
    setOrCreateMeta('name', 'geo.placename', 'Cihanjuang, Parongpong, Kabupaten Bandung Barat, Jawa Barat');
    setOrCreateMeta('name', 'geo.position', '-6.8510244;107.5666892');
    setOrCreateMeta('name', 'ICBM', '-6.8510244, 107.5666892');
    setOrCreateMeta('property', 'og:title', "Pondok Tahfidz Putri Roudlotul 'Ulum Parongpong");
    setOrCreateMeta('property', 'og:description', "Asrama santriwati asri, steril 24 jam, target mutqin 30 juz dan kajian fiqih nisa di Parongpong Bandung Barat.");
    setOrCreateMeta('property', 'og:url', "https://ponpestahfidzroudlotululum.ponpes.id/pondok-putri");

    // Local SEO & Breadcrumb JSON-LD Structured Data
    const existingScript = document.getElementById('jsonld-putri');
    if (existingScript) existingScript.remove();
    const schemaScript = document.createElement('script');
    schemaScript.type = 'application/ld+json';
    schemaScript.id = 'jsonld-putri';
    schemaScript.text = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "EducationalOrganization",
          "@id": "https://ponpestahfidzroudlotululum.ponpes.id/pondok-putri#campus",
          "name": "Pondok Pesantren Tahfidz Putri Roudlotul 'Ulum",
          "description": "Kampus mukim santriwati tahfidz putri 30 juz privat dan asri di Parongpong Bandung Barat.",
          "url": "https://ponpestahfidzroudlotululum.ponpes.id/pondok-putri",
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
            { "@type": "ListItem", "position": 2, "name": "Pondok Santri Putri", "item": "https://ponpestahfidzroudlotululum.ponpes.id/pondok-putri" }
          ]
        }
      ]
    });
    document.head.appendChild(schemaScript);

    return () => {
      document.getElementById('jsonld-putri')?.remove();
    };
  }, []);

  const dailyPhases = {
    fajar: {
      label: 'Subuh & Ziyadah',
      time: '03.30 - 07.30 WIB',
      icon: Sunrise,
      badge: 'Fokus: Hafalan Murni',
      highlight: 'Setoran ayat baru di waktu fajar saat pikiran masih jernih dan suasana perbukitan Parongpong hening.',
      steps: [
        { time: '03.30 - 04.30', title: 'Qiyamul Lail & Munajat Sahur', desc: 'Bangun sepertiga malam, tahajud mandiri santriwati, dan pemanasan muraja\'ah mushaf.' },
        { time: '04.30 - 05.00', title: 'Sholat Subuh Berjamaah', desc: 'Sholat berjamaah fardhu di musholla asrama putri dipimpin ustadzah pembina.' },
        { time: '05.00 - 06.30', title: 'Halaqah Ziyadah Pagi', desc: 'Setoran hafalan baru perorangan (talaqqi) di hadapan ustadzah hafizhah 30 juz.' },
        { time: '06.30 - 07.30', title: 'Piket Asrama & Sarapan Bergizi', desc: 'Membersihkan kamar asrama secara mandiri, mandi, dan santap sarapan sehat.' },
      ]
    },
    dhuha: {
      label: 'Dhuha & Keputrian',
      time: '08.00 - 15.00 WIB',
      icon: Sun,
      badge: 'Fokus: Dirasah & Fiqih',
      highlight: 'Kajian kitab fiqih nisa\', tahsin bersanad, dan pembinaan karakter muslimah shalehah.',
      steps: [
        { time: '08.00 - 09.30', title: 'Tahsin Al-Qur\'an Yanbu\'a', desc: 'Memperbaiki makhorijul huruf dan sifat huruf dengan ketelitian tinggi standar Yanbu\'a.' },
        { time: '09.30 - 11.30', title: 'Kajian Fiqih Wanita & Akhlak', desc: 'Pendalaman kitab Fathul Qorib bab thaharah wanita, Risalatul Mahidh, dan adab santriwati.' },
        { time: '11.45 - 13.00', title: 'Sholat Dzuhur & Makan Siang', desc: 'Sholat berjamaah dilanjutkan makan siang higienis di ruang makan asrama putri.' },
        { time: '13.00 - 14.30', title: 'Qailulah (Istirahat Siang)', desc: 'Tidur siang sunnah untuk memulihkan kebugaran sebelum sesi muraja\'ah sore.' },
      ]
    },
    ashar: {
      label: 'Ashar & Muraja\'ah',
      time: '15.30 - 17.45 WIB',
      icon: Sunset,
      badge: 'Fokus: Pengokohan Hafalan',
      highlight: 'Mengulang hafalan yang telah disetor agar tertanam kuat di ingatan (mutqin bil-ghoib).',
      steps: [
        { time: '15.30 - 16.00', title: 'Sholat Ashar Berjamaah', desc: 'Sholat berjamaah fardhu dan pembacaan wirid ratib serta doa perlindungan.' },
        { time: '16.00 - 17.00', title: 'Halaqah Muraja\'ah Berpasangan', desc: 'Saling menyimak hafalan sesama santriwati untuk menguji kelancaran tanpa melihat mushaf.' },
        { time: '17.00 - 17.45', title: 'Tadabbur & Kebersihan Pribadi', desc: 'Menikmati udara sejuk asrama, merawat diri, mencuci pakaian, dan persiapan Maghrib.' },
      ]
    },
    malam: {
      label: 'Malam & Takrir',
      time: '18.00 - 22.00 WIB',
      icon: Moon,
      badge: 'Fokus: Penguncian Hafalan',
      highlight: 'Mengunci hafalan seharian sebelum beristirahat malam penuh kedamaian.',
      steps: [
        { time: '18.00 - 19.30', title: 'Sholat Maghrib & Takrir Santriwati', desc: 'Membaca Al-Qur\'an bil-ghoib bersama dalam suasana khusyuk hingga Isya.' },
        { time: '19.30 - 20.30', title: 'Sholat Isya & Makan Malam', desc: 'Sholat berjamaah dan makan malam bersama ustadzah dalam kehangatan ukhuwah.' },
        { time: '20.30 - 21.30', title: 'Evaluasi Harian & Muthala\'ah', desc: 'Pencatatan mutaba\'ah harian dan pengarahan nasihat oleh Ustadzah Mukim.' },
        { time: '22.00 - 03.30', title: 'Istirahat Malam (Lampu Padam)', desc: 'Tidur malam tertib untuk menjaga kesehatan fisik dan kesiapan qiyamul lail.' },
      ]
    }
  };

  const facilities = [
    {
      name: 'Asrama Putri Asri & Privat',
      category: 'Kawasan Terjaga',
      desc: 'Kompleks hunian asrama putri yang tenang, terlindung dari akses umum luar, sejuk, dan dilengkapi sirkulasi udara Parongpong yang segar.',
      image: '/uploads/galeri/1781411983510-5j8osy.jpeg',
      tag: 'Steril & Aman 100%'
    },
    {
      name: 'Musholla Khusus Santriwati',
      category: 'Pusat Ibadah',
      desc: 'Ruang ibadah bersih dan berkarpet nyaman tempat pelaksanaan sholat berjamaah 5 waktu, qiyamul lail, dan wirid ratib santriwati.',
      image: '/uploads/galeri/1784040568735-w7pnrz.jpg',
      tag: 'Khusus Santriwati'
    },
    {
      name: 'Ruang Halaqah Al-Qur\'an Nyaman',
      category: 'Sarana Belajar',
      desc: 'Halaqah indoor privat beralas busa empuk tempat interaksi talaqqi hafalan santriwati bersama para asatidzah hafizhah.',
      image: '/uploads/galeri/1784771654926-pvlyvs.png',
      tag: 'Bimbingan 1-on-1'
    },
    {
      name: 'Taman Santri & Area Terbuka',
      category: 'Kesehatan Mental',
      desc: 'Halaman asrama asri berhawa pegunungan untuk rehat santriwati, muraja\'ah di udara terbuka, dan rihlah ukhuwah santriwati.',
      image: '/uploads/galeri/1785846644400-kek71u.jpg',
      tag: 'Suasana Tenang & Damai'
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-pesantren-green selection:text-pesantren-dark overflow-x-hidden">
      <PublicNavbar />

      {/* 1. HERO SECTION: CLEAN, BRIGHT & SERENE */}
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
                <span>Kampus Santriwati Mukim Putri • Parongpong</span>
              </div>

              <h1 className="text-3xl sm:text-5xl md:text-6xl font-display font-black text-slate-900 leading-[1.08] tracking-tight mb-5">
                Membina Hafidzah 30 Juz &amp; <br />
                <span className="text-pesantren-dark">Calon Ibu Peradaban </span>
                <span className="text-emerald-700">yang Mulia.</span>
              </h1>

              <p className="text-slate-600 text-sm sm:text-base md:text-lg leading-relaxed mb-8 max-w-xl font-normal">
                Kompleks asrama putri yang asri, steril, dan terjaga ketat di kawasan sejuk Parongpong. Menghadirkan ketenangan optimal bagi santriwati untuk berinteraksi bersama Al-Qur&apos;an di bawah asuhan Ustadzah mukim 24 jam.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 mb-10">
                <a
                  href="https://wa.me/6281234567890?text=Assalamu%27alaikum,%20saya%20ingin%20konsultasi%20pendaftaran%20Pondok%20Tahfidz%20Putri"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3.5 rounded-full bg-pesantren-green hover:bg-[#b5db69] text-pesantren-dark font-black text-xs sm:text-sm flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-pesantren-green/25"
                >
                  <MessageCircle size={17} />
                  <span>Daftar PSB Santri Putri</span>
                </a>
                <a
                  href="#jadwal-putri"
                  className="px-6 py-3.5 rounded-full bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs sm:text-sm border border-slate-200 shadow-xs transition-all hover:scale-[1.02]"
                >
                  Lihat Keseharian Santriwati ↓
                </a>
              </div>

              {/* Live Status Indicators */}
              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-200 max-w-lg">
                <div>
                  <p className="text-2xl sm:text-3xl font-display font-black text-slate-900">21+</p>
                  <p className="text-slate-500 text-xs font-medium mt-0.5">Santriwati Mukim</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-display font-black text-emerald-700">30 Juz</p>
                  <p className="text-slate-500 text-xs font-medium mt-0.5">Metode Yanbu&apos;a</p>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-display font-black text-slate-900">Steril</p>
                  <p className="text-slate-500 text-xs font-medium mt-0.5">Privasi Terjaga 24 Jam</p>
                </div>
              </div>
            </div>

            {/* Right Column: Visualizer HUD Card */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-3xl overflow-hidden border border-slate-200 shadow-xl bg-white group">
                <img
                  src="/uploads/galeri/1781411983510-5j8osy.jpeg"
                  alt="Halaqah Qur'an Santriwati di Parongpong"
                  className="w-full aspect-[4/5] object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

                {/* Floating Clean Badges */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
                  <span className="px-3.5 py-1 rounded-full bg-white/95 backdrop-blur-md border border-slate-200 text-slate-900 text-[11px] font-bold shadow-sm">
                    🌸 Asrama Khusus Terisolasi
                  </span>
                  <span className="px-3.5 py-1 rounded-full bg-pesantren-green text-pesantren-dark text-[11px] font-black uppercase tracking-wider shadow-sm">
                    Ustadzah Mukim
                  </span>
                </div>

                <div className="absolute bottom-5 left-5 right-5 space-y-2.5">
                  <div className="p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-lg">
                    <p className="text-xs font-bold text-pesantren-dark mb-0.5 flex items-center gap-1.5">
                      <Heart size={14} className="text-emerald-600" />
                      Asuhan Keibuan Penuh Kehangatan
                    </p>
                    <p className="text-xs text-slate-600 font-medium">
                      Didampingi ustadzah hafizhah siang dan malam, menjaga adab, kesehatan, dan ketenangan ruhiyah santriwati.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CREATIVE BENTO GRID: 4 PILAR PEMBINAAN SANTRIWATI */}
      <section className="py-20 px-4 sm:px-6 md:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-2 block">
            Karakteristik Pembinaan Putri
          </span>
          <h2 className="text-3xl sm:text-4xl font-display font-black text-slate-900 tracking-tight">
            Fondasi Keanggunan &amp; Mutqin Santriwati
          </h2>
          <p className="text-slate-600 text-sm mt-2 font-normal">
            Memadukan hafalan Al-Qur&apos;an mutqin dengan adab luhur, fiqih wanita, dan kepribadian muslimah sejati.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Tahfidz Mutqin 30 Juz Bersanad (Spans 2 cols) */}
          <div className="md:col-span-2 p-8 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover-lift hover-glow-green transition-all flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-pesantren-green/10 rounded-full blur-2xl pointer-events-none" />
            <div>
              <div className="w-12 h-12 rounded-2xl bg-pesantren-green/20 text-pesantren-dark flex items-center justify-center mb-6 icon-bounce">
                <BookOpen size={24} />
              </div>
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700 block mb-1">
                Bimbingan Talaqqi Satu per Satu
              </span>
              <h3 className="text-2xl font-display font-black text-slate-900 mb-3">
                Tahfidz 30 Juz Bersanad dengan Tasmi&apos; Bil-Ghoib
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed mb-6 max-w-xl font-normal">
                Ustadzah hafizhah membimbing langsung makhraj dan tajwid secara telaten. Santriwati menyetor hafalan baru di pagi hari dan mengulang kelancaran di sore dan malam hari hingga siap tasmi&apos; akbar 30 juz.
              </p>
            </div>

            {/* Stages */}
            <div className="grid grid-cols-3 gap-3 pt-5 border-t border-slate-100 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover-lift-sm">
                <span className="text-emerald-700 font-black block mb-1">Tahap 1</span>
                <p className="text-slate-700 font-medium">Tahsin &amp; Yanbu&apos;a</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover-lift-sm">
                <span className="text-amber-600 font-black block mb-1">Tahap 2</span>
                <p className="text-slate-700 font-medium">Ziyadah Bersanad</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover-lift-sm">
                <span className="text-sky-600 font-black block mb-1">Tahap 3</span>
                <p className="text-slate-700 font-medium">Tasmi&apos; 30 Juz</p>
              </div>
            </div>
          </div>

          {/* Card 2: Fiqih Nisa & Adab Muslimah */}
          <div className="p-8 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover-lift hover-glow-yellow transition-all flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-pesantren-yellow/30 text-amber-900 flex items-center justify-center mb-6 icon-bounce">
                <Flower2 size={24} />
              </div>
              <span className="text-[11px] font-black uppercase tracking-wider text-amber-600 block mb-1">
                Kajian Rutin Keputrian
              </span>
              <h3 className="text-xl font-display font-black text-slate-900 mb-2">
                Dirasah Fiqih Nisa&apos; &amp; Akhlak
              </h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-normal">
                Pembekalan syariah khusus muslimah: fiqih thaharah, hukum haidh/istihadhah, tata cara ibadah sunnah, serta adab pergaulan islami.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-600 font-medium">
              <CheckCircle2 size={16} className="text-emerald-600" />
              <span>Mencetak Muslimah Berilmu Amaliyah</span>
            </div>
          </div>

          {/* Card 3: Kehidupan Bersahaja Bebas Gadget */}
          <div className="p-8 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover-lift hover-glow-blue transition-all flex flex-col justify-between group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-800 flex items-center justify-center mb-6 icon-bounce">
                <Shield size={24} />
              </div>
              <span className="text-[11px] font-black uppercase tracking-wider text-sky-700 block mb-1">
                Fokus &amp; Tenang
              </span>
              <h3 className="text-xl font-display font-black text-slate-900 mb-2">
                Zona Bebas Gadget &amp; Asri
              </h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-normal">
                Menjauhkan santriwati dari paparan media sosial negatif. Menumbuhkan persaudaraan hangat sesama santriwati dan kecintaan mendalam pada mushaf.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-600 font-medium">
              <CheckCircle2 size={16} className="text-emerald-600" />
              <span>Hati Khusyuk &amp; Pikiran Jernih</span>
            </div>
          </div>

          {/* Card 4: Kemandirian Hidup & Seni Kerumahtanggaan (Spans 2 cols) */}
          <div className="md:col-span-2 p-8 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover-lift hover-glow-green transition-all flex flex-col justify-between relative overflow-hidden group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-pesantren-green/20 text-pesantren-dark flex items-center justify-center mb-6 icon-bounce">
                <Heart size={24} />
              </div>
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700 block mb-1">
                Kemandirian &amp; Adab Luhur
              </span>
              <h3 className="text-2xl font-display font-black text-slate-900 mb-3">
                Kemandirian Santriwati &amp; Asuhan Penuh Kasih
              </h3>
              <p className="text-slate-600 text-sm leading-relaxed mb-4 max-w-xl font-normal">
                Santriwati dilatih merawat kerapian kamar, menjaga higienitas diri, tata krama makan bersama, serta saling tolong-menolong laksana saudari kandung di bawah arahan Ustadzah mukim.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-100 text-xs">
              <span className="px-3 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-700 font-medium hover-lift-sm">
                ✓ Bimbingan Emosional &amp; Spiritual
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-700 font-medium hover-lift-sm">
                ✓ Pendampingan Ustadzah Mukim 24 Jam
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-700 font-medium hover-lift-sm">
                ✓ Laporan Perkembangan Hafalan ke Wali
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE 24-HOUR JOURNEY: "SEHARI BERSAMA SANTRIWATI" */}
      <section id="jadwal-putri" className="py-20 px-4 sm:px-6 md:px-8 bg-slate-100/70 border-y border-slate-200/80">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-2 block">
              Ritme Ibadah &amp; Pembiasaan Mulia
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-black text-slate-900 tracking-tight">
              24 Jam Keseharian Santriwati Putri
            </h2>
            <p className="text-slate-600 text-sm mt-2 font-normal">
              Pilih fase waktu di bawah ini untuk melihat runtutan ibadah, setoran hafalan, dan kajian keputrian harian.
            </p>
          </div>

          {/* Tab Switcher */}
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

          {/* Active Phase Card */}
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

            {/* Timeline */}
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

      {/* 4. VIRTUAL CAMPUS SHOWCASE: FASILITAS ASRAMA PUTRI */}
      <section className="py-20 px-4 sm:px-6 md:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 mb-2 block">
              Privat, Steril &amp; Nyaman
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-black text-slate-900 tracking-tight">
              Fasilitas Kompleks Kampus Putri
            </h2>
          </div>
          <p className="text-slate-600 text-xs sm:text-sm max-w-md font-normal">
            Dirancang secara khusus dengan pagar pembatas tertutup, menjamin ketenangan ibadah dan privasi penuh santriwati.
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
              <Zap size={13} /> Pendaftaran Santriwati Baru 2026/2027 Dibuka
            </span>
            <h3 className="text-2xl sm:text-4xl font-display font-black text-white mb-4">
              Wujudkan Impian Memiliki Putri Shalihah Penghafal Al-Qur&apos;an
            </h3>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed mb-8 font-normal">
              Kapasitas asrama santriwati terbatas guna memastikan pendampingan intensif satu per satu oleh dewan asatidzah hafizhah. Silakan jadwalkan kunjungan silaturahmi bersama kami.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3.5">
              <a
                href="https://wa.me/6281234567890?text=Assalamu%27alaikum,%20saya%20ingin%20konsultasi%20PSB%20Pondok%20Tahfidz%20Putri"
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 rounded-full bg-pesantren-green hover:bg-[#b5db69] text-pesantren-dark font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-pesantren-green/25 transition-all interactive-pill"
              >
                <MessageCircle size={16} />
                <span>Konsultasi Panitia PSB Putri</span>
              </a>
              <Link
                to="/pondok-putra"
                className="px-6 py-3.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm border border-white/20 transition-all interactive-pill"
              >
                Lihat Kampus Putra →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
