import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { Newspaper, Calendar, Clock, User, ArrowRight, Search, MapPin } from 'lucide-react';
import { getStoredArticles, type ArtikelItem } from '../constants/artikelItems';

export default function ArtikelPage() {
  const [items, setItems] = useState<ArtikelItem[]>([]);
  const [activeCat, setActiveCat] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    setItems(getStoredArticles());
    document.title = "Warta & Artikel | Pondok Pesantren Tahfidz Roudlotul 'Ulum Parongpong Bandung Barat";
  }, []);

  const categories = ['Semua', 'Prestasi', 'Tips Tahfidz', 'Pengumuman', 'Kajian'];

  const filteredItems = items.filter((item) => {
    const matchCat = activeCat === 'Semua' || item.category === activeCat;
    const matchSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans flex flex-col antialiased">
      <PublicNavbar />

      <main className="flex-1 pt-24 pb-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pesantren-green/20 text-pesantren-dark text-xs font-black uppercase tracking-wider mb-2.5">
              <Newspaper size={13} />
              <span>Kabar & Artikel Pesantren</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-display font-black text-slate-900 tracking-tight mb-2">
              Artikel & Warta Kegiatan
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium leading-relaxed">
              Kabar terkini, kisah inspiratif santri, tips menghafal Al-Qur'an, dan informasi resmi dari Pondok Pesantren Roudlotul 'Ulum Parongpong, Bandung Barat.
            </p>
          </div>

          {/* Search & Category Filter */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCat(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                    activeCat === cat
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari artikel..."
                className="w-full pl-9 pr-4 py-2 bg-white rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-pesantren-green/50 focus:border-pesantren-green transition-all"
              />
            </div>
          </div>

          {/* Waterfall Masonry Layout */}
          {filteredItems.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-200/70 p-8">
              <p className="text-slate-500 text-sm font-medium">Tidak ada artikel yang cocok dengan pencarian Anda.</p>
            </div>
          ) : (
            <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-5">
              {filteredItems.map((article) => (
                <Link
                  key={article.id}
                  to={`/artikel/${article.slug}`}
                  className="bg-white rounded-2xl border border-slate-200/90 p-3 shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 mb-5 break-inside-avoid flex flex-col group block"
                >
                  <div className="relative overflow-hidden rounded-xl bg-slate-100">
                    <img
                      src={article.image}
                      alt={article.title}
                      className="w-full h-auto block rounded-xl group-hover:scale-[1.02] transition-transform duration-500"
                      loading="lazy"
                    />
                    <span className="absolute top-2.5 left-2.5 z-10 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-900/85 text-white backdrop-blur-sm">
                      {article.category}
                    </span>
                  </div>

                  <div className="pt-3 flex-1 flex flex-col justify-between">
                    <div>
                      <h2 className="text-sm font-bold text-slate-900 leading-snug mb-1.5 group-hover:text-emerald-700 transition-colors">
                        {article.title}
                      </h2>
                      <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-400 mb-2">
                        <span className="inline-flex items-center gap-1">
                          <User size={11} />
                          {article.author}
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar size={11} />
                          {article.date}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 leading-relaxed mb-3 line-clamp-3">
                        {article.excerpt}
                      </p>
                    </div>

                    <div className="w-full py-2 bg-white group-hover:bg-slate-900 border border-slate-200 group-hover:border-slate-900 text-slate-800 group-hover:text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-1.5">
                      <span>Selengkapnya</span>
                      <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
