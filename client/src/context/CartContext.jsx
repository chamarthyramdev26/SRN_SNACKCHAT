import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

const CART_STORAGE_KEY = 'snackchat_srn_cart_v1';

const CartContext = createContext(null);

function buildCartKey(productId, extras = []) {
  if (!extras || extras.length === 0) return productId;
  const sortedIds = extras
    .map((e) => e.id)
    .slice()
    .sort()
    .join(',');
  return `${productId}::${sortedIds}`;
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed)
        ? parsed.map((i) => ({
            ...i,
            cartKey: i.cartKey || buildCartKey(i.id, i.extras),
            basePrice: Number(i.basePrice ?? i.price),
            extras: Array.isArray(i.extras) ? i.extras : [],
          }))
        : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const addItem = useCallback((product, selectedExtras = []) => {
    if (!product || product.is_available === false) return;
    const normalizedExtras = (selectedExtras || []).map((e) => ({
      id: e.id,
      name: e.name,
      price: Number(e.price || 0),
    }));
    const extrasSum = normalizedExtras.reduce((s, e) => s + e.price, 0);
    const basePrice = Number(product.price);
    const unitPrice = basePrice + extrasSum;
    const cartKey = buildCartKey(product.id, normalizedExtras);

    setItems((prev) => {
      const existing = prev.find((i) => (i.cartKey || i.id) === cartKey);
      if (existing) {
        return prev.map((i) =>
          (i.cartKey || i.id) === cartKey ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          cartKey,
          id: product.id,
          name: product.name,
          basePrice,
          extras: normalizedExtras,
          price: unitPrice,
          image: product.image || product.image_url,
          dietary: product.dietary,
          quantity: 1,
        },
      ];
    });
  }, []);

  const incrementItem = useCallback((keyOrProduct) => {
    const key =
      typeof keyOrProduct === 'string'
        ? keyOrProduct
        : keyOrProduct?.cartKey || keyOrProduct?.id;
    if (!key) return;
    setItems((prev) =>
      prev.map((i) =>
        (i.cartKey || i.id) === key ? { ...i, quantity: i.quantity + 1 } : i
      )
    );
  }, []);

  const decrementItem = useCallback((keyOrProduct) => {
    const key =
      typeof keyOrProduct === 'string'
        ? keyOrProduct
        : keyOrProduct?.cartKey || keyOrProduct?.id;
    if (!key) return;
    setItems((prev) =>
      prev
        .map((i) =>
          (i.cartKey || i.id) === key ? { ...i, quantity: i.quantity - 1 } : i
        )
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((keyOrId) => {
    setItems((prev) => prev.filter((i) => (i.cartKey || i.id) !== keyOrId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalCount,
      subtotal,
      total: subtotal,
      addItem,
      incrementItem,
      decrementItem,
      removeItem,
      clearCart,
    }),
    [
      items,
      totalCount,
      subtotal,
      addItem,
      incrementItem,
      decrementItem,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
