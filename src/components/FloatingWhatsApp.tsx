import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function FloatingWhatsApp() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  // Sembunyikan tombol mengapung jika sedang berada di dalam panel admin / dashboard
  const isDashboard = 
    location.pathname.startsWith('/admin') ||
    location.pathname.startsWith('/pengurus') ||
    location.pathname.startsWith('/pengajar') ||
    location.pathname.startsWith('/wali');

  if (isDashboard) {
    return null;
  }

  const waNumber = '6281222334455'; // nomor WA pesantren resmi
  const waMessage = encodeURIComponent(
    "Assalamu'alaikum Warahmatullahi Wabarakatuh, Ustadz/Pengurus Pondok Pesantren Tahfidz Roudlotul 'Ulum. Saya ingin menanyakan informasi pendaftaran santri baru (Putra/Putri)..."
  );
  const waLink = `https://wa.me/${waNumber}?text=${waMessage}`;

  return (
    <aside aria-label="Bantuan WhatsApp" className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 10 }}
            transition={{ duration: 0.2 }}
            className="mb-3 w-80 sm:w-88 bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden"
          >
            {/* Header */}
            <div className="bg-emerald-600 p-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold">
                  <MessageCircle size={22} className="text-white" />
                </div>
                <div>
                  <h4 className="font-bold text-sm leading-tight">Layanan Informasi Pesantren</h4>
                  <p className="text-[11px] text-emerald-100 mt-0.5">Pondok Putra & Pondok Putri</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
                aria-label="Tutup"
              >
                <X size={14} />
              </button>
            </div>

            {/* Chat Body */}
            <div className="p-4 bg-slate-50 text-xs text-slate-700 space-y-3">
              <div className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100">
                <p className="font-semibold text-slate-800 mb-1">
                  Ahlan wa Sahlan di Pondok Pesantren Tahfidz Roudlotul 'Ulum 🙏
                </p>
                <p className="text-slate-600 leading-relaxed">
                  Ada yang bisa kami bantu mengenai program pendaftaran, kurikulum tahfidz, atau asrama santri putra/putri?
                </p>
                <span className="text-[10px] text-slate-400 mt-2 block text-right">Online</span>
              </div>

              <div className="space-y-1.5 pt-1">
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <MessageCircle size={16} />
                  <span>Mulai Chat WhatsApp Sekarang</span>
                </a>
                <p className="text-[10px] text-slate-400 text-center">
                  Respon ramah & cepat di jam kerja (08.00 - 20.00 WIB)
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group relative flex items-center gap-2.5 px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm rounded-full shadow-xl shadow-emerald-600/30 hover:scale-105 transition-all duration-300 cursor-pointer"
        aria-label="Chat WhatsApp Pengurus"
      >
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
          <span className="relative inline-flex rounded-full h-3 w-3 bg-white" />
        </span>
        <MessageCircle size={20} className="text-white" />
        <span className="hidden sm:inline font-bold">Tanya Pengurus Pondok</span>
      </button>
    </aside>
  );
}
