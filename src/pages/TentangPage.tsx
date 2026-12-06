import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  Star, 
  BookOpen, 
  Shield, 
  MapPin, 
  Users, 
  Sparkles, 
  CheckCircle2, 
  Building, 
  Award, 
  FileText, 
  Phone, 
  Mail,
  ArrowRight,
  Heart
} from 'lucide-react';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { CAMPUS_FULL_NAME, CAMPUS_SUBTITLE } from '../constants/campus';

export default function TentangPage() {
  const leadership = [
    {
      role: 'Pengasuh Pondok Pesantren',
      name: 'KH. Pengasuh Pesantren',
      desc: 'Pimpinan & pembina utama yayasan dan pondok pesantren.',
      badge: 'Pimpinan Pondok',
      color: 'bg-emerald-50 text-emerald-800 border-emerald-200'
    },
    {
      role: 'Kepala Bidang Tahfidz Putra',
      name: 'Ustadz Pembina Tahfidz Putra',
      desc: 'Pembimbing utama halaqah tahfidz, setoran bil-ghoib, dan kedisiplinan santri putra.',
      badge: 'Tahfidz Putra',
      color: 'bg-blue-50 text-blue-800 border-blue-200'
    },
    {
      role: 'Kepala Bidang Tahfidz Putri',
      name: 'Ustadzah Pembina Tahfidz Putri',
      desc: 'Pengasuh halaqah tahfidz, penguatan muraja\'ah, dan adab keputrian santriwati.',
      badge: 'Tahfidz Putri',
      color: 'bg-pink-50 text-pink-800 border-pink-200'
    },
  ];

  const legalitas = [
    { title: 'Badan Hukum Yayasan', detail: 'Yayasan Ubaydillah Al Bisyri', no: 'SK Kemenkumham RI' },
    { title: 'Izin Operasional Pesantren', detail: 'Kementerian Agama RI', no: 'NSPP Resmi Kemenag' },
    { title: 'Lokasi Pesantren', detail: 'Parongpong, Bandung Barat', no: 'Jawa Barat' },
    { title: 'Sistem Pembinaan', detail: 'Mukim Asrama Penuh 24 Jam', no: 'Putra & Putri Terpisah' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-pesantren-green/30">
      <PublicNavbar />

      {/* Hero Banner */}
      <section className="pt-36 pb-20 px-6 bg-gradient-to-b from-[#1e3a5f] via-slate-900 to-slate-950 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px] opacity-20" />
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-blue-500/20 text-blue-300 text-xs font-black uppercase tracking-widest mb-4 border border-blue-400/30">
            <Sparkles size={14} /> Profil & Sejarah Pesantren
          </span>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-black tracking-tight mb-5 leading-tight">
            Mengenal Lebih Dekat Roudlotul 'Ulum
          </h1>
          <p className="text-slate-300 font-medium text-base sm:text-lg max-w-3xl mx-auto leading-relaxed">
            Berkhidmat mencetak generasi Qur'ani yang berakhlak mulia, hafidz mutqin 30 juz, dan berpegang teguh pada tuntunan salafus shalih di bawah naungan Yayasan Ubaydillah Al Bisyri.
          </p>
        </div>
      </section>

      {/* Sejarah & Yayasan */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <div className="bg-white rounded-3xl p-8 md:p-10 border border-slate-200/80 shadow-xl relative z-10">
              <div className="w-20 h-20 rounded-2xl bg-emerald-50 border border-emerald-100 p-2 flex items-center justify-center mb-6 shadow-sm">
                <img 
                  src="/logo.png" 
                  alt="Logo" 
                  className="w-full h-full object-contain"
                  onError={(e) => { e.currentTarget.src = 'https://ui-avatars.com/api/?name=RU&background=A4C95A&color=fff'; }}
                />
              </div>
              <h3 className="text-2xl sm:text-3xl font-display font-black text-slate-900 mb-4">
                Yayasan Ubaydillah Al Bisyri
              </h3>
              <p className="text-slate-600 font-medium leading-relaxed text-sm sm:text-base">
                Pondok Pesantren Tahfidz Roudlotul 'Ulum didirikan sebagai wujud dedikasi untuk melahirkan para penghafal Al-Qur'an yang tidak hanya menguasai lafazh dan tajwid, tetapi juga beradab luhur, berkarakter mandiri, dan berilmu amaliyah.
              </p>
              <p className="text-slate-600 font-medium leading-relaxed text-sm sm:text-base mt-4">
                Berlokasi di kawasan sejuk Cihanjuang, Parongpong, Kabupaten Bandung Barat, kami menghadirkan lingkungan belajar yang hening, asri, dan sangat kondusif untuk tilawah dan hafalan Al-Qur'an sepanjang hari.
              </p>
            </div>
            <div className="absolute -bottom-4 -right-4 w-full h-full bg-pesantren-green/20 rounded-3xl -z-0" />
          </div>

          <div className="space-y-6">
            <div className="bg-white p-7 rounded-3xl border border-slate-200/80 shadow-sm flex gap-5 items-start">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0 font-bold">
                <Star size={24} />
              </div>
              <div>
                <h4 className="text-xl font-black text-slate-900 mb-2">Visi Pesantren</h4>
                <p className="text-slate-600 text-sm leading-relaxed font-medium">
                  Menjadi pondok pesantren tahfidz Al-Qur'an rujukan yang mencetak huffadz mutqin 30 juz berakhlakul karimah, bertauhid lurus, dan beradab salaf.
                </p>
              </div>
            </div>

            <div className="bg-white p-7 rounded-3xl border border-slate-200/80 shadow-sm flex gap-5 items-start">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0 font-bold">
                <BookOpen size={24} />
              </div>
              <div>
                <h4 className="text-xl font-black text-slate-900 mb-2">Misi Unggulan</h4>
                <ul className="text-slate-600 text-sm leading-relaxed font-medium space-y-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={16} className="text-emerald-600 mt-0.5 flex-shrink-0" />
                    <span>Menerapkan bimbingan tahfidz intensif berjenjang (Yanbu'a, Bin-Nadzhor, Bil-Ghoib).</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={16} className="text-emerald-600 mt-0.5 flex-shrink-0" />
                    <span>Menanamkan kedisiplinan sholat berjamaah 5 waktu dan amalan sunnah harian.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 size={16} className="text-emerald-600 mt-0.5 flex-shrink-0" />
                    <span>Menyelenggarakan asrama terpisah total antara Pondok Putra dan Pondok Putri.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dewan Pengasuh & Pembina */}
      <section className="py-20 px-6 bg-white border-y border-slate-200/60">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-black uppercase tracking-widest text-[#4a6a18] mb-2 block">
              Bimbingan Asatidz & Ustadzah
            </span>
            <h2 className="text-3xl md:text-4xl font-display font-black text-slate-900">
              Dewan Pengasuh & Pembina
            </h2>
            <p className="text-slate-600 text-sm mt-3 font-medium">
              Didampingi oleh para pengasuh dan asatidz/ustadzah hafizhah yang berdedikasi penuh mendidik santri mukim.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {leadership.map((item, idx) => (
              <div 
                key={idx}
                className="bg-slate-50 border border-slate-200/80 rounded-3xl p-8 text-center hover:shadow-xl transition-all duration-300"
              >
                <div className="w-24 h-24 rounded-full bg-slate-200 mx-auto mb-6 overflow-hidden border-2 border-white shadow-md flex items-center justify-center text-slate-400 font-bold text-2xl">
                  {item.badge.includes('Putri') ? '👧' : '👳‍♂️'}
                </div>
                <span className={`inline-block text-[10px] font-black uppercase px-3 py-1 rounded-full border ${item.color} mb-3`}>
                  {item.badge}
                </span>
                <h3 className="text-xl font-black text-slate-900 mb-1">{item.name}</h3>
                <p className="text-xs font-bold text-slate-500 mb-3">{item.role}</p>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed font-medium">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Legalitas & Info Kelembagaan */}
      <section className="py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs font-black uppercase tracking-widest text-emerald-700 mb-2 block">
            Resmi & Terpercaya
          </span>
          <h2 className="text-3xl md:text-4xl font-display font-black text-slate-900">
            Legalitas & Informasi Lembaga
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {legalitas.map((leg, idx) => (
            <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm text-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-4 font-bold">
                <Shield size={22} />
              </div>
              <h4 className="font-extrabold text-slate-900 text-base mb-1">{leg.title}</h4>
              <p className="text-xs font-semibold text-emerald-700 mb-1">{leg.detail}</p>
              <p className="text-[11px] text-slate-500 font-mono">{leg.no}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Peta Lokasi & Kontak */}
      <section className="pb-24 px-6 max-w-6xl mx-auto">
        <div className="bg-gradient-to-br from-[#1e3a5f] to-slate-900 rounded-3xl p-8 sm:p-12 text-white shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <span className="inline-block text-xs font-black uppercase tracking-widest text-emerald-400 mb-3">
                Kunjungi Kami
              </span>
              <h3 className="text-2xl sm:text-3xl font-display font-black mb-4">
                Lokasi Pondok Pesantren
              </h3>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-medium mb-6">
                Pondok Pesantren Tahfidz Roudlotul 'Ulum berlokasi di kawasan sejuk Parongpong, Kabupaten Bandung Barat, Jawa Barat. Lingkungan asri, bebas kebisingan kota, dan sangat kondusif bagi santri untuk menghafal Al-Qur'an secara mutqin.
              </p>

              <div className="space-y-3 text-xs sm:text-sm text-slate-200">
                <div className="flex items-start gap-3">
                  <MapPin size={18} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>SD Roudlotul ulum, Kp, Jl. Cisasawi, RT.01/RW.06, Cihanjuang, Kec. Parongpong, Kabupaten Bandung Barat, Jawa Barat 40559</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone size={18} className="text-emerald-400 flex-shrink-0" />
                  <span>0812-2233-4455 (Layanan Informasi / WhatsApp)</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail size={18} className="text-emerald-400 flex-shrink-0" />
                  <span>info@roudlotululum.com · ponpestahfidzroudlotululum.ponpes.id</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/20 bg-slate-800 p-2">
              <iframe
                title="Peta Lokasi Pesantren Roudlotul Ulum Parongpong"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2965.8392956599473!2d107.5666892!3d-6.8510244!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e68e556a27c9f01%3A0xfc2a92b6c69575f1!2sPondok%20Pesantren%20Tahfidz%20Roudlotul%20Ulum!5e1!3m2!1sid!2sid!4v1793090909289!5m2!1sid!2sid"
                className="w-full h-64 sm:h-72 rounded-xl border-0"
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}