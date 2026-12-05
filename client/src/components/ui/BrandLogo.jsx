import { motion } from 'framer-motion';
import logoImg from '../../assets/logo.png';

export function BrandEmblem({ className = 'w-11 h-11', animate = false }) {
  return (
    <motion.img
      src={logoImg}
      alt="SNACKCHAT ~SRN Logo"
      className={`object-contain select-none drop-shadow-md ${className}`}
      initial={animate ? { scale: 0.72, opacity: 0, rotate: -6 } : false}
      animate={animate ? { scale: 1, opacity: 1, rotate: 0 } : false}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
    />
  );
}

export function BrandLogo({ variant = 'dark', size = 'md' }) {
  const isLight = variant === 'light';
  const sizeClasses = {
    sm: { emblem: 'w-10 h-10', title: 'text-base', sub: 'text-[9px]' },
    md: { emblem: 'w-12 h-12', title: 'text-lg sm:text-xl', sub: 'text-[10px]' },
    lg: { emblem: 'w-16 h-16', title: 'text-2xl sm:text-3xl', sub: 'text-xs' },
  }[size];

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <BrandEmblem className={sizeClasses.emblem} />
      <div className="flex flex-col leading-none">
        <div className="flex items-baseline gap-1.5">
          <span
            className={`font-display font-semibold tracking-tight ${sizeClasses.title} ${
              isLight ? 'text-ivory' : 'text-midnight'
            }`}
          >
            SNACKCHAT
          </span>
          <span
            className={`font-mono font-medium tracking-widest text-xs ${
              isLight ? 'text-champagne' : 'text-emerald-brand'
            }`}
          >
            ~SRN
          </span>
        </div>
        <span
          className={`uppercase tracking-[0.26em] font-medium mt-1 ${sizeClasses.sub} ${
            isLight ? 'text-champagne/80' : 'text-midnight/65'
          }`}
        >
          BITE INTO THE VIBE.
        </span>
      </div>
    </div>
  );
}
