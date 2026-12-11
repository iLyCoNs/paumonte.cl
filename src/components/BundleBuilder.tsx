"use client";

import React, { useState } from "react";
import { Check, ShoppingBag, Sparkles } from "lucide-react";
import { formatCLP, isProductPurchasable } from "@/data/catalog";
import { getCampaignPreset } from "@/lib/campaigns";
import { useCart } from "@/context/CartContext";
import { useCatalog } from "@/context/CatalogContext";
import { OptimizedImage } from "./OptimizedImage";

export function BundleBuilder() {
  const { addDuoPromo, effectivePriceMap } = useCart();
  const { products, fragrances, siteConfig } = useCatalog();
  const activeFragrances = fragrances.filter((f) => f.available !== false);

  const [scent1, setScent1] = useState<string>(activeFragrances[0]?.id ?? "");
  const [scent2, setScent2] = useState<string>(
    activeFragrances[1]?.id ?? activeFragrances[0]?.id ?? ""
  );

  if (siteConfig.duoPromoEnabled === false) {
    return null;
  }

  const frag1 =
    activeFragrances.find((f) => f.id === scent1) ?? activeFragrances[0];
  const frag2 =
    activeFragrances.find((f) => f.id === scent2) ??
    activeFragrances[1] ??
    activeFragrances[0];

  const pouchProduct = products.find((p) => p.id === "pouch-100g");
  const canPurchaseDuo = pouchProduct ? isProductPurchasable(pouchProduct) : true;

  if (!frag1 || !frag2) return null;

  const preset = getCampaignPreset(siteConfig.activeCampaignId);
  const duoPrice = siteConfig.duoPromoPrice || 10000;
  const singleEffective = pouchProduct
    ? effectivePriceMap[pouchProduct.id] ?? pouchProduct.price
    : 5990;
  const twoRegularCompare = (pouchProduct?.compareAtPrice || pouchProduct?.price || 7990) * 2;
  const twoLaunchTotal = singleEffective * 2;
  const finalDuoTotal = Math.min(twoLaunchTotal, duoPrice);

  return (
    <section
      id="duo-promo"
      style={{ backgroundColor: preset.visuals.duoBannerBgHex }}
      className="text-[#FCFCE4] py-16 sm:py-24 px-4 sm:px-6 lg:px-8 transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left Selection Column */}
        <div className="lg:col-span-7 space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.22em] text-[#E1BFA6] font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              {siteConfig.headerBadgeText || "Promoción Especial Paumonté"}
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold mt-2 leading-tight">
              {siteConfig.duoPromoTitle}{" "}
              <em className="italic font-normal text-[#E1BFA6]">
                × {formatCLP(finalDuoTotal)}
              </em>
            </h2>
            <p className="text-[#FCFCE4]/80 text-sm sm:text-base mt-2.5 max-w-xl">
              {siteConfig.duoPromoSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Slot 1 */}
            <div className="rounded-2xl bg-white/8 border border-[#E1BFA6]/25 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-widest text-[#E1BFA6] font-semibold">
                  1er Aroma (100 g)
                </span>
                <span className="text-xs text-[#FCFCE4]/85 font-medium truncate max-w-[140px]">
                  {frag1.name}
                </span>
              </div>
              <div className="space-y-1.5">
                {activeFragrances.map((frag) => {
                  const active = frag.id === frag1.id;
                  return (
                    <button
                      key={frag.id}
                      type="button"
                      onClick={() => setScent1(frag.id)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs transition-all cursor-pointer ${
                        active
                          ? "bg-[#FCFCE4] text-[#2D3510] font-semibold shadow-xs"
                          : "bg-black/20 text-[#FCFCE4]/90 hover:bg-black/30"
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <span
                          className="w-3 h-3 rounded-full shrink-0 border border-black/20"
                          style={{ backgroundColor: frag.waxColor }}
                        />
                        <span className="truncate">{frag.name}</span>
                      </span>
                      {active ? (
                        <Check className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <span className="text-[10px] opacity-70 shrink-0">
                          {frag.family}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Slot 2 */}
            <div className="rounded-2xl bg-white/8 border border-[#E1BFA6]/25 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-widest text-[#E1BFA6] font-semibold">
                  2do Aroma (100 g)
                </span>
                <span className="text-xs text-[#FCFCE4]/85 font-medium truncate max-w-[140px]">
                  {frag2.name}
                </span>
              </div>
              <div className="space-y-1.5">
                {activeFragrances.map((frag) => {
                  const active = frag.id === frag2.id;
                  return (
                    <button
                      key={frag.id}
                      type="button"
                      onClick={() => setScent2(frag.id)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs transition-all cursor-pointer ${
                        active
                          ? "bg-[#FCFCE4] text-[#2D3510] font-semibold shadow-xs"
                          : "bg-black/20 text-[#FCFCE4]/90 hover:bg-black/30"
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <span
                          className="w-3 h-3 rounded-full shrink-0 border border-black/20"
                          style={{ backgroundColor: frag.waxColor }}
                        />
                        <span className="truncate">{frag.name}</span>
                      </span>
                      {active ? (
                        <Check className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <span className="text-[10px] opacity-70 shrink-0">
                          {frag.family}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Summary Card */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl bg-[#FAF6EF] text-[#2D3510] p-6 sm:p-8 shadow-2xl border border-[#E1BFA6]/40">
            <div className="flex items-center gap-4 pb-5 border-b border-[#2D3510]/10">
              <OptimizedImage
                src={pouchProduct?.image || "/images/pouch-wax-melts.jpg"}
                alt="Dúo de Pouches 100g Paumonté"
                width={80}
                height={80}
                sizes="80px"
                className="w-20 h-20 rounded-2xl object-cover shrink-0 bg-[#F2E6CD]"
              />
              <div>
                <span className="text-[11px] uppercase tracking-[0.16em] text-[#7A5E48] font-semibold">
                  Pack Personalizado · 200 g totales
                </span>
                <h3 className="font-serif text-2xl font-semibold mt-0.5">
                  Tu Dúo Aromático
                </h3>
                <p className="text-xs text-[#5E5247] mt-0.5">
                  24 a 32 piezas de cera 100% vegetal
                </p>
              </div>
            </div>

            <div className="py-5 space-y-3 text-sm">
              <div className="flex items-center justify-between bg-white px-3.5 py-2.5 rounded-xl border border-[#2D3510]/10">
                <span className="flex items-center gap-2 font-medium">
                  <span
                    className="w-3 h-3 rounded-full border border-black/15"
                    style={{ backgroundColor: frag1.waxColor }}
                  />
                  1× Pouch 100 g · {frag1.name}
                </span>
                <span className="text-xs text-[#7A5E48]">{frag1.family}</span>
              </div>

              <div className="flex items-center justify-between bg-white px-3.5 py-2.5 rounded-xl border border-[#2D3510]/10">
                <span className="flex items-center gap-2 font-medium">
                  <span
                    className="w-3 h-3 rounded-full border border-black/15"
                    style={{ backgroundColor: frag2.waxColor }}
                  />
                  1× Pouch 100 g · {frag2.name}
                </span>
                <span className="text-xs text-[#7A5E48]">{frag2.family}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-[#2D3510]/10 space-y-2">
              {twoRegularCompare > finalDuoTotal && (
                <div className="flex justify-between text-xs text-[#7A5E48]">
                  <span>Valor referencia anterior</span>
                  <span className="line-through">
                    {formatCLP(twoRegularCompare)}
                  </span>
                </div>
              )}
              {twoLaunchTotal > finalDuoTotal && (
                <div className="flex justify-between text-xs text-[#7A5E48]">
                  <span>2 unidades por separado</span>
                  <span className="line-through">
                    {formatCLP(twoLaunchTotal)}
                  </span>
                </div>
              )}
              <div className="flex items-baseline justify-between pt-1">
                <span className="font-semibold text-sm">Total Pack Dúo</span>
                <span className="text-3xl font-bold text-[#2D3510]">
                  {formatCLP(finalDuoTotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={!canPurchaseDuo}
              onClick={() => addDuoPromo(frag1.id, frag2.id)}
              className={`mt-6 w-full rounded-full py-3.5 px-6 text-sm font-medium flex items-center justify-center gap-2 transition-all shadow-md ${
                canPurchaseDuo
                  ? "bg-[#2D3510] text-[#FCFCE4] hover:bg-[#3D3A13] cursor-pointer active:scale-[0.99]"
                  : "bg-[#D9D0C1] text-[#6E6254] cursor-not-allowed"
              }`}
            >
              <ShoppingBag className="w-4 h-4 text-[#E1BFA6]" />
              {canPurchaseDuo
                ? `Agregar Dúo 2 × ${formatCLP(finalDuoTotal)} al carrito`
                : "Pouches 100 g agotados temporalmente"}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
