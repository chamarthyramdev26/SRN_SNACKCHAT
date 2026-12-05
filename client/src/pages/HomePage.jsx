import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  MapPin,
  Clock,
  Phone,
  Truck,
  Tag,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { ProductCard } from '../components/menu/ProductCard';
import { MenuSection } from '../components/menu/MenuSection';
import { BrandEmblem } from '../components/ui/BrandLogo';

const DEFAULT_TICKER_ITEMS = [
  'BITE INTO THE VIBE.',
  'VIT-AP MAIN GATE COLLECTION',
  'PIZZA STUDIO • MOMO MANIA • BURGERS • CHILL ZONE',
  'PAY AT COLLECTION — NO ADVANCE PAYMENT',
];

const FALLBACK_CATEGORIES = [
  {
    id: 'pizza-studio',
    name: 'Pizza Studio',
    subtitle: 'Hand-stretched & molten',
    image_url:
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'momo-mania',
    name: 'Momo Mania',
    subtitle: 'Steam & Fried • 6 pcs',
    image_url:
      'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'popcorn-sides',
    name: 'Popcorn & Sides',
    subtitle: 'Crisp, seasoned & shareable',
    image_url:
      'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'chill-zone',
    name: 'Chill Zone',
    subtitle: 'Crafted cold pours',
    image_url:
      'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=85',
  },
];

