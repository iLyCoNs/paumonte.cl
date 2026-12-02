"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { FRAGRANCES, PRODUCTS, WARMER_FINISHES, type Product } from "@/data/catalog";

export interface CartItem {
  cartKey: string;
  productId: string;
  name: string;
  unitPrice: number;
  image: string;
  quantity: number;
  scentId?: string;
  scentName?: string;
  finishId?: string;
  finishName?: string;
  promoEligible2x10k?: boolean;
}

interface AddToCartInput {
  product: Product;
  quantity?: number;
  scentId?: string;
  finishId?: string;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  totalItems: number;
  subtotal: number;
  promoPairsCount: number;
  promoDiscount: number;
  eligiblePouchCount: number;
  remainingForNextPromo: number;
  finalTotal: number;
  toastMessage: string | null;
  openCart: () => void;
  closeCart: () => void;
  addItem: (input: AddToCartInput) => void;
  addDuoPromo: (scent1Id: string, scent2Id: string) => void;
  updateQuantity: (cartKey: string, nextQty: number) => void;
  removeItem: (cartKey: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "paumonte_cart_v1";

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // Ignore storage read issues
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage write issues
    }
  }, [items, hydrated]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const triggerToast = (message: string) => {
    setToastMessage(message);
  };

  const addItem = ({ product, quantity = 1, scentId, finishId }: AddToCartInput) => {
    const resolvedScent = scentId
      ? FRAGRANCES.find((f) => f.id === scentId)
      : product.requiresScentSelection
        ? FRAGRANCES[0]
        : undefined;

    const resolvedFinish = finishId
      ? WARMER_FINISHES.find((w) => w.id === finishId)
      : product.requiresFinishSelection
        ? WARMER_FINISHES[0]
        : undefined;

    const cartKey = `${product.id}::${resolvedScent?.id ?? "none"}::${resolvedFinish?.id ?? "none"}`;

    setItems((prev) => {
      const existing = prev.find((i) => i.cartKey === cartKey);
      if (existing) {
        return prev.map((i) =>
          i.cartKey === cartKey ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          cartKey,
          productId: product.id,
          name: product.name,
          unitPrice: product.price,
          image: product.image,
          quantity,
          scentId: resolvedScent?.id,
          scentName: resolvedScent?.name,
          finishId: resolvedFinish?.id,
          finishName: resolvedFinish?.name,
          promoEligible2x10k: product.promoEligible2x10k,
        },
      ];
    });

    const detail = [resolvedScent?.name, resolvedFinish?.name].filter(Boolean).join(" · ");
    triggerToast(`Agregado: ${product.name}${detail ? ` (${detail})` : ""}`);
  };

  const addDuoPromo = (scent1Id: string, scent2Id: string) => {
    const pouchProduct = PRODUCTS.find((p) => p.id === "pouch-100g");
    if (!pouchProduct) return;

    const f1 = FRAGRANCES.find((f) => f.id === scent1Id) ?? FRAGRANCES[0];
    const f2 = FRAGRANCES.find((f) => f.id === scent2Id) ?? FRAGRANCES[1];

    addItem({ product: pouchProduct, quantity: 1, scentId: f1.id });
    addItem({ product: pouchProduct, quantity: 1, scentId: f2.id });
    triggerToast(`Dúo 2 × $10.000 agregado (${f1.name} + ${f2.name})`);
    setIsOpen(true);
  };

  const updateQuantity = (cartKey: string, nextQty: number) => {
    if (nextQty <= 0) {
      setItems((prev) => prev.filter((i) => i.cartKey !== cartKey));
      return;
    }
    setItems((prev) =>
      prev.map((i) => (i.cartKey === cartKey ? { ...i, quantity: nextQty } : i))
    );
  };

  const removeItem = (cartKey: string) => {
    setItems((prev) => prev.filter((i) => i.cartKey !== cartKey));
  };

  const clearCart = () => {
    setItems([]);
  };

  const summary = useMemo(() => {
    let totalItems = 0;
    let subtotal = 0;
    const eligiblePrices: number[] = [];

    for (const item of items) {
      totalItems += item.quantity;
      subtotal += item.unitPrice * item.quantity;
      if (item.promoEligible2x10k) {
        for (let k = 0; k < item.quantity; k++) {
          eligiblePrices.push(item.unitPrice);
        }
      }
    }

    eligiblePrices.sort((a, b) => b - a);
    const eligiblePouchCount = eligiblePrices.length;
    const promoPairsCount = Math.floor(eligiblePouchCount / 2);
    let promoDiscount = 0;

    for (let p = 0; p < promoPairsCount; p++) {
      const pairRegular = eligiblePrices[p * 2] + eligiblePrices[p * 2 + 1];
      if (pairRegular > 10000) {
        promoDiscount += pairRegular - 10000;
      }
    }

    const remainingForNextPromo = eligiblePouchCount % 2 === 1 ? 1 : 0;
    const finalTotal = Math.max(0, subtotal - promoDiscount);

    return {
      totalItems,
      subtotal,
      promoPairsCount,
      promoDiscount,
      eligiblePouchCount,
      remainingForNextPromo,
      finalTotal,
    };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        ...summary,
        toastMessage,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addItem,
        addDuoPromo,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
