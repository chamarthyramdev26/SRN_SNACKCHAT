import { Link } from 'react-router-dom';
import { MapPin, Clock, Phone, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../ui/BrandLogo';

export function Footer({ schedule }) {
  const contactPhone = schedule?.contactPhone || '7032593577';
  const startLabel = schedule?.startLabel || '4:00 PM';
  const deadlineLabel = schedule?.deadlineLabel || '3:30 PM';
  const deliveryWindow = schedule?.deliveryWindow || '5:00 PM – 6:00 PM';

  return (
    <footer className="border-t border-champagne/20 bg-midnight text-ivory">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <BrandLogo variant="light" size="md" />
            <p className="max-w-sm text-sm leading-relaxed text-ivory/75">
              Freshly prepared food crafted for VIT-AP campus cravings. Order online and
              pay at collection — no advance payment required.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-champagne/25 bg-white/5 px-3.5 py-1.5 text-xs text-champagne">
              <MapPin className="h-3.5 w-3.5" />
              <span>Collection Point: VIT-AP Main Gate</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-champagne">
              Explore
            </h3>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li>
                <Link to="/" className="transition hover:text-champagne">
                  Storefront & Menu
                </Link>
              </li>
              <li>
                <Link to="/menu" className="transition hover:text-champagne">
                  Browse Full Menu
                </Link>
              </li>
              <li>
                <Link to="/my-orders" className="transition hover:text-champagne">
                  My Orders & Receipts
                </Link>
              </li>
              <li>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-ivory/55 transition hover:text-champagne"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Staff Portal</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Schedule & Contact */}
          <div className="md:col-span-4 space-y-3">
            <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-champagne">
              Ordering Schedule & Support
            </h3>
            <div className="space-y-3 text-sm text-ivory/80">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-champagne" />
                <span>VIT-AP Main Gate, Inavolu, Amaravati, Andhra Pradesh</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-champagne" />
                <div className="space-y-1 text-xs">
                  <p>
                    <span className="text-champagne/90 font-semibold">Ordering Starts:</span>{' '}
                    {startLabel} IST
                  </p>
                  <p>
                    <span className="text-champagne/90 font-semibold">Advance Deadline:</span>{' '}
                    {deadlineLabel} IST
                  </p>
                  <p>
                    <span className="text-champagne/90 font-semibold">Delivery Window:</span>{' '}
                    {deliveryWindow}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-champagne" />
                <a
                  href={`tel:${contactPhone}`}
                  className="font-mono text-champagne hover:underline"
                >
                  Support: {contactPhone}
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-champagne/15 pt-8 text-xs text-ivory/55 sm:flex-row">
          <p>© {new Date().getFullYear()} SNACKCHAT ~SRN. All rights reserved.</p>
          <p className="font-mono text-champagne/80">
            Customer Support: {contactPhone}
          </p>
        </div>
      </div>
    </footer>
  );
}
