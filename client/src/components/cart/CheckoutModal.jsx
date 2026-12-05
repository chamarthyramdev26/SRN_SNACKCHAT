import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  MapPin,
  User,
  Phone,
  Wallet,
  Loader2,
  AlertCircle,
  Truck,
  ShieldCheck,
} from 'lucide-react';
import { formatINR } from '../../utils/formatters';

function createIdempotencyKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `sc-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function CheckoutModal({
  isOpen,
  onClose,
  items = [],
  total = 0,
  deliveryStartLabel = '',
  deliveryEndLabel = '',
  deliveryWindow = '',
  orderingOpen = true,
  scheduleBanner = '',
  onSubmitOrder,
}) {
  const [customerName, setCustomerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const idempotencyKeyRef = useRef(createIdempotencyKey());

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!orderingOpen) {
      setError(scheduleBanner || 'Ordering is currently closed.');
      return;
    }

    const trimmedName = customerName.trim();
    const cleanedMobile = mobile.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }

    if (!/^[6-9]\d{9}$/.test(cleanedMobile)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    if (items.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitOrder({
        customerName: trimmedName,
        mobile: cleanedMobile,
        items: items.map((i) => ({
          id: i.id,
          quantity: i.quantity,
          extras: (i.extras || []).map((e) => e.id),
        })),
        idempotencyKey: idempotencyKeyRef.current,
      });
      idempotencyKeyRef.current = createIdempotencyKey();
      setCustomerName('');
      setMobile('');
    } catch (err) {
      setError(err?.message || 'Unable to place your order right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !submitting && onClose()}
            className="fixed inset-0 bg-midnight/65 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-3xl border border-champagne/35 bg-ivory shadow-editorial-lg"
            role="dialog"
            aria-modal="true"
            aria-label="Checkout"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-midnight px-6 py-5 text-ivory">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-champagne">
                  SNACKCHAT ~SRN
                </p>
                <h2 className="font-display text-2xl font-semibold">Complete Your Order</h2>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-champagne/25 text-champagne transition hover:bg-champagne hover:text-midnight disabled:opacity-50"
                aria-label="Close checkout"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {/* Automatic Collection Location & Delivery Window */}
              <div className="space-y-2.5 rounded-2xl border border-emerald-brand/25 bg-emerald-brand/10 px-4 py-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 shrink-0 text-emerald-brand" />
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-brand">
                        Collection Location
                      </p>
                      <p className="text-sm font-semibold text-midnight">VIT-AP Main Gate</p>
                    </div>
                  </div>
                  <span className="font-mono text-base font-semibold text-midnight">
                    {formatINR(total)}
                  </span>
                </div>

                {(deliveryStartLabel && deliveryEndLabel) || deliveryWindow ? (
                  <div className="flex items-center gap-2 border-t border-emerald-brand/15 pt-2 text-xs font-medium text-midnight">
                    <Truck className="h-4 w-4 shrink-0 text-emerald-brand" />
                    <span>
                      {deliveryStartLabel && deliveryEndLabel
                        ? `Your order is scheduled to arrive between ${deliveryStartLabel} and ${deliveryEndLabel}.`
                        : `Expected delivery window: ${deliveryWindow}`}
                    </span>
                  </div>
                ) : null}
              </div>

              {/* 1. Customer Name */}
              <div>
                <label
                  htmlFor="checkout-name"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-midnight/80"
                >
                  Customer Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-midnight/45" />
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    maxLength={80}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-midnight/15 bg-white py-3 pl-11 pr-4 text-sm text-midnight placeholder:text-midnight/40 focus:border-emerald-brand focus:outline-none focus:ring-2 focus:ring-emerald-brand/20"
                  />
                </div>
              </div>

              {/* 2. Mobile Number */}
              <div>
                <label
                  htmlFor="checkout-mobile"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-midnight/80"
                >
                  Mobile Number
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-midnight/45" />
                  <input
                    id="checkout-mobile"
                    type="tel"
                    inputMode="numeric"
                    required
                    maxLength={10}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-midnight/15 bg-white py-3 pl-11 pr-4 font-mono text-sm text-midnight placeholder:font-sans placeholder:text-midnight/40 focus:border-emerald-brand focus:outline-none focus:ring-2 focus:ring-emerald-brand/20"
                  />
                </div>
              </div>

              {/* Payment at Collection Notice */}
              <div className="rounded-2xl border border-champagne/60 bg-champagne/20 p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-midnight text-champagne">
                    <Wallet className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-midnight">
                      PAYMENT AT COLLECTION
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-midnight/80">
                      Pay when you receive your order. No advance payment required.
                    </p>
                    <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-brand">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Initial payment status: PENDING
                    </p>
                  </div>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !orderingOpen}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-emerald-brand py-4 text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-editorial transition hover:bg-midnight disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Placing Order...</span>
                  </>
                ) : !orderingOpen ? (
                  <span>Ordering Currently Closed</span>
                ) : (
                  <span>Place Order • {formatINR(total)}</span>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
