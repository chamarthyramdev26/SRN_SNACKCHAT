import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Menu, X, MapPin, ReceiptText, Play } from 'lucide-react';
import { BrandLogo } from '../ui/BrandLogo';

const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'Menu', path: '/menu' },
  { label: 'My Orders', path: '/my-orders' },
];

export function Navbar({ cartCount = 0, onOpenCart, onReplayIntro }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'glass-ivory border-b border-midnight/10 py-3 shadow-sm'
          : 'bg-ivory/75 backdrop-blur-md py-4'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="focus:outline-none">
          <BrandLogo variant="dark" size="sm" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          {NAV_LINKS.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`relative py-1 text-sm font-medium tracking-wide transition-colors ${
                  active ? 'text-midnight' : 'text-midnight/65 hover:text-midnight'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-emerald-brand"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
              </Link>
            );
          })}

          <div className="hidden items-center gap-1.5 rounded-full border border-midnight/10 bg-white/70 px-3 py-1.5 text-xs font-medium text-midnight/80 lg:inline-flex">
            <MapPin className="h-3.5 w-3.5 text-emerald-brand" />
            <span>VIT-AP Main Gate</span>
          </div>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          {onReplayIntro && (
            <button
              type="button"
              onClick={onReplayIntro}
              title="Replay opening animation"
              className="hidden items-center gap-1.5 rounded-full border border-midnight/15 bg-white/60 px-3 py-2 text-xs font-medium text-midnight/75 transition hover:border-emerald-brand/40 hover:text-midnight sm:inline-flex"
            >
              <Play className="h-3 w-3 fill-current" />
              <span>Vibe Intro</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCart}
            className="group relative inline-flex items-center gap-2 rounded-full bg-midnight px-4 py-2.5 text-sm font-medium text-ivory shadow-editorial transition hover:bg-emerald-brand focus:outline-none focus:ring-2 focus:ring-emerald-brand focus:ring-offset-2 focus:ring-offset-ivory"
            aria-label={`Open cart with ${cartCount} items`}
          >
            <ShoppingBag className="h-4 w-4 text-champagne transition-transform group-hover:scale-110" />
            <span className="hidden sm:inline">Cart</span>
            <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-champagne px-1.5 font-mono text-xs font-semibold text-midnight">
              {cartCount}
            </span>
          </button>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-midnight/15 bg-white/70 text-midnight md:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-midnight/10 bg-ivory md:hidden"
          >
            <div className="space-y-2 px-4 py-4">
              {NAV_LINKS.map((item) => {
                const active = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium ${
                      active
                        ? 'bg-midnight text-ivory'
                        : 'bg-white/60 text-midnight hover:bg-white'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.path === '/my-orders' && <ReceiptText className="h-4 w-4 opacity-70" />}
                  </Link>
                );
              })}

              <div className="flex items-center justify-between rounded-xl border border-midnight/10 bg-white/50 px-4 py-3 text-xs text-midnight/80">
                <span className="inline-flex items-center gap-2 font-medium">
                  <MapPin className="h-4 w-4 text-emerald-brand" />
                  Collection: VIT-AP Main Gate
                </span>
                {onReplayIntro && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onReplayIntro();
                    }}
                    className="font-semibold text-emerald-brand underline underline-offset-2"
                  >
                    Replay Intro
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
