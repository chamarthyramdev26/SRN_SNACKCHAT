import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  MapPin,
  Truck,
  ArrowRight,
  ArrowLeft,
  Wallet,
} from 'lucide-react';
import { formatINR } from '../utils/formatters';
import { DietaryMark } from '../components/menu/ProductCard';

export function CartPage({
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
  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <section className="mx-auto max-w-5xl px-4 pt-28 pb-24 sm:px-6 sm:pt-32 lg:px-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-emerald-brand">
            SNACKCHAT ~SRN
          </p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-midnight sm:text-5xl">
            Your Order Bag
          </h1>
        </div>
        <Link
          to="/menu"
          className="inline-flex items-center gap-2 rounded-full border border-midnight/15 bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-midnight transition hover:border-emerald-brand hover:text-emerald-brand"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Continue Browsing</span>
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-midnight/10 bg-white/85 p-12 text-center shadow-editorial">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-midnight/5 text-midnight/40">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h2 className="mt-4 font-display text-2xl font-semibold text-midnight">
            Your cart is currently empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-midnight/65">
            Explore our Pizza Studio, Momo Mania, Burgers, and Chill Zone to craft your
            order.
          </p>
          <Link
            to="/menu"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-midnight px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-champagne shadow-editorial transition hover:bg-emerald-brand hover:text-white"
          >
            <span>Explore Menu</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Items List */}
          <div className="lg:col-span-7 space-y-4">
            <AnimatePresence>
              {items.map((item) => {
                const rowKey = item.cartKey || item.id;
                const hasExtras = Array.isArray(item.extras) && item.extras.length > 0;
                return (
                <motion.div
                  layout
                  key={rowKey}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex items-center gap-4 rounded-2xl border border-midnight/10 bg-white p-4 shadow-sm"
                >
                  <img
                    src={item.image || item.image_url}
                    alt={item.name}
                    className="h-20 w-20 shrink-0 rounded-xl object-cover"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <DietaryMark dietary={item.dietary} />
                      <h3 className="truncate font-display text-lg font-semibold text-midnight">
                        {item.name}
                      </h3>
                    </div>
                    {hasExtras ? (
                      <p className="mt-0.5 text-xs text-emerald-brand">
                        Base {formatINR(item.basePrice ?? item.price)} +{' '}
                        {item.extras.map((e) => `${e.name} (${formatINR(e.price)})`).join(', ')}
                      </p>
                    ) : (
                      <p className="mt-0.5 font-mono text-xs text-midnight/60">
                        {formatINR(item.price)} each
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center gap-2 rounded-full border border-midnight/15 bg-ivory p-1">
                        <button
                          type="button"
                          onClick={() => onDecrement(rowKey)}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-midnight transition hover:bg-midnight hover:text-champagne"
                          aria-label={`Decrease ${item.name}`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[22px] text-center font-mono text-xs font-semibold text-midnight">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onIncrement(rowKey)}
                          className="flex h-7 w-7 items-center justify-center rounded-full text-midnight transition hover:bg-midnight hover:text-champagne"
                          aria-label={`Increase ${item.name}`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-mono text-base font-semibold text-midnight">
                          {formatINR(item.price * item.quantity)}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemove(rowKey)}
                          className="rounded-full p-1.5 text-midnight/45 transition hover:bg-red-50 hover:text-red-600"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 rounded-3xl border border-midnight/12 bg-white p-6 shadow-editorial space-y-5">
              <h2 className="font-display text-2xl font-semibold text-midnight">
                Order Summary
              </h2>

              {deliveryWindow && (
                <div className="rounded-2xl border border-champagne/60 bg-midnight p-4 text-ivory">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-champagne">
                    YOUR DELIVERY WINDOW
                  </p>
                  <p className="mt-1 flex items-center gap-2 font-mono text-lg font-semibold text-white">
                    <Truck className="h-4 w-4 text-champagne" />
                    <span>{deliveryWindow}</span>
                  </p>
                </div>
              )}

              <div className="space-y-2.5 rounded-2xl border border-emerald-brand/20 bg-emerald-brand/10 p-4 text-xs text-midnight">
                <div className="flex items-center gap-2 font-semibold">
                  <MapPin className="h-4 w-4 text-emerald-brand" />
                  <span>Collection Location: VIT-AP Main Gate</span>
                </div>
                <div className="flex items-center gap-2 text-midnight/80">
                  <Wallet className="h-4 w-4 text-emerald-brand" />
                  <span>Payment at Collection • No advance payment</span>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-midnight/70">
                  <span>Items ({totalCount})</span>
                  <span className="font-mono">{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-midnight/70">
                  <span>Collection Charge</span>
                  <span className="font-mono text-emerald-brand">₹0</span>
                </div>
                <div className="flex justify-between border-t border-midnight/10 pt-3 text-base font-semibold text-midnight">
                  <span>Grand Total</span>
                  <span className="font-mono text-xl">{formatINR(total)}</span>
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
                  className="group flex w-full items-center justify-center gap-2 rounded-full bg-midnight py-4 text-xs font-semibold uppercase tracking-[0.2em] text-champagne shadow-editorial transition hover:bg-emerald-brand hover:text-white"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