export function HomePage({
  menuItems = [],
  categories = [],
  announcements = [],
  schedule = {},
  cartItems = [],
  onAdd,
  onIncrement,
  onDecrement,
  onSelectProduct,
}) {
  const featuredItems = menuItems.filter((item) => item.featured).slice(0, 6);
  const displayCategories = categories.length > 0 ? categories : FALLBACK_CATEGORIES;
  const orderingOpen = schedule?.isOpen !== false;
  const contactPhone = schedule?.contactPhone || '7032593577';

  const tickerAnnouncements = announcements.filter((a) => a.show_in_ticker !== false);
  const tickerList =
    tickerAnnouncements.length > 0
      ? tickerAnnouncements.map((a) =>
          a.offer_details ? `${a.title} — ${a.offer_details}` : a.title
        )
      : DEFAULT_TICKER_ITEMS;

  const offerBanners = announcements.filter((a) => a.offer_details || a.description);
  const quantityMap = Object.fromEntries(cartItems.map((c) => [c.id, c.quantity]));

  return (
    <div className="bg-editorial-canvas overflow-hidden">
      {/* 1. STOREFRONT HEADER & LIVE ORDERING SCHEDULE BAR */}
      <section className="border-b border-midnight/10 bg-white/80 pt-24 pb-8 backdrop-blur-md sm:pt-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-5">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <BrandEmblem className="h-16 w-16 shrink-0 sm:h-20 sm:w-20" />
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-display text-2xl font-semibold text-midnight sm:text-4xl">
                    SNACKCHAT <span className="font-mono text-lg text-emerald-brand sm:text-2xl">~SRN</span>
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider ${
                      orderingOpen
                        ? 'bg-emerald-brand text-white'
                        : 'bg-champagne/60 text-midnight'
                    }`}
                  >
                    {orderingOpen ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <AlertCircle className="h-3.5 w-3.5" />
                    )}
                    {orderingOpen ? 'ORDERING OPEN' : 'ORDERING CLOSED'}
                  </span>
                </div>
                <p className="mt-1 font-mono text-xs uppercase tracking-[0.22em] text-midnight/65">
                  BITE INTO THE VIBE. • VIT-AP Main Gate
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <a
                href={`tel:${contactPhone}`}
                className="inline-flex items-center gap-2 rounded-full border border-midnight/15 bg-ivory px-4 py-2 font-mono font-semibold text-midnight transition hover:border-emerald-brand hover:text-emerald-brand"
              >
                <Phone className="h-3.5 w-3.5 text-emerald-brand" />
                <span>Support: {contactPhone}</span>
              </a>
              <span className="inline-flex items-center gap-2 rounded-full border border-midnight/15 bg-ivory px-4 py-2 font-medium text-midnight">
                <MapPin className="h-3.5 w-3.5 text-emerald-brand" />
                <span>VIT-AP Main Gate</span>
              </span>
            </div>
          </div>

          {/* Live Schedule Strip */}
          <div className="grid gap-3 rounded-2xl border border-midnight/12 bg-midnight p-4 text-ivory sm:grid-cols-3">
            <div className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-champagne" />
              <div className="text-xs">
                <p className="font-mono text-[10px] uppercase tracking-wider text-champagne">
                  Ordering Status
                </p>
                <p className="mt-0.5 font-medium text-ivory">{schedule.statusBanner}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-champagne" />
              <div className="text-xs">
                <p className="font-mono text-[10px] uppercase tracking-wider text-champagne">
                  Advance-Order Deadline
                </p>
                <p className="mt-0.5 font-medium text-ivory">
                  {schedule.deadlineMessage ||
                    `Place your order before ${schedule.deadlineLabel || '3:30 PM'} IST.`}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-champagne" />
              <div className="text-xs">
                <p className="font-mono text-[10px] uppercase tracking-wider text-champagne">
                  Today&apos;s Delivery Window
                </p>
                <p className="mt-0.5 font-medium text-ivory">
                  Orders placed today will be delivered between{' '}
                  <span className="font-mono text-champagne">
                    {schedule.deliveryStartLabel || '5:00 PM'}
                  </span>{' '}
                  and{' '}
                  <span className="font-mono text-champagne">
                    {schedule.deliveryEndLabel || '6:00 PM'}
                  </span>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SCROLLING ANNOUNCEMENT TICKER */}
      <div className="border-b border-champagne/25 bg-midnight py-3 text-champagne overflow-hidden">
        <div className="flex w-max animate-[marquee_30s_linear_infinite] gap-10 whitespace-nowrap">
          {[...tickerList, ...tickerList].map((text, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-4 font-mono text-xs uppercase tracking-[0.24em]"
            >
              <span>{text}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-champagne/60" />
            </span>
          ))}
        </div>
      </div>

      {/* 3. OFFERS & PROMOTIONS */}
      {offerBanners.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-2">
            {offerBanners.slice(0, 2).map((offer) => (
              <div
                key={offer.id}
                className="group relative overflow-hidden rounded-3xl border border-champagne/40 bg-midnight text-ivory shadow-editorial"
              >
                <div className="grid sm:grid-cols-12 items-center">
                  {offer.image_url && (
                    <div className="sm:col-span-5 h-44 sm:h-full overflow-hidden">
                      <img
                        src={offer.image_url}
                        alt={offer.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}
                  <div className={`${offer.image_url ? 'sm:col-span-7' : 'sm:col-span-12'} p-6 space-y-2.5`}>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-champagne/20 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-champagne">
                      <Tag className="h-3 w-3" />
                      Special Offer
                    </span>
                    <h2 className="font-display text-2xl font-semibold">{offer.title}</h2>
                    {offer.description && (
                      <p className="text-xs leading-relaxed text-ivory/75">
                        {offer.description}
                      </p>
                    )}
                    {offer.offer_details && (
                      <p className="font-mono text-xs text-champagne">{offer.offer_details}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-4 pt-1">
                      <Link
                        to={
                          offer.linked_product_id
                            ? `/menu?highlight=${encodeURIComponent(offer.linked_product_id)}`
                            : '/menu'
                        }
                        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-champagne hover:text-white"
                      >
                        <span>{offer.cta_text || 'Order Now'}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      <span className="font-mono text-[11px] text-ivory/65">
                        Call {contactPhone}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. POPULAR CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 pt-12 pb-6 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-emerald-brand">
              Food Categories
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-midnight sm:text-3xl">
              Browse by Category
            </h2>
          </div>
          <Link
            to="/menu"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-brand hover:text-midnight"
          >
            Full Menu Page <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
          {displayCategories.map((cat, idx) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
            >
              <Link
                to={`/menu?category=${cat.id}`}
                className="group relative block aspect-[16/10] overflow-hidden rounded-2xl border border-midnight/15 bg-midnight shadow-sm transition hover:-translate-y-1 hover:shadow-editorial"
              >
                {cat.image_url && (
                  <img
                    src={cat.image_url}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-midnight/90 via-midnight/35 to-transparent" />
                <div className="absolute bottom-3 left-3.5 right-3.5 text-ivory">
                  <h3 className="font-display text-base font-semibold sm:text-lg">{cat.name}</h3>
                  {cat.subtitle && (
                    <p className="text-[11px] text-champagne/90 line-clamp-1">{cat.subtitle}</p>
                  )}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5. FEATURED DISHES */}
      {featuredItems.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-6">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-emerald-brand">
              Chef&apos;s Selection
            </p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-midnight sm:text-3xl">
              Featured Dishes
            </h2>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredItems.map((item, idx) => (
              <ProductCard
                key={item.id}
                item={item}
                index={idx}
                quantity={quantityMap[item.id] || 0}
                orderingOpen={orderingOpen}
                onAdd={onAdd}
                onIncrement={onIncrement}
                onDecrement={onDecrement}
                onSelect={onSelectProduct}
              />
            ))}
          </div>
        </section>
      )}

      {/* 6. COMPLETE INTERACTIVE MENU RIGHT ON HOMEPAGE */}
      <section className="border-t border-midnight/10 bg-white/60 py-14 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-emerald-brand">
              Order Fresh
            </p>
            <h2 className="mt-1 font-display text-3xl font-semibold text-midnight sm:text-4xl">
              Complete Menu
            </h2>
          </div>

          <MenuSection
            items={menuItems}
            categories={categories}
            cartItems={cartItems}
            orderingOpen={orderingOpen}
            onAdd={onAdd}
            onIncrement={onIncrement}
            onDecrement={onDecrement}
            onSelectProduct={onSelectProduct}
          />
        </div>
      </section>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}
