import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Minus, Sparkles, Clock } from 'lucide-react';
import { formatINR } from '../../utils/formatters';

export function DietaryMark({ dietary }) {
  const isVeg = dietary === 'veg';
  return (
    <span
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      className={`inline-flex h-4 w-4 items-center justify-center rounded-sm border ${
        isVeg ? 'border-emerald-brand' : 'border-amber-700'
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          isVeg ? 'bg-emerald-brand' : 'bg-amber-700'
        }`}
      />
    </span>
  );
}

export function ProductCard({
  item,
  quantity = 0,
  onAdd,
  onIncrement,
  onDecrement,
  onSelect,
  index = 0,
}) {
  const [imgError, setImgError] = useState(false);
  const unavailable = item.is_available === false || item.available === false;
  const imgSrc = item.image || item.image_url;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.25) }}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border border-midnight/10 bg-white/95 shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-editorial ${
        unavailable ? 'opacity-65' : ''
      }`}
    >
      {/* Food Image (clickable for detail popup) */}
      <button
        type="button"
        onClick={() => onSelect?.(item)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-midnight/10 text-left focus:outline-none"
        aria-label={`View details for ${item.name}`}
      >
        {!imgError && imgSrc ? (
          <img
            src={imgSrc}
            alt={item.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-midnight to-emerald-brand text-champagne">
            <span className="font-display text-xl italic">SNACKCHAT ~SRN</span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-midnight/60 via-transparent to-transparent opacity-75" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-ivory/95 px-2.5 py-1 shadow-sm backdrop-blur-sm">
            <DietaryMark dietary={item.dietary} />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-midnight">
              {item.subcategory || (item.dietary === 'veg' ? 'Veg' : 'Non-Veg')}
            </span>
          </div>

          {item.badge && (
            <span className="inline-flex items-center gap-1 rounded-full bg-midnight/90 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-champagne backdrop-blur-sm">
              <Sparkles className="h-2.5 w-2.5" />
              {item.badge}
            </span>
          )}
        </div>

        {/* Bottom Price + Prep Time */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <span className="inline-flex items-center rounded-full bg-champagne px-3 py-1 font-mono text-sm font-semibold text-midnight shadow-sm">
            {formatINR(item.price)}
          </span>
          {item.prep_time_minutes && (
            <span className="inline-flex items-center gap-1 rounded-full bg-midnight/80 px-2.5 py-1 font-mono text-[10px] text-ivory backdrop-blur-sm">
              <Clock className="h-2.5 w-2.5 text-champagne" />~{item.prep_time_minutes}m
            </span>
          )}
        </div>

        {unavailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-midnight/65 backdrop-blur-[2px]">
            <span className="rounded-full border border-champagne/40 bg-midnight px-4 py-1.5 font-mono text-xs uppercase tracking-widest text-champagne">
              Currently Sold Out
            </span>
          </div>
        )}
      </button>

      {/* Content */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <button
          type="button"
          onClick={() => onSelect?.(item)}
          className="text-left focus:outline-none"
        >
          <h3 className="font-display text-lg font-semibold leading-snug text-midnight transition-colors group-hover:text-emerald-brand">
            {item.name}
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-midnight/70 line-clamp-2 sm:text-sm">
            {item.description}
          </p>
        </button>

        {/* Add to cart / quantity stepper */}
        <div className="mt-5 flex items-center justify-between border-t border-midnight/8 pt-3">
          <span className="font-mono text-base font-semibold text-midnight">
            {formatINR(item.price)}
          </span>

          {unavailable ? (
            <span className="text-xs font-medium text-midnight/45">Unavailable</span>
          ) : quantity > 0 ? (
            <div className="inline-flex items-center gap-2 rounded-full bg-midnight p-1 text-ivory shadow-sm">
              <button
                type="button"
                onClick={() => onDecrement?.(item)}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-champagne transition hover:bg-emerald-brand hover:text-white"
                aria-label={`Decrease ${item.name} quantity`}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[20px] text-center font-mono text-xs font-semibold">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => onIncrement?.(item)}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-champagne text-midnight transition hover:bg-white"
                aria-label={`Increase ${item.name} quantity`}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <motion.button
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={() => onAdd?.(item)}
              className="inline-flex items-center gap-1.5 rounded-full border border-midnight/15 bg-ivory px-4 py-2 text-xs font-semibold uppercase tracking-wider text-midnight transition hover:border-emerald-brand hover:bg-emerald-brand hover:text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </motion.button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
