"use client";

import React, { useState } from "react";
import { Plus, Sparkles } from "lucide-react";
import { type ScentFamily, formatCLP, isProductPurchasable } from "@/data/catalog";
import { useCart } from "@/context/CartContext";
import { useCatalog } from "@/context/CatalogContext";
import { AromaFinderCalculator } from "./AromaFinderCalculator";

const FAMILY_FILTERS: Array<"Todos" | ScentFamily> = [
  "Todos",
  "Gourmand",
  "Floral",
  "Fresco Cítrico",
  "Amaderado",
];

export function FragranceGuide() {
  const { addItem } = useCart();
  const { products, fragrances } = useCatalog();
  const [family, setFamily] = useState<"Todos" | ScentFamily>("Todos");

  const activeFragrances = fragrances.filter((f) => f.available !== false);
  const pouchProduct = products.find((p) => p.id === "pouch-100g") ?? products[0];
  const canBuyPouch = pouchProduct ? isProductPurchasable(pouchProduct) : false;

  const visibleFragrances =
    family === "Todos"
      ? activeFragrances
      : activeFragrances.filter((f) => f.family === family);

  return (
    <section id="aromas" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#7A5E48]">
            Biblioteca Olfativa
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl text-[#2D3510] font-semibold mt-2">
            Descubre tu aroma ideal
          </h2>
          <p className="text-[#5E5247] mt-2 max-w-2xl text-sm sm:text-base">
            Cada fragancia está pensada para acompañar distintos momentos del día, desde
            notas gourmand cálidas hasta blends frescos del sur de Chile.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {FAMILY_FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFamily(f)}
              className={`px-3.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                family === f
                  ? "bg-[#2D3510] text-[#FCFCE4]"
                  : "bg-white text-[#3D251E] border border-[#2D3510]/12 hover:border-[#2D3510]/35"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleFragrances.map((frag) => (
          <div
            key={frag.id}
            className="bg-white rounded-2xl border border-[#2D3510]/10 p-6 flex flex-col justify-between shadow-2xs hover:shadow-md transition-shadow"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-2xl border border-black/10 shadow-inner shrink-0"
                    style={{ backgroundColor: frag.waxColor }}
                    aria-hidden="true"
                  />
                  <div>
                    <span className="text-[11px] uppercase tracking-[0.15em] text-[#7A5E48] font-semibold">
                      {frag.family}
                    </span>
                    <h3 className="font-serif text-2xl font-semibold text-[#2D3510] leading-tight">
                      {frag.name}
                    </h3>
                  </div>
                </div>
                {frag.limitedEdition && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E1725D]/15 text-[#993725] px-2.5 py-1 text-[10px] font-semibold">
                    <Sparkles className="w-3 h-3" />
                    Ed. Limitada
                  </span>
                )}
              </div>

              <p className="text-sm text-[#5E5247] mt-4 leading-relaxed">
                {frag.mood}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {frag.notes.map((note) => (
                  <span
                    key={note}
                    className="px-2.5 py-1 rounded-full bg-[#FAF6EF] border border-[#2D3510]/10 text-[11px] text-[#3D251E]"
                  >
                    {note}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#2D3510]/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5" title={`Intensidad ${frag.intensity}/5`}>
                <span className="text-[11px] text-[#7A5E48] font-medium mr-1">
                  Intensidad:
                </span>
                {[1, 2, 3, 4, 5].map((dot) => (
                  <span
                    key={dot}
                    className={`w-2 h-2 rounded-full ${
                      dot <= frag.intensity ? "bg-[#2D3510]" : "bg-[#2D3510]/15"
                    }`}
                  />
                ))}
              </div>

              {pouchProduct && (
                <button
                  type="button"
                  disabled={!canBuyPouch}
                  onClick={() =>
                    addItem({ product: pouchProduct, quantity: 1, scentId: frag.id })
                  }
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                    canBuyPouch
                      ? "bg-[#F2E6CD] hover:bg-[#2D3510] text-[#2D3510] hover:text-[#FCFCE4] cursor-pointer"
                      : "bg-[#EAE4D8] text-[#5E5247] cursor-not-allowed"
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  {canBuyPouch
                    ? `Pouch ${formatCLP(pouchProduct.price)}`
                    : "Agotado"}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <AromaFinderCalculator />
    </section>
  );
}
