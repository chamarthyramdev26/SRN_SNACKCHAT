import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ArrowRight, Sparkles } from 'lucide-react';

export function HeroSlideshow({ slides = [], previewMode = false }) {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const activeSlides = slides.filter((s) => s.is_active !== false);

  useEffect(() => {
    if (currentIndex >= activeSlides.length) {
      setCurrentIndex(0);
    }
  }, [activeSlides.length, currentIndex]);

  const goNext = useCallback(() => {
    if (activeSlides.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
  }, [activeSlides.length]);

  const goPrev = useCallback(() => {
    if (activeSlides.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  }, [activeSlides.length]);

  useEffect(() => {
    if (shouldReduceMotion || paused || activeSlides.length <= 1) return;
    const timer = setInterval(goNext, 5500);
    return () => clearInterval(timer);
  }, [shouldReduceMotion, paused, activeSlides.length, goNext]);

  if (activeSlides.length === 0) return null;

  const slide = activeSlides[currentIndex] || activeSlides[0];

  const handleExplore = () => {
    if (previewMode) return;
    if (slide.target_type === 'product' && slide.target_value) {
      navigate(`/menu?highlight=${encodeURIComponent(slide.target_value)}`);
      return;
    }
    if (slide.target_type === 'url' && slide.target_value) {
      if (slide.target_value.startsWith('http')) {
        window.open(slide.target_value, '_blank', 'noopener,noreferrer');
      } else {
        navigate(slide.target_value);
      }
      return;
    }
    if (slide.target_value && slide.target_value !== 'all') {
      navigate(`/menu?category=${encodeURIComponent(slide.target_value)}`);
      return;
    }
    navigate('/menu');
  };

  return (
    <section
      className={`relative w-full overflow-hidden bg-midnight ${
        previewMode
          ? 'h-[360px] rounded-2xl border border-midnight/15'
          : 'mt-[64px] h-[62vh] min-h-[410px] max-h-[640px] sm:mt-[72px]'
      }`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Featured food slideshow"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={slide.id || currentIndex}
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0.35, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0.25 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <img
            src={slide.image_url}
            alt={slide.headline}
            className="h-full w-full object-cover"
          />
          {/* Deep Emerald atmospheric gradient for crisp text contrast */}
          <div className="absolute inset-0 bg-gradient-to-r from-midnight/90 via-midnight/55 to-midnight/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-midnight/80 via-transparent to-midnight/25" />
        </motion.div>
      </AnimatePresence>

      {/* Slide Content Overlay */}
      <div className="relative z-10 mx-auto flex h-full max-w-7xl items-end px-4 pb-12 sm:items-center sm:px-6 sm:pb-0 lg:px-8">
        <motion.div
          key={`copy-${slide.id || currentIndex}`}
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="max-w-xl space-y-4 text-ivory"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne/40 bg-midnight/75 px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-champagne backdrop-blur-md">
              <Sparkles className="h-3 w-3" />
              SNACKCHAT ~SRN
            </span>
            {slide.price_label && (
              <span className="rounded-full bg-champagne px-3.5 py-1 font-mono text-xs font-semibold text-midnight shadow-sm">
                {slide.price_label}
              </span>
            )}
          </div>

          <h1 className="font-display text-3xl font-semibold leading-[1.08] tracking-tight text-ivory sm:text-5xl lg:text-6xl">
            {slide.headline}
          </h1>

          {slide.description && (
            <p className="max-w-md text-sm leading-relaxed text-ivory/85 sm:text-base">
              {slide.description}
            </p>
          )}

          <div className="pt-1">
            <button
              type="button"
              onClick={handleExplore}
              className="group inline-flex items-center gap-2.5 rounded-full bg-champagne px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-midnight shadow-editorial-lg transition hover:bg-white"
            >
              <span>{slide.cta_text || 'EXPLORE MENU'}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </motion.div>
      </div>

      {/* Previous / Next Controls */}
      {activeSlides.length > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            className="absolute left-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-champagne/30 bg-midnight/65 text-champagne backdrop-blur-md transition hover:bg-champagne hover:text-midnight sm:left-5"
            aria-label="Previous slide"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            className="absolute right-3 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-champagne/30 bg-midnight/65 text-champagne backdrop-blur-md transition hover:bg-champagne hover:text-midnight sm:right-5"
            aria-label="Next slide"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Slide Indicators */}
          <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-midnight/60 px-3 py-1.5 backdrop-blur-md">
            {activeSlides.map((s, idx) => {
              const active = idx === currentIndex;
              return (
                <button
                  key={s.id || idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    active ? 'w-7 bg-champagne' : 'w-2 bg-ivory/40 hover:bg-ivory/75'
                  }`}
                />
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
