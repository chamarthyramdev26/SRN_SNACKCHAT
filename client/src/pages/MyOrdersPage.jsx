import { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Search, Download, ReceiptText, MapPin, Truck, Loader2, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { formatINR, formatDateTimeIST } from '../utils/formatters';
import { downloadOrderReceiptPDF } from '../utils/pdfReceipt';

export function MyOrdersPage({ contactPhone = '7032593577' }) {
  const [mobile, setMobile] = useState('');
  const [orders, setOrders] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLookup = async (e) => {
    e.preventDefault();
    setError('');
    const cleaned = mobile.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleaned)) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.lookupOrdersByMobile(cleaned);
      setOrders(res.orders || []);
      setSearched(true);
    } catch (err) {
      setError(err?.message || 'Unable to look up orders right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-4xl px-4 pt-28 pb-20 sm:px-6 sm:pt-32 lg:px-8">
      <div className="text-center max-w-xl mx-auto">
        <p className="font-mono text-xs uppercase tracking-[0.25em] text-emerald-brand">
          Order Lookup
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-midnight sm:text-5xl">
          My Orders
        </h1>
        <p className="mt-3 text-sm text-midnight/75">
          Enter the 10-digit mobile number used at checkout to view your orders and
          download PDF receipts. No login or OTP required.
        </p>
      </div>

      {/* Mobile Search Form */}
      <form
        onSubmit={handleLookup}
        className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
      >
        <div className="relative flex-1">
          <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-midnight/45" />
          <input
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={mobile}
            onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
            placeholder="10-digit mobile number"
            className="w-full rounded-full border border-midnight/15 bg-white py-3.5 pl-11 pr-4 font-mono text-sm text-midnight shadow-sm placeholder:font-sans placeholder:text-midnight/45 focus:border-emerald-brand focus:outline-none focus:ring-2 focus:ring-emerald-brand/20"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-midnight px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-champagne shadow-editorial transition hover:bg-emerald-brand hover:text-white disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          <span>Find Orders</span>
        </button>
      </form>

      {error && (
        <div className="mx-auto mt-4 flex max-w-md items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Results */}
      <div className="mt-12 space-y-5">
        {searched && orders.length === 0 && !loading && (
          <div className="rounded-3xl border border-midnight/10 bg-white/80 p-10 text-center">
            <ReceiptText className="mx-auto h-8 w-8 text-midnight/35" />
            <p className="mt-3 font-display text-xl text-midnight">No orders found</p>
            <p className="mt-1 text-xs text-midnight/65">
              We couldn’t find any orders for this mobile number yet.
            </p>
          </div>
        )}

        {orders.map((order, idx) => (
          <motion.article
            key={order.order_id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="overflow-hidden rounded-3xl border border-midnight/12 bg-white shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-midnight/10 bg-midnight/5 px-6 py-4">
              <div>
                <p className="font-mono text-base font-semibold text-midnight">
                  {order.order_id}
                </p>
                <p className="text-xs text-midnight/60">
                  {formatDateTimeIST(order.created_at)}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <span className="rounded-full border border-midnight/15 bg-white px-3 py-1 text-xs font-medium text-midnight">
                  {order.payment_method === 'PAY_AT_COLLECTION'
                    ? 'Pay at Collection'
                    : order.payment_method}
                </span>
                <span
                  className={`rounded-full px-3 py-1 font-mono text-xs font-semibold ${
                    order.payment_status === 'PAID'
                      ? 'bg-emerald-brand text-white'
                      : 'bg-champagne/45 text-midnight'
                  }`}
                >
                  {order.payment_status}
                </span>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <ul className="space-y-2 text-sm">
                {(order.items || []).map((item, i) => (
                  <li
                    key={`${order.order_id}-${i}`}
                    className="flex items-center justify-between text-midnight/85"
                  >
                    <span>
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

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-midnight/10 pt-4">
                <div className="space-y-1">
                  <p className="flex items-center gap-1.5 text-xs text-midnight/70">
                    <MapPin className="h-3.5 w-3.5 text-emerald-brand" />
                    <span>{order.collection_location || 'VIT-AP Main Gate'}</span>
                  </p>
                  {order.delivery_window && (
                    <p className="flex items-center gap-1.5 text-xs text-midnight/75">
                      <Truck className="h-3.5 w-3.5 text-emerald-brand" />
                      <span>
                        Delivery Window:{' '}
                        <strong className="font-mono">{order.delivery_window}</strong>
                      </span>
                    </p>
                  )}
                  <p className="font-mono text-base font-semibold text-midnight">
                    Total: {formatINR(order.total_amount)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => downloadOrderReceiptPDF(order)}
                  className="inline-flex items-center gap-2 rounded-full bg-midnight px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-champagne transition hover:bg-emerald-brand hover:text-white"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Receipt PDF</span>
                </button>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
