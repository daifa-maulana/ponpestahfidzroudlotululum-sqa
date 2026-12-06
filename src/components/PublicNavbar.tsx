import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  ChevronDown, 
  Menu, 
  X, 
  ArrowUpRight, 
  LayoutGrid, 
  Building, 
  BookOpen, 
  Newspaper, 
  Camera, 
  Calendar, 
  Phone,
  Shield,
  MapPin,
  ExternalLink
} from 'lucide-react';
import { cn } from '../utils/cn';
import { CAMPUS_SUBTITLE } from '../constants/campus';

interface PublicNavbarProps {
  transparent?: boolean;
}

export default function PublicNavbar({ transparent = false }: PublicNavbarProps) {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const dropdownTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const currentPath = location.pathname;

  useEffect(() => {
    if (!transparent) {
      setIsScrolled(true);
      return;
    }
    const onScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [transparent]);

  const isTransparent = transparent && !isScrolled && !isOpen;

  // Auto close on route change
  useEffect(() => {
    setIsOpen(false);
    setIsDrawerOpen(false);
    setActiveDropdown(null);
  }, [currentPath]);

  // Prevent body scroll when drawer is open
  useEffect(() => {
    if (isDrawerOpen || isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isDrawerOpen, isOpen]);

  const handleMouseEnter = (name: string) => {
    if (dropdownTimeoutRef.current) clearTimeout(dropdownTimeoutRef.current);
    setActiveDropdown(name);
  };

  const handleMouseLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 150);
  };

  const informasiSubmenu = [
    {
      title: 'Warta & Artikel',
      desc: 'Kabar kegiatan & wawasan menghafal Al-Qur\'an',
      path: '/artikel',
      icon: Newspaper,
    },
    {
      title: 'Galeri Dokumentasi',
      desc: 'Foto kegiatan santri mukim di Parongpong',
      path: '/galeri',
      icon: Camera,
    },
    {
      title: 'Agenda Acara',
      desc: 'Jadwal tasmi\', imtihan, dan evaluasi berkala',
      path: '/agenda',
      icon: Calendar,
    },
  ];

  const programSubmenu = [
    {
      title: 'Program & Kurikulum',
      desc: 'Metode Yanbu\'a, Bin-Nadzhor & Bil-Ghoib',
      path: '/fitur',
      icon: BookOpen,
    },
    {
      title: 'Profil & Legalitas',
      desc: 'Sejarah, visi misi & Yayasan Ubaydillah Al Bisyri',
      path: '/tentang',
      icon: Shield,
    },
  ];

  const isInformasiActive = currentPath === '/artikel' || currentPath === '/galeri' || currentPath === '/agenda' || currentPath.startsWith('/artikel/');
  const isProgramActive = currentPath === '/fitur' || currentPath === '/tentang';

  return (
    <>
      {/* Top Navbar - Completely seamless in transparent mode with zero dividing lines */}
      <header className={cn(
        "fixed top-0 w-full z-40 transition-all duration-300",
        isTransparent
          ? "bg-transparent border-none shadow-none"
          : "bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
      )}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 md:h-18 flex items-center justify-between">
          {/* Logo & Pesantren Identity */}
          <Link to="/" className="flex items-center gap-2 sm:gap-3 shrink min-w-0 group">
            <div className="relative shrink-0">
              <img 
                src="/logo.png" 
                alt="Logo Pesantren Roudlotul Ulum" 
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-full relative z-10 bg-white p-0.5 object-contain border border-stone-200 shadow-2xs group-hover:scale-105 transition-transform" 
                onError={(e) => { e.currentTarget.src = 'https://ui-avatars.com/api/?name=RU&background=A4C95A&color=1a2e12'; }} 
              />
            </div>
            <div className="min-w-0 max-w-[125px] xs:max-w-[180px] sm:max-w-none">
              <span className={cn(
                "text-sm sm:text-lg font-display font-black tracking-tight block leading-tight transition-colors truncate",
                isTransparent ? "text-white" : "text-slate-900 group-hover:text-emerald-900"
              )}>
                Roudlotul &apos;Ulum
              </span>
              <span className={cn(
                "text-[8px] sm:text-[10px] font-bold uppercase tracking-wider block transition-colors truncate",
                isTransparent ? "text-pesantren-green font-extrabold" : "text-stone-500"
              )}>
                {CAMPUS_SUBTITLE}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation: Calm, breathing, max 5 items */}
          <nav className={cn(
            "hidden lg:flex items-center space-x-7 shrink-0 text-[13px] font-semibold transition-colors",
            isTransparent ? "text-white/90" : "text-slate-700"
          )}>
            {/* Beranda */}
            <Link
              to="/"
              className={cn(
                "transition-colors py-1.5 relative",
                isTransparent ? "hover:text-pesantren-green" : "hover:text-emerald-800",
                currentPath === '/' ? (isTransparent ? "text-white font-black" : "text-slate-950 font-black") : ""
              )}
            >
              Beranda
              {currentPath === '/' && (
                <span className="absolute -bottom-1 left-0 w-full h-[2.5px] bg-pesantren-green rounded-full" />
              )}
            </Link>

            {/* Pondok Putra */}
            <Link
              to="/pondok-putra"
              className={cn(
                "transition-colors py-1.5 relative",
                isTransparent ? "hover:text-pesantren-green" : "hover:text-emerald-800",
                currentPath === '/pondok-putra' ? (isTransparent ? "text-white font-black" : "text-slate-950 font-black") : ""
              )}
            >
              Pondok Putra
              {currentPath === '/pondok-putra' && (
                <span className="absolute -bottom-1 left-0 w-full h-[2.5px] bg-pesantren-green rounded-full" />
              )}
            </Link>

            {/* Pondok Putri */}
            <Link
              to="/pondok-putri"
              className={cn(
                "transition-colors py-1.5 relative",
                isTransparent ? "hover:text-pesantren-green" : "hover:text-emerald-800",
                currentPath === '/pondok-putri' ? (isTransparent ? "text-white font-black" : "text-slate-950 font-black") : ""
              )}
            >
              Pondok Putri
              {currentPath === '/pondok-putri' && (
                <span className="absolute -bottom-1 left-0 w-full h-[2.5px] bg-pesantren-green rounded-full" />
              )}
            </Link>

            {/* Program & Profil (Dropdown) */}
            <div 
              className="relative"
              onMouseEnter={() => handleMouseEnter('program')}
              onMouseLeave={handleMouseLeave}
            >
              <button
                type="button"
                className={cn(
                  "flex items-center gap-1 transition-colors py-1.5 relative focus:outline-none cursor-pointer",
                  isTransparent ? "hover:text-pesantren-green" : "hover:text-emerald-800",
                  isProgramActive ? (isTransparent ? "text-white font-black" : "text-slate-950 font-black") : ""
                )}
              >
                <span>Program</span>
                <ChevronDown size={14} className={cn("transition-transform duration-200", isTransparent ? "text-white/60" : "text-stone-400", activeDropdown === 'program' ? "rotate-180" : "")} />
                {isProgramActive && (
                  <span className="absolute -bottom-1 left-0 w-full h-[2.5px] bg-pesantren-green rounded-full" />
                )}
              </button>

              {activeDropdown === 'program' && (
                <div className="absolute top-full left-0 pt-2 w-72 animate-in fade-in slide-in-from-top-1 duration-150 z-50">
                  <div className="bg-white rounded-2xl border border-stone-200 shadow-xl p-2 space-y-1 text-slate-800">
                    {programSubmenu.map((sub) => (
                      <Link
                        key={sub.path}
                        to={sub.path}
                        className={cn(
                          "flex items-start gap-3 p-2.5 rounded-xl transition-all group/item hover:bg-stone-50",
                          currentPath === sub.path ? "bg-stone-50" : ""
                        )}
                      >
                        <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center text-slate-700 shrink-0 mt-0.5 group-hover/item:text-pesantren-dark group-hover/item:bg-pesantren-green/20 transition-colors">
                          <sub.icon size={16} />
                        </div>
                        <div>
                          <span className="block text-xs font-bold text-slate-950 group-hover/item:text-pesantren-dark transition-colors">
                            {sub.title}
                          </span>
                          <p className="text-[11px] text-stone-500 leading-snug mt-0.5 font-normal">
                            {sub.desc}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Informasi & Warta (Dropdown) */}
            <div 
              className="relative"
              onMouseEnter={() => handleMouseEnter('informasi')}
              onMouseLeave={handleMouseLeave}
            >
              <button
                type="button"
                className={cn(
                  "flex items-center gap-1 transition-colors py-1.5 relative focus:outline-none cursor-pointer",
                  isTransparent ? "hover:text-pesantren-green" : "hover:text-emerald-800",
                  isInformasiActive ? (isTransparent ? "text-white font-black" : "text-slate-950 font-black") : ""
                )}
              >
                <span>Informasi</span>
                <ChevronDown size={14} className={cn("transition-transform duration-200", isTransparent ? "text-white/60" : "text-stone-400", activeDropdown === 'informasi' ? "rotate-180" : "")} />
                {isInformasiActive && (
                  <span className="absolute -bottom-1 left-0 w-full h-[2.5px] bg-pesantren-green rounded-full" />
                )}
              </button>

              {activeDropdown === 'informasi' && (
                <div className="absolute top-full left-0 pt-2 w-72 animate-in fade-in slide-in-from-top-1 duration-150 z-50">
                  <div className="bg-white rounded-2xl border border-stone-200 shadow-xl p-2 space-y-1 text-slate-800">
                    {informasiSubmenu.map((sub) => (
                      <Link
                        key={sub.path}
                        to={sub.path}
                        className={cn(
                          "flex items-start gap-3 p-2.5 rounded-xl transition-all group/item hover:bg-stone-50",
                          currentPath === sub.path ? "bg-stone-50" : ""
                        )}
                      >
                        <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center text-slate-700 shrink-0 mt-0.5 group-hover/item:text-pesantren-dark group-hover/item:bg-pesantren-green/20 transition-colors">
                          <sub.icon size={16} />
                        </div>
                        <div>
                          <span className="block text-xs font-bold text-slate-950 group-hover/item:text-pesantren-dark transition-colors">
                            {sub.title}
                          </span>
                          <p className="text-[11px] text-stone-500 leading-snug mt-0.5 font-normal">
                            {sub.desc}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Right Actions: Masuk Portal + Clean Menu Button */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <Link 
              to="/login" 
              className={cn(
                "px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold transition-all flex items-center gap-1 shadow-xs whitespace-nowrap",
                "bg-pesantren-green text-pesantren-dark hover:bg-[#b5db69] hover:shadow-md"
              )}
            >
              <span>Masuk Portal</span>
              <ArrowUpRight size={13} className="text-pesantren-dark hidden xs:inline" />
            </Link>

            {/* Quick Directory Drawer Button ("Cara Lain") */}
            <button
              onClick={() => setIsDrawerOpen(true)}
              aria-label="Buka Direktori Pesantren"
              className={cn(
                "hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer",
                isTransparent 
                  ? "bg-white/15 backdrop-blur-md text-white border border-white/25 hover:bg-white/25" 
                  : "bg-stone-100 text-slate-700 border border-stone-200/80 hover:bg-stone-200/70"
              )}
            >
              <LayoutGrid size={14} className={isTransparent ? "text-white/80" : "text-slate-500"} />
              <span>Direktori</span>
            </button>

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-label={isOpen ? "Tutup menu" : "Buka menu"}
              className={cn(
                "lg:hidden p-2 rounded-xl transition-colors",
                isTransparent ? "text-white hover:bg-white/15" : "text-slate-700 hover:bg-stone-100"
              )}
            >
              {isOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {isOpen && (
          <div className="lg:hidden bg-white border-b border-stone-200 px-5 py-5 space-y-4 shadow-xl max-h-[85vh] overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-150">
            {/* Campus Selector */}
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-2">
                Pondok & Asrama
              </span>
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/pondok-putra"
                  className={cn(
                    "p-3 rounded-xl border text-center transition-colors",
                    currentPath === '/pondok-putra'
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold"
                      : "bg-stone-50 border-stone-200 text-slate-800 hover:bg-stone-100"
                  )}
                >
                  <Building size={16} className="mx-auto mb-1 text-slate-600" />
                  <span className="text-xs font-semibold block">Pondok Putra</span>
                </Link>
                <Link
                  to="/pondok-putri"
                  className={cn(
                    "p-3 rounded-xl border text-center transition-colors",
                    currentPath === '/pondok-putri'
                      ? "bg-emerald-50 border-emerald-300 text-emerald-900 font-bold"
                      : "bg-stone-50 border-stone-200 text-slate-800 hover:bg-stone-100"
                  )}
                >
                  <Building size={16} className="mx-auto mb-1 text-slate-600" />
                  <span className="text-xs font-semibold block">Pondok Putri</span>
                </Link>
              </div>
            </div>

            {/* Primary Links */}
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-1">
                Navigasi Utama
              </span>
              <div className="space-y-1">
                <Link
                  to="/"
                  className={cn(
                    "block px-3 py-2 rounded-lg text-sm transition-colors",
                    currentPath === '/' ? "bg-stone-100 font-bold text-slate-950" : "text-slate-700 hover:bg-stone-50"
                  )}
                >
                  Beranda
                </Link>
                <Link
                  to="/fitur"
                  className={cn(
                    "block px-3 py-2 rounded-lg text-sm transition-colors",
                    currentPath === '/fitur' ? "bg-stone-100 font-bold text-slate-950" : "text-slate-700 hover:bg-stone-50"
                  )}
                >
                  Program & Kurikulum Tahfidz
                </Link>
                <Link
                  to="/tentang"
                  className={cn(
                    "block px-3 py-2 rounded-lg text-sm transition-colors",
                    currentPath === '/tentang' ? "bg-stone-100 font-bold text-slate-950" : "text-slate-700 hover:bg-stone-50"
                  )}
                >
                  Profil & Sejarah Pesantren
                </Link>
              </div>
            </div>

            {/* Informasi Links */}
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-1">
                Warta & Media
              </span>
              <div className="space-y-1">
                <Link
                  to="/artikel"
                  className={cn(
                    "block px-3 py-2 rounded-lg text-sm transition-colors",
                    currentPath.startsWith('/artikel') ? "bg-stone-100 font-bold text-slate-950" : "text-slate-700 hover:bg-stone-50"
                  )}
                >
                  Warta & Artikel
                </Link>
                <Link
                  to="/galeri"
                  className={cn(
                    "block px-3 py-2 rounded-lg text-sm transition-colors",
                    currentPath === '/galeri' ? "bg-stone-100 font-bold text-slate-950" : "text-slate-700 hover:bg-stone-50"
                  )}
                >
                  Galeri Dokumentasi
                </Link>
                <Link
                  to="/agenda"
                  className={cn(
                    "block px-3 py-2 rounded-lg text-sm transition-colors",
                    currentPath === '/agenda' ? "bg-stone-100 font-bold text-slate-950" : "text-slate-700 hover:bg-stone-50"
                  )}
                >
                  Agenda Acara & Evaluasi
                </Link>
              </div>
            </div>

            {/* Mobile Portal CTA */}
            <div className="pt-3 border-t border-stone-200 space-y-2">
              <Link
                to="/login"
                className="w-full py-2.5 rounded-xl bg-emerald-900 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-xs"
              >
                <span>Masuk Portal Wali Santri</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Clean Fullscreen / Slide-Over Direktori ("Cara Lain") */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div 
            onClick={() => setIsDrawerOpen(false)} 
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity duration-300 animate-in fade-in"
          />

          {/* Drawer Panel */}
          <aside className="relative z-10 w-full max-w-lg bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300 border-l border-stone-200">
            <div>
              {/* Drawer Header */}
              <div className="p-6 border-b border-stone-200 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-display font-black text-slate-900">
                    Direktori Resmi Pesantren
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Roudlotul &apos;Ulum • Parongpong, Bandung Barat
                  </p>
                </div>
                <button
                  onClick={() => setIsDrawerOpen(false)}
                  aria-label="Tutup direktori"
                  className="w-9 h-9 rounded-xl bg-stone-100 text-slate-600 hover:bg-stone-200 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Drawer Content Directory */}
              <div className="p-6 space-y-7">
                {/* Section 1: Kampus & Asrama */}
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 block mb-3">
                    Kampus Santri Berasrama
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Link
                      to="/pondok-putra"
                      className="p-4 rounded-xl border border-stone-200 bg-stone-50/60 hover:bg-emerald-50/40 hover:border-emerald-300 transition-all group"
                    >
                      <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block mb-1">
                        Khusus Santri Putra
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 group-hover:text-emerald-900 mb-1">
                        Pondok Tahfidz Putra
                      </h4>
                      <p className="text-[11px] text-stone-500 leading-snug">
                        Disiplin mandiri, sholat berjamaah 5 waktu, asuhan asatidz 24 jam.
                      </p>
                    </Link>

                    <Link
                      to="/pondok-putri"
                      className="p-4 rounded-xl border border-stone-200 bg-stone-50/60 hover:bg-emerald-50/40 hover:border-emerald-300 transition-all group"
                    >
                      <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block mb-1">
                        Khusus Santriwati
                      </span>
                      <h4 className="text-sm font-bold text-slate-900 group-hover:text-emerald-900 mb-1">
                        Pondok Tahfidz Putri
                      </h4>
                      <p className="text-[11px] text-stone-500 leading-snug">
                        Lingkungan asri steril, asuhan ustadzah mukim 24 jam, fiqih nisa&apos;.
                      </p>
                    </Link>
                  </div>
                </div>

                {/* Section 2: Kurikulum & Profil */}
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 block mb-3">
                    Pendidikan & Lembaga
                  </span>
                  <div className="space-y-2">
                    <Link
                      to="/fitur"
                      className="flex items-center justify-between p-3 rounded-xl border border-stone-200/80 hover:bg-stone-50 transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <BookOpen size={16} className="text-emerald-800" />
                        <div>
                          <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-900 block">
                            Program & Kurikulum Tahfidz
                          </span>
                          <span className="text-[11px] text-stone-500">
                            Metode Yanbu&apos;a, Bin-Nadzhor 30 Juz & Bil-Ghoib
                          </span>
                        </div>
                      </div>
                      <ChevronDown size={14} className="-rotate-90 text-stone-400 group-hover:translate-x-0.5 transition-transform" />
                    </Link>

                    <Link
                      to="/tentang"
                      className="flex items-center justify-between p-3 rounded-xl border border-stone-200/80 hover:bg-stone-50 transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <Shield size={16} className="text-emerald-800" />
                        <div>
                          <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-900 block">
                            Profil & Legalitas Yayasan
                          </span>
                          <span className="text-[11px] text-stone-500">
                            Yayasan Ubaydillah Al Bisyri & struktur kepengurusan
                          </span>
                        </div>
                      </div>
                      <ChevronDown size={14} className="-rotate-90 text-stone-400 group-hover:translate-x-0.5 transition-transform" />
                    </Link>
                  </div>
                </div>

                {/* Section 3: Warta & Dokumentasi */}
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 block mb-3">
                    Warta & Dokumentasi
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    <Link
                      to="/artikel"
                      className="p-3 rounded-xl border border-stone-200 text-center hover:bg-stone-50 transition-colors"
                    >
                      <Newspaper size={16} className="mx-auto mb-1 text-slate-600" />
                      <span className="text-xs font-semibold text-slate-800 block">Artikel</span>
                    </Link>
                    <Link
                      to="/galeri"
                      className="p-3 rounded-xl border border-stone-200 text-center hover:bg-stone-50 transition-colors"
                    >
                      <Camera size={16} className="mx-auto mb-1 text-slate-600" />
                      <span className="text-xs font-semibold text-slate-800 block">Galeri</span>
                    </Link>
                    <Link
                      to="/agenda"
                      className="p-3 rounded-xl border border-stone-200 text-center hover:bg-stone-50 transition-colors"
                    >
                      <Calendar size={16} className="mx-auto mb-1 text-slate-600" />
                      <span className="text-xs font-semibold text-slate-800 block">Agenda</span>
                    </Link>
                  </div>
                </div>

                {/* Section 4: Kontak & Lokasi */}
                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2.5 text-xs text-stone-600">
                  <div className="flex items-start gap-2.5">
                    <MapPin size={15} className="text-emerald-800 shrink-0 mt-0.5" />
                    <span>Jl. Cihanjuang No. 199, Parongpong, Kab. Bandung Barat, Jawa Barat</span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone size={15} className="text-emerald-800 shrink-0" />
                    <span>WhatsApp Layanan & Konsultasi PSB</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-6 border-t border-stone-200 bg-stone-50/70">
              <Link
                to="/login"
                className="w-full py-3 rounded-xl bg-emerald-900 hover:bg-emerald-800 text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                <span>Masuk ke Portal Santri & Wali</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
