import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  MapPin,
  Sparkles,
  Clock,
  Wallet,
  Tag,
} from 'lucide-react';
import { ProductCard } from '../components/menu/ProductCard';
import { BrandEmblem } from '../components/ui/BrandLogo';

const DEFAULT_HERO_IMG =
  'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1400&q=85';
const HERO_INSET_IMG =
  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=85';
const SHOWCASE_MOMO_IMG =
  'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=1100&q=85';

const DEFAULT_TICKER_ITEMS = [
  'BITE INTO THE VIBE.',
  'VIT-AP MAIN GATE COLLECTION',
  'PIZZA STUDIO',
  'MOMO MANIA — 6 PCS WITH CHUTNEY & KETCHUP',
  'CHILL ZONE',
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
  homepage = {},
  cartItems = [],
  onAdd,
  onIncrement,
  onDecrement,
  onSelectProduct,
}) {
  const featuredItems = menuItems.filter((item) => item.featured).slice(0, 6);
  const popularItems = menuItems.slice(0, 3);
  const displayCategories = categories.length > 0 ? categories : FALLBACK_CATEGORIES;

  const tickerAnnouncements = announcements.filter((a) => a.show_in_ticker !== false);
  const tickerList =
    tickerAnnouncements.length > 0
      ? tickerAnnouncements.map((a) =>
          a.offer_details ? `${a.title} — ${a.offer_details}` : a.title
        )
      : DEFAULT_TICKER_ITEMS;

  const offerBanners = announcements.filter((a) => a.offer_details || a.description);
  const quantityMap = Object.fromEntries(cartItems.map((c) => [c.id, c.quantity]));

  const heroTitle = homepage.hero_title || 'BITE INTO THE VIBE.';
  const heroSubtitle =
    homepage.hero_subtitle ||
    'Artisan studio pizzas, sizzling momos, golden chicken popcorn, and chilled pours — crafted fresh to order at VIT-AP Main Gate.';
  const heroImage = homepage.hero_image_url || DEFAULT_HERO_IMG;
  const heroCta = homepage.hero_cta_text || 'Order Now';
  const secondaryCta = homepage.secondary_cta_text || 'Explore Menu';

  return (
    <div className="bg-editorial-canvas overflow-hidden">
      {/* 1. CINEMATIC HERO SECTION */}
      <section className="relative pt-28 pb-16 sm:pt-36 sm:pb-24">
        {/* Decorative floating botanical/champagne accents */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-emerald-brand/10 blur-3xl" />
        <div className="pointer-events-none absolute top-40 -left-24 h-80 w-80 rounded-full bg-champagne/25 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            {/* Hero Copy */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-brand/25 bg-white/85 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-brand shadow-sm backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" />
                <span>SNACKCHAT ~SRN • {homepage.collection_location || 'VIT-AP Main Gate'}</span>
              </div>

              <div className="flex items-center gap-4 sm:gap-5">
                <BrandEmblem className="h-20 w-20 shrink-0 sm:h-24 sm:w-24" animate />
                <h1 className="font-display text-4xl font-semibold leading-[1.03] tracking-tight text-midnight sm:text-6xl lg:text-7xl">
                  {heroTitle === 'BITE INTO THE VIBE.' ? (
                    <>
                      BITE INTO <br />
                      <span className="italic text-emerald-brand">THE VIBE.</span>
                    </>
                  ) : (
                    heroTitle
                  )}
                </h1>
              </div>

              <p className="max-w-xl text-base leading-relaxed text-midnight/75 sm:text-lg">
                {heroSubtitle}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/menu"
                  className="group inline-flex items-center gap-2.5 rounded-full bg-midnight px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-champagne shadow-editorial transition hover:bg-emerald-brand hover:text-white"
                >
                  <span>{heroCta}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>

                <Link
                  to="/menu"
                  className="inline-flex items-center gap-2 rounded-full border border-midnight/20 bg-white/80 px-7 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-midnight backdrop-blur-sm transition hover:border-midnight hover:bg-white"
                >
                  {secondaryCta}
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-4 text-xs text-midnight/75">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-emerald-brand" />
                  <span>VIT-AP Main Gate</span>
                </div>
                <div className="flex items-center gap-2">
                  <Wallet className="h-4 w-4 text-emerald-brand" />
                  <span>Pay at Collection • No Advance Payment</span>
                </div>
              </div>
            </motion.div>

            {/* Layered Editorial Hero Photography */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="relative lg:col-span-6"
            >
              <div className="relative mx-auto max-w-lg lg:max-w-none">
                <div className="absolute -inset-3 rounded-[2rem] border border-champagne/70 bg-champagne/15 -rotate-2" />

                <div className="relative overflow-hidden rounded-[1.75rem] border border-midnight/15 bg-midnight shadow-editorial-lg">
                  <img
                    src={heroImage}
                    alt="SNACKCHAT ~SRN Hero Showcase"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-midnight/80 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-ivory">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-champagne">
                        Freshly Crafted
                      </p>
                      <p className="font-display text-xl font-semibold">
                        Hand-Stretched & Bold
                      </p>
                    </div>
                    <span className="rounded-full bg-champagne px-3.5 py-1 font-mono text-xs font-semibold text-midnight">
                      From ₹25
                    </span>
                  </div>
                </div>

                {/* Floating inset card */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.35 }}
                  className="hidden sm:block absolute -bottom-8 -left-8 w-52 overflow-hidden rounded-2xl border-2 border-ivory bg-white p-1.5 shadow-editorial-lg"
                >
                  <img
                    src={HERO_INSET_IMG}
                    alt="Crispy Chicken Burger"
                    className="aspect-[4/3] w-full rounded-xl object-cover"
                  />
                  <div className="px-2 py-2">
                    <p className="font-display text-sm font-semibold text-midnight">
                      Crispy Chicken Burger
                    </p>
                    <p className="font-mono text-xs text-emerald-brand">₹169</p>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. SCROLLING ANNOUNCEMENT TICKER */}
      <div className="border-y border-champagne/25 bg-midnight py-3.5 text-champagne overflow-hidden">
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

      {/* 3. OFFERS & PROMOTIONS SECTION (when active announcements exist) */}
      {offerBanners.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-emerald-brand">
                Live Offers
              </p>
              <h2 className="mt-1 font-display text-3xl font-semibold text-midnight">
                Featured Promotions
              </h2>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {offerBanners.slice(0, 2).map((offer) => (
              <div
                key={offer.id}
                className="group relative overflow-hidden rounded-3xl border border-champagne/40 bg-midnight text-ivory shadow-editorial"
              >
                <div className="grid sm:grid-cols-12 items-center">
                  {offer.image_url && (
                    <div className="sm:col-span-5 h-48 sm:h-full overflow-hidden">
                      <img
                        src={offer.image_url}
                        alt={offer.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  )}
                  <div className={`${offer.image_url ? 'sm:col-span-7' : 'sm:col-span-12'} p-6 space-y-3`}>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-champagne/20 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-champagne">
                      <Tag className="h-3 w-3" />
                      Special Offer
                    </span>
                    <h3 className="font-display text-2xl font-semibold">{offer.title}</h3>
                    {offer.description && (
                      <p className="text-xs leading-relaxed text-ivory/75">
                        {offer.description}
                      </p>
                    )}
                    {offer.offer_details && (
                      <p className="font-mono text-xs text-champagne">{offer.offer_details}</p>
                    )}
                    <Link
                      to={
                        offer.linked_product_id
                          ? `/menu?highlight=${encodeURIComponent(offer.linked_product_id)}`
                          : '/menu'
                      }
                      className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold uppercase tracking-wider text-champagne hover:text-white"
                    >
                      <span>{offer.cta_text || 'Explore Offer'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. CATEGORY CARDS WITH INDIVIDUAL FOOD IMAGES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-emerald-brand">
              Curated Chapters
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-midnight sm:text-4xl">
              Explore by Category
            </h2>
          </div>
          <Link
            to="/menu"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-brand hover:text-midnight"
          >
            View Full Menu <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {displayCategories.map((cat, idx) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.05 }}
            >
              <Link
                to={`/menu?category=${cat.id}`}
                className="group relative block aspect-[4/3] overflow-hidden rounded-2xl border border-midnight/15 bg-midnight shadow-editorial transition hover:-translate-y-1"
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
                <div className="absolute bottom-4 left-4 right-4 text-ivory">
                  <h3 className="font-display text-xl font-semibold">{cat.name}</h3>
                  {cat.subtitle && (
                    <p className="mt-0.5 text-xs text-champagne/90 line-clamp-1">
                      {cat.subtitle}
                    </p>
                  )}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 5. FEATURED DISHES */}
      <section className="border-y border-midnight/8 bg-white/65 py-20 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-emerald-brand">
                Signature Selection
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-midnight sm:text-4xl">
                Featured Dishes
              </h2>
            </div>
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 rounded-full bg-midnight px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-champagne transition hover:bg-emerald-brand hover:text-white"
            >
              Full Menu <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredItems.map((item, idx) => (
              <ProductCard
                key={item.id}
                item={item}
                index={idx}
                quantity={quantityMap[item.id] || 0}
                onAdd={onAdd}
                onIncrement={onIncrement}
                onDecrement={onDecrement}
                onSelect={onSelectProduct}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 6. POPULAR ITEMS & BRAND STORY */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6"
          >
            <div className="relative overflow-hidden rounded-3xl border border-midnight/15 shadow-editorial-lg">
              <img
                src={SHOWCASE_MOMO_IMG}
                alt="Momo Mania — Steamed & Fried"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-midnight/75 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-ivory">
                <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-champagne">
                  Momo Mania
                </span>
                <p className="font-display text-2xl font-semibold">
                  6 Pieces • Chutney & Ketchup
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 space-y-5"
          >
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-emerald-brand">
              The ~SRN Philosophy
            </p>
            <h2 className="font-display text-3xl font-semibold leading-tight text-midnight sm:text-4xl">
              Elevated Street Cravings, Crafted Without Compromise.
            </h2>
            <p className="text-sm leading-relaxed text-midnight/75 sm:text-base">
              SNACKCHAT ~SRN was built around a simple idea: campus food should feel
              unforgettable. From hand-stretched Paneer Tikka and Tandoori Chicken
              pizzas to crisp Peri Peri popcorn and ice-cold mojitos, every order is
              prepared fresh when you place it.
            </p>
            <div className="grid gap-4 pt-2 sm:grid-cols-2">
              <div className="rounded-2xl border border-midnight/10 bg-white/90 p-4">
                <MapPin className="h-5 w-5 text-emerald-brand" />
                <h3 className="mt-2 font-display text-base font-semibold text-midnight">
                  VIT-AP Main Gate
                </h3>
                <p className="mt-1 text-xs text-midnight/65">
                  Conveniently positioned for quick, zero-hassle collection.
                </p>
              </div>
              <div className="rounded-2xl border border-midnight/10 bg-white/90 p-4">
                <Clock className="h-5 w-5 text-emerald-brand" />
                <h3 className="mt-2 font-display text-base font-semibold text-midnight">
                  Ordering & Collection Timings
                </h3>
                <div className="mt-1.5 space-y-1 text-xs text-midnight/75">
                  <p>
                    <strong>Order Opens:</strong> {homepage.order_opens || '11:00 AM IST'}
                  </p>
                  <p>
                    <strong>Order Before:</strong> {homepage.order_before || '10:30 PM IST'}
                  </p>
                  <p>
                    <strong>Orders Delivery At:</strong>{' '}
                    {homepage.orders_delivery_at || '11:00 AM – 11:00 PM IST at VIT-AP Main Gate'}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Popular Picks Strip */}
        {popularItems.length > 0 && (
          <div className="mt-20">
            <h3 className="font-display text-2xl font-semibold text-midnight mb-6">
              Popular Campus Picks
            </h3>
            <div className="grid gap-6 sm:grid-cols-3">
              {popularItems.map((item, idx) => (
                <ProductCard
                  key={`pop-${item.id}`}
                  item={item}
                  index={idx}
                  quantity={quantityMap[item.id] || 0}
                  onAdd={onAdd}
                  onIncrement={onIncrement}
                  onDecrement={onDecrement}
                  onSelect={onSelectProduct}
                />
              ))}
            </div>
          </div>
        )}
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
