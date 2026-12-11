"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  Check,
  ChevronRight,
  Clock,
  CreditCard,
  Flame,
  Leaf,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import {
  BRAND_CONFIG,
  formatCLP,
  getProductFinishOptions,
  getProductScentOptions,
  isProductPurchasable,
  type Product,
} from "@/data/catalog";
import { formatProductBadge, formatProductHighlight } from "@/lib/campaigns";
import { useCart } from "@/context/CartContext";
import { useCatalog } from "@/context/CatalogContext";
import { CategoryPageClient } from "./CategoryPageClient";
import { OptimizedImage } from "./OptimizedImage";
import { PaymentMethodsStrip } from "./PaymentMethodsStrip";

interface ProductDetailClientProps {
  product: Product;
  categorySlug: string;
  relatedProducts: Product[];
}

export function ProductDetailClient({
  product,
  categorySlug,
  relatedProducts,
}: ProductDetailClientProps) {
  const { addItem, openCart, effectivePriceMap, duoPromoEnabled, duoPromoPrice } =
    useCart();
  const { fragrances, finishes } = useCatalog();

  const scentOptions = getProductScentOptions(product, fragrances);
  const activeFinishes = getProductFinishOptions(product, finishes);

  const [selectedScentId, setSelectedScentId] = useState<string>(
    scentOptions[0]?.id ?? fragrances[0]?.id ?? ""
  );
  const [selectedFinishId, setSelectedFinishId] = useState<string>(
    activeFinishes[0]?.id ?? finishes[0]?.id ?? ""
  );
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const activeScent =
    scentOptions.find((f) => f.id === selectedScentId) ?? scentOptions[0];
  const activeFinish =
    activeFinishes.find((w) => w.id === selectedFinishId) ?? activeFinishes[0];

  const purchasable = isProductPurchasable(product);
  const isSoldOut =
    product.status === "agotado" ||
    (product.stock !== null && product.stock <= 0);
  const isComingSoon = product.status === "proximamente";
  const maxQty = product.stock !== null ? Math.max(1, product.stock) : 50;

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

  const handleAddToCart = (openDrawerAfter: boolean) => {
    if (!purchasable) return;
    addItem({
      product,
      quantity,
      scentId: product.requiresScentSelection ? activeScent?.id : undefined,
      finishId: product.requiresFinishSelection ? activeFinish?.id : undefined,
    });
    if (openDrawerAfter) {
      openCart();
    } else {
      setAddedFeedback(true);
      window.setTimeout(() => setAddedFeedback(false), 1500);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16">
      {/* Breadcrumb Navigation */}
      <nav
        aria-label="Ruta de navegación"
        className="flex flex-wrap items-center gap-1.5 text-xs text-[#7A5E48]"
      >
        <Link href="/" className="hover:text-[#2D3510] hover:underline">
          Inicio
        </Link>
        <ChevronRight className="w-3.5 h-3.5 opacity-60" />
        <Link
          href={`/categoria/${categorySlug}`}
          className="hover:text-[#2D3510] hover:underline"
        >
          {product.category}
        </Link>
        <ChevronRight className="w-3.5 h-3.5 opacity-60" />
        <span aria-current="page" className="text-[#2D3510] font-semibold">
          {product.name}
        </span>
      </nav>

      {/* Main Product Showcase */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Image Column */}
        <div className="lg:col-span-6">
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-[#F2E6CD] border border-[#2D3510]/12 shadow-lg">
            <OptimizedImage
              src={product.image}
              alt={
                product.imageAlt ||
                `${product.name} — ${product.category} artesanal Paumonté`
              }
              fill
              priority
              sizes="(max-width: 1024px) 92vw, 580px"
              className={`object-cover ${
                isSoldOut ? "grayscale-[40%] brightness-95" : ""
              }`}
            />

            <div className="absolute top-4 left-4 right-4 flex items-start justify-between gap-2">
              {isSoldOut ? (
                <span className="rounded-full bg-[#3D251E] text-[#FCFCE4] px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider">
                  Agotado
                </span>
              ) : isComingSoon ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#3182A1] text-white px-3.5 py-1.5 text-xs font-semibold">
                  <Clock className="w-3.5 h-3.5" />
                  Próximamente
                </span>
              ) : (() => {
                const badgeText = formatProductBadge(
                  product,
                  duoPromoEnabled,
                  duoPromoPrice
                );
                return badgeText ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2D3510] text-[#FCFCE4] px-3.5 py-1.5 text-xs font-medium">
                    <Sparkles className="w-3.5 h-3.5 text-[#E1BFA6]" />
                    {badgeText}
                  </span>
                ) : null;
              })()}

              {!isSoldOut && discountPct > 0 && (
                <span className="ml-auto rounded-full bg-[#A83E2B] text-white px-3 py-1.5 text-xs font-bold">
                  -{discountPct}%
                </span>
              )}
            </div>

            {product.isReferential && (
              <span className="absolute bottom-3 left-3 rounded-md bg-black/50 text-white/95 px-2.5 py-1 text-[11px]">
                Imagen referencial
              </span>
            )}
          </div>
        </div>

        {/* Purchase Info Column */}
        <div className="lg:col-span-6 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.16em] text-[#7A5E48] font-semibold">
              <Link
                href={`/categoria/${categorySlug}`}
                className="hover:text-[#2D3510] hover:underline"
              >
                {product.category}
              </Link>
              <span>·</span>
              <span>{product.weightOrSize}</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl text-[#2D3510] font-semibold leading-tight">
              {product.name}
            </h1>
            <p className="text-base text-[#5E5247]">{product.subtitle}</p>
          </div>

          {/* Price Block */}
          <div className="bg-white rounded-2xl border border-[#2D3510]/12 p-5 space-y-2">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl sm:text-4xl font-bold text-[#2D3510]">
                {formatCLP(effectivePrice)}
              </span>
              {strikePrice && (
                <span className="text-base text-[#6F6255] line-through">
                  {formatCLP(strikePrice)}
                </span>
              )}
              <span className="text-xs font-medium text-[#7A5E48]">CLP</span>
            </div>

            {product.promoEligible2x10k && duoPromoEnabled && purchasable && (
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2D3510] bg-[#F2E6CD] px-3 py-1.5 rounded-full">
                <Flame className="w-3.5 h-3.5 text-[#C16F23]" />
                Lleva 2 Pouches 100 g (iguales o distintos) por{" "}
                {formatCLP(duoPromoPrice)} CLP en tu carrito
              </div>
            )}

            <div className="text-xs pt-1">
              {isSoldOut ? (
                <span className="font-semibold text-[#9C3321]">
                  Actualmente agotado · Consulta fecha de reposición por WhatsApp
                </span>
              ) : isComingSoon ? (
                <span className="font-semibold text-[#1E5C75]">
                  Próximamente disponible en tienda
                </span>
              ) : product.stock !== null ? (
                <span className="font-semibold text-[#485C34]">
                  En stock ({product.stock}{" "}
                  {product.stock === 1 ? "unidad disponible" : "unidades disponibles"})
                </span>
              ) : (
                <span className="font-semibold text-[#485C34]">
                  Disponible · Elaboración artesanal Paumonté
                </span>
              )}
            </div>
          </div>

          {/* Interactive Variants */}
          {(product.requiresScentSelection || product.requiresFinishSelection) && (
            <div className="bg-white rounded-2xl border border-[#2D3510]/12 p-5 space-y-4">
              {product.requiresScentSelection && activeScent && (
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-semibold text-[#2D3510]">
                      Elige tu aroma ({activeScent.family}):
                    </span>
                    <span className="font-semibold text-[#7A5E48]">
                      {activeScent.name}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {scentOptions.map((frag) => {
                      const active = frag.id === activeScent.id;
                      return (
                        <button
                          key={frag.id}
                          type="button"
                          onClick={() => setSelectedScentId(frag.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                            active
                              ? "bg-[#2D3510] text-[#FCFCE4] border-[#2D3510]"
                              : "bg-[#FAF6EF] text-[#3D251E] border-[#2D3510]/15 hover:border-[#2D3510]/40"
                          }`}
                        >
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/15"
                            style={{ backgroundColor: frag.waxColor }}
                          />
                          {frag.name}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-[#6F6255] mt-2 italic">
                    Notas: {activeScent.notes.join(" · ")} — {activeScent.mood}
                  </p>
                </div>
              )}

              {product.requiresFinishSelection && activeFinish && (
                <div>
                  <div className="text-xs font-semibold text-[#2D3510] mb-2">
                    Acabado del quemador cerámico: {activeFinish.name}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activeFinishes.map((finish) => {
                      const active = finish.id === activeFinish.id;
                      return (
                        <button
                          key={finish.id}
                          type="button"
                          onClick={() => setSelectedFinishId(finish.id)}
                          className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs border cursor-pointer transition-colors ${
                            active
                              ? "bg-[#2D3510] text-[#FCFCE4] border-[#2D3510]"
                              : "bg-[#FAF6EF] text-[#3D251E] border-[#2D3510]/15 hover:border-[#2D3510]/40"
                          }`}
                        >
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/20"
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
          )}

          {/* Purchase CTA Row */}
          {isComingSoon ? (
            <a
              href={`https://wa.me/${BRAND_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                `¡Hola Paumonté! Quisiera que me avisen cuando esté disponible: ${product.name} ✨`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full rounded-full bg-[#3182A1] hover:bg-[#276B85] text-white py-4 px-6 text-sm font-semibold flex items-center justify-center gap-2 shadow-md transition-colors"
            >
              <Bell className="w-4 h-4" />
              Avisarme por WhatsApp cuando llegue
            </a>
          ) : (
            <div className="flex flex-col sm:flex-row gap-3">
              {purchasable && (
                <div className="inline-flex items-center justify-between sm:justify-center rounded-full border border-[#2D3510]/20 bg-white px-2">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Disminuir cantidad"
                    className="p-3 text-[#2D3510] cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-bold text-[#2D3510]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    aria-label="Aumentar cantidad"
                    className="p-3 text-[#2D3510] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              )}

              <button
                type="button"
                disabled={!purchasable}
                onClick={() => handleAddToCart(false)}
                className={`flex-1 rounded-full py-4 px-6 text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                  !purchasable
                    ? "bg-[#E5DFD3] text-[#7A6E61] cursor-not-allowed"
                    : addedFeedback
                      ? "bg-[#485C34] text-[#FCFCE4]"
                      : "bg-[#2D3510] text-[#FCFCE4] hover:bg-[#3D3A13] shadow-md cursor-pointer"
                }`}
              >
                {!purchasable ? (
                  <span>Producto Agotado</span>
                ) : addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    Agregado al carrito
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 text-[#E1BFA6]" />
                    Agregar al carrito ({formatCLP(effectivePrice * quantity)})
                  </>
                )}
              </button>

              {purchasable && (
                <button
                  type="button"
                  onClick={() => handleAddToCart(true)}
                  className="rounded-full bg-[#009EE3] hover:bg-[#008AC7] text-white py-4 px-6 text-sm font-semibold flex items-center justify-center gap-2 shadow-md transition-colors cursor-pointer"
                >
                  <CreditCard className="w-4 h-4" />
                  Comprar ahora
                </button>
              )}
            </div>
          )}

          {/* Description & Highlights */}
          <div className="space-y-4 pt-2">
            <h2 className="font-serif text-2xl font-semibold text-[#2D3510]">
              Descripción del producto
            </h2>
            <p className="text-sm sm:text-base text-[#5E5247] leading-relaxed">
              {product.description}
            </p>
            {product.highlights.length > 0 && (
              <ul className="space-y-2 text-sm text-[#3D251E]">
                {product.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#485C34] shrink-0 mt-0.5" />
                    <span>
                      {formatProductHighlight(item, duoPromoEnabled, duoPromoPrice)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Structured Specs & Shipping/Payment Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl border border-[#2D3510]/10 p-6 sm:p-8 space-y-4">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2D3510]">
            Especificaciones
          </h2>
          <dl className="divide-y divide-[#2D3510]/10 text-sm">
            {[
              { label: "Marca", value: "Paumonté · Perfumería para el hogar" },
              { label: "SKU", value: product.id.toUpperCase() },
              { label: "Material base", value: "Cera 100% vegetal / Cerámica esmaltada" },
              { label: "Formato / Contenido", value: product.weightOrSize },
              { label: "Familias olfativas", value: product.families.join(", ") },
              { label: "Origen", value: "Elaborado artesanalmente en Alerce, Puerto Montt" },
            ].map((row) => (
              <div key={row.label} className="py-3 flex justify-between gap-4">
                <dt className="text-[#7A5E48] font-medium">{row.label}</dt>
                <dd className="text-[#2D3510] font-semibold text-right">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="bg-[#F2E6CD]/70 rounded-3xl border border-[#2D3510]/12 p-6 sm:p-8 space-y-5">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#2D3510]">
            Pagos, retiro y envíos
          </h2>
          <div className="space-y-4 text-sm text-[#3D251E]">
            <div className="flex items-start gap-3">
              <CreditCard className="w-5 h-5 text-[#2D3510] shrink-0 mt-0.5" />
              <div className="space-y-2">
                <div className="font-semibold text-[#2D3510]">Pago online seguro</div>
                <p className="text-xs text-[#5E5247] mt-0.5">
                  Paga con Mercado Pago (Visa, Mastercard, Débito y CuentaRUT en CLP) o
                  coordina transferencia/efectivo por WhatsApp ({BRAND_CONFIG.whatsappDisplay}).
                </p>
                <PaymentMethodsStrip variant="compact" align="start" className="pt-1" />
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#2D3510] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-[#2D3510]">Retiro sin costo</div>
                <p className="text-xs text-[#5E5247] mt-0.5">
                  {BRAND_CONFIG.pickupLocation}.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Truck className="w-5 h-5 text-[#2D3510] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-[#2D3510]">
                  Despacho local y envíos a regiones
                </div>
                <p className="text-xs text-[#5E5247] mt-0.5">
                  Despacho en Alerce / Puerto Montt y envíos a todo Chile por pagar vía
                  Starken o Chilexpress.{" "}
                  <Link
                    href="/politica-de-devoluciones"
                    className="font-semibold text-[#2D3510] underline underline-offset-2 hover:text-[#485C34]"
                  >
                    Ver política de cambios y devoluciones (10 días).
                  </Link>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Leaf className="w-5 h-5 text-[#2D3510] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-[#2D3510]">Asesoría directa</div>
                <p className="text-xs text-[#5E5247] mt-0.5">
                  ¿Dudas para elegir aroma?{" "}
                  <a
                    href={`https://wa.me/${BRAND_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                      `¡Hola Paumonté! Tengo una consulta sobre ${product.name} 🌿`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#2D3510] underline"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Escríbenos por WhatsApp
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related / Complementary Products */}
      {relatedProducts.length > 0 && (
        <section className="space-y-6 pt-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-xs uppercase tracking-[0.2em] text-[#7A5E48] font-semibold">
                Combina y completa tu ritual
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2D3510] mt-1">
                Productos relacionados
              </h2>
            </div>
            <Link
              href="/#catalogo"
              className="text-xs font-semibold text-[#2D3510] hover:underline underline-offset-4"
            >
              Ver todo el catálogo →
            </Link>
          </div>

          <CategoryPageClient products={relatedProducts} />
        </section>
      )}
    </div>
  );
}
