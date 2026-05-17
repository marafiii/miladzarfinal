import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem } from '../types';
import * as cartService from '../services/cart.service';
import { useAuth } from './AuthContext';

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => void;
  removeItem: (productId: string, variantId?: string) => void;
  updateQuantity: (productId: string, quantity: number, variantId?: string) => void;
  clear: () => void;
  total: number;
  count: number;
}

const CartContext = createContext<CartState | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    setItems(cartService.loadCart(user?.id));
  }, [user?.id]);

  const persist = useCallback(
    (next: CartItem[]) => {
      setItems(next);
      cartService.saveCart(next, user?.id);
    },
    [user?.id],
  );

  const addItem = useCallback(
    (item: Omit<CartItem, 'quantity'> & { quantity?: number }) => {
      const qty = item.quantity ?? 1;
      const idx = items.findIndex(
        (i) => i.productId === item.productId && i.variantId === item.variantId,
      );
      if (idx >= 0) {
        const next = [...items];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
        persist(next);
      } else {
        persist([...items, { ...item, quantity: qty }]);
      }
    },
    [items, persist],
  );

  const removeItem = useCallback(
    (productId: string, variantId?: string) => {
      persist(
        items.filter(
          (i) => !(i.productId === productId && i.variantId === variantId),
        ),
      );
    },
    [items, persist],
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number, variantId?: string) => {
      if (quantity < 1) {
        removeItem(productId, variantId);
        return;
      }
      persist(
        items.map((i) =>
          i.productId === productId && i.variantId === variantId
            ? { ...i, quantity }
            : i,
        ),
      );
    },
    [items, persist, removeItem],
  );

  const clear = useCallback(() => persist([]), [persist]);

  const total = useMemo(
    () => items.reduce((s, i) => s + i.unitPrice * i.quantity, 0),
    [items],
  );
  const count = useMemo(
    () => items.reduce((s, i) => s + i.quantity, 0),
    [items],
  );

  const value = useMemo(
    () => ({ items, addItem, removeItem, updateQuantity, clear, total, count }),
    [items, addItem, removeItem, updateQuantity, clear, total, count],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
