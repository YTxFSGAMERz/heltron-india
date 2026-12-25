"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Product } from "@/data/products";

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderConfirmationData {
  orderId: string;
  createdAt: string;
  customer: {
    fullName: string;
    phone: string;
    email: string;
  };
  shippingAddress: {
    line1: string;
    line2?: string;
    landmark?: string;
    pincode: string;
    city: string;
    state: string;
  };
  installation: {
    slot: string;
    date: string;
  };
  payment: {
    method: string;
    status: string;
    amount: number;
    currency: string;
  };
  orderSummary: {
    items: Array<{
      id: string;
      name: string;
      sku: string;
      capacity: string;
      quantity: number;
      unitPrice: number;
    }>;
    mrpTotal: number;
    discount: number;
    couponDiscount?: number;
    couponCode?: string | null;
    scrapRebate?: number;
    totalPayable: number;
  };
}

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  discount: number;
  total: number;
  couponCode: string;
  applyCoupon: (code: string) => boolean;
  couponDiscount: number;
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
  stageOrderConfirmation: (order: OrderConfirmationData) => void;
  consumeOrderConfirmation: (orderId: string) => OrderConfirmationData | null;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState<string>("");
  const [couponDiscount, setCouponDiscount] = useState<number>(0);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const pendingOrderConfirmation = useRef<OrderConfirmationData | null>(null);

  // Remove PII retained by the retired confirmation flow, then load the non-sensitive cart.
  useEffect(() => {
    try {
      for (let index = localStorage.length - 1; index >= 0; index -= 1) {
        const key = localStorage.key(index);
        if (key === "heltron_latest_order" || key?.startsWith("heltron_order_")) {
          localStorage.removeItem(key);
        }
      }
      const saved = localStorage.getItem("heltron_cart");
      if (saved) {
        setItems(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("heltron_cart", JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const addToCart = (product: Product, quantity: number = 1) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    setIsCartDrawerOpen(true);
  };

  const removeFromCart = (productId: string) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
    setCouponCode("");
    setCouponDiscount(0);
  };

  const stageOrderConfirmation = useCallback((order: OrderConfirmationData) => {
    pendingOrderConfirmation.current = order;
  }, []);

  const consumeOrderConfirmation = useCallback((orderId: string) => {
    const order = pendingOrderConfirmation.current;
    pendingOrderConfirmation.current = null;
    return order?.orderId === orderId ? order : null;
  }, []);

  const applyCoupon = (code: string): boolean => {
    const clean = code.trim().toUpperCase();
    if (clean === "HELTRON50" || clean === "DIWALI500" || clean === "POWER500") {
      setCouponCode(clean);
      setCouponDiscount(500);
      return true;
    }
    return false;
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.product.mrp * item.quantity, 0);
  const calculatedSelling = items.reduce((sum, item) => sum + item.product.sellingPrice * item.quantity, 0);
  const discount = subtotal - calculatedSelling;
  const total = Math.max(0, calculatedSelling - couponDiscount);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
        discount,
        total,
        couponCode,
        applyCoupon,
        couponDiscount,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        stageOrderConfirmation,
        consumeOrderConfirmation,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
