import React, { useState, useEffect, useRef } from 'react';
import { 
  Newspaper, Plus, Edit2, Trash2, Search, Calendar, User, Clock, Eye, X, Upload, Loader2, Sparkles, CheckCircle2, ExternalLink 
} from 'lucide-react';
import { Modal } from '../../components/Modal';
import { useToast } from '../../hooks/useToast';
import { Toast } from '../../components/Toast';
import { getStoredArticles, saveArticles, type ArtikelItem, INITIAL_ARTIKEL_ITEMS } from '../../constants/artikelItems';
import { dataService } from '../../services/data';

export default function ArtikelManagement() {
  const [articles, setArticles] = useState<ArtikelItem[]>([]);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('Semua');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [activeArticle, setActiveArticle] = useState<ArtikelItem | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast, showToast } = useToast();

  const [formData, setFormData] = useState({
    title: '',
    category: 'Prestasi' as ArtikelItem['category'],
    author: 'Humas Pesantren',
    readTime: '3 menit',
    image: '',
    excerpt: '',
    content: '',
  });

  useEffect(() => {
    setArticles(getStoredArticles());
  }, []);

  const categories: ('Semua' | ArtikelItem['category'])[] = [
    'Semua', 'Prestasi', 'Tips Tahfidz', 'Pengumuman', 'Kajian'
  ];

  const filteredArticles = articles.filter((a) => {
    const matchCat = selectedCat === 'Semua' || a.category === selectedCat;
    const matchSearch =
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.author.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      title: '',
      category: 'Prestasi',
      author: 'Humas Pesantren',
      readTime: '3 menit',
      image: '/uploads/galeri/1781411983510-5j8osy.jpeg',
      excerpt: '',
      content: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (article: ArtikelItem) => {
    setEditingId(article.id);
    setFormData({
      title: article.title,
      category: article.category,
      author: article.author,
      readTime: article.readTime,
      image: article.image,
      excerpt: article.excerpt,
      content: article.content,
    });
    setIsModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      // Otomatis terkompresi lewat dataService.uploadKontenMedia
      const url = await dataService.uploadKontenMedia(file, 'galeri');
      setFormData((prev) => ({ ...prev, image: url }));
      showToast('Foto sampul berhasil diunggah & dikompres otomatis', 'success');
    } catch (err: any) {
      showToast(err.message || 'Gagal mengunggah foto', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) {
      showToast('Judul dan isi artikel wajib diisi', 'error');
      return;
    }

    const dateStr = new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date());

    if (editingId) {
      // Edit existing
      const updated = articles.map((a) => {
        if (a.id === editingId) {
          return {
            ...a,
            ...formData,
            slug: formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          };
        }
        return a;
      });
      setArticles(updated);
      saveArticles(updated);
      showToast('Artikel berhasil diperbarui', 'success');
    } else {
      // Add new
      const newArticle: ArtikelItem = {
        id: `art-${Date.now()}`,
        slug: formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        title: formData.title,
        category: formData.category,
        author: formData.author || 'Humas Pesantren',
        readTime: formData.readTime || '3 menit',
        image: formData.image || '/uploads/galeri/1781411983510-5j8osy.jpeg',
        excerpt: formData.excerpt || formData.content.slice(0, 150) + '...',
        content: formData.content,
        date: dateStr,
      };
      const updated = [newArticle, ...articles];
      setArticles(updated);
      saveArticles(updated);
      showToast('Artikel baru berhasil diterbitkan', 'success');
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: string, title: string) => {
    if (confirm(`Yakin ingin menghapus artikel "${title}"?`)) {
      const updated = articles.filter((a) => a.id !== id);
      setArticles(updated);
      saveArticles(updated);
      showToast('Artikel berhasil dihapus', 'info');
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-black text-slate-900 tracking-tight">
            Kelola Warta & Artikel
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Publikasikan berita kegiatan, prestasi santri, tips menghafal, dan pengumuman resmi pondok.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-pesantren-dark text-white rounded-xl text-xs sm:text-sm font-bold hover:bg-slate-800 transition-all shadow-sm flex-shrink-0"
        >
          <Plus size={16} />
          <span>Tambah Artikel Baru</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCat(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                selectedCat === cat
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul artikel..."
            className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
          />
        </div>
      </div>

      {/* Articles Table / Grid */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-100 text-[11px] font-black uppercase tracking-wider text-slate-400">
                <th className="py-3 px-4">Artikel</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">Penulis</th>
                <th className="py-3 px-4">Tanggal</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
              {filteredArticles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400 font-medium">
                    Belum ada artikel yang ditambahkan.
                  </td>
                </tr>
              ) : (
                filteredArticles.map((art) => (
                  <tr key={art.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={art.image}
                          alt={art.title}
                          className="w-12 h-10 object-cover rounded-lg border border-slate-200 flex-shrink-0"
                          onError={(e) => {
                            e.currentTarget.src = 'https://ui-avatars.com/api/?name=AR&background=A4C95A&color=fff';
                          }}
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-slate-900 truncate max-w-xs md:max-w-md">
                            {art.title}
                          </p>
                          <p className="text-[11px] text-slate-400 truncate max-w-xs md:max-w-md">
                            {art.excerpt}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-800 border border-emerald-200/60">
                        {art.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-600 font-medium">
                      {art.author}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-400 font-medium">
                      {art.date}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <a
                          href={`/artikel/${art.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                          title="Buka Halaman Publik (SEO Detail)"
                        >
                          <ExternalLink size={15} />
                        </a>
                        <button
                          onClick={() => {
                            setActiveArticle(art);
                            setIsDetailModalOpen(true);
                          }}
                          className="p-1.5 text-slate-400 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                          title="Lihat Pratinjau Modal"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(art)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit Artikel"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(art.id, art.title)}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Hapus Artikel"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Form Modal (Tambah / Edit) */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Edit Artikel Pesantren' : 'Tulis Artikel Baru'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Judul Artikel *</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Contoh: Kanza Aulia Sukses Selesaikan Tasmi' 3 Juz"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Kategori</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Prestasi">Prestasi</option>
                <option value="Tips Tahfidz">Tips Tahfidz</option>
                <option value="Pengumuman">Pengumuman</option>
                <option value="Kajian">Kajian</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Penulis</label>
              <input
                type="text"
                value={formData.author}
                onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                placeholder="Contoh: Humas Pesantren"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Estimasi Baca</label>
              <input
                type="text"
                value={formData.readTime}
                onChange={(e) => setFormData({ ...formData, readTime: e.target.value })}
                placeholder="Contoh: 3 menit"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Upload Foto Sampul dengan Kompresi Otomatis */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Foto Sampul Artikel</label>
            <div className="flex items-center gap-3">
              {formData.image && (
                <img
                  src={formData.image}
                  alt="Preview"
                  className="w-16 h-12 object-cover rounded-lg border border-slate-200"
                />
              )}
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5"
              >
                {isUploading ? (
                  <>
                    <Loader2 size={13} className="animate-spin text-emerald-600" />
                    <span>Mengompres & Mengunggah...</span>
                  </>
                ) : (
                  <>
                    <Upload size={13} />
                    <span>Pilih / Ganti Foto (Auto Kompres)</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Ringkasan Singkat (Excerpt)</label>
            <textarea
              rows={2}
              value={formData.excerpt}
              onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
              placeholder="Ringkasan 1-2 kalimat yang tampil di kartu warta..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Isi Artikel Lengkap *</label>
            <textarea
              rows={8}
              required
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="Tuliskan berita atau artikel lengkap di sini..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500 leading-relaxed font-sans"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-pesantren-dark hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors shadow-sm"
            >
              {editingId ? 'Simpan Perubahan' : 'Terbitkan Artikel'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Preview Detail Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title="Pratinjau Artikel"
      >
        {activeArticle && (
          <div className="space-y-4">
            <img
              src={activeArticle.image}
              alt={activeArticle.title}
              className="w-full h-44 object-cover rounded-xl"
            />
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-50 text-emerald-800">
                {activeArticle.category}
              </span>
              <span>•</span>
              <span>{activeArticle.author}</span>
              <span>•</span>
              <span>{activeArticle.date}</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 leading-snug">
              {activeArticle.title}
            </h2>
            <div className="text-xs text-slate-600 leading-relaxed whitespace-pre-line border-t border-slate-100 pt-3">
              {activeArticle.content}
            </div>
          </div>
        )}
      </Modal>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => {}} />}
    </div>
  );
}
