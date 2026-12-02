"use client";

import React, { useState } from "react";
import { Check, Eye, Flame, Plus, ShoppingBag, Sparkles } from "lucide-react";
import {
  FRAGRANCES,
  WARMER_FINISHES,
  formatCLP,
  type Product,
} from "@/data/catalog";
import { useCart } from "@/context/CartContext";

interface ProductCardProps {
  product: Product;
  onInspect: (product: Product) => void;
}

export function ProductCard({ product, onInspect }: ProductCardProps) {
  const { addItem } = useCart();

  const availableFragrances =
    product.category === "Edición Limitada"
      ? FRAGRANCES.filter((f) => f.limitedEdition)
      : FRAGRANCES;

  const [selectedScentId, setSelectedScentId] = useState<string>(
    availableFragrances[0]?.id ?? FRAGRANCES[0].id
  );
  const [selectedFinishId, setSelectedFinishId] = useState<string>(
    WARMER_FINISHES[0].id
  );
  const [justAdded, setJustAdded] = useState(false);

  const selectedScent = FRAGRANCES.find((f) => f.id === selectedScentId);
  const selectedFinish = WARMER_FINISHES.find((w) => w.id === selectedFinishId);

  const discountPct = product.compareAtPrice
    ? Math.round(
        ((product.compareAtPrice - product.price) / product.compareAtPrice) * 100
      )
    : 0;

  const handleAdd = () => {
    addItem({
      product,
      quantity: 1,
      scentId: product.requiresScentSelection ? selectedScentId : undefined,
      finishId: product.requiresFinishSelection ? selectedFinishId : undefined,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article className="group bg-white rounded-2xl border border-[#2D3510]/10 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col">
      {/* Product Photo */}
      <div className="relative aspect-square overflow-hidden bg-[#F3ECE0]">
        <img
          src={product.image}
          alt={product.imageAlt}
          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
        />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 pointer-events-none">
          {product.badge && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#2D3510]/92 backdrop-blur-xs text-[#FCFCE4] px-3 py-1 text-[11px] font-medium tracking-wide shadow-xs">
              <Sparkles className="w-3 h-3 text-[#E1BFA6]" />
              {product.badge}
            </span>
          )}
          {discountPct > 0 && (
            <span className="ml-auto rounded-full bg-[#E1725D] text-white px-2.5 py-1 text-[11px] font-semibold shadow-xs">
              -{discountPct}%
            </span>
          )}
        </div>

        {/* Hover Quick View Button */}
        <button
          type="button"
          onClick={() => onInspect(product)}
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#FAF6EF]/95 text-[#2D3510] px-3 py-1.5 text-xs font-medium shadow-md opacity-95 sm:opacity-0 sm:group-hover:opacity-100 translate-y-0 sm:translate-y-1 sm:group-hover:translate-y-0 transition-all hover:bg-white cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
          Detalles
        </button>

        {product.isReferential && (
          <span className="absolute bottom-3 left-3 rounded-md bg-black/45 backdrop-blur-xs text-white/90 px-2 py-0.5 text-[10px] tracking-wide">
            Foto referencial
          </span>
        )}
      </div>

      {/* Product Body */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] text-[#7A5E48] font-medium">
          <span>{product.category}</span>
          <span>{product.weightOrSize}</span>
        </div>

        <h3 className="font-serif text-2xl text-[#2D3510] font-semibold mt-1.5 leading-snug">
          <button
            type="button"
            onClick={() => onInspect(product)}
            className="text-left hover:underline decoration-[#E1BFA6] underline-offset-4 cursor-pointer"
          >
            {product.name}
          </button>
        </h3>
        <p className="text-xs text-[#5E5247] mt-1">{product.subtitle}</p>

        {/* Interactive Variants */}
        <div className="mt-4 space-y-3">
          {product.requiresScentSelection && (
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-[#5E5247] font-medium">Aroma:</span>
                <span className="text-[#2D3510] font-semibold flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full inline-block border border-black/15"
                    style={{ backgroundColor: selectedScent?.waxColor }}
                  />
                  {selectedScent?.name}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {availableFragrances.map((frag) => {
                  const active = frag.id === selectedScentId;
                  return (
                    <button
                      key={frag.id}
                      type="button"
                      onClick={() => setSelectedScentId(frag.id)}
                      title={`${frag.name} (${frag.family})`}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all cursor-pointer ${
                        active
                          ? "bg-[#2D3510] text-[#FCFCE4] border-[#2D3510]"
                          : "bg-[#FAF6EF] text-[#3D251E] border-[#2D3510]/15 hover:border-[#2D3510]/40"
                      }`}
                    >
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: frag.waxColor }}
                      />
                      <span className="truncate max-w-[115px]">{frag.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {product.requiresFinishSelection && (
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-[#5E5247] font-medium">Quemador:</span>
                <span className="text-[#2D3510] font-semibold">
                  {selectedFinish?.name}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {WARMER_FINISHES.map((finish) => {
                  const active = finish.id === selectedFinishId;
                  return (
                    <button
                      key={finish.id}
                      type="button"
                      onClick={() => setSelectedFinishId(finish.id)}
                      title={finish.name}
                      aria-label={`Acabado ${finish.name}`}
                      className={`w-7 h-7 rounded-full border-2 transition-all cursor-pointer flex items-center justify-center ${
                        active
                          ? "border-[#2D3510] scale-110 shadow-xs"
                          : "border-[#2D3510]/20 hover:scale-105"
                      }`}
                      style={{ backgroundColor: finish.hex }}
                    >
                      {active && (
                        <Check
                          className={`w-3.5 h-3.5 ${
                            finish.id === "crema-ceramico"
                              ? "text-[#2D3510]"
                              : "text-white"
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Price + Add CTA */}
        <div className="mt-auto pt-5 border-t border-[#2D3510]/10 flex items-end justify-between gap-3">
          <div>
            {product.compareAtPrice && (
              <div className="text-xs text-[#8D7D6E] line-through">
                {formatCLP(product.compareAtPrice)}
              </div>
            )}
            <div className="text-xl font-bold text-[#2D3510] tracking-tight">
              {formatCLP(product.price)}
            </div>
            {product.promoEligible2x10k && (
              <div className="text-[11px] font-medium text-[#3D3A13] flex items-center gap-1">
                <Flame className="w-3 h-3 text-[#E29242]" />2 × $10.000 combinable
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-all cursor-pointer active:scale-[0.97] ${
              justAdded
                ? "bg-[#485C34] text-[#FCFCE4]"
                : "bg-[#2D3510] text-[#FCFCE4] hover:bg-[#3D3A13]"
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-4 h-4" />
                Agregado
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 text-[#E1BFA6]" />
                <ShoppingBag className="w-4 h-4 sm:hidden" />
                <span className="hidden sm:inline">Agregar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
