import React, { useEffect, useRef, useState } from 'react';
import { dataService } from '../../services/data';
import {
  Image, Plus, Edit2, Trash2, Loader2, X, Film, LayoutGrid, Eye, EyeOff, GripVertical, Settings
} from 'lucide-react';
import { useToast } from '../../hooks/useToast';
import { Toast } from '../../components/Toast';
import { Modal } from '../../components/Modal';
import { motion } from 'motion/react';
import { cn } from '../../utils/cn';
import { FALLBACK_GALERI_ITEMS } from '../../constants/galeriItems';

type Tab = 'hero' | 'galeri' | 'footer';

const GALERI_CATEGORIES = ['Kegiatan', 'Prestasi & Pencapaian', 'Kajian'];

export default function KontenManagement() {
  const [tab, setTab] = useState<Tab>('hero');
  const [heroSlides, setHeroSlides] = useState<any[]>([]);
  const [galeriItems, setGaleriItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [mediaPreview, setMediaPreview] = useState('');
  const [posterPreview, setPosterPreview] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const posterInputRef = useRef<HTMLInputElement>(null);
  const { toast, showToast } = useToast();

  const [heroForm, setHeroForm] = useState({
    type: 'image' as 'image' | 'video',
    media_url: '',
    poster_url: '',
    alt: '',
    caption: '',
    sort_order: 0,
    is_active: true,
  });

  const [galeriForm, setGaleriForm] = useState({
    title: '',
    category: 'Kegiatan',
    image_url: '',
    description: '',
    sort_order: 0,
    is_active: true,
  });

  const [footerForm, setFooterForm] = useState({
    footer_desc: '',
    footer_address: '',
    footer_phone: '',
    footer_email: '',
    footer_instagram: '',
    footer_copyright: '',
  });

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [hero, galeri, settings] = await Promise.all([
        dataService.getHeroSlides(false),
        dataService.getGaleriItems(false),
        dataService.getSettings()
      ]);

      const normalizedHero = (Array.isArray(hero) ? hero : []).map((h) => ({
        ...h,
        is_active: h.is_active === true || h.is_active === 1 || h.is_active === '1',
      }));

      let normalizedGaleri = (Array.isArray(galeri) ? galeri : []).map((g) => ({
        ...g,
        description: g.description || g.caption || '',
        image_url: g.image_url || g.image || '',
        is_active: g.is_active === true || g.is_active === 1 || g.is_active === '1',
      }));

      // Jika database galeri masih kosong, fallback ke foto dokumentasi awal agar admin tidak kosong
      if (normalizedGaleri.length === 0 && FALLBACK_GALERI_ITEMS.length > 0) {
        normalizedGaleri = FALLBACK_GALERI_ITEMS.map((item, idx) => ({
          id: item.id,
          title: item.title,
          category: item.category,
          image_url: item.image,
          description: item.description || '',
          sort_order: idx,
          is_active: true,
        }));
      }

      setHeroSlides(normalizedHero);
      setGaleriItems(normalizedGaleri);

      const fallbackSettings = {
        footer_desc: settings.footer_desc || "Mencetak generasi penghafal Al-Qur'an yang berakhlak mulia, unggul dalam ilmu pengetahuan, dan siap menghadapi tantangan zaman.",
        footer_address: settings.footer_address || 'SD Roudlotul ulum, Kp, Jl. Cisasawi, RT.01/RW.06, Cihanjuang, Kec. Parongpong, Kabupaten Bandung Barat, Jawa Barat 40559',
        footer_phone: settings.footer_phone || '(022) 1234567',
        footer_email: settings.footer_email || 'info@roudlotululum.com',
        footer_instagram: settings.footer_instagram || 'https://instagram.com/roudlotululum',
        footer_copyright: settings.footer_copyright || "© 2026 Pesantren Roudlotul 'Ulum. Hak Cipta Dilindungi.",
      };
      setFooterForm(fallbackSettings);
    } catch {
      showToast('Gagal memuat konten website', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveFooterSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    try {
      await dataService.saveSettings(footerForm);
      showToast('Pengaturan footer berhasil disimpan!', 'success');
    } catch (err: any) {
      showToast('Gagal menyimpan pengaturan: ' + err.message, 'error');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const resetHeroForm = () => ({
    type: 'image' as const,
    media_url: '',
    poster_url: '',
    alt: '',
    caption: '',
    sort_order: heroSlides.length,
    is_active: true,
  });

  const resetGaleriForm = () => ({
    title: '',
    category: 'Kegiatan',
    image_url: '',
    description: '',
    sort_order: galeriItems.length,
    is_active: true,
  });

  const handleOpenModal = (item?: any) => {
    if (tab === 'hero') {
      if (item) {
        setEditingItem(item);
        setHeroForm({
          type: item.type || 'image',
          media_url: item.media_url || '',
          poster_url: item.poster_url || '',
          alt: item.alt || '',
          caption: item.caption || '',
          sort_order: item.sort_order ?? 0,
          is_active: item.is_active === true || item.is_active === 1 || item.is_active === '1',
        });
        setMediaPreview(item.media_url || '');
        setPosterPreview(item.poster_url || '');
      } else {
        setEditingItem(null);
        setHeroForm(resetHeroForm());
        setMediaPreview('');
        setPosterPreview('');
      }
    } else {
      if (item) {
        setEditingItem(item);
        setGaleriForm({
          title: item.title || '',
          category: item.category || 'Kegiatan',
          image_url: item.image_url || '',
          description: item.description || item.caption || '',
          sort_order: item.sort_order ?? 0,
          is_active: item.is_active === true || item.is_active === 1 || item.is_active === '1',
        });
        setMediaPreview(item.image_url || '');
      } else {
        setEditingItem(null);
        setGaleriForm(resetGaleriForm());
        setMediaPreview('');
      }
    }
    setIsModalOpen(true);
  };

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'media' | 'poster'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsSubmitting(true);
    try {
      const url = await dataService.uploadKontenMedia(file, tab === 'hero' ? 'hero' : 'galeri');
      if (target === 'media') {
        setMediaPreview(url);
        if (tab === 'hero') {
          setHeroForm((prev) => ({
            ...prev,
            media_url: url,
            type: file.type.startsWith('video/') ? 'video' : 'image',
          }));
        } else {
          setGaleriForm((prev) => ({ ...prev, image_url: url }));
        }
      } else {
        setPosterPreview(url);
        setHeroForm((prev) => ({ ...prev, poster_url: url }));
      }
      showToast('File berhasil diunggah', 'success');
    } catch (err: any) {
      showToast(err.message || 'Gagal mengunggah file', 'error');
    } finally {
      setIsSubmitting(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'hero') {
      if (!heroForm.media_url.trim()) { showToast('Media wajib diunggah', 'error'); return; }
      if (!heroForm.alt.trim()) { showToast('Deskripsi alt wajib diisi', 'error'); return; }
    } else {
      if (!galeriForm.title.trim()) { showToast('Judul wajib diisi', 'error'); return; }
      if (!galeriForm.image_url.trim()) { showToast('Foto wajib diunggah', 'error'); return; }
    }

    setIsSubmitting(true);
    try {
      if (tab === 'hero') {
        const payload = { ...heroForm, poster_url: heroForm.poster_url || null };
        if (editingItem) {
          await dataService.updateHeroSlide(editingItem.id, payload);
          showToast('Slide hero diperbarui', 'success');
        } else {
          await dataService.createHeroSlide(payload);
          showToast('Slide hero ditambahkan', 'success');
        }
      } else {
        if (editingItem) {
          await dataService.updateGaleriItem(editingItem.id, galeriForm);
          showToast('Item galeri diperbarui', 'success');
        } else {
          await dataService.createGaleriItem(galeriForm);
          showToast('Item galeri ditambahkan', 'success');
        }
      }
      setIsModalOpen(false);
      fetchAll();
    } catch {
      showToast('Gagal menyimpan konten', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const label = tab === 'hero' ? 'slide hero' : 'foto galeri';
    if (!confirm(`Hapus ${label} ini?`)) return;
    try {
      if (tab === 'hero') await dataService.deleteHeroSlide(id);
      else await dataService.deleteGaleriItem(id);
      showToast('Konten dihapus', 'success');
      fetchAll();
    } catch {
      showToast('Gagal menghapus konten', 'error');
    }
  };

  const toggleActive = async (item: any) => {
    const currentActive = item.is_active === true || item.is_active === 1 || item.is_active === '1';
    const nextActive = !currentActive;

    // Optimistic UI update agar responsif seketika
    if (tab === 'hero') {
      setHeroSlides((prev) =>
        prev.map((h) => (h.id === item.id ? { ...h, is_active: nextActive } : h))
      );
    } else {
      setGaleriItems((prev) =>
        prev.map((g) => (g.id === item.id ? { ...g, is_active: nextActive } : g))
      );
    }

    try {
      if (tab === 'hero') {
        await dataService.updateHeroSlide(item.id, {
          ...item,
          is_active: nextActive,
        });
      } else {
        await dataService.updateGaleriItem(item.id, {
          ...item,
          is_active: nextActive,
        });
      }
      showToast(
        `${tab === 'hero' ? 'Slide' : 'Foto'} berhasil ${nextActive ? 'ditampilkan' : 'disembunyikan'}`,
        'success'
      );
    } catch {
      showToast('Gagal mengubah status', 'error');
      fetchAll();
    }
  };

  const rawList = tab === 'hero' ? heroSlides : galeriItems;
  const currentList = Array.isArray(rawList) ? rawList : [];

  return (
    <div className="space-y-8">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => {}} />}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Konten Website</h1>
          <p className="text-slate-500 font-medium mt-1">
            Kelola foto slider beranda, galeri, dan konfigurasi info footer via Supabase
          </p>
        </div>
        {tab !== 'footer' && (
          <button onClick={() => handleOpenModal()} className="btn-primary">
            <Plus size={18} />
            <span>Tambah {tab === 'hero' ? 'Slide' : 'Foto'}</span>
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-slate-100 rounded-2xl w-fit">
        <button
          onClick={() => setTab('hero')}
          className={cn(
            'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-extrabold transition-all',
            tab === 'hero' ? 'bg-white text-pesantren-dark shadow-sm' : 'text-slate-500 hover:text-slate-700'
          )}
        >
          <Film size={16} /> Slider Beranda
        </button>
        <button
          onClick={() => setTab('galeri')}
          className={cn(
            'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-extrabold transition-all',
            tab === 'galeri' ? 'bg-white text-pesantren-dark shadow-sm' : 'text-slate-500 hover:text-slate-700'
          )}
        >
          <LayoutGrid size={16} /> Galeri Foto
        </button>
        <button
          onClick={() => setTab('footer')}
          className={cn(
            'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-extrabold transition-all',
            tab === 'footer' ? 'bg-white text-pesantren-dark shadow-sm' : 'text-slate-500 hover:text-slate-700'
          )}
        >
          <Settings size={16} /> Pengaturan Footer
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin text-pesantren-green" size={36} />
        </div>
      ) : tab === 'footer' ? (
        <form onSubmit={handleSaveFooterSettings} className="glass-panel p-8 max-w-2xl space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <div className="w-10 h-10 bg-pesantren-green/10 text-pesantren-green rounded-xl flex items-center justify-center">
              <Settings size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800">Ubah Tampilan & Info Footer</h2>
              <p className="text-xs text-slate-500 font-semibold mt-0.5">Semua halaman publik akan otomatis terupdate</p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Deskripsi Singkat Pesantren</label>
              <textarea
                className="input-field min-h-[90px]"
                value={footerForm.footer_desc}
                onChange={(e) => setFooterForm({ ...footerForm, footer_desc: e.target.value })}
                placeholder="Deskripsi singkat mengenai visi/profil pesantren di footer..."
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">No. Telepon / WhatsApp</label>
                <input
                  type="text"
                  className="input-field"
                  value={footerForm.footer_phone}
                  onChange={(e) => setFooterForm({ ...footerForm, footer_phone: e.target.value })}
                  placeholder="(022) 1234567"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Email Kontak</label>
                <input
                  type="email"
                  className="input-field"
                  value={footerForm.footer_email}
                  onChange={(e) => setFooterForm({ ...footerForm, footer_email: e.target.value })}
                  placeholder="info@roudlotululum.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Alamat Fisik Lengkap</label>
              <input
                type="text"
                className="input-field"
                value={footerForm.footer_address}
                onChange={(e) => setFooterForm({ ...footerForm, footer_address: e.target.value })}
                placeholder="Alamat lengkap pesantren..."
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Link Instagram</label>
                <input
                  type="text"
                  className="input-field"
                  value={footerForm.footer_instagram}
                  onChange={(e) => setFooterForm({ ...footerForm, footer_instagram: e.target.value })}
                  placeholder="https://instagram.com/akunpesantren"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Teks Hak Cipta (Copyright)</label>
                <input
                  type="text"
                  className="input-field"
                  value={footerForm.footer_copyright}
                  onChange={(e) => setFooterForm({ ...footerForm, footer_copyright: e.target.value })}
                  placeholder="© 2026 Pesantren Roudlotul 'Ulum. Hak Cipta Dilindungi."
                  required
                />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              disabled={isSavingSettings}
              className="btn-primary py-2 px-6 flex items-center gap-2"
            >
              {isSavingSettings && <Loader2 size={16} className="animate-spin" />}
              <span>{isSavingSettings ? 'Menyimpan...' : 'Simpan Pengaturan'}</span>
            </button>
          </div>
        </form>
      ) : currentList.length === 0 ? (
        <div className="glass-panel p-12 text-center">
          <Image className="mx-auto text-slate-300 mb-4" size={48} />
          <p className="text-slate-500 font-medium">
            Belum ada {tab === 'hero' ? 'slide hero' : 'foto galeri'}. Klik tombol Tambah untuk mulai.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {currentList.map((item) => {
            const isActive = item.is_active === true || item.is_active === 1 || item.is_active === '1';

            return (
              <motion.div
                key={item.id}
                layout
                className="glass-panel overflow-hidden group relative"
              >
                <div className="relative h-48 bg-slate-100 overflow-hidden">
                  {tab === 'hero' && item.type === 'video' ? (
                    <video
                      src={item.media_url}
                      poster={item.poster_url}
                      className="w-full h-full object-cover"
                      muted
                    />
                  ) : (
                    <img
                      src={tab === 'hero' ? item.media_url : item.image_url}
                      alt={tab === 'hero' ? item.alt : item.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800&auto=format&fit=crop';
                      }}
                    />
                  )}
                  {!isActive && (
                    <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-[2px] flex flex-col items-center justify-center p-4 text-center z-10 transition-all">
                      <EyeOff className="text-amber-400 mb-1" size={24} />
                      <span className="text-white text-[11px] font-black uppercase tracking-wider bg-amber-500/90 px-3 py-1 rounded-full shadow-sm">
                        Disembunyikan (Nonaktif)
                      </span>
                      <p className="text-[10px] text-slate-300 font-medium mt-1">
                        Tidak tampil di halaman publik
                      </p>
                    </div>
                  )}
                  <div className="absolute top-3 left-3 z-20 flex items-center gap-1 bg-black/60 text-white text-[10px] font-bold px-2 py-1 rounded-full backdrop-blur-sm">
                    <GripVertical size={10} /> #{item.sort_order ?? 0}
                  </div>
                </div>

                <div className="p-5">
                  {tab === 'hero' ? (
                    <>
                      <div className="flex items-center gap-2 mb-2">
                        <span className={cn(
                          'text-[10px] font-black uppercase px-2 py-0.5 rounded-full',
                          item.type === 'video' ? 'bg-pesantren-blue/20 text-[#0d557c]' : 'bg-pesantren-green/20 text-pesantren-dark'
                        )}>
                          {item.type}
                        </span>
                      </div>
                      <h3 className="font-bold text-pesantren-dark text-sm mb-1 line-clamp-1">{item.alt}</h3>
                      {item.caption && (
                        <p className="text-xs text-slate-500 line-clamp-2">{item.caption}</p>
                      )}
                    </>
                  ) : (
                    <>
                      <span className="text-[10px] font-black uppercase text-pesantren-green">{item.category}</span>
                      <h3 className="font-bold text-pesantren-dark text-sm mt-1 mb-1 line-clamp-1">{item.title}</h3>
                      {item.description && (
                        <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>
                      )}
                    </>
                  )}

                  <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => toggleActive(item)}
                      className={cn(
                        'p-2 px-3 rounded-xl transition-all flex items-center gap-1.5 text-xs font-bold',
                        isActive
                          ? 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                          : 'text-amber-700 bg-amber-50 hover:bg-amber-100'
                      )}
                      title={isActive ? 'Klik untuk sembunyikan dari publik' : 'Klik untuk tampilkan ke publik'}
                    >
                      {isActive ? <Eye size={16} /> : <EyeOff size={16} />}
                      <span>{isActive ? 'Aktif' : 'Tersembunyi'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenModal(item)}
                      className="p-2 rounded-xl text-slate-500 hover:text-pesantren-blue hover:bg-pesantren-blue/10 transition-colors"
                      title="Edit Konten"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-xl text-slate-400 hover:text-pesantren-red hover:bg-pesantren-red/10 transition-colors ml-auto"
                      title="Hapus Konten"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={
        editingItem
          ? `Edit ${tab === 'hero' ? 'Slide Hero' : 'Foto Galeri'}`
          : `Tambah ${tab === 'hero' ? 'Slide Hero' : 'Foto Galeri'}`
      }>
        <form onSubmit={handleSubmit} className="space-y-5">
          {tab === 'hero' ? (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Foto / Video *
                </label>
                <input ref={fileInputRef} type="file" accept="image/*,video/mp4" className="hidden"
                  onChange={(e) => handleFileUpload(e, 'media')} />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center cursor-pointer hover:border-pesantren-green transition-colors"
                >
                  {mediaPreview ? (
                    heroForm.type === 'video' ? (
                      <video src={mediaPreview} className="max-h-40 mx-auto rounded-xl" controls />
                    ) : (
                      <img src={mediaPreview} alt="Preview" className="max-h-40 mx-auto rounded-xl object-cover" />
                    )
                  ) : (
                    <>
                      <Film className="mx-auto text-slate-300 mb-2" size={32} />
                      <p className="text-xs font-semibold text-slate-600">Klik untuk upload foto atau video MP4</p>
                      <p className="text-[10px] text-slate-400 mt-1">Foto max 5 MB · Video max 50 MB</p>
                    </>
                  )}
                </div>
              </div>

              {heroForm.type === 'video' && (
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Thumbnail Video (poster)
                  </label>
                  <input ref={posterInputRef} type="file" accept="image/*" className="hidden"
                    onChange={(e) => handleFileUpload(e, 'poster')} />
                  <div
                    onClick={() => posterInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center cursor-pointer hover:border-pesantren-green transition-colors"
                  >
                    {posterPreview ? (
                      <img src={posterPreview} alt="Poster" className="max-h-24 mx-auto rounded-lg" />
                    ) : (
                      <p className="text-xs text-slate-500">Upload thumbnail video (opsional)</p>
                    )}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Alt Text *</label>
                <input className="input-field" value={heroForm.alt}
                  onChange={(e) => setHeroForm({ ...heroForm, alt: e.target.value })}
                  placeholder="Contoh: Gedung pesantren Roudlotul Ulum" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Caption</label>
                <input className="input-field" value={heroForm.caption}
                  onChange={(e) => setHeroForm({ ...heroForm, caption: e.target.value })}
                  placeholder="Teks singkat di bawah judul hero" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Urutan</label>
                  <input type="number" className="input-field" value={heroForm.sort_order}
                    onChange={(e) => setHeroForm({ ...heroForm, sort_order: Number(e.target.value) })} />
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={heroForm.is_active}
                      onChange={(e) => setHeroForm({ ...heroForm, is_active: e.target.checked })}
                      className="rounded border-slate-300 text-pesantren-green focus:ring-pesantren-green" />
                    <span className="text-sm font-bold text-slate-600">Aktif</span>
                  </label>
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Foto *</label>
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
                  onChange={(e) => handleFileUpload(e, 'media')} />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center cursor-pointer hover:border-pesantren-green transition-colors"
                >
                  {mediaPreview ? (
                    <img src={mediaPreview} alt="Preview" className="max-h-40 mx-auto rounded-xl object-cover" />
                  ) : (
                    <>
                      <Image className="mx-auto text-slate-300 mb-2" size={32} />
                      <p className="text-xs font-semibold text-slate-600">Klik untuk upload foto</p>
                    </>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Judul *</label>
                <input className="input-field" value={galeriForm.title}
                  onChange={(e) => setGaleriForm({ ...galeriForm, title: e.target.value })}
                  placeholder="Contoh: Setoran Hafalan Santri" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Kategori</label>
                <select className="input-field" value={galeriForm.category}
                  onChange={(e) => setGaleriForm({ ...galeriForm, category: e.target.value })}>
                  {GALERI_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Deskripsi</label>
                <textarea className="input-field min-h-[80px]" value={galeriForm.description}
                  onChange={(e) => setGaleriForm({ ...galeriForm, description: e.target.value })}
                  placeholder="Keterangan singkat foto..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Urutan</label>
                  <input type="number" className="input-field" value={galeriForm.sort_order}
                    onChange={(e) => setGaleriForm({ ...galeriForm, sort_order: Number(e.target.value) })} />
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={galeriForm.is_active}
                      onChange={(e) => setGaleriForm({ ...galeriForm, is_active: e.target.checked })}
                      className="rounded border-slate-300 text-pesantren-green focus:ring-pesantren-green" />
                    <span className="text-sm font-bold text-slate-600">Aktif</span>
                  </label>
                </div>
              </div>
            </>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setIsModalOpen(false)} className="btn-secondary flex-1">
              <X size={16} /> Batal
            </button>
            <button type="submit" disabled={isSubmitting} className="btn-primary flex-1">
              {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : null}
              Simpan
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
