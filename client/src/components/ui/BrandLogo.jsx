import { motion } from 'framer-motion';

export function BrandEmblem({ className = 'w-10 h-10', animate = false }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer editorial ring */}
      <motion.circle
        cx="32"
        cy="32"
        r="29"
        stroke="#D9C6A0"
        strokeWidth="1.5"
        initial={animate ? { pathLength: 0, opacity: 0 } : false}
        animate={animate ? { pathLength: 1, opacity: 1 } : false}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      />
      {/* Inner delicate ring */}
      <motion.circle
        cx="32"
        cy="32"
        r="24"
        stroke="#D9C6A0"
        strokeOpacity="0.35"
        strokeWidth="0.75"
        initial={animate ? { scale: 0.85, opacity: 0 } : false}
        animate={animate ? { scale: 1, opacity: 1 } : false}
        transition={{ duration: 0.7, delay: 0.15, ease: 'easeOut' }}
      />
      {/* Stylized 'S' / Wave-bite crest */}
      <motion.path
        d="M40.5 21.5C38.2 19.3 35.1 18.5 31.8 18.5C26.4 18.5 22.5 21.6 22.5 25.8C22.5 30.2 26.8 31.6 32.1 32.6C37.4 33.6 41.5 35.2 41.5 39.8C41.5 44.3 37.1 47.5 31.5 47.5C27.5 47.5 24.1 46.1 21.8 43.6"
        stroke="#D9C6A0"
        strokeWidth="2.4"
        strokeLinecap="round"
        initial={animate ? { pathLength: 0, opacity: 0 } : false}
        animate={animate ? { pathLength: 1, opacity: 1 } : false}
        transition={{ duration: 0.85, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
      />
      {/* Champagne spark accent */}
      <motion.circle
        cx="45"
        cy="19"
        r="2"
        fill="#D9C6A0"
        initial={animate ? { scale: 0, opacity: 0 } : false}
        animate={animate ? { scale: 1, opacity: 1 } : false}
        transition={{ duration: 0.4, delay: 0.7 }}
      />
    </svg>
  );
}

export function BrandLogo({ variant = 'dark', size = 'md' }) {
  const isLight = variant === 'light';
  const sizeClasses = {
    sm: { emblem: 'w-8 h-8', title: 'text-base', sub: 'text-[9px]' },
    md: { emblem: 'w-10 h-10', title: 'text-lg sm:text-xl', sub: 'text-[10px]' },
    lg: { emblem: 'w-14 h-14', title: 'text-2xl sm:text-3xl', sub: 'text-xs' },
  }[size];

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div className="relative flex items-center justify-center rounded-full bg-midnight p-0.5 shadow-champagne">
        <BrandEmblem className={sizeClasses.emblem} />
      </div>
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
