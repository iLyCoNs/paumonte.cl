"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  formatCLP,
  getProductFinishOptions,
  getProductScentOptions,
  isProductPurchasable,
  type Product,
} from "@/data/catalog";
import { applyDiscountedPrice } from "@/lib/campaigns";
import { calculateOrder } from "@/lib/pricing";
import { useCatalog } from "@/context/CatalogContext";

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
  duoPromoEnabled: boolean;
  duoPromoPrice: number;
  globalDiscountPercent: number;
  finalTotal: number;
  effectivePriceMap: Record<string, number>;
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
  const { products, fragrances, finishes, siteConfig } = useCatalog();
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
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const addItem = ({ product, quantity = 1, scentId, finishId }: AddToCartInput) => {
    if (!isProductPurchasable(product)) {
      setToastMessage(
        product.status === "proximamente"
          ? `${product.name} estará disponible próximamente.`
          : `${product.name} está agotado por ahora.`
      );
      return;
    }

    const scentOptions = getProductScentOptions(product, fragrances);
    const finishOptions = getProductFinishOptions(product, finishes);

    const resolvedScent = scentId
      ? fragrances.find((f) => f.id === scentId)
      : product.requiresScentSelection
        ? scentOptions[0] || fragrances[0]
        : undefined;

    const resolvedFinish = finishId
      ? finishes.find((w) => w.id === finishId)
      : product.requiresFinishSelection
        ? finishOptions[0] || finishes[0]
        : undefined;

    const cartKey = `${product.id}::${resolvedScent?.id ?? "none"}::${
      resolvedFinish?.id ?? "none"
    }`;

    const currentForProduct = items
      .filter((i) => i.productId === product.id)
      .reduce((sum, i) => sum + i.quantity, 0);

    if (product.stock !== null && currentForProduct + quantity > product.stock) {
      setToastMessage(
        `Stock máximo alcanzado: solo quedan ${product.stock} unidades de ${product.name}.`
      );
      return;
    }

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
    setToastMessage(`Agregado: ${product.name}${detail ? ` (${detail})` : ""}`);
  };

  const addDuoPromo = (scent1Id: string, scent2Id: string) => {
    const pouchProduct = products.find((p) => p.id === "pouch-100g");
    if (!pouchProduct) return;

    if (!isProductPurchasable(pouchProduct)) {
      setToastMessage("Los Pouches 100 g están agotados temporalmente.");
      return;
    }

    const currentPouchQty = items
      .filter((i) => i.productId === pouchProduct.id)
      .reduce((sum, i) => sum + i.quantity, 0);

    if (pouchProduct.stock !== null && currentPouchQty + 2 > pouchProduct.stock) {
      setToastMessage(
        `Solo quedan ${pouchProduct.stock} Pouches 100 g disponibles.`
      );
      return;
    }

    const f1 = fragrances.find((f) => f.id === scent1Id) ?? fragrances[0];
    const f2 = fragrances.find((f) => f.id === scent2Id) ?? fragrances[1] ?? fragrances[0];

    setItems((prev) => {
      let next = [...prev];
      const pushScent = (frag: typeof f1) => {
        const key = `${pouchProduct.id}::${frag.id}::none`;
        const existing = next.find((i) => i.cartKey === key);
        if (existing) {
          next = next.map((i) =>
            i.cartKey === key ? { ...i, quantity: i.quantity + 1 } : i
          );
        } else {
          next.push({
            cartKey: key,
            productId: pouchProduct.id,
            name: pouchProduct.name,
            unitPrice: pouchProduct.price,
            image: pouchProduct.image,
            quantity: 1,
            scentId: frag.id,
            scentName: frag.name,
            promoEligible2x10k: pouchProduct.promoEligible2x10k,
          });
        }
      };
      pushScent(f1);
      pushScent(f2);
      return next;
    });

    const promoLabel = formatCLP(siteConfig.duoPromoPrice || 10000);
    setToastMessage(`Dúo 2 × ${promoLabel} agregado (${f1.name} + ${f2.name})`);
    setIsOpen(true);
  };

  const updateQuantity = (cartKey: string, nextQty: number) => {
    if (nextQty <= 0) {
      setItems((prev) => prev.filter((i) => i.cartKey !== cartKey));
      return;
    }

    const target = items.find((i) => i.cartKey === cartKey);
    if (target) {
      const product = products.find((p) => p.id === target.productId);
      if (product && product.stock !== null) {
        const otherQty = items
          .filter((i) => i.productId === target.productId && i.cartKey !== cartKey)
          .reduce((sum, i) => sum + i.quantity, 0);
        if (otherQty + nextQty > product.stock) {
          setToastMessage(
            `Stock máximo disponible para ${product.name}: ${product.stock} uds.`
          );
          return;
        }
      }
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
    const validLines = items
      .filter((i) => products.some((p) => p.id === i.productId))
      .map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        scentId: i.scentId,
        finishId: i.finishId,
      }));
    const calc = calculateOrder(validLines, {
      products,
      fragrances,
      finishes,
      siteConfig,
    });
    const effectivePriceMap: Record<string, number> = {};
    for (const p of products) {
      effectivePriceMap[p.id] = applyDiscountedPrice(
        p.price,
        siteConfig.globalDiscountPercent
      );
    }
    return {
      totalItems: calc.totalItems,
      subtotal: calc.subtotal,
      promoPairsCount: calc.promoPairsCount,
      promoDiscount: calc.promoDiscount,
      eligiblePouchCount: calc.eligiblePouchCount,
      remainingForNextPromo: calc.remainingForNextPromo,
      duoPromoEnabled: calc.duoPromoEnabled,
      duoPromoPrice: calc.duoPromoPrice,
      globalDiscountPercent: calc.globalDiscountPercent,
      finalTotal: calc.finalTotal,
      effectivePriceMap,
    };
  }, [items, products, fragrances, finishes, siteConfig]);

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
