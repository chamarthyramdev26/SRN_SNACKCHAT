import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Check,
  Download,
  MapPin,
  Sparkles,
  Truck,
  X,
  MessageSquareHeart,
  User,
  Phone,
  Wallet,
} from 'lucide-react';
import { formatINR } from '../../utils/formatters';
import { downloadOrderReceiptPDF } from '../../utils/pdfReceipt';
import { BrandEmblem } from '../ui/BrandLogo';

const CONFETTI_PIECES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  x: (i - 14) * 24 + (i % 2 === 0 ? 10 : -10),
  y: -140 - (i % 5) * 32,
  rotate: (i % 2 === 0 ? 1 : -1) * (90 + i * 22),
  color: i % 3 === 0 ? '#D9C6A0' : i % 3 === 1 ? '#26745B' : '#F7F3E9',
}));

export function OrderSuccessModal({ order, onClose, onOpenFeedback }) {
  const shouldReduceMotion = useReducedMotion();
  const [feedbackPrompted, setFeedbackPrompted] = useState(false);

  useEffect(() => {
    setFeedbackPrompted(false);
  }, [order?.order_id]);

  if (!order) return null;

  const items = Array.isArray(order.items) ? order.items : [];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[95] flex items-center justify-center overflow-y-auto bg-midnight/85 p-3 backdrop-blur-md sm:p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 24 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative my-auto w-full max-w-2xl overflow-hidden rounded-[2rem] border border-champagne/40 bg-ivory shadow-editorial-lg"
          role="dialog"
          aria-modal="true"
          aria-label="Order placed successfully"
        >
          {/* Celebration Header */}
          <div className="relative overflow-hidden bg-midnight px-6 pt-8 pb-7 text-center text-ivory sm:px-10">
            <button
              type="button"
              onClick={onClose}
              className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-full border border-champagne/25 text-champagne transition hover:bg-champagne hover:text-midnight"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Confetti burst */}
            {!shouldReduceMotion && (
              <div className="pointer-events-none absolute left-1/2 top-20">
                {CONFETTI_PIECES.map((c) => (
                  <motion.span
                    key={c.id}
                    initial={{ x: 0, y: 0, opacity: 1, scale: 0 }}
                    animate={{
                      x: c.x,
                      y: c.y,
                      opacity: [1, 1, 0],
                      scale: [0.5, 1.1, 0.6],
                      rotate: c.rotate,
                    }}
                    transition={{ duration: 1.6, ease: 'easeOut' }}
                    className="absolute h-3 w-1.5 rounded-sm"
                    style={{ backgroundColor: c.color }}
                  />
                ))}
              </div>
            )}

            {/* Animated Brand + Checkmark */}
            <div className="flex items-center justify-center gap-3">
              <BrandEmblem className="h-12 w-12" animate={!shouldReduceMotion} />
              <motion.div
                initial={shouldReduceMotion ? { scale: 1 } : { scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.1 }}
                className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-champagne bg-emerald-brand text-ivory shadow-champagne"
              >
                <Check className="h-7 w-7 stroke-[2.5]" />
              </motion.div>
            </div>

            <div className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.25em] text-champagne">
              <Sparkles className="h-3.5 w-3.5" />
              <span>SNACKCHAT ~SRN</span>
            </div>

            <h2 className="mt-2 font-display text-3xl font-semibold tracking-wide text-ivory sm:text-4xl">
              ORDER PLACED SUCCESSFULLY!
            </h2>

            {/* Prominent Order ID */}
            <div className="mt-5 inline-block rounded-2xl border border-champagne/45 bg-white/10 px-6 py-3.5 backdrop-blur-sm">
              <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-champagne/80">
                Your Order ID
              </p>
              <p className="mt-0.5 font-mono text-2xl font-semibold tracking-wider text-champagne sm:text-3xl">
                {order.order_id}
              </p>
            </div>
          </div>

          {/* Details Body */}
          <div className="space-y-5 p-6 sm:p-8">
            {/* Customer & Collection Grid */}
            <div className="grid gap-3 rounded-2xl border border-midnight/10 bg-white p-4 text-xs sm:grid-cols-2 sm:text-sm">
              <div className="flex items-center gap-2 text-midnight">
                <User className="h-4 w-4 shrink-0 text-emerald-brand" />
                <span>
                  <strong className="font-semibold">{order.customer_name}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 font-mono text-midnight">
                <Phone className="h-4 w-4 shrink-0 text-emerald-brand" />
                <span>{order.mobile}</span>
              </div>
              <div className="flex items-center gap-2 text-midnight">
                <MapPin className="h-4 w-4 shrink-0 text-emerald-brand" />
                <span>
                  Collection: <strong>{order.collection_location || 'VIT-AP Main Gate'}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 text-midnight">
                <Wallet className="h-4 w-4 shrink-0 text-emerald-brand" />
                <span>
                  Payment Status:{' '}
                  <span className="rounded-full bg-champagne/45 px-2.5 py-0.5 font-mono text-xs font-semibold text-midnight">
                    {order.payment_status || 'PENDING'}
                  </span>
                </span>
              </div>
              {order.delivery_window && (
                <div className="sm:col-span-2 flex items-center gap-2 border-t border-midnight/10 pt-2.5 text-emerald-brand font-medium">
                  <Truck className="h-4 w-4 shrink-0" />
                  <span>
                    Expected Delivery Window:{' '}
                    <strong className="font-mono">{order.delivery_window}</strong>
                  </span>
                </div>
              )}
              {order.contact_phone && (
                <div className="sm:col-span-2 flex items-center gap-2 text-xs text-midnight/80">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-brand" />
                  <span>
                    Customer Support:{' '}
                    <a
                      href={`tel:${order.contact_phone}`}
                      className="font-mono font-semibold text-midnight underline"
                    >
                      {order.contact_phone}
                    </a>
                  </span>
                </div>
              )}
            </div>

            {/* Ordered Items List */}
            {items.length > 0 && (
              <div className="rounded-2xl border border-midnight/10 bg-white p-4">
                <p className="mb-2.5 font-mono text-[11px] uppercase tracking-wider text-midnight/55">
                  Ordered Items
                </p>
                <ul className="divide-y divide-midnight/8 text-sm">
                  {items.map((item, idx) => (
                    <li
                      key={`${item.menu_item_id || idx}`}
                      className="flex items-center justify-between py-2"
                    >
                      <span className="text-midnight">
                        {item.item_name}{' '}
                        <span className="font-mono text-xs text-midnight/55">
                          × {item.quantity}
                        </span>
                      </span>
                      <span className="font-mono text-xs font-semibold text-midnight">
                        {formatINR(item.line_total)}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex items-center justify-between border-t border-midnight/15 pt-3 text-base font-semibold text-midnight">
                  <span>Grand Total (Pay at Collection)</span>
                  <span className="font-mono text-lg">{formatINR(order.total_amount)}</span>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => downloadOrderReceiptPDF(order)}
                className="flex items-center justify-center gap-2 rounded-full bg-midnight py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-champagne shadow-editorial transition hover:bg-emerald-brand hover:text-white"
              >
                <Download className="h-4 w-4" />
                <span>Download Receipt PDF</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setFeedbackPrompted(true);
                  onOpenFeedback?.(order.order_id);
                }}
                className="flex items-center justify-center gap-2 rounded-full border border-midnight/20 bg-white py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-midnight transition hover:border-emerald-brand hover:text-emerald-brand"
              >
                <MessageSquareHeart className="h-4 w-4 text-emerald-brand" />
                <span>{feedbackPrompted ? 'Rate Order' : 'Share Feedback'}</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
