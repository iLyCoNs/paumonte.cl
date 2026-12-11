"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, SlidersHorizontal } from "lucide-react";
import {
  formatCLP,
  type Product,
  type ProductCategory,
  type ScentFamily,
} from "@/data/catalog";
import { CATEGORY_SEO } from "@/lib/seo";
import { useCatalog } from "@/context/CatalogContext";
import { useCart } from "@/context/CartContext";
import { ProductCard } from "./ProductCard";
import { ProductQuickViewModal } from "./ProductQuickViewModal";

const CATEGORIES: Array<"Todos" | ProductCategory> = [
  "Todos",
  "Wax Melts",
  "Discovery Sets",
  "Kits & Quemadores",
  "Edición Limitada",
];

const FAMILIES: Array<"Todas" | ScentFamily> = [
  "Todas",
  "Gourmand",
  "Floral",
  "Fresco Cítrico",
  "Amaderado",
];

export function CatalogSection() {
  const { products } = useCatalog();
  const { duoPromoEnabled, duoPromoPrice } = useCart();
  const [selectedCategory, setSelectedCategory] =
    useState<"Todos" | ProductCategory>("Todos");
  const [selectedFamily, setSelectedFamily] =
    useState<"Todas" | ScentFamily>("Todas");
  const [searchQuery, setSearchQuery] = useState("");
  const [inspectProduct, setInspectProduct] = useState<Product | null>(null);

  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search).get("q");
      if (q) setSearchQuery(q);
    } catch {
      // Ignore query param read issues
    }
  }, []);

  const visibleProducts = useMemo(
    () => products.filter((p) => p.status !== "oculto"),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return visibleProducts.filter((product) => {
      if (selectedCategory !== "Todos" && product.category !== selectedCategory) {
        return false;
      }
      if (
        selectedFamily !== "Todas" &&
        !product.families.includes(selectedFamily)
      ) {
        return false;
      }
      if (q) {
        const hay = `${product.name} ${product.subtitle} ${product.description} ${product.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [visibleProducts, selectedCategory, selectedFamily, searchQuery]);

  return (
    <section id="catalogo" className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#7A5E48]">
            Colección Artesanal · Todo Chile y Puerto Montt
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl text-[#2D3510] font-semibold mt-2">
            Wax Melts, Cera Aromática y Aromas para el Hogar
          </h2>
          <p className="text-[#5E5247] mt-2 max-w-2xl text-sm sm:text-base">
            Cera aromática, bombones de cera y productos aromáticos para el hogar en 100%
            cera vegetal, más limpios y duraderos que las velas aromáticas tradicionales.{" "}
            {duoPromoEnabled ? (
              <>
                Combina cualquier par de{" "}
                <strong className="text-[#2D3510]">Pouches 100 g</strong> y obtén
                el valor promocional{" "}
                <strong className="text-[#2D3510]">
                  2 × {formatCLP(duoPromoPrice)}
                </strong>{" "}
                con envío a todo Chile o retiro en Puerto Montt.
              </>
            ) : (
              "Elaborados artesanalmente en Alerce, Puerto Montt, con envío a todo Chile y retiro sin costo."
            )}
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-[#7A5E48] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar wax melts, cera aromática, kit..."
            aria-label="Buscar productos"
            className="w-full rounded-full border border-[#2D3510]/15 bg-white pl-10 pr-4 py-2.5 text-sm text-[#2D3510] placeholder:text-[#6F6255] focus:outline-none focus:border-[#2D3510]"
          />
        </div>
      </div>

      {/* Category & Scent Family Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#2D3510]/10 mb-6">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Categorías">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? "bg-[#2D3510] text-[#FCFCE4] shadow-xs"
                    : "bg-white text-[#3D251E] border border-[#2D3510]/12 hover:border-[#2D3510]/35"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex items-center flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#7A5E48] mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Familia:
          </span>
          {FAMILIES.map((fam) => {
            const active = selectedFamily === fam;
            return (
              <button
                key={fam}
                type="button"
                onClick={() => setSelectedFamily(fam)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#E1BFA6] text-[#2D3510] font-semibold"
                    : "bg-[#F2E6CD]/60 text-[#5E5247] hover:bg-[#F2E6CD]"
                }`}
              >
                {fam}
              </button>
            );
          })}
        </div>
      </div>

      {/* Crawl-friendly Category Landing Links */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#7A5E48] mb-8">
        <span className="font-medium">Explorar por categoría:</span>
        {CATEGORY_SEO.map((cat) => (
          <Link
            key={cat.slug}
            href={`/categoria/${cat.slug}`}
            className="inline-flex items-center gap-0.5 text-[#2D3510] hover:underline underline-offset-4 font-medium"
          >
            {cat.category}
            <ArrowUpRight className="w-3 h-3 opacity-70" />
          </Link>
        ))}
      </div>

      {/* Grid */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-[#2D3510]/10">
          <p className="font-serif text-2xl text-[#2D3510]">
            No encontramos productos con esos filtros
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("Todos");
              setSelectedFamily("Todas");
              setSearchQuery("");
            }}
            className="mt-4 rounded-full bg-[#2D3510] text-[#FCFCE4] px-5 py-2.5 text-xs font-medium cursor-pointer"
          >
            Mostrar todo el catálogo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onInspect={(p) => setInspectProduct(p)}
            />
          ))}
        </div>
      )}

      <ProductQuickViewModal
        key={inspectProduct?.id ?? "closed"}
        product={inspectProduct}
        onClose={() => setInspectProduct(null)}
      />
    </section>
  );
}
