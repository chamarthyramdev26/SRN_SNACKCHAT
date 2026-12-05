import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { BrandEmblem } from '../ui/BrandLogo';

const INTRO_FOOD_IMAGE =
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=1200&q=85';

const PARTICLES = [
  { id: 1, x: '14%', y: '22%', size: 6, delay: 0.2, duration: 5.5 },
  { id: 2, x: '82%', y: '18%', size: 8, delay: 0.6, duration: 6.2 },
  { id: 3, x: '22%', y: '76%', size: 5, delay: 0.9, duration: 5.8 },
  { id: 4, x: '76%', y: '72%', size: 7, delay: 0.4, duration: 6.5 },
  { id: 5, x: '50%', y: '12%', size: 4, delay: 1.1, duration: 5.0 },
  { id: 6, x: '90%', y: '48%', size: 6, delay: 0.7, duration: 6.0 },
];

export function CinematicIntro({ isOpen, onComplete }) {
  const shouldReduceMotion = useReducedMotion();
  const [stage, setStage] = useState(1);

  useEffect(() => {
    if (!isOpen) return;

    if (shouldReduceMotion) {
      const timer = setTimeout(() => {
        onComplete();
      }, 900);
      return () => clearTimeout(timer);
    }

    setStage(1);
    const t1 = setTimeout(() => setStage(2), 250);
    const t2 = setTimeout(() => setStage(3), 950);
    const t3 = setTimeout(() => setStage(4), 1550);
    const t4 = setTimeout(() => setStage(5), 2150);
    const t5 = setTimeout(() => onComplete(), 4100);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      clearTimeout(t5);
    };
  }, [isOpen, shouldReduceMotion, onComplete]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="cinematic-intro"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: shouldReduceMotion ? 1 : 1.03,
            transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-midnight text-ivory px-6"
          role="dialog"
          aria-label="SNACKCHAT ~SRN opening animation"
        >
          {/* Subtle radial emerald aura */}
          <div
            className="pointer-events-none absolute inset-0 opacity-50"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, rgba(38, 116, 91, 0.42) 0%, rgba(16, 45, 39, 0) 68%)',
            }}
          />

          {/* Floating champagne particles */}
          {!shouldReduceMotion &&
            PARTICLES.map((p) => (
              <motion.span
                key={p.id}
                className="pointer-events-none absolute rounded-full bg-champagne/35 blur-[0.5px]"
                style={{ left: p.x, top: p.y, width: p.size, height: p.size }}
                initial={{ opacity: 0, y: 12 }}
                animate={{
                  opacity: [0, 0.75, 0.25, 0.65, 0],
                  y: [-10, -28, -14, -36],
                }}
                transition={{
                  duration: p.duration,
                  delay: p.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              />
            ))}

          {/* Skip button */}
          <button
            type="button"
            onClick={onComplete}
            className="absolute top-6 right-6 z-20 inline-flex items-center gap-1.5 rounded-full border border-champagne/30 bg-midnight/60 px-4 py-2 text-xs font-medium uppercase tracking-[0.18em] text-champagne backdrop-blur-md transition hover:border-champagne hover:bg-champagne hover:text-midnight focus:outline-none focus:ring-2 focus:ring-champagne"
          >
            Skip Intro
            <ArrowRight className="h-3.5 w-3.5" />
          </button>

          {/* Centerpiece Stage */}
          <div className="relative z-10 flex max-w-2xl flex-col items-center text-center">
            {/* Step 2: Animated Champagne Brand Symbol */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.78 }}
              animate={
                stage >= 2 || shouldReduceMotion
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 0, scale: 0.78 }
              }
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="mb-6"
            >
              <BrandEmblem className="h-20 w-20 sm:h-24 sm:w-24" animate={!shouldReduceMotion} />
            </motion.div>

            {/* Step 3: SNACKCHAT ~SRN lettering reveal */}
            <div className="overflow-hidden">
              <motion.h1
                initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 36 }}
                animate={
                  stage >= 3 || shouldReduceMotion
                    ? { opacity: 1, y: 0 }
                    : { opacity: 0, y: 36 }
                }
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className="font-display text-4xl font-semibold tracking-tight text-ivory sm:text-6xl"
              >
                SNACKCHAT{' '}
                <span className="font-mono text-2xl font-medium tracking-widest text-champagne sm:text-4xl">
                  ~SRN
                </span>
              </motion.h1>
            </div>

            {/* Step 4: Tagline reveal */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, letterSpacing: '0.45em' }}
              animate={
                stage >= 4 || shouldReduceMotion
                  ? { opacity: 1, letterSpacing: '0.28em' }
                  : { opacity: 0, letterSpacing: '0.45em' }
              }
              transition={{ duration: 0.7, ease: 'easeOut' }}
              className="mt-3 flex items-center gap-2 text-xs font-medium uppercase text-champagne sm:text-sm"
            >
              <Sparkles className="h-3.5 w-3.5 text-champagne" />
              <span>BITE INTO THE VIBE.</span>
              <Sparkles className="h-3.5 w-3.5 text-champagne" />
            </motion.div>

            {/* Step 5: Premium Food Visual Entrance */}
            <motion.div
              initial={
                shouldReduceMotion
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 0, y: 28, scale: 0.92 }
              }
              animate={
                stage >= 5 || shouldReduceMotion
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 0, y: 28, scale: 0.92 }
              }
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 w-64 sm:w-80"
            >
              <div className="relative overflow-hidden rounded-2xl border border-champagne/35 bg-midnight/50 p-1.5 shadow-editorial-lg">
                <div className="relative aspect-[16/10] overflow-hidden rounded-xl">
                  <motion.img
                    src={INTRO_FOOD_IMAGE}
                    alt="SNACKCHAT ~SRN Artisan Food"
                    className="h-full w-full object-cover"
                    initial={shouldReduceMotion ? { scale: 1 } : { scale: 1.14 }}
                    animate={stage >= 5 ? { scale: 1.02 } : { scale: 1.14 }}
                    transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-midnight/80 via-transparent to-transparent" />
                  <span className="absolute bottom-2.5 left-3 font-mono text-[10px] uppercase tracking-[0.2em] text-champagne">
                    VIT-AP Main Gate • Freshly Crafted
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Progress bar */}
          {!shouldReduceMotion && (
            <div className="absolute bottom-8 left-1/2 h-0.5 w-40 -translate-x-1/2 overflow-hidden rounded-full bg-champagne/20">
              <motion.div
                className="h-full bg-champagne"
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 4.0, ease: 'linear' }}
              />
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
