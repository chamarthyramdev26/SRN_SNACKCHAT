import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Sparkles, MapPin, Truck } from 'lucide-react';
import { formatINR } from '../../utils/formatters';
import { DietaryMark } from './ProductCard';

export function ProductDetailModal({
  item,
  quantity = 0,
  deliveryWindow = '',
  orderingOpen = true,
  scheduleBanner = '',
  onClose,
  onAdd,
  onIncrement,
  onDecrement,
}) {
  if (!item) return null;
  const unavailable = item.is_available === false || item.available === false;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[85] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-midnight/70 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 18 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-xl overflow-hidden rounded-3xl border border-champagne/35 bg-ivory shadow-editorial-lg"
          role="dialog"
          aria-modal="true"
          aria-label={item.name}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-midnight/80 text-champagne backdrop-blur-md transition hover:bg-champagne hover:text-midnight"
            aria-label="Close product details"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="relative aspect-[16/10] w-full overflow-hidden bg-midnight/10">
            <img
              src={item.image || item.image_url}
              alt={item.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-midnight/75 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between">
              <div className="inline-flex items-center gap-2 rounded-full bg-ivory/95 px-3 py-1">
                <DietaryMark dietary={item.dietary} />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-midnight">
                  {item.subcategory || (item.dietary === 'veg' ? 'Veg' : 'Non-Veg')}
                </span>
              </div>
              {item.badge && (
                <span className="inline-flex items-center gap-1 rounded-full bg-midnight/90 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-champagne">
                  <Sparkles className="h-3 w-3" />
                  {item.badge}
                </span>
              )}
            </div>
          </div>

          <div className="space-y-4 p-6">
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-display text-2xl font-semibold text-midnight sm:text-3xl">
                {item.name}
              </h2>
              <span className="shrink-0 font-mono text-2xl font-semibold text-emerald-brand">
                {formatINR(item.price)}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-midnight/75">{item.description}</p>

            <div className="flex flex-wrap items-center gap-3 text-xs text-midnight/75">
              {deliveryWindow && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-midnight/12 bg-white px-3 py-1.5">
                  <Truck className="h-3.5 w-3.5 text-emerald-brand" />
                  Delivery Window: <strong>{deliveryWindow}</strong>
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-full border border-midnight/12 bg-white px-3 py-1.5">
                <MapPin className="h-3.5 w-3.5 text-emerald-brand" />
                VIT-AP Main Gate
              </span>
            </div>

            <div className="border-t border-midnight/10 pt-4">
              {unavailable ? (
                <div className="w-full rounded-full bg-midnight/10 py-3.5 text-center font-mono text-xs uppercase tracking-widest text-midnight/60">
                  Currently Sold Out
                </div>
              ) : !orderingOpen ? (
                <div className="w-full rounded-2xl border border-champagne/60 bg-champagne/20 px-4 py-3 text-center text-xs font-medium text-midnight">
                  {scheduleBanner || 'Ordering is currently closed.'}
                </div>
              ) : quantity > 0 ? (
                <div className="flex items-center justify-between rounded-full bg-midnight p-2 text-ivory">
                  <button
                    type="button"
                    onClick={() => onDecrement?.(item)}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-champagne transition hover:bg-emerald-brand hover:text-white"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="font-mono text-sm font-semibold">
                    {quantity} in bag • {formatINR(item.price * quantity)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onIncrement?.(item)}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-champagne text-midnight transition hover:bg-white"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onAdd?.(item)}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-midnight py-4 text-xs font-semibold uppercase tracking-[0.2em] text-champagne shadow-editorial transition hover:bg-emerald-brand hover:text-white"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add to Bag • {formatINR(item.price)}</span>
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
