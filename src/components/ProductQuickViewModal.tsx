"use client";

import React, { useState } from "react";
import { Check, Flame, ShoppingBag, Sparkles, X } from "lucide-react";
import {
  FRAGRANCES,
  WARMER_FINISHES,
  formatCLP,
  type Product,
} from "@/data/catalog";
import { useCart } from "@/context/CartContext";

interface ProductQuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductQuickViewModal({
  product,
  onClose,
}: ProductQuickViewModalProps) {
  const { addItem, openCart } = useCart();

  const availableFragrances =
    product?.category === "Edición Limitada"
      ? FRAGRANCES.filter((f) => f.limitedEdition)
      : FRAGRANCES;

  const [selectedScentId, setSelectedScentId] = useState<string>(
    availableFragrances[0]?.id ?? FRAGRANCES[0].id
  );
  const [selectedFinishId, setSelectedFinishId] = useState<string>(
    WARMER_FINISHES[0].id
  );
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const activeScent =
    availableFragrances.find((f) => f.id === selectedScentId) ??
    availableFragrances[0];
  const activeFinish =
    WARMER_FINISHES.find((w) => w.id === selectedFinishId) ?? WARMER_FINISHES[0];

  const handleAdd = () => {
    addItem({
      product,
      quantity,
      scentId: product.requiresScentSelection ? activeScent.id : undefined,
      finishId: product.requiresFinishSelection ? activeFinish.id : undefined,
    });
    onClose();
    openCart();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Detalles de ${product.name}`}
    >
      <div
        className="fixed inset-0 bg-[#1B1712]/60 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-3xl bg-[#FAF6EF] rounded-3xl overflow-hidden shadow-2xl border border-[#2D3510]/15 grid grid-cols-1 md:grid-cols-2 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar ventana"
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/90 text-[#2D3510] shadow-md hover:bg-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Image Column */}
        <div className="relative bg-[#F2E6CD] aspect-square md:aspect-auto">
          <img
            src={product.image}
            alt={product.imageAlt}
            className="w-full h-full object-cover"
          />
          {product.badge && (
            <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-[#2D3510] text-[#FCFCE4] px-3 py-1 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5 text-[#E1BFA6]" />
              {product.badge}
            </span>
          )}
          {product.isReferential && (
            <span className="absolute bottom-3 left-3 rounded-md bg-black/45 text-white/90 px-2.5 py-1 text-[10px]">
              Imagen referencial · Se reemplazará por foto real
            </span>
          )}
        </div>

        {/* Info Column */}
        <div className="p-6 sm:p-7 flex flex-col">
          <span className="text-[11px] uppercase tracking-[0.16em] text-[#7A5E48] font-semibold">
            {product.category} · {product.weightOrSize}
          </span>
          <h2 className="font-serif text-3xl text-[#2D3510] font-semibold mt-1">
            {product.name}
          </h2>
          <p className="text-sm text-[#5E5247] mt-2 leading-relaxed">
            {product.description}
          </p>

          <ul className="mt-4 space-y-1.5 text-xs text-[#3D251E]">
            {product.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="w-4 h-4 text-[#485C34] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          {/* Selectors */}
          <div className="mt-5 space-y-4">
            {product.requiresScentSelection && (
              <div>
                <div className="text-xs font-semibold text-[#2D3510] mb-2">
                  Selecciona tu aroma ({activeScent.family}):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {availableFragrances.map((frag) => {
                    const active = frag.id === activeScent.id;
                    return (
                      <button
                        key={frag.id}
                        type="button"
                        onClick={() => setSelectedScentId(frag.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer ${
                          active
                            ? "bg-[#2D3510] text-[#FCFCE4] border-[#2D3510]"
                            : "bg-white text-[#3D251E] border-[#2D3510]/15"
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: frag.waxColor }}
                        />
                        {frag.name}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-[#6F6255] mt-1.5 italic">
                  Notas: {activeScent.notes.join(" · ")}
                </p>
              </div>
            )}

            {product.requiresFinishSelection && (
              <div>
                <div className="text-xs font-semibold text-[#2D3510] mb-2">
                  Acabado del quemador cerámico: {activeFinish.name}
                </div>
                <div className="flex flex-wrap gap-2">
                  {WARMER_FINISHES.map((finish) => {
                    const active = finish.id === activeFinish.id;
                    return (
                      <button
                        key={finish.id}
                        type="button"
                        onClick={() => setSelectedFinishId(finish.id)}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs border cursor-pointer ${
                          active
                            ? "bg-[#2D3510] text-[#FCFCE4] border-[#2D3510]"
                            : "bg-white text-[#3D251E] border-[#2D3510]/15"
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full border border-black/20"
                          style={{ backgroundColor: finish.hex }}
                        />
                        {finish.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Price + Quantity + Action */}
          <div className="mt-auto pt-6 border-t border-[#2D3510]/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              {product.compareAtPrice && (
                <div className="text-xs text-[#8D7D6E] line-through">
                  {formatCLP(product.compareAtPrice)}
                </div>
              )}
              <div className="text-2xl font-bold text-[#2D3510]">
                {formatCLP(product.price * quantity)}
              </div>
              {product.promoEligible2x10k && (
                <div className="text-[11px] text-[#3D3A13] flex items-center gap-1">
                  <Flame className="w-3 h-3 text-[#E29242]" />
                  Aplica promo 2 × $10.000
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <div className="inline-flex items-center rounded-full border border-[#2D3510]/20 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-2 text-sm font-semibold text-[#2D3510] cursor-pointer"
                >
                  -
                </button>
                <span className="px-2 text-sm font-bold text-[#2D3510]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="px-3 py-2 text-sm font-semibold text-[#2D3510] cursor-pointer"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex items-center gap-2 rounded-full bg-[#2D3510] text-[#FCFCE4] px-5 py-3 text-sm font-medium hover:bg-[#3D3A13] cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-[#E1BFA6]" />
                Agregar al carrito
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
