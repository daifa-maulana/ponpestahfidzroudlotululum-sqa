import React, { useState, useEffect } from 'react';
import { dataService } from '../services/data';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { Calendar, MapPin, Clock, Loader2, Image as ImageIcon } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { motion } from 'motion/react';

const toLocalNoon = (dateStr: string) => {
  try {
    if (!dateStr) return new Date();
    const clean = typeof dateStr === 'string' ? dateStr.split('T')[0] : String(dateStr);
    const d = new Date(clean + 'T00:00:00');
    return isNaN(d.getTime()) ? new Date() : d;
  } catch {
    return new Date();
  }
};

export default function AgendaPage() {
  const [agendas, setAgendas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAgendas();
  }, []);

  const fetchAgendas = async () => {
    try {
      const data = await dataService.getAgenda(true);
      setAgendas(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Gagal memuat agenda publik:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-mesh text-slate-800 font-sans">
      <PublicNavbar />

      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-display font-black text-pesantren-dark mb-6 tracking-tight">Agenda Kegiatan</h1>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto font-medium">Ikuti jadwal kegiatan, kajian, dan acara penting lainnya di Pondok Pesantren Roudlotul 'Ulum.</p>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 size={36} className="animate-spin text-pesantren-green mb-4" />
              <p className="text-slate-500 font-medium">Memuat agenda pesantren...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {(agendas.length > 0 ? agendas : [
                {
                  id: 'default-1',
                  title: 'Tasmi\' Akbar 5 Juz & 10 Juz Sekali Duduk',
                  description: 'Ujian hafalan Al-Qur\'an bil-ghoib santri mukim disimak langsung oleh para asatidz dan dewan pengasuh.',
                  date: '2026-11-15',
                  time: '08:00',
                  location: 'Masjid Jami\' Pondok Pesantren',
                  photo_url: 'https://images.unsplash.com/photo-1584281729288-89826acac94f?w=800&auto=format&fit=crop'
                },
                {
                  id: 'default-2',
                  title: 'Evaluasi & Ujian Kenaikan Jilid Yanbu\'a',
                  description: 'Penilaian makhraj huruf, tajwid praktis, dan kelancaran membaca bagi santri tingkat dasar dan menengah.',
                  date: '2026-11-22',
                  time: '09:00',
                  location: 'Aula Halaqah Pondok Putra & Putri',
                  photo_url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=800&auto=format&fit=crop'
                },
                {
                  id: 'default-3',
                  title: 'Jadwal Sambang & Kunjungan Wali Santri',
                  description: 'Hari temu orang tua dan wali santri putra & putri sesuai protokol ketertiban pondok.',
                  date: '2026-12-05',
                  time: '08:30 - 15:00',
                  location: 'Kompleks Pondok Putra & Pondok Putri',
                  photo_url: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&auto=format&fit=crop'
                }
              ]).map((item, idx) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1, duration: 0.5 }}
                  className="glass-panel flex flex-col hover:bg-white/90 transition-all duration-500 overflow-hidden group shadow-lg"
                >
                  {/* Photo Section */}
                  {item.photo_url ? (
                    <div className="relative h-56 overflow-hidden bg-slate-100 border-b border-slate-100 flex-shrink-0">
                      <img 
                        src={item.photo_url} 
                        alt={item.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                    </div>
                  ) : (
                    <div className="relative h-32 bg-gradient-to-br from-pesantren-green/20 to-pesantren-blue/20 border-b border-slate-50 flex items-center justify-center flex-shrink-0">
                      <ImageIcon size={32} className="text-pesantren-green/50" />
                    </div>
                  )}

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Date Indicator Badge */}
                      <div className="flex items-center gap-2 mb-4">
                        <div className="px-3 py-1 bg-pesantren-green/20 text-pesantren-dark text-xs font-black rounded-full uppercase tracking-wider">
                          {(() => {
                            try {
                              return format(toLocalNoon(item.date), 'EEEE, dd MMMM yyyy', { locale: id });
                            } catch {
                              return 'Tanggal tidak valid';
                            }
                          })()}
                        </div>
                      </div>

                      <h3 className="text-xl font-bold text-pesantren-dark mb-3 group-hover:text-pesantren-green transition-colors leading-snug">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="text-slate-600 text-sm font-medium leading-relaxed mb-6 line-clamp-3">
                          {item.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-4 pt-4 border-t border-slate-100/60 mt-auto">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold">
                        <Clock size={14} className="text-pesantren-blue" />
                        <span>{item.time || '08:00'} WIB</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold truncate flex-1">
                        <MapPin size={14} className="text-pesantren-red flex-shrink-0" />
                        <span className="truncate">{item.location || 'Pondok Pesantren'}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
