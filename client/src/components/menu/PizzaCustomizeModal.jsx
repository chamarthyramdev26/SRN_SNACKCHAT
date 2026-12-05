import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Sparkles } from 'lucide-react';
import { formatINR } from '../../utils/formatters';

export function PizzaCustomizeModal({ pizza, extras = [], onClose, onConfirm }) {
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    setSelectedIds([]);
  }, [pizza?.id]);

  if (!pizza) return null;

  const toggleExtra = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectedExtras = extras.filter((e) => selectedIds.includes(e.id));
  const extrasTotal = selectedExtras.reduce((sum, e) => sum + Number(e.price || 0), 0);
  const combinedPrice = Number(pizza.price || 0) + extrasTotal;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[88] flex items-center justify-center p-4">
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
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-champagne/40 bg-ivory shadow-editorial-lg"
          role="dialog"
          aria-modal="true"
          aria-label="Customize your pizza"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-midnight px-6 py-4 text-ivory">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-champagne">
                <Sparkles className="h-3 w-3" />
                CUSTOMIZE YOUR PIZZA
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold text-ivory">
                {pizza.name} — <span className="font-mono text-champagne">{formatINR(pizza.price)}</span>
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-champagne/25 text-champagne hover:bg-champagne hover:text-midnight"
              aria-label="Close pizza customization"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-4 p-6">
            <p className="text-sm font-medium text-midnight">
              Would you like to add anything? <span className="text-xs text-midnight/60">(Optional)</span>
            </p>

            <div className="space-y-2.5">
              {extras.map((extra) => {
                const selected = selectedIds.includes(extra.id);
                return (
                  <button
                    key={extra.id}
                    type="button"
                    onClick={() => toggleExtra(extra.id)}
                    className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                      selected
                        ? 'border-emerald-brand bg-emerald-brand/10 shadow-sm'
                        : 'border-midnight/15 bg-white hover:border-midnight/35'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-md border transition ${
                          selected
                            ? 'border-emerald-brand bg-emerald-brand text-white'
                            : 'border-midnight/30 bg-white'
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
                      </span>
                      <span className="text-sm font-medium text-midnight">{extra.name}</span>
                    </div>
                    <span className="font-mono text-sm font-semibold text-midnight">
                      +{formatINR(extra.price)}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Price Breakup */}
            <div className="rounded-2xl border border-midnight/10 bg-white p-3.5 text-xs space-y-1">
              <div className="flex justify-between text-midnight/70">
                <span>{pizza.name}</span>
                <span className="font-mono">{formatINR(pizza.price)}</span>
              </div>
              {selectedExtras.length > 0 && (
                <div className="flex justify-between text-emerald-brand">
                  <span>Extras ({selectedExtras.map((e) => e.name).join(', ')})</span>
                  <span className="font-mono">+{formatINR(extrasTotal)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-midnight/10 pt-1.5 text-sm font-semibold text-midnight">
                <span>Item Total</span>
                <span className="font-mono">{formatINR(combinedPrice)}</span>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => onConfirm(pizza, selectedExtras)}
                className="w-full rounded-full bg-midnight py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-champagne shadow-editorial transition hover:bg-emerald-brand hover:text-white"
              >
                ADD TO ORDER • {formatINR(combinedPrice)}
              </button>

              <button
                type="button"
                onClick={() => onConfirm(pizza, [])}
                className="w-full rounded-full border border-midnight/20 bg-white py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-midnight transition hover:bg-ivory"
              >
                SKIP EXTRAS — CONTINUE WITH PIZZA ONLY
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
