"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  key: string;
  productId: string;
  slug: string;
  code: string;
  name: string;
  image: string;
  price: number;
  priceType: string;
  priceUnit: string;
  minQty: number;
  maxQty?: number | null;
  qty: number;
  options: string;
};

type CartCtx = {
  items: CartItem[];
  count: number;
  total: number;
  ready: boolean;
  add: (item: Omit<CartItem, "key">) => void;
  update: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  toast: string | null;
  showToast: (msg: string) => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "ss_cart_v1";
export const BUY_NOW_KEY = "ss_buynow_v1";

export function lineTotal(i: Pick<CartItem, "price" | "priceType" | "qty">) {
  return i.priceType === "REQUEST" ? 0 : i.price * i.qty;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw));
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, ready]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2600);
  }, []);

  const add = useCallback(
    (item: Omit<CartItem, "key">) => {
      const key = `${item.productId}::${item.options}`;
      setItems((prev) => {
        const found = prev.find((p) => p.key === key);
        if (found) {
          return prev.map((p) =>
            p.key === key ? { ...p, qty: p.qty + Math.max(1, Math.floor(item.qty) || 1) } : p,
          );
        }
        return [...prev, { ...item, minQty: 1, maxQty: null, qty: Math.max(1, Math.floor(item.qty) || 1), key }];
      });
      showToast(`${item.name} added to cart`);
    },
    [showToast],
  );

  const update = useCallback((key: string, qty: number) => {
    setItems((prev) =>
      prev.map((p) => {
        if (p.key !== key) return p;
        const q = Math.max(1, Math.floor(qty) || 1);
        return { ...p, minQty: 1, maxQty: null, qty: q };
      }),
    );
  }, []);

  const remove = useCallback((key: string) => setItems((prev) => prev.filter((p) => p.key !== key)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      items,
      ready,
      count: items.reduce((n, i) => n + 1, 0),
      total: items.reduce((n, i) => n + lineTotal(i), 0),
      add,
      update,
      remove,
      clear,
      toast,
      showToast,
    }),
    [items, ready, add, update, remove, clear, toast, showToast],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}
