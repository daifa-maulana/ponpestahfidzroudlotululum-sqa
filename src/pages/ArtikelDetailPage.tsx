import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import PublicNavbar from '../components/PublicNavbar';
import PublicFooter from '../components/PublicFooter';
import { 
  Calendar, Clock, User, ArrowLeft, Share2, Check, 
  MapPin, Tag, BookOpen, ChevronRight, MessageCircle, 
  Facebook, Copy, Sparkles, Building2 
} from 'lucide-react';
import { getStoredArticles, type ArtikelItem } from '../constants/artikelItems';

export default function ArtikelDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const allArticles = getStoredArticles();
  const article = allArticles.find(
    (a) => a.slug === slug || a.id === slug
  );

  // Related articles (same category or latest, excluding current)
  const relatedArticles = allArticles
    .filter((a) => a.id !== article?.id)
    .slice(0, 3);

  // Track scroll progress
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollTop;
      const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      if (windowHeight > 0) {
        setScrollProgress((totalScroll / windowHeight) * 100);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // SEO & Geo Meta injection
  useEffect(() => {
    if (!article) return;

    const prevTitle = document.title;
    const pageUrl = typeof window !== 'undefined' ? window.location.href : '';
    const fullImageUrl = article.image.startsWith('http')
      ? article.image
      : `${window.location.origin}${article.image}`;

    document.title = `${article.title} | Pesantren Tahfidz Roudlotul 'Ulum`;

    const setOrCreateMeta = (attr: string, key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
      return el;
    };

    // Standard SEO
    setOrCreateMeta('name', 'description', article.excerpt);
    setOrCreateMeta('name', 'author', article.author);
    setOrCreateMeta(
      'name',
      'keywords',
      `pondok pesantren tahfidz roudlotul ulum, tahfidz quran bandung barat, santri parongpong cihanjuang, ${article.category}, ${article.title}`
    );
    setOrCreateMeta('name', 'robots', 'index, follow, max-image-preview:large');

    // Open Graph (Facebook, WhatsApp preview)
    setOrCreateMeta('property', 'og:title', article.title);
    setOrCreateMeta('property', 'og:description', article.excerpt);
    setOrCreateMeta('property', 'og:image', fullImageUrl);
    setOrCreateMeta('property', 'og:url', pageUrl);
    setOrCreateMeta('property', 'og:type', 'article');
    setOrCreateMeta('property', 'og:site_name', "Pondok Pesantren Tahfidz Roudlotul 'Ulum");
    setOrCreateMeta('property', 'article:section', article.category);
    setOrCreateMeta('property', 'article:published_time', article.date);

    // Twitter Card
    setOrCreateMeta('name', 'twitter:card', 'summary_large_image');
    setOrCreateMeta('name', 'twitter:title', article.title);
    setOrCreateMeta('name', 'twitter:description', article.excerpt);
    setOrCreateMeta('name', 'twitter:image', fullImageUrl);

    // GEO-Friendly Meta Tags (Parongpong, Bandung Barat, Jawa Barat)
    setOrCreateMeta('name', 'geo.region', 'ID-JB');
    setOrCreateMeta('name', 'geo.placename', 'Parongpong, Kabupaten Bandung Barat, Jawa Barat, Indonesia');
    setOrCreateMeta('name', 'geo.position', '-6.8373;107.5921');
    setOrCreateMeta('name', 'ICBM', '-6.8373, 107.5921');

    // Schema.org JSON-LD Structured Data
    const jsonLdId = 'article-jsonld-schema';
    let scriptTag = document.getElementById(jsonLdId) as HTMLScriptElement | null;
    if (!scriptTag) {
      scriptTag = document.createElement('script');
      scriptTag.id = jsonLdId;
      scriptTag.type = 'application/ld+json';
      document.head.appendChild(scriptTag);
    }

    const structuredData = {
      '@context': 'https://schema.org',
      '@type': ['BlogPosting', 'Article'],
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': pageUrl,
      },
      headline: article.title,
      description: article.excerpt,
      image: [fullImageUrl],
      datePublished: article.date,
      dateModified: article.date,
      inLanguage: 'id-ID',
      author: {
        '@type': 'Organization',
        name: article.author || "Pondok Pesantren Tahfidz Roudlotul 'Ulum",
        url: 'https://ponpestahfidzroudlotululum.ponpes.id',
      },
      publisher: {
        '@type': 'EducationalOrganization',
        name: "Pondok Pesantren Tahfidz Roudlotul 'Ulum",
        url: 'https://ponpestahfidzroudlotululum.ponpes.id',
        logo: {
          '@type': 'ImageObject',
          url: `${window.location.origin}/logo.png`,
        },
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Jl. Cihanjuang Gg. Mandiri 1 No. 51, RT. 02 / RW. 09',
          addressLocality: 'Parongpong',
          addressRegion: 'Kabupaten Bandung Barat, Jawa Barat',
          postalCode: '40559',
          addressCountry: 'ID',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: -6.8373,
          longitude: 107.5921,
        },
      },
      contentLocation: {
        '@type': 'Place',
        name: "Pondok Pesantren Tahfidz Roudlotul 'Ulum",
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Parongpong',
          addressRegion: 'Jawa Barat',
          addressCountry: 'ID',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: -6.8373,
          longitude: 107.5921,
        },
      },
      articleSection: article.category,
      articleBody: article.content,
    };

    scriptTag.textContent = JSON.stringify(structuredData);

    return () => {
      document.title = prevTitle;
      const el = document.getElementById(jsonLdId);
      if (el) el.remove();
    };
  }, [article]);

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleShareWhatsApp = () => {
    if (!article) return;
    const text = `*${article.title}*\n\n${article.excerpt}\n\nBaca selengkapnya di:\n${window.location.href}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handleShareFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, '_blank');
  };

  if (!article) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
        <PublicNavbar />
        <main className="flex-1 flex items-center justify-center pt-24 pb-16 px-4">
          <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200 text-center shadow-lg">
            <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <BookOpen size={30} />
            </div>
            <h1 className="text-xl font-bold text-slate-800 mb-2">Artikel Tidak Ditemukan</h1>
            <p className="text-xs text-slate-500 leading-relaxed mb-6">
              Maaf, tautan artikel yang Anda tuju mungkin telah dipindahkan atau dihapus dari sistem.
            </p>
            <Link
              to="/artikel"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-pesantren-dark text-white text-xs font-bold hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Kembali ke Halaman Artikel</span>
            </Link>
          </div>
        </main>
        <PublicFooter />
      </div>
    );
  }

  // Parse paragraphs and formatted text
  const paragraphs = article.content.split('\n\n').filter(Boolean);

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Prestasi':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'Tips Tahfidz':
        return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Pengumuman':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Kajian':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-300';
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfcfd] text-slate-800 font-sans flex flex-col antialiased selection:bg-pesantren-green selection:text-pesantren-dark">
      {/* Scroll Progress Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-slate-200/50">
        <div 
          className="h-full bg-gradient-to-r from-pesantren-green to-emerald-600 transition-all duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      <PublicNavbar />

      <main className="flex-1 pt-24 pb-20 px-4 sm:px-6">
        <article className="max-w-4xl mx-auto">
          {/* Breadcrumbs Navigation */}
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
            <Link to="/" className="hover:text-slate-900 transition-colors">Beranda</Link>
            <ChevronRight size={12} className="text-slate-400" />
            <Link to="/artikel" className="hover:text-slate-900 transition-colors">Artikel & Warta</Link>
            <ChevronRight size={12} className="text-slate-400" />
            <span className="font-semibold text-slate-800 truncate max-w-[220px] sm:max-w-sm">
              {article.category}
            </span>
          </nav>

          {/* Article Header */}
          <header className="mb-8">
            <div className="flex flex-wrap items-center gap-2.5 mb-4">
              <span className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider border ${getCategoryColor(article.category)}`}>
                {article.category}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                <Clock size={13} className="text-slate-400" />
                {article.readTime} baca
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                <Calendar size={13} className="text-slate-400" />
                {article.date}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-display font-black text-slate-950 leading-tight tracking-tight mb-4">
              {article.title}
            </h1>

            {/* Author info & Location Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 py-3.5 border-y border-slate-200/70 text-xs text-slate-600">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-800 font-bold">
                  <User size={16} />
                </div>
                <div>
                  <p className="font-bold text-slate-900">{article.author}</p>
                  <p className="text-[11px] text-slate-400">Pondok Pesantren Tahfidz Roudlotul 'Ulum</p>
                </div>
              </div>

              {/* Geo Location Pill for Local SEO */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold border border-slate-200/80">
                <MapPin size={12} className="text-emerald-600 flex-shrink-0" />
                <span>Parongpong, Bandung Barat</span>
              </div>
            </div>
          </header>

          {/* Lead Excerpt */}
          <div className="bg-emerald-50/60 border-l-4 border-emerald-600 p-4 sm:p-5 rounded-r-2xl mb-8">
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-medium italic">
              "{article.excerpt}"
            </p>
          </div>

          {/* Featured Image (Uncropped, Full Preview) */}
          <div className="mb-10 rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200 bg-slate-900/5 shadow-md">
            <img
              src={article.image}
              alt={article.title}
              className="w-full h-auto max-h-[540px] object-cover mx-auto block"
              loading="eager"
            />
            <div className="p-3 bg-white border-t border-slate-100 text-center">
              <p className="text-[11px] text-slate-500 font-medium italic">
                Dokumentasi Kegiatan: {article.title}
              </p>
            </div>
          </div>

          {/* Article Body Content */}
          <div className="prose prose-slate max-w-none text-slate-700 text-sm sm:text-base leading-relaxed space-y-5">
            {paragraphs.map((p, idx) => {
              // Highlight quotes
              if (p.startsWith('"') || p.startsWith('“')) {
                return (
                  <blockquote key={idx} className="border-l-4 border-pesantren-green pl-4 py-2 my-4 bg-slate-50 rounded-r-xl italic text-slate-800 font-medium">
                    {p}
                  </blockquote>
                );
              }

              // Check if list
              if (p.includes('\n1.') || p.startsWith('1.')) {
                const items = p.split('\n').filter(Boolean);
                return (
                  <div key={idx} className="my-4 space-y-2 bg-slate-50/70 p-5 rounded-2xl border border-slate-100">
                    {items.map((it, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-2 flex-shrink-0" />
                        <span className="text-slate-800 text-sm sm:text-base">{it.replace(/^\d+\.\s*/, '')}</span>
                      </div>
                    ))}
                  </div>
                );
              }

              return (
                <p key={idx} className="text-slate-700 leading-relaxed text-justify font-normal">
                  {p}
                </p>
              );
            })}
          </div>

          {/* Local Geo & Institution Signature */}
          <div className="mt-10 p-5 rounded-2xl bg-gradient-to-r from-slate-50 to-emerald-50/30 border border-slate-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-emerald-700 shadow-sm flex-shrink-0">
                <Building2 size={20} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900">
                  Pondok Pesantren Tahfidz Roudlotul 'Ulum
                </h4>
                <p className="text-[11px] text-slate-500">
                  Jl. Cihanjuang Gg. Mandiri 1 No. 51, Parongpong, Kab. Bandung Barat, Jawa Barat
                </p>
              </div>
            </div>
            <Link
              to="/tentang"
              className="text-xs font-bold text-emerald-800 hover:text-emerald-950 underline flex-shrink-0"
            >
              Profil Pesantren →
            </Link>
          </div>

          {/* Social Share Bar */}
          <div className="mt-8 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Share2 size={16} className="text-slate-400" />
              <span className="text-xs font-bold text-slate-700">Bagikan Artikel Ini:</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleShareWhatsApp}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#25D366] text-white text-xs font-bold hover:bg-[#20bd5a] transition-colors shadow-sm"
              >
                <MessageCircle size={14} />
                <span>WhatsApp</span>
              </button>

              <button
                onClick={handleShareFacebook}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1877F2] text-white text-xs font-bold hover:bg-[#1464cc] transition-colors shadow-sm"
              >
                <Facebook size={14} />
                <span>Facebook</span>
              </button>

              <button
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200 transition-colors border border-slate-200"
              >
                {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                <span>{copied ? 'Tersalin!' : 'Salin Tautan'}</span>
              </button>
            </div>
          </div>

          {/* Navigation back */}
          <div className="mt-8">
            <Link
              to="/artikel"
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
            >
              <ArrowLeft size={14} />
              <span>Kembali ke Semua Artikel & Warta</span>
            </Link>
          </div>

          {/* Related Articles Section */}
          {relatedArticles.length > 0 && (
            <section className="mt-16 pt-10 border-t border-slate-200">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800 block mb-1">
                    Rekomendasi Bacaan
                  </span>
                  <h3 className="text-xl font-display font-black text-slate-900">
                    Artikel Terkait Lainnya
                  </h3>
                </div>
                <Link
                  to="/artikel"
                  className="text-xs font-bold text-slate-700 hover:text-emerald-700 transition-colors"
                >
                  Lihat Semua →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                {relatedArticles.map((rel) => (
                  <Link
                    key={rel.id}
                    to={`/artikel/${rel.slug}`}
                    className="bg-white rounded-2xl border border-slate-200 p-3 shadow-sm hover:shadow-md hover:border-pesantren-green transition-all flex flex-col group"
                  >
                    <div className="aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 mb-3 relative">
                      <img
                        src={rel.image}
                        alt={rel.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                      <span className="absolute top-2 left-2 text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-900/85 text-white">
                        {rel.category}
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 group-hover:text-emerald-700 transition-colors line-clamp-2 leading-snug mb-1.5">
                      {rel.title}
                    </h4>
                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed mt-auto">
                      {rel.date} • {rel.readTime}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* CTA Hubungi Panitia PSB */}
          <div className="mt-16 p-8 rounded-3xl bg-gradient-to-br from-[#1e3a5f] to-[#0f233a] text-white shadow-xl text-center relative overflow-hidden">
            <div className="relative z-10 max-w-lg mx-auto">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/20 text-emerald-300 text-[11px] font-bold mb-3 border border-emerald-400/30">
                <Sparkles size={13} /> Penerimaan Santri Baru (PSB)
              </span>
              <h3 className="text-xl sm:text-2xl font-display font-black mb-2">
                Wujudkan Cita-Cita Menjadi Penghafal Al-Qur'an
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 mb-6 leading-relaxed">
                Pondok Pesantren Tahfidz Roudlotul 'Ulum membuka pendaftaran santri mukim putra dan putri di Parongpong, Bandung Barat.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <a
                  href="https://wa.me/6281234567890?text=Assalamu%27alaikum,%20saya%20ingin%20konsultasi%20pendaftaran%20santri%20baru"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 bg-pesantren-green text-pesantren-dark rounded-xl text-xs font-black hover:bg-[#b8df70] transition-colors shadow-md"
                >
                  Konsultasi via WhatsApp
                </a>
                <Link
                  to="/tentang"
                  className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-colors border border-white/20"
                >
                  Lihat Fasilitas & Profil
                </Link>
              </div>
            </div>
          </div>
        </article>
      </main>

      <PublicFooter />
    </div>
  );
}
