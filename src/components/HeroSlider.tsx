import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, ChevronRight as ArrowRight, Star, Pause, Play, Loader2 } from 'lucide-react';
import { FALLBACK_HERO_SLIDES, mapHeroFromDb, type HeroSlide } from '../constants/heroSlides';
import { dataService } from '../services/data';
import { CAMPUS_LABEL, CAMPUS_SUBTITLE } from '../constants/campus';

const SLIDE_INTERVAL = 6000;

export default function HeroSlider() {
  const [slides, setSlides] = useState<HeroSlide[]>(FALLBACK_HERO_SLIDES);
  const [current, setCurrent] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    dataService.getHeroSlides()
      .then((data) => {
        if (data?.length) setSlides(mapHeroFromDb(data));
      })
      .catch(() => { /* fallback tetap dipakai */ });
  }, []);

  // Preload slide berikutnya agar transisi instan
  useEffect(() => {
    if (slides.length <= 1) return;
    const nextIdx = (current + 1) % slides.length;
    const nextSlide = slides[nextIdx];
    if (nextSlide?.type === 'image' && nextSlide.src) {
      const img = new window.Image();
      img.src = nextSlide.src;
    }
  }, [current, slides]);

  const total = slides.length;

  const goTo = useCallback(
    (index: number) => {
      if (total === 0) return;
      setCurrent((prev) => {
        const next = ((index % total) + total) % total;
        if (next !== prev) setPrevIndex(prev);
        return next;
      });
    },
    [total]
  );

  const next = useCallback(() => goTo(current + 1), [current, goTo]);
  const prev = useCallback(() => goTo(current - 1), [current, goTo]);

  useEffect(() => {
    if (isPaused || total === 0) return;
    const timer = setInterval(next, SLIDE_INTERVAL);
    return () => clearInterval(timer);
  }, [isPaused, next, total]);

  useEffect(() => {
    if (current >= total && total > 0) setCurrent(0);
  }, [current, total]);

  const slide = slides[current];

  return (
    <section className="relative w-full min-h-[100svh] flex items-end overflow-hidden">
      <div className="absolute inset-0 bg-pesantren-dark">
        <AnimatePresence initial={false}>
          {prevIndex !== null && slides[prevIndex] && (
            <motion.div
              key={`exit-${prevIndex}`}
              initial={{ opacity: 1, filter: 'blur(0px)' }}
              animate={{ opacity: 0, filter: 'blur(12px)' }}
              exit={{ opacity: 0, filter: 'blur(12px)' }}
              transition={{ duration: 0.6, ease: 'easeInOut' }}
              className="absolute inset-0"
              onAnimationComplete={() => setPrevIndex(null)}
            >
              {slides[prevIndex].type === 'video' ? (
                <video autoPlay muted loop preload="auto" playsInline poster={slides[prevIndex].poster} className="w-full h-full object-cover opacity-60">
                  <source src={slides[prevIndex].src} type="video/mp4" />
                </video>
              ) : (
                <img src={slides[prevIndex].src} alt={slides[prevIndex].alt || 'Foto kegiatan Pondok Pesantren Tahfidz Roudlotul Ulum'} className="w-full h-full object-cover opacity-60" loading="eager" fetchPriority="low" />
              )}
            </motion.div>
          )}

          {slides[current] && (
            <motion.div
              key={`enter-${current}`}
              initial={{ opacity: 0, filter: 'blur(12px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, filter: 'blur(12px)' }}
              transition={{ duration: 0.8, ease: 'easeInOut' }}
              className="absolute inset-0"
              style={{ willChange: 'opacity, filter' }}
            >
              {slides[current].type === 'video' ? (
                <video autoPlay muted loop preload="auto" playsInline poster={slides[current].poster} className="w-full h-full object-cover opacity-60">
                  <source src={slides[current].src} type="video/mp4" />
                </video>
              ) : (
                <img src={slides[current].src} alt={slides[current].alt || 'Foto kegiatan Pondok Pesantren Tahfidz Roudlotul Ulum'} className="w-full h-full object-cover opacity-60" loading="eager" fetchPriority="high" />
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-slate-950/30" />
      </div>

      <div className="relative z-10 w-full pt-20 pb-16 md:pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
            style={{ willChange: 'opacity, transform' }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs font-bold uppercase tracking-wider mb-5">
              <Star className="text-pesantren-yellow fill-pesantren-yellow" size={13} />
              <span>{CAMPUS_SUBTITLE}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl md:text-6xl font-display font-black text-white leading-[1.1] tracking-tight mb-5">
              Pondok Pesantren <br />
              <span className="text-pesantren-green">Roudlotul &apos;Ulum</span> <br />
              <span className="text-pesantren-yellow">Tahfidz {CAMPUS_LABEL}</span>
            </h1>

            <p className="text-sm sm:text-base md:text-lg text-white/90 font-medium leading-relaxed mb-8 max-w-2xl">
              Yayasan Ubaydillah Al Bisyri — lembaga pendidikan Islam yang mencetak generasi penghafal Al-Qur&apos;an berakhlak mulia, unggul dalam ilmu, dan siap berprestasi di Parongpong, Bandung Barat.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 mb-10">
              <Link
                to="/pondok-putra"
                className="px-6 py-3.5 bg-pesantren-green hover:bg-[#b5db69] text-pesantren-dark font-black text-xs sm:text-sm rounded-full flex items-center justify-center gap-2 shadow-lg shadow-pesantren-green/25 transition-all hover:scale-[1.02]"
              >
                <span>Pondok Santri Putra</span>
                <ChevronRight size={16} />
              </Link>
              <Link
                to="/pondok-putri"
                className="px-6 py-3.5 bg-black/40 hover:bg-black/60 backdrop-blur-md text-white border border-white/30 font-bold text-xs sm:text-sm rounded-full flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
              >
                <span>Pondok Santri Putri</span>
                <ChevronRight size={16} />
              </Link>
              <Link
                to="/login"
                className="px-6 py-3.5 bg-black/40 hover:bg-black/60 backdrop-blur-md text-white border border-white/30 font-bold text-xs sm:text-sm rounded-full flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
              >
                <span>Akses Portal Wali</span>
              </Link>
            </div>
          </motion.div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {slides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => goTo(i)}
                  aria-label={`Slide ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === current
                      ? 'w-10 bg-pesantren-green'
                      : 'w-3 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
              <span className="text-white/50 text-xs font-bold ml-2 tabular-nums">
                {String(current + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? 'Putar slide' : 'Jeda slide'}
                className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-white/20 transition-colors"
              >
                {isPaused ? <Play size={16} /> : <Pause size={16} />}
              </button>
              <button
                onClick={prev}
                aria-label="Slide sebelumnya"
                className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-white/20 transition-colors"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={next}
                aria-label="Slide berikutnya"
                className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white flex items-center justify-center hover:bg-white/20 transition-colors"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden md:flex flex-col items-center gap-1 text-white/40 animate-bounce">
        <div className="w-5 h-8 rounded-full border-2 border-white/30 flex items-start justify-center pt-1.5">
          <div className="w-1 h-2 bg-white/50 rounded-full" />
        </div>
      </div>
    </section>
  );
}
