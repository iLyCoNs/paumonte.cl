"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  Check,
  Clock,
  Eye,
  Flame,
  Plus,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import {
  BRAND_CONFIG,
  formatCLP,
  getProductFinishOptions,
  getProductScentOptions,
  isProductPurchasable,
  type Product,
} from "@/data/catalog";
import { formatProductBadge } from "@/lib/campaigns";
import { useCart } from "@/context/CartContext";
import { useCatalog } from "@/context/CatalogContext";
import { OptimizedImage } from "./OptimizedImage";

interface ProductCardProps {
  product: Product;
  onInspect: (product: Product) => void;
}

export function ProductCard({ product, onInspect }: ProductCardProps) {
  const { addItem, effectivePriceMap, duoPromoEnabled, duoPromoPrice } = useCart();
  const { fragrances, finishes } = useCatalog();

  const scentOptions = getProductScentOptions(product, fragrances);
  const activeFinishes = getProductFinishOptions(product, finishes);

  const [selectedScentId, setSelectedScentId] = useState<string>(
    scentOptions[0]?.id ?? fragrances[0]?.id ?? ""
  );
  const [selectedFinishId, setSelectedFinishId] = useState<string>(
    activeFinishes[0]?.id ?? finishes[0]?.id ?? ""
  );
  const [justAdded, setJustAdded] = useState(false);

  const selectedScent =
    scentOptions.find((f) => f.id === selectedScentId) ?? scentOptions[0];
  const selectedFinish =
    activeFinishes.find((w) => w.id === selectedFinishId) ?? activeFinishes[0];

  const purchasable = isProductPurchasable(product);
  const isSoldOut =
    product.status === "agotado" ||
    (product.stock !== null && product.stock <= 0);
  const isComingSoon = product.status === "proximamente";
  const isLowStock =
    purchasable &&
    (product.status === "ultimas_unidades" ||
      (product.stock !== null && product.stock <= 5));

  const effectivePrice = effectivePriceMap[product.id] ?? product.price;
  const strikePrice =
    product.compareAtPrice && product.compareAtPrice > effectivePrice
      ? product.compareAtPrice
      : effectivePrice < product.price
        ? product.price
        : undefined;

  const discountPct = strikePrice
    ? Math.round(((strikePrice - effectivePrice) / strikePrice) * 100)
    : 0;

  const handleAdd = () => {
    if (!purchasable) return;
    addItem({
      product,
      quantity: 1,
      scentId: product.requiresScentSelection ? selectedScent?.id : undefined,
      finishId: product.requiresFinishSelection ? selectedFinish?.id : undefined,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <article
      className={`group bg-white rounded-2xl border border-[#2D3510]/10 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col ${
        isSoldOut ? "opacity-90" : ""
      }`}
    >
      {/* Product Photo */}
      <div className="relative aspect-square overflow-hidden bg-[#F3ECE0]">
        <Link
          href={`/producto/${product.slug}`}
          aria-label={`Ver ficha de ${product.name}`}
          className="relative block w-full h-full"
        >
          <OptimizedImage
            src={product.image}
            alt={product.imageAlt || `${product.name} — ${product.category} Paumonté`}
            fill
            sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 390px"
            className={`object-cover transition-transform duration-500 ${
              isSoldOut
                ? "grayscale-[45%] brightness-90"
                : "group-hover:scale-[1.04]"
            }`}
          />
        </Link>

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 pointer-events-none">
          {isSoldOut ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#3D251E]/92 backdrop-blur-xs text-[#FCFCE4] px-3 py-1 text-[11px] font-semibold tracking-wider uppercase shadow-xs">
              Agotado
            </span>
          ) : isComingSoon ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#3182A1]/92 backdrop-blur-xs text-white px-3 py-1 text-[11px] font-semibold tracking-wide shadow-xs">
              <Clock className="w-3 h-3" />
              Próximamente
            </span>
          ) : (() => {
            const badgeText = formatProductBadge(
              product,
              duoPromoEnabled,
              duoPromoPrice
            );
            return badgeText ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#2D3510]/92 backdrop-blur-xs text-[#FCFCE4] px-3 py-1 text-[11px] font-medium tracking-wide shadow-xs">
                <Sparkles className="w-3 h-3 text-[#E1BFA6]" />
                {badgeText}
              </span>
            ) : null;
          })()}

          {!isSoldOut && discountPct > 0 && (
            <span className="ml-auto rounded-full bg-[#A83E2B] text-white px-2.5 py-1 text-[11px] font-semibold shadow-xs">
              -{discountPct}%
            </span>
          )}
        </div>

        {/* Low stock badge */}
        {isLowStock && (
          <span className="absolute bottom-3 left-3 rounded-full bg-[#E29242]/95 text-white px-2.5 py-0.5 text-[10px] font-semibold shadow-xs">
            {product.stock !== null
              ? `¡Últimas ${product.stock} uds!`
              : "¡Últimas unidades!"}
          </span>
        )}

        {/* Referential tag */}
        {!isLowStock && product.isReferential && (
          <span className="absolute bottom-3 left-3 rounded-md bg-black/45 backdrop-blur-xs text-white/90 px-2 py-0.5 text-[10px] tracking-wide">
            Foto referencial
          </span>
        )}

        {/* Hover Quick View Button */}
        <button
          type="button"
          onClick={() => onInspect(product)}
          className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#FAF6EF]/95 text-[#2D3510] px-3 py-1.5 text-xs font-medium shadow-md opacity-95 sm:opacity-0 sm:group-hover:opacity-100 translate-y-0 sm:translate-y-1 sm:group-hover:translate-y-0 transition-all hover:bg-white cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
          Detalles
        </button>
      </div>

      {/* Product Body */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.14em] text-[#7A5E48] font-medium">
          <span>{product.category}</span>
          <span>{product.weightOrSize}</span>
        </div>

        <h3 className="font-serif text-2xl text-[#2D3510] font-semibold mt-1.5 leading-snug">
          <Link
            href={`/producto/${product.slug}`}
            className="text-left hover:underline decoration-[#E1BFA6] underline-offset-4"
          >
            {product.name}
          </Link>
        </h3>
        <p className="text-xs text-[#5E5247] mt-1">{product.subtitle}</p>

        {/* Interactive Variants */}
        <div className="mt-4 space-y-3">
          {product.requiresScentSelection && scentOptions.length > 0 && (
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
                {scentOptions.map((frag) => {
                  const active = frag.id === selectedScent?.id;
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

          {product.requiresFinishSelection && activeFinishes.length > 0 && (
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-[#5E5247] font-medium">Quemador:</span>
                <span className="text-[#2D3510] font-semibold">
                  {selectedFinish?.name}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {activeFinishes.map((finish) => {
                  const active = finish.id === selectedFinish?.id;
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
            {strikePrice && (
              <div className="text-xs text-[#6F6255] line-through">
                {formatCLP(strikePrice)}
              </div>
            )}
            <div className="text-xl font-bold text-[#2D3510] tracking-tight">
              {formatCLP(effectivePrice)}
            </div>
            {product.promoEligible2x10k && duoPromoEnabled && !isSoldOut && (
              <div className="text-[11px] font-medium text-[#3D3A13] flex items-center gap-1">
                <Flame className="w-3 h-3 text-[#E29242]" />2 ×{" "}
                {formatCLP(duoPromoPrice)} combinable
              </div>
            )}
          </div>

          {isComingSoon ? (
            <a
              href={`https://wa.me/${BRAND_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                `¡Hola Paumonté! Quisiera que me avisen cuando esté disponible: ${product.name} ✨`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#3182A1] hover:bg-[#276B85] text-white px-4 py-2.5 text-xs font-semibold transition-all"
            >
              <Bell className="w-3.5 h-3.5" />
              Avísame
            </a>
          ) : (
            <button
              type="button"
              disabled={!purchasable}
              onClick={handleAdd}
              className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-all ${
                !purchasable
                  ? "bg-[#E5DFD3] text-[#7A6E61] cursor-not-allowed"
                  : justAdded
                    ? "bg-[#485C34] text-[#FCFCE4] cursor-pointer"
                    : "bg-[#2D3510] text-[#FCFCE4] hover:bg-[#3D3A13] cursor-pointer active:scale-[0.97]"
              }`}
            >
              {!purchasable ? (
                <span>Agotado</span>
              ) : justAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  Agregado
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 text-[#E1BFA6]" aria-hidden="true" />
                  <ShoppingBag className="w-4 h-4 sm:hidden" aria-hidden="true" />
                  <span className="sr-only sm:not-sr-only">Agregar</span>
                  <span className="sr-only">{` ${product.name} al carrito`}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
