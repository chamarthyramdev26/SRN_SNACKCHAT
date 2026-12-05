import { useState, useCallback, useEffect, useMemo } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ShoppingBag, ArrowRight } from 'lucide-react';
import { CinematicIntro } from './components/intro/CinematicIntro';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { PageTransition } from './components/layout/PageTransition';
import { CartDrawer } from './components/cart/CartDrawer';
import { CheckoutModal } from './components/cart/CheckoutModal';
import { OrderSuccessModal } from './components/orders/OrderSuccessModal';
import { FeedbackModal } from './components/orders/FeedbackModal';
import { ProductDetailModal } from './components/menu/ProductDetailModal';
import { PizzaCustomizeModal } from './components/menu/PizzaCustomizeModal';
import { AnnouncementPopup } from './components/announcements/AnnouncementPopup';
import { HomePage } from './pages/HomePage';
import { MenuPage } from './pages/MenuPage';
import { CartPage } from './pages/CartPage';
import { MyOrdersPage } from './pages/MyOrdersPage';
import { AdminPage } from './pages/AdminPage';
import { CartProvider, useCart } from './context/CartContext';
import { INITIAL_MENU_ITEMS } from './data/menuData';
import { api } from './services/api';
import { formatINR } from './utils/formatters';
import { DEFAULT_STORE_CONFIG, evaluateClientSchedule } from './utils/schedule';

const INTRO_STORAGE_KEY = 'snackchat_srn_intro_seen_v1';
const SEEN_POPUP_KEY = 'snackchat_srn_seen_popups_v1';

