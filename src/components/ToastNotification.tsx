"use client";

import React from "react";
import { CheckCircle2, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";

export function ToastNotification() {
  const { toastMessage, openCart, isOpen } = useCart();

  if (!toastMessage || isOpen) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-in fade-in slide-in-from-bottom-3">
      <div className="rounded-2xl bg-[#2D3510] text-[#FCFCE4] px-4 py-3 shadow-2xl border border-[#E1BFA6]/30 flex items-center gap-3">
        <CheckCircle2 className="w-5 h-5 text-[#E1BFA6] shrink-0" />
        <span className="text-xs sm:text-sm font-medium leading-snug">
          {toastMessage}
        </span>
        <button
          type="button"
          onClick={openCart}
          className="ml-auto shrink-0 inline-flex items-center gap-1 rounded-full bg-[#E1BFA6] text-[#2D3510] px-3 py-1 text-xs font-bold hover:bg-[#F2E6CD] cursor-pointer"
        >
          <ShoppingBag className="w-3 h-3" />
          Ver
        </button>
      </div>
    </div>
  );
}
