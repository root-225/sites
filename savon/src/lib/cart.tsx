import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { coffret, products, type Product } from '../data/content';

type Line = { product: Product; qty: number };

type CartState = {
  lines: Line[];
  count: number;
  total: number;
  open: boolean;
  lastAdded: { text: string; at: number } | null;
  add: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  clear: () => void;
  setOpen: (open: boolean) => void;
};

const catalog = new Map([...products, coffret].map((p) => [p.id, p]));
const CartContext = createContext<CartState | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [qtys, setQtys] = useState<Record<string, number>>({});
  const [open, setOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState<{ text: string; at: number } | null>(null);

  const add = useCallback((id: string) => {
    setQtys((q) => ({ ...q, [id]: (q[id] ?? 0) + 1 }));
    setLastAdded({ text: `${catalog.get(id)?.name ?? 'Article'} ajouté au panier`, at: Date.now() });
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    setQtys((q) => {
      const next = { ...q };
      if (qty <= 0) delete next[id];
      else next[id] = qty;
      return next;
    });
  }, []);

  const clear = useCallback(() => setQtys({}), []);

  const value = useMemo<CartState>(() => {
    const lines = Object.entries(qtys).flatMap(([id, qty]) => {
      const product = catalog.get(id);
      return product ? [{ product, qty }] : [];
    });
    return {
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      total: lines.reduce((n, l) => n + l.qty * l.product.price, 0),
      open,
      lastAdded,
      add,
      setQty,
      clear,
      setOpen,
    };
  }, [qtys, open, lastAdded, add, setQty, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
