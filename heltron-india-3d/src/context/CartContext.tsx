"use client";
import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import type { Product } from "@/data/products";
import type { Basket, Selection } from "@/commerce/model";
export interface CartItem {
  product: Product;
  quantity: number;
}
const initial: Basket = {
  items: [],
  pin: "",
  purpose: "retail",
  coupon: "",
  cod: false,
  installation: false,
  exchange: false,
};
type Saved = { basket: Basket; compare: string[]; prices: Record<string, number> };
const blank: Saved = { basket: initial, compare: [], prices: {} };
function read(): Saved {
  try {
    const raw = JSON.parse(localStorage.getItem("heltron_cart") || "[]");
    const data = Array.isArray(raw) ? { basket: { items: raw } } : raw;
    const b = data.basket,
      prices: Record<string, number> = {};
    const items: Selection[] = [];
    for (const row of b.items) {
      const id = row?.id ?? row?.product?.id;
      if (
        typeof id !== "string" ||
        !/^[-\w]{1,110}$/.test(id) ||
        !Number.isInteger(row.quantity) ||
        row.quantity < 1 ||
        items.some((x) => x.id === id)
      )
        continue;
      items.push({ id, quantity: Math.min(999, row.quantity) });
      const amount = data.prices?.[id] ?? row.product?.sellingPrice;
      if (Number.isFinite(amount)) prices[id] = amount;
    }
    const compare = Array.isArray(data.compare)
      ? data.compare.filter((x: unknown) => typeof x === "string").slice(0, 3)
      : [];
    return {
      basket: {
        ...initial,
        items,
        pin: typeof b.pin === "string" ? b.pin.slice(0, 6) : "",
        coupon: typeof b.coupon === "string" ? b.coupon.slice(0, 30) : "",
        purpose: ["retail", "fleet", "bulk", "custom"].includes(b.purpose) ? b.purpose : "retail",
        cod: b.cod === true,
        installation: b.installation === true,
        exchange: b.exchange === true,
      },
      prices,
      compare,
    };
  } catch {
    return blank;
  }
}
function useCartState() {
  const [state, set] = useState(blank),
    [ready, readySet] = useState(false),
    [open, setOpen] = useState(false);
  const [catalogue, register] = useState<Product[]>([]);
  const [offlineStorage, setOfflineStorage] = useState(false);
  const { basket, compare, prices } = state;
  useEffect(() => {
    set(read());
    readySet(true);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem("heltron_cart", JSON.stringify(state));
      } catch {
        setOfflineStorage(true);
      }
  }, [ready, state]);
  function modify(data: Partial<Basket>) {
    set((s) => ({ ...s, basket: { ...s.basket, ...data } }));
  }
  function addMany(lines: CartItem[]) {
    set((s) => {
      const items = s.basket.items.map((i) => ({ ...i })),
        prices = { ...s.prices };
      for (const { product: p, quantity } of lines) {
        const found = items.find((i) => i.id === p.id);
        if (found) found.quantity = Math.min(999, found.quantity + quantity);
        else items.push({ id: p.id, quantity });
        prices[p.id] = p.sellingPrice;
      }
      return { ...s, basket: { ...s.basket, items }, prices };
    });
  }
  function updateQuantity(id: string, n: number) {
    set((s) => {
      const items = s.basket.items
        .map((i) => (i.id === id ? { id, quantity: Math.min(999, Math.floor(n)) } : i))
        .filter((i) => i.quantity > 0);
      return { ...s, basket: items.length ? { ...s.basket, items } : { ...initial, pin: s.basket.pin } };
    });
  }
  function toggle(id: string) {
    set((s) => ({
      ...s,
      compare: s.compare.includes(id) ? s.compare.filter((x) => x !== id) : [...s.compare, id].slice(0, 3),
    }));
  }
  const items: CartItem[] = basket.items.flatMap((i) => {
    const product = catalogue.find((p) => p.id === i.id);
    return product ? [{ product, quantity: i.quantity }] : [];
  });
  const subtotal = items.reduce((n, x) => n + x.product.mrp * x.quantity, 0),
    selling = items.reduce((n, x) => n + x.product.sellingPrice * x.quantity, 0),
    couponDiscount = basket.coupon ? 500 : 0;
  return {
    ready,
    offlineStorage,
    basket,
    prices,
    compare,
    toggle,
    modify,
    addMany,
    register,
    items,
    updateQuantity,
    removeFromCart: (id: string) => updateQuantity(id, 0),
    addToCart: (product: Product, quantity = 1) => addMany([{ product, quantity }]),
    clearCart: () => set((s) => ({ ...s, basket: initial, prices: {} })),
    isCartDrawerOpen: open,
    setIsCartDrawerOpen: setOpen,
    totalItems: basket.items.reduce((n, x) => n + x.quantity, 0),
    subtotal,
    discount: subtotal - selling,
    total: Math.max(0, selling - couponDiscount),
    couponCode: basket.coupon,
    couponDiscount,
    applyCoupon: (raw: string) => {
      const coupon = raw.trim().toUpperCase();
      if (!["", "HELTRON50", "DIWALI500", "POWER500"].includes(coupon)) return false;
      modify({ coupon });
      return true;
    },
  };
}
const Context = createContext<ReturnType<typeof useCartState> | null>(null);
export function CartProvider({ children }: { children: ReactNode }) {
  const value = useCartState();
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useCart() {
  const c = useContext(Context);
  if (!c) throw Error("Cart provider missing");
  return c;
}
