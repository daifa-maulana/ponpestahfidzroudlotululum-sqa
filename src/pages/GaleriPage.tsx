import React, { useEffect, useState } from 'react';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Eye, X } from 'lucide-react';
import { FALLBACK_GALERI_ITEMS, mapGaleriFromDb, type GaleriItem } from '../constants/galeriItems';
import { dataService } from '../services/data';

export default function GaleriPage() {
  const [items, setItems] = useState<GaleriItem[]>(FALLBACK_GALERI_ITEMS);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Semua');
  const [selectedImage, setSelectedImage] = useState<GaleriItem | null>(null);

  useEffect(() => {
    dataService.getGaleriItems(true)
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setItems(mapGaleriFromDb(data));
        } else if (Array.isArray(data) && data.length === 0) {
          setItems([]);
        }
      })
      .catch(() => { /* fallback tetap dipakai bila offline */ })
      .finally(() => setLoading(false));
  }, []);

  const categories = ['Semua', 'Kegiatan', 'Prestasi & Pencapaian', 'Kajian'];

  const filteredItems = activeTab === 'Semua'
    ? items
    : items.filter((item) => {
        if (activeTab === 'Prestasi & Pencapaian' || activeTab === 'Prestasi' || activeTab === 'Pencapaian') {
          return item.category === 'Prestasi & Pencapaian' || item.category === 'Prestasi' || item.category === 'Pencapaian' || item.category === 'Fasilitas';
        }
        return item.category === activeTab;
      });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      <PublicNavbar />

      <main className="flex-1 pt-24 pb-16 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-pesantren-green/20 text-pesantren-dark text-xs font-black uppercase tracking-wider mb-2.5">
              <Camera size={13} />
              <span>Dokumentasi Pesantren</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-display font-black text-slate-900 mb-2 tracking-tight">
              Galeri Foto Pesantren
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium leading-relaxed">
              Dokumentasi keseharian santri, tasmi' hafalan Al-Qur'an, dan prestasi Pondok Pesantren Roudlotul 'Ulum.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex justify-center gap-2 mb-8 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveTab(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${
                  activeTab === cat
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200/80 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Clean Photo Gallery Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden animate-pulse">
                  <div className="aspect-[4/3] bg-slate-200" />
                  <div className="p-3.5 space-y-2">
                    <div className="h-4 bg-slate-200 rounded w-3/4" />
                    <div className="h-3 bg-slate-200 rounded w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <p className="text-center text-slate-500 font-medium py-16 text-sm">Belum ada foto galeri.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-xl hover:border-pesantren-green/50 transition-all duration-300 flex flex-col group cursor-pointer"
                  onClick={() => setSelectedImage(item)}
                >
                  <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                    <img 
                      src={item.image} 
                      alt={item.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 block"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <div className="w-9 h-9 bg-white/95 rounded-full flex items-center justify-center shadow text-slate-800">
                        <Eye size={16} />
                      </div>
                    </div>
                    <span className="absolute top-2.5 left-2.5 z-10 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-900/80 text-white backdrop-blur-sm">
                      {item.category}
                    </span>
                  </div>

                  <div className="p-3.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition-colors leading-snug line-clamp-1 mb-1">
                        {item.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Lightbox Modal (Full HD Uncropped Viewer) */}
      <AnimatePresence>
        {selectedImage && (
          <div 
            className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
            onClick={() => setSelectedImage(null)}
          >
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 sm:top-6 sm:right-6 p-2 sm:p-2.5 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors z-20"
              aria-label="Tutup foto"
            >
              <X size={20} />
            </button>

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="max-w-4xl w-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row border border-white/10"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex-1 max-h-[75vh] bg-slate-950 flex items-center justify-center p-4">
                <img 
                  src={selectedImage.image} 
                  alt={selectedImage.title} 
                  className="max-h-[70vh] w-auto max-w-full object-contain mx-auto rounded-lg"
                />
              </div>

              <div className="w-full md:w-72 p-6 flex flex-col justify-between bg-white text-slate-800">
                <div>
                  <span className="px-2.5 py-1 bg-pesantren-green/20 text-pesantren-dark text-[10px] font-black rounded-full uppercase tracking-wider">
                    {selectedImage.category}
                  </span>
                  <h3 className="text-base sm:text-lg font-display font-black text-slate-900 mt-3 mb-2 leading-snug">
                    {selectedImage.title}
                  </h3>
                  <p className="text-slate-600 text-xs font-medium leading-relaxed">
                    {selectedImage.description}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedImage(null)}
                  className="w-full mt-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all text-center"
                >
                  Tutup
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <PublicFooter />
    </div>
  );
}
