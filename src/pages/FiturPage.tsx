import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  Users, 
  Sparkles, 
  GraduationCap, 
  ClipboardCheck, 
  Building, 
  CheckCircle2, 
  Utensils, 
  Bed, 
  ShieldCheck, 
  ArrowRight,
  Heart,
  ChevronRight,
  Clock,
  Layers,
  Award
} from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { CAMPUS_FULL_NAME, CAMPUS_SUBTITLE } from '../constants/campus';

export default function FiturPage() {
  const [activeTab, setActiveTab] = useState<'putra' | 'putri'>('putra');

  const kurikulumList = [
    { title: 'Tajwid & Makhroj', kitab: "Kitab Al-Jazariyyah & Yanbu'a", desc: 'Pemantapan kaidah makharijul huruf, sifat huruf, ahkamul mad wal qasr.' },
    { title: 'Gramatika Bahasa Arab', kitab: 'Kitab Al-Ajurumiyyah & Al-Amtsilah', desc: 'Penguasaan dasar kaidah nahwu shorof untuk memahami kalam ilahi.' },
    { title: 'Fiqih Ibadah', kitab: 'Kitab Safinatun Najah & Mabadiul Fiqh', desc: 'Tuntunan thaharah, sholat berjamaah, puasa, dan fiqih keseharian santri.' },
    { title: 'Akhlak & Adab Santri', kitab: 'Kitab Taisirul Khalaq & Adabul Alim', desc: 'Penanaman adab kepada guru, orang tua, sesama santri, dan kemuliaan Al-Qur\'an.' },
  ];

  const putraFacilities = [
    { icon: Building, title: 'Masjid Jami\' Berjamaah', desc: 'Pusat ibadah 5 waktu wajib berjamaah, wirid harian, dan kajian kitab kuning.' },
    { icon: Bed, title: 'Asrama Putra Nyaman', desc: 'Kamar bersih ber-ventilasi alami, ranjang bertingkat kokoh, dan loker santri rapi.' },
    { icon: Utensils, title: 'Konsumsi Sehat 3x Sehari', desc: 'Menu makanan bergizi, higienis, dan teratur disiapkan juru masak pondok.' },
    { icon: ShieldCheck, title: 'Bimbingan Asatidz 24 Jam', desc: 'Pengasuhan penuh oleh ustadz pembina dalam kedisiplinan dan akhlak mulia.' },
  ];

  const putriFacilities = [
    { icon: ShieldCheck, title: 'Kawasan Asrama Steril Khusus', desc: 'Terjaga aman dan terpisah dari akses luar, khusus bagi santriwati dan mahram.' },
    { icon: Bed, title: 'Asrama Putri Asri & Tenang', desc: 'Kamar santriwati yang sejuk, bersih, tertib, dan bernuansa kekeluargaan.' },
    { icon: Building, title: 'Musholla & Aula Halaqah', desc: 'Tempat setoran hafalan hafizhah yang tenang, sejuk, dan penuh ketenangan.' },
    { icon: Heart, title: 'Pengasuhan Ustadzah 24 Jam', desc: 'Bimbingan ibadah, tahfidz, dan adab keputrian Islami penuh kasih sayang.' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-pesantren-green/30">
      <PublicNavbar />

      {/* Hero Header */}
      <section className="pt-36 pb-20 px-6 bg-gradient-to-b from-emerald-900 via-[#1e3a5f] to-slate-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:24px_24px] opacity-20" />
        <div className="max-w-6xl mx-auto text-center relative z-10">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-black uppercase tracking-widest mb-4 border border-emerald-400/30">
            <Sparkles size={14} /> Program Pendidikan & Fasilitas
          </span>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-black tracking-tight mb-5 leading-tight">
            Program Tahfidz & Kehidupan Asrama
          </h1>
          <p className="text-slate-300 font-medium text-base sm:text-lg max-w-3xl mx-auto leading-relaxed">
            Menyelaraskan hafalan Al-Qur'an mutqin 30 juz dengan penanaman adab salaf, kajian kitab kuning, serta fasilitas asrama putra dan putri yang nyaman dan terpisah.
          </p>
        </div>
      </section>

      {/* 3 Jenjang Program Tahfidz */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-black uppercase tracking-widest text-[#4a6a18] mb-2 block">
            Metode Teruji
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-black text-slate-900">
            3 Tingkatan Pembinaan Hafalan
          </h2>
          <p className="text-slate-600 text-sm mt-3 font-medium">
            Sistem berjenjang yang memastikan hafalan santri melekat kuat dalam ingatan dan bertajwid sempurna.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300 relative group">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-xl mb-6 shadow-sm">
              01
            </div>
            <span className="text-[11px] font-black uppercase tracking-wider text-amber-700 bg-amber-100/70 px-3 py-1 rounded-full">
              Tahap Awal
            </span>
            <h3 className="text-2xl font-black text-slate-900 mt-4 mb-2">Metode Yanbu'a</h3>
            <p className="text-slate-600 text-sm leading-relaxed font-medium">
              Fokus pada pembenahan makharijul huruf, sifat huruf, kelancaran tajwid, dan fasohah tilawah berstandar sanad Yanbu'a Kudus.
            </p>
            <ul className="mt-6 pt-6 border-t border-slate-100 space-y-2.5 text-xs text-slate-600 font-semibold">
              <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-600" /> Bimbingan intensif per huruf</li>
              <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-600" /> Evaluasi jilid berkala</li>
            </ul>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300 relative group">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xl mb-6 shadow-sm">
              02
            </div>
            <span className="text-[11px] font-black uppercase tracking-wider text-blue-700 bg-blue-100/70 px-3 py-1 rounded-full">
              Tahap Penguatan
            </span>
            <h3 className="text-2xl font-black text-slate-900 mt-4 mb-2">Metode Bin-Nadzhor</h3>
            <p className="text-slate-600 text-sm leading-relaxed font-medium">
              Santri membaca Al-Qur'an 30 juz dengan melihat mushaf secara tartil, lancar, dan berulang-ulang sebelum mulai proses menghafal bil-ghoib.
            </p>
            <ul className="mt-6 pt-6 border-t border-slate-100 space-y-2.5 text-xs text-slate-600 font-semibold">
              <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-600" /> Khatam 30 Juz Bin-Nadzhor</li>
              <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-600" /> Penguatan tajwid terapan</li>
            </ul>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm hover:shadow-xl transition-all duration-300 relative group">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xl mb-6 shadow-sm">
              03
            </div>
            <span className="text-[11px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-100/70 px-3 py-1 rounded-full">
              Tahap Hafalan Mutqin
            </span>
            <h3 className="text-2xl font-black text-slate-900 mt-4 mb-2">Metode Bil-Ghoib</h3>
            <p className="text-slate-600 text-sm leading-relaxed font-medium">
              Setoran hafalan baru (Ziyadah) setiap hari, muraja'ah kelompok terjadwal, takrir malam, dan tasmi' 1-5 juz sekali duduk.
            </p>
            <ul className="mt-6 pt-6 border-t border-slate-100 space-y-2.5 text-xs text-slate-600 font-semibold">
              <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-600" /> Target mutqin 30 juz</li>
              <li className="flex items-center gap-2"><CheckCircle2 size={15} className="text-emerald-600" /> Ijazah tahfidz bersanad</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Fasilitas Asrama: Tab Putra & Putri */}
      <section className="py-20 px-6 bg-white border-y border-slate-200/60">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-black uppercase tracking-widest text-[#4a6a18] mb-2 block">
              Lingkungan Asri & Bersih
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-black text-slate-900">
              Fasilitas Asrama Pondok Putra & Putri
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-3 font-medium">
              Dirancang dengan memisahkan total asrama putra dan putri demi menjaga adab, kenyamanan belajar, dan fokus ibadah.
            </p>

            {/* Tab Switcher */}
            <div className="flex justify-center mt-8">
              <div className="inline-flex p-1.5 bg-slate-100 rounded-2xl border border-slate-200/80 shadow-inner">
                <button
                  onClick={() => setActiveTab('putra')}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all duration-300 cursor-pointer ${
                    activeTab === 'putra'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Users size={16} />
                  <span>👦 Fasilitas Pondok Putra</span>
                </button>
                <button
                  onClick={() => setActiveTab('putri')}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all duration-300 cursor-pointer ${
                    activeTab === 'putri'
                      ? 'bg-pink-600 text-white shadow-md'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Heart size={16} />
                  <span>👧 Fasilitas Pondok Putri</span>
                </button>
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'putra' ? (
              <motion.div
                key="putra-fac"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
              >
                {putraFacilities.map((fac, idx) => (
                  <div key={idx} className="bg-slate-50 border border-blue-100/80 rounded-3xl p-6 hover:shadow-lg transition-all duration-300">
                    <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center mb-5 shadow-sm">
                      <fac.icon size={22} />
                    </div>
                    <h4 className="font-bold text-slate-900 text-lg mb-2">{fac.title}</h4>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-medium">{fac.desc}</p>
                  </div>
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="putri-fac"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
              >
                {putriFacilities.map((fac, idx) => (
                  <div key={idx} className="bg-slate-50 border border-pink-100/80 rounded-3xl p-6 hover:shadow-lg transition-all duration-300">
                    <div className="w-12 h-12 rounded-2xl bg-pink-100 text-pink-700 flex items-center justify-center mb-5 shadow-sm">
                      <fac.icon size={22} />
                    </div>
                    <h4 className="font-bold text-slate-900 text-lg mb-2">{fac.title}</h4>
                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-medium">{fac.desc}</p>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Kurikulum Diniyah Salaf */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-black uppercase tracking-widest text-emerald-700 mb-2 block">
            Ilmu Amaliyah
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-black text-slate-900">
            Kajian Kitab Diniyah Salaf
          </h2>
          <p className="text-slate-600 text-sm mt-3 font-medium">
            Melengkapi hafalan Al-Qur'an dengan pemahaman syariat Islam yang lurus berlandaskan manhaj ahlussunnah wal jama'ah.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {kurikulumList.map((k, i) => (
            <div key={i} className="bg-white p-7 rounded-3xl border border-slate-200/80 shadow-sm flex items-start gap-5 hover:border-emerald-500/40 transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center flex-shrink-0 font-bold">
                <BookOpen size={22} />
              </div>
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                  {k.kitab}
                </span>
                <h4 className="font-extrabold text-slate-900 text-lg mt-2 mb-1">{k.title}</h4>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-medium">{k.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Gabung */}
      <section className="pb-24 px-6 max-w-5xl mx-auto">
        <div className="bg-gradient-to-r from-emerald-800 to-[#1e3a5f] rounded-3xl p-8 sm:p-12 text-white text-center shadow-xl">
          <h3 className="text-2xl sm:text-3xl font-display font-black mb-3">
            Ingin Mendaftarkan Putra atau Putri Anda?
          </h3>
          <p className="text-emerald-100 text-sm sm:text-base max-w-2xl mx-auto font-medium mb-8">
            Hubungi panitia penerimaan santri baru untuk informasi syarat masuk, jadwal tes tilawah, dan survei lokasi pondok pesantren.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="/login"
              className="px-6 py-3.5 bg-white text-slate-900 font-bold rounded-xl hover:bg-slate-100 transition-colors shadow-sm flex items-center gap-2"
            >
              <span>Masuk Portal Santri</span>
              <ArrowRight size={18} />
            </Link>
            <Link
              to="/tentang"
              className="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-xl transition-colors border border-white/20"
            >
              Lihat Profil Pesantren
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}