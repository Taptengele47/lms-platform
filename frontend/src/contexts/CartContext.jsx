import { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';

const CartContext = createContext(null);
const STORAGE_KEY = 'learnhub_cart_v1';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = useCallback((course) => {
    setItems((prev) => (prev.some((c) => c.id === course.id) ? prev : [...prev, course]));
  }, []);

  const removeItem = useCallback((courseId) => {
    setItems((prev) => prev.filter((c) => c.id !== courseId));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const isInCart = useCallback((courseId) => items.some((c) => c.id === courseId), [items]);

  const total = useMemo(
    () => items.reduce((sum, c) => sum + Number(c.discountPrice ?? c.price), 0),
    [items]
  );

  // The cart's display/checkout currency - only meaningful if every item
  // shares one. Mixed carts can't be summed or checked out together, since
  // adding e.g. USD + KES prices directly is meaningless.
  const currencies = useMemo(() => [...new Set(items.map((c) => c.currency))], [items]);
  const hasMixedCurrencies = currencies.length > 1;
  const currency = hasMixedCurrencies ? null : currencies[0] || 'USD';

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, clear, isInCart, total, currency, hasMixedCurrencies }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within a CartProvider');
  return ctx;
}
