import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, MapPin, Truck } from 'lucide-react';
import { formatINR } from '../../utils/formatters';
import { DietaryMark } from '../menu/ProductCard';

export function CartDrawer({
  isOpen,
  onClose,
  items = [],
  subtotal = 0,
  total = 0,
  deliveryWindow = '',
  orderingOpen = true,
  scheduleBanner = '',
  onIncrement,
  onDecrement,
  onRemove,
  onProceedToCheckout,
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[70] bg-midnight/50 backdrop-blur-sm"
          />

          {/* Slide-over Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="fixed top-0 right-0 bottom-0 z-[80] flex w-full max-w-md flex-col bg-ivory shadow-editorial-lg"
            aria-label="Shopping cart"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-midnight/10 bg-white/70 px-6 py-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-midnight text-champagne">
                  <ShoppingBag className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-semibold text-midnight">
                    Your Order Bag
                  </h2>
                  <p className="text-xs text-midnight/60">
                    {items.reduce((s, i) => s + i.quantity, 0)} items selected
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-midnight/15 text-midnight transition hover:bg-midnight hover:text-ivory"
                aria-label="Close cart"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Collection location & delivery window banner */}
            <div className="space-y-1.5 border-b border-midnight/10 bg-emerald-brand/10 px-6 py-3 text-xs text-midnight">
              <div className="flex items-center gap-2 font-medium">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-brand" />
                <span>
                  Collection at: <strong>VIT-AP Main Gate</strong>
                </span>
              </div>
              {deliveryWindow && (
                <div className="flex items-center gap-2 font-medium">
                  <Truck className="h-3.5 w-3.5 shrink-0 text-emerald-brand" />
                  <span>
                    YOUR DELIVERY WINDOW: <strong className="font-mono">{deliveryWindow}</strong>
                  </span>
                </div>
              )}
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-midnight/5 text-midnight/40">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <p className="mt-4 font-display text-xl font-semibold text-midnight">
                    Your bag is empty
                  </p>
                  <p className="mt-1.5 max-w-xs text-xs text-midnight/65">
                    Explore our Pizza Studio, Momo Mania, and Chill Zone to start
                    building your order.
                  </p>
                </div>
              ) : (
                <ul className="space-y-4">
                  {items.map((item) => {
                    const rowKey = item.cartKey || item.id;
                    const hasExtras = Array.isArray(item.extras) && item.extras.length > 0;
                    return (
                    <motion.li
                      layout
                      key={rowKey}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="flex items-center gap-3.5 rounded-2xl border border-midnight/10 bg-white p-3.5 shadow-sm"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-16 w-16 shrink-0 rounded-xl object-cover"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <DietaryMark dietary={item.dietary} />
                          <h3 className="truncate font-display text-sm font-semibold text-midnight">
                            {item.name}
                          </h3>
                        </div>
                        {hasExtras ? (
                          <p className="mt-0.5 text-[11px] text-emerald-brand">
                            Base {formatINR(item.basePrice ?? item.price)} +{' '}
                            {item.extras.map((e) => `${e.name} (${formatINR(e.price)})`).join(', ')}
                          </p>
                        ) : (
                          <p className="mt-0.5 font-mono text-xs text-midnight/65">
                            {formatINR(item.price)} each
                          </p>
                        )}

                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center gap-1.5 rounded-full border border-midnight/15 bg-ivory p-0.5">
                            <button
                              type="button"
                              onClick={() => onDecrement(rowKey)}
                              className="flex h-6 w-6 items-center justify-center rounded-full text-midnight hover:bg-midnight hover:text-champagne"
                              aria-label={`Decrease ${item.name}`}
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="min-w-[18px] text-center font-mono text-xs font-semibold text-midnight">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => onIncrement(rowKey)}
                              className="flex h-6 w-6 items-center justify-center rounded-full text-midnight hover:bg-midnight hover:text-champagne"
                              aria-label={`Increase ${item.name}`}
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <div className="flex items-center gap-2.5">
                            <span className="font-mono text-sm font-semibold text-midnight">
                              {formatINR(item.price * item.quantity)}
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemove(rowKey)}
                              className="text-midnight/40 transition hover:text-red-600"
                              aria-label={`Remove ${item.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer Totals & Checkout CTA */}
            {items.length > 0 && (
              <div className="border-t border-midnight/10 bg-white p-6 space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-midnight/70">
                    <span>Subtotal</span>
                    <span className="font-mono">{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-midnight/70">
                    <span>Collection Fee</span>
                    <span className="font-mono text-emerald-brand">₹0</span>
                  </div>
                  <div className="flex justify-between border-t border-midnight/10 pt-2.5 text-base font-semibold text-midnight">
                    <span>Total Payable at Collection</span>
                    <span className="font-mono text-lg">{formatINR(total)}</span>
                  </div>
                </div>

                {!orderingOpen ? (
                  <div className="rounded-2xl border border-champagne/60 bg-champagne/20 px-4 py-3 text-center text-xs font-medium text-midnight">
                    {scheduleBanner || 'Ordering is currently closed.'}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={onProceedToCheckout}
                    className="group flex w-full items-center justify-center gap-2 rounded-full bg-midnight py-4 text-xs font-semibold uppercase tracking-[0.18em] text-champagne shadow-editorial transition hover:bg-emerald-brand hover:text-white"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                )}
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