function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    items: cartItems,
    totalCount,
    subtotal,
    total,
    addItem,
    incrementItem,
    decrementItem,
    removeItem,
    clearCart,
  } = useCart();

  const [menuItems, setMenuItems] = useState(() =>
    INITIAL_MENU_ITEMS.filter((i) => i.category !== 'extras')
  );
  const [extras, setExtras] = useState(() =>
    INITIAL_MENU_ITEMS.filter((i) => i.category === 'extras')
  );
  const [customizingPizza, setCustomizingPizza] = useState(null);
  const [categories, setCategories] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [slides, setSlides] = useState([]);
  const [storeConfig, setStoreConfig] = useState(DEFAULT_STORE_CONFIG);
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const [scheduleTick, setScheduleTick] = useState(0);

  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [feedbackOrderId, setFeedbackOrderId] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activePopupAnnouncement, setActivePopupAnnouncement] = useState(null);

  const isAdminRoute = location.pathname.startsWith('/admin');
  const isCartPage = location.pathname === '/cart';

  const [showIntro, setShowIntro] = useState(() => {
    if (window.location.pathname.startsWith('/admin')) return false;
    try {
      return sessionStorage.getItem(INTRO_STORAGE_KEY) !== 'true';
    } catch {
      return true;
    }
  });

  const loadPublicState = useCallback(() => {
    return Promise.all([
      api.fetchMenu().catch(() => null),
      api.fetchPublicConfig().catch(() => null),
    ]).then(([menuRes, cfgRes]) => {
      if (Array.isArray(menuRes?.items) && menuRes.items.length > 0) {
        setMenuItems(menuRes.items.filter((i) => i.category !== 'extras'));
      }
      if (Array.isArray(menuRes?.extras)) {
        setExtras(menuRes.extras);
      }
      if (cfgRes) {
        if (Array.isArray(cfgRes.categories)) setCategories(cfgRes.categories);
        if (Array.isArray(cfgRes.announcements)) {
          setAnnouncements(cfgRes.announcements);
          const popupCandidate = cfgRes.announcements.find((a) => a.show_as_popup);
          if (popupCandidate && !window.location.pathname.startsWith('/admin')) {
            try {
              const seen = JSON.parse(sessionStorage.getItem(SEEN_POPUP_KEY) || '[]');
              if (!seen.includes(popupCandidate.id)) {
                setActivePopupAnnouncement(popupCandidate);
              }
            } catch {
              setActivePopupAnnouncement(popupCandidate);
            }
          }
        }
        if (Array.isArray(cfgRes.slides)) {
          setSlides(cfgRes.slides);
        }
        if (cfgRes.storeConfig) {
          setStoreConfig(cfgRes.storeConfig);
        }
        if (cfgRes.schedule?.serverTimeISO) {
          const offset = new Date(cfgRes.schedule.serverTimeISO).getTime() - Date.now();
          if (Number.isFinite(offset)) setServerOffsetMs(offset);
        }
      }
    });
  }, []);

  useEffect(() => {
    loadPublicState();
    const configPoll = setInterval(loadPublicState, 60000);
    const clockTick = setInterval(() => setScheduleTick((t) => t + 1), 15000);
    return () => {
      clearInterval(configPoll);
      clearInterval(clockTick);
    };
  }, [loadPublicState]);

  const schedule = useMemo(
    () => evaluateClientSchedule(storeConfig, serverOffsetMs),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [storeConfig, serverOffsetMs, scheduleTick]
  );

  // Support ?highlight=<productId> from announcement CTAs
  useEffect(() => {
    const highlightId = searchParams.get('highlight');
    if (highlightId && menuItems.length > 0) {
      const found = menuItems.find((m) => m.id === highlightId);
      if (found) {
        setSelectedProduct(found);
        searchParams.delete('highlight');
        setSearchParams(searchParams, { replace: true });
      }
    }
  }, [searchParams, menuItems, setSearchParams]);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleDismissPopup = useCallback(() => {
    if (activePopupAnnouncement?.id) {
      try {
        const seen = JSON.parse(sessionStorage.getItem(SEEN_POPUP_KEY) || '[]');
        if (!seen.includes(activePopupAnnouncement.id)) {
          sessionStorage.setItem(
            SEEN_POPUP_KEY,
            JSON.stringify([...seen, activePopupAnnouncement.id])
          );
        }
      } catch {
        // Ignore storage errors
      }
    }
    setActivePopupAnnouncement(null);
  }, [activePopupAnnouncement]);

  const handleProceedToCheckout = useCallback(() => {
    setCartOpen(false);
    setCheckoutOpen(true);
  }, []);

  const handlePlaceOrder = useCallback(
    async (payload) => {
      const result = await api.placeOrder(payload);
      if (result?.order?.order_id) {
        clearCart();
        setCheckoutOpen(false);
        setCompletedOrder(result.order);
      }
      return result;
    },
    [clearCart]
  );

  const handleAddProduct = useCallback(
    (product) => {
      if (!product || product.is_available === false) return;
      if (product.category === 'pizza-studio') {
        setSelectedProduct(null);
        setCustomizingPizza(product);
        return;
      }
      addItem(product);
    },
    [addItem]
  );

  const handleConfirmPizza = useCallback(
    (pizza, selectedExtras) => {
      addItem(pizza, selectedExtras);
      setCustomizingPizza(null);
    },
    [addItem]
  );

  const selectedQuantity = selectedProduct
    ? cartItems
        .filter((c) => c.id === selectedProduct.id)
        .reduce((sum, c) => sum + c.quantity, 0)
    : 0;

  const showFloatingCart =
    !isAdminRoute &&
    !isCartPage &&
    totalCount > 0 &&
    !cartOpen &&
    !checkoutOpen &&
    !completedOrder;

  return (
    <div className="flex min-h-screen flex-col bg-ivory text-deep-text">
      <CinematicIntro isOpen={showIntro} onComplete={handleIntroComplete} />

      {!isAdminRoute && (
        <Navbar
          cartCount={totalCount}
          onOpenCart={() => setCartOpen(true)}
          onReplayIntro={() => setShowIntro(true)}
        />
      )}

      <main className={`flex-1 ${showFloatingCart ? 'pb-24' : ''}`}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route
              path="/"
              element={
                <PageTransition>
                  <HomePage
                    menuItems={menuItems}
                    categories={categories}
                    announcements={announcements}
                    slides={slides}
                    schedule={schedule}
                    cartItems={cartItems}
                    onAdd={handleAddProduct}
                    onIncrement={incrementItem}
                    onDecrement={decrementItem}
                    onSelectProduct={setSelectedProduct}
                  />
                </PageTransition>
              }
            />
            <Route
              path="/menu"
              element={
                <PageTransition>
                  <MenuPage
                    menuItems={menuItems}
                    categories={categories}
                    schedule={schedule}
                    cartItems={cartItems}
                    onAdd={handleAddProduct}
                    onIncrement={incrementItem}
                    onDecrement={decrementItem}
                    onSelectProduct={setSelectedProduct}
                  />
                </PageTransition>
              }
            />
            <Route
              path="/cart"
              element={
                <PageTransition>
                  <CartPage
                    items={cartItems}
                    subtotal={subtotal}
                    total={total}
                    deliveryWindow={schedule.deliveryWindow}
                    orderingOpen={schedule.isOpen}
                    scheduleBanner={schedule.statusBanner}
                    onIncrement={incrementItem}
                    onDecrement={decrementItem}
                    onRemove={removeItem}
                    onProceedToCheckout={handleProceedToCheckout}
                  />
                </PageTransition>
              }
            />
            <Route
              path="/my-orders"
              element={
                <PageTransition>
                  <MyOrdersPage contactPhone={schedule.contactPhone} />
                </PageTransition>
              }
            />
            <Route
              path="/admin"
              element={
                <PageTransition>
                  <AdminPage />
                </PageTransition>
              }
            />
            <Route
              path="*"
              element={
                <PageTransition>
                  <HomePage
                    menuItems={menuItems}
                    categories={categories}
                    announcements={announcements}
                    slides={slides}
                    schedule={schedule}
                    cartItems={cartItems}
                    onAdd={handleAddProduct}
                    onIncrement={incrementItem}
                    onDecrement={decrementItem}
                    onSelectProduct={setSelectedProduct}
                  />
                </PageTransition>
              }
            />
          </Routes>
        </AnimatePresence>
      </main>

      {!isAdminRoute && <Footer schedule={schedule} />}

      {/* Floating Bottom Cart Bar */}
      <AnimatePresence>
        {showFloatingCart && (
          <motion.div
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 90, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
            className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-xl"
          >
            <button
              type="button"
              onClick={() => navigate('/cart')}
              className="group flex w-full items-center justify-between rounded-2xl border border-champagne/40 bg-midnight px-5 py-3.5 text-ivory shadow-editorial-lg transition hover:bg-emerald-brand"
            >
              <div className="flex items-center gap-3.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-champagne text-midnight shadow-sm">
                  <ShoppingBag className="h-4 w-4" />
                </span>
                <div className="text-left">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-champagne">
                    {totalCount} {totalCount === 1 ? 'Item' : 'Items'} in Bag
                  </p>
                  <p className="font-mono text-base font-semibold text-ivory">
                    {formatINR(total)}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-champagne px-4 py-2 text-xs font-semibold uppercase tracking-wider text-midnight transition group-hover:bg-white">
                <span>View Cart</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        subtotal={subtotal}
        total={total}
        deliveryWindow={schedule.deliveryWindow}
        orderingOpen={schedule.isOpen}
        scheduleBanner={schedule.statusBanner}
        onIncrement={incrementItem}
        onDecrement={decrementItem}
        onRemove={removeItem}
        onProceedToCheckout={handleProceedToCheckout}
      />

      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        items={cartItems}
        total={total}
        deliveryStartLabel={schedule.deliveryStartLabel}
        deliveryEndLabel={schedule.deliveryEndLabel}
        deliveryWindow={schedule.deliveryWindow}
        orderingOpen={schedule.isOpen}
        scheduleBanner={schedule.statusBanner}
        onSubmitOrder={handlePlaceOrder}
      />

      <ProductDetailModal
        item={selectedProduct}
        quantity={selectedQuantity}
        deliveryWindow={schedule.deliveryWindow}
        orderingOpen={schedule.isOpen}
        scheduleBanner={schedule.statusBanner}
        onClose={() => setSelectedProduct(null)}
        onAdd={handleAddProduct}
        onIncrement={incrementItem}
        onDecrement={decrementItem}
      />

      <PizzaCustomizeModal
        pizza={customizingPizza}
        extras={extras}
        onClose={() => setCustomizingPizza(null)}
        onConfirm={handleConfirmPizza}
      />

      {!showIntro && (
        <AnnouncementPopup
          announcement={activePopupAnnouncement}
          onClose={handleDismissPopup}
        />
      )}

      <OrderSuccessModal
        order={completedOrder}
        onClose={() => setCompletedOrder(null)}
        onOpenFeedback={(orderId) => setFeedbackOrderId(orderId)}
      />

      <FeedbackModal
        isOpen={Boolean(feedbackOrderId)}
        orderId={feedbackOrderId}
        onClose={() => setFeedbackOrderId('')}
      />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <CartProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </CartProvider>
    </MotionConfig>
  );
}
