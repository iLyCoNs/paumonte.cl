"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  Copy,
  CreditCard,
  Loader2,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { BRAND_CONFIG, assetPath, formatCLP } from "@/data/catalog";
import { useCatalog } from "@/context/CatalogContext";

type DeliveryOption = "retiro" | "puerto-montt" | "regiones";
type PaymentOption = "transferencia" | "efectivo";

export function CartDrawer() {
  const { products } = useCatalog();
  const {
    items,
    isOpen,
    totalItems,
    subtotal,
    promoPairsCount,
    promoDiscount,
    remainingForNextPromo,
    finalTotal,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
    addItem,
  } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryOption>("retiro");
  const [addressOrNote, setAddressOrNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentOption>("transferencia");
  const [copied, setCopied] = useState(false);
  const [mpLoading, setMpLoading] = useState(false);
  const [mpError, setMpError] = useState<string | null>(null);

  if (!isOpen) return null;

  const deliveryLabels: Record<DeliveryOption, string> = {
    retiro: `Retiro en punto de venta (${BRAND_CONFIG.pickupLocation})`,
    "puerto-montt": "Despacho local Alerce / Puerto Montt",
    regiones: "Envío por pagar a regiones",
  };

  const paymentLabels: Record<PaymentOption, string> = {
    transferencia: "Transferencia bancaria",
    efectivo: "Efectivo al retirar / recibir",
  };

  const formatItemLines = () =>
    items.map((item) => {
      const variant = [item.scentName, item.finishName].filter(Boolean).join(" · ");
      return `• ${item.quantity}× ${item.name}${variant ? ` (${variant})` : ""} — ${formatCLP(
        item.unitPrice * item.quantity
      )}`;
    });

  const buildOrderMessage = () => {
    const lines: string[] = [
      "🌿 *NUEVO PEDIDO — PAUMONTÉ*",
      "",
      ...(customerName.trim() ? [`👤 *Cliente:* ${customerName.trim()}`] : []),
      "🛍️ *Detalle de productos:*",
      ...formatItemLines(),
      "",
      `Subtotal: ${formatCLP(subtotal)}`,
      ...(promoDiscount > 0
        ? [
            `✨ Promo 2×$10.000 (${promoPairsCount} ${
              promoPairsCount === 1 ? "dúo" : "dúos"
            }): -${formatCLP(promoDiscount)}`,
          ]
        : []),
      `💰 *Total a pagar:* ${formatCLP(finalTotal)}`,
      "",
      `📦 *Entrega:* ${deliveryLabels[deliveryMethod]}`,
      ...(addressOrNote.trim() ? [`📍 *Dirección / Nota:* ${addressOrNote.trim()}`] : []),
      `💳 *Medio de pago preferido:* ${paymentLabels[paymentMethod]}`,
      "",
      "¡Hola Paumonté! Quedo atento/a para confirmar disponibilidad y datos de pago ✨",
    ];
    return lines.join("\n");
  };

  const handleMercadoPagoCheckout = async () => {
    setMpError(null);
    setMpLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            scentId: i.scentId,
            finishId: i.finishId,
          })),
          customerName: customerName.trim(),
          deliveryMethod,
          addressOrNote: addressOrNote.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.checkoutUrl) {
        setMpError(
          data.error ||
            "No pudimos iniciar el pago con Mercado Pago. Intenta por WhatsApp."
        );
        return;
      }

      try {
        window.sessionStorage.setItem(
          "paumonte_last_order",
          JSON.stringify({
            externalReference: data.externalReference,
            customerName: customerName.trim(),
            deliveryLabel: deliveryLabels[deliveryMethod],
            addressOrNote: addressOrNote.trim(),
            total: data.total,
            summaryLines: formatItemLines(),
          })
        );
      } catch {
        // Ignore sessionStorage errors
      }

      window.location.href = data.checkoutUrl;
    } catch {
      setMpError(
        "Error de conexión al iniciar Mercado Pago. Puedes finalizar por WhatsApp."
      );
    } finally {
      setMpLoading(false);
    }
  };

  const handleWhatsAppCheckout = () => {
    const message = encodeURIComponent(buildOrderMessage());
    const url = `https://wa.me/${BRAND_CONFIG.whatsappNumber}?text=${message}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildOrderMessage());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const pouchProduct = products.find((p) => p.id === "pouch-100g");

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Carrito de compras Paumonté"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#1B1712]/55 backdrop-blur-xs transition-opacity"
        onClick={closeCart}
      />

      {/* Drawer */}
      <aside className="relative z-10 w-full max-w-md bg-[#FAF6EF] h-full shadow-2xl flex flex-col border-l border-[#2D3510]/15">
        {/* Header */}
        <div className="px-6 py-4 bg-[#2D3510] text-[#FCFCE4] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#E1BFA6]" />
            <div>
              <h2 className="font-serif text-xl font-semibold leading-none">
                Tu Carrito Paumonté
              </h2>
              <p className="text-[11px] text-[#E1BFA6] mt-1">
                {totalItems === 0
                  ? "Aún no has agregado productos"
                  : `${totalItems} ${totalItems === 1 ? "producto seleccionado" : "productos seleccionados"}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="p-2 rounded-full text-[#FCFCE4]/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Promo 2x10.000 Banner */}
        <div className="px-5 py-3 bg-[#F2E6CD] border-b border-[#2D3510]/10 text-xs">
          {promoPairsCount > 0 ? (
            <div className="flex items-center justify-between gap-2 text-[#2D3510]">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Sparkles className="w-4 h-4 text-[#C16F23] shrink-0" />
                Promo 2 × $10.000 activa (×{promoPairsCount})
              </span>
              <span className="font-bold text-[#2D3510] bg-[#E1BFA6]/60 px-2 py-0.5 rounded-full">
                -{formatCLP(promoDiscount)}
              </span>
            </div>
          ) : remainingForNextPromo === 1 && pouchProduct ? (
            <div className="flex items-center justify-between gap-2 text-[#3D251E]">
              <span>
                ¡Agrega <strong>1 Pouch 100 g</strong> más y activa el{" "}
                <strong>2 × $10.000</strong>!
              </span>
              <button
                type="button"
                onClick={() => addItem({ product: pouchProduct, quantity: 1 })}
                className="shrink-0 rounded-full bg-[#2D3510] text-[#FCFCE4] px-2.5 py-1 text-[11px] font-medium hover:bg-[#3D3A13] cursor-pointer"
              >
                +1 Pouch
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-[#3D251E]">
              <Sparkles className="w-4 h-4 text-[#C16F23] shrink-0" />
              <span>
                Combina cualquier par de <strong>Wax Melts 100 g</strong> por{" "}
                <strong>$10.000 CLP</strong> automáticamente.
              </span>
            </div>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {items.length === 0 ? (
            <div className="text-center py-14 px-4">
              <div className="w-16 h-16 rounded-full bg-[#2D3510]/10 mx-auto flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7 text-[#2D3510]" />
              </div>
              <h3 className="font-serif text-2xl text-[#2D3510] font-semibold">
                Tu espacio aromático espera
              </h3>
              <p className="text-sm text-[#5E5247] mt-2 leading-relaxed">
                Descubre nuestros Discovery Sets para probar 4 u 8 aromas, o arma tu dúo de Wax
                Melts 100 g por $10.000.
              </p>
              <Link
                href="/#catalogo"
                onClick={closeCart}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#2D3510] text-[#FCFCE4] px-6 py-3 text-sm font-medium hover:bg-[#3D3A13] transition-colors"
              >
                Ver catálogo completo
              </Link>
            </div>
          ) : (
            <>
              {/* Item List */}
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.cartKey}
                    className="flex gap-3.5 bg-white p-3 rounded-2xl border border-[#2D3510]/10 shadow-2xs"
                  >
                    <img
                      src={assetPath(item.image)}
                      alt={item.name}
                      className="w-20 h-20 rounded-xl object-cover shrink-0 bg-[#F2E6CD]"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-serif text-lg font-semibold text-[#2D3510] leading-tight truncate">
                          {item.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => removeItem(item.cartKey)}
                          aria-label={`Eliminar ${item.name}`}
                          className="text-[#8D7D6E] hover:text-[#E1725D] p-1 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {(item.scentName || item.finishName) && (
                        <p className="text-xs text-[#7A5E48] mt-0.5 truncate">
                          {[item.scentName, item.finishName].filter(Boolean).join(" · ")}
                        </p>
                      )}

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center rounded-full border border-[#2D3510]/15 bg-[#FAF6EF]">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartKey, item.quantity - 1)}
                            aria-label="Disminuir cantidad"
                            className="p-1.5 text-[#2D3510] hover:bg-[#2D3510]/10 rounded-l-full cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold text-[#2D3510]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartKey, item.quantity + 1)}
                            aria-label="Aumentar cantidad"
                            className="p-1.5 text-[#2D3510] hover:bg-[#2D3510]/10 rounded-r-full cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-bold text-[#2D3510]">
                          {formatCLP(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-xs text-[#7A5E48] hover:text-[#E1725D] underline underline-offset-2 cursor-pointer"
                  >
                    Vaciar carrito
                  </button>
                </div>
              </div>

              {/* Delivery & Customer Form */}
              <div className="bg-white rounded-2xl border border-[#2D3510]/10 p-4 space-y-4">
                <h3 className="font-serif text-lg font-semibold text-[#2D3510]">
                  Datos para coordinar tu pedido
                </h3>

                <div>
                  <label
                    htmlFor="cart-name"
                    className="block text-xs font-medium text-[#5E5247] mb-1"
                  >
                    Tu nombre (opcional)
                  </label>
                  <input
                    id="cart-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ej. Nicole / Camila"
                    className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510] placeholder:text-[#9D8E80] focus:outline-none focus:border-[#2D3510]"
                  />
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#5E5247] mb-1.5">
                    Modalidad de entrega
                  </span>
                  <div className="space-y-1.5">
                    {[
                      {
                        id: "retiro" as const,
                        title: "Retiro en Salón de Belleza Nicole",
                        sub: "Av. Presidente Ibáñez #432, Puerto Montt (Gratis)",
                        icon: MapPin,
                      },
                      {
                        id: "puerto-montt" as const,
                        title: "Despacho Alerce / Puerto Montt",
                        sub: "Se coordina horario y tarifa por WhatsApp",
                        icon: Truck,
                      },
                      {
                        id: "regiones" as const,
                        title: "Envío a otras regiones",
                        sub: "Starken / Chilexpress por pagar",
                        icon: Truck,
                      },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      const active = deliveryMethod === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setDeliveryMethod(opt.id)}
                          className={`w-full text-left p-2.5 rounded-xl border flex items-start gap-2.5 transition-all cursor-pointer ${
                            active
                              ? "border-[#2D3510] bg-[#2D3510]/5"
                              : "border-[#2D3510]/10 hover:border-[#2D3510]/30"
                          }`}
                        >
                          <Icon className="w-4 h-4 text-[#2D3510] mt-0.5 shrink-0" />
                          <div className="text-xs">
                            <div className="font-semibold text-[#2D3510]">{opt.title}</div>
                            <div className="text-[#6F6255]">{opt.sub}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {deliveryMethod !== "retiro" && (
                  <div>
                    <label
                      htmlFor="cart-address"
                      className="block text-xs font-medium text-[#5E5247] mb-1"
                    >
                      Dirección o sector / indicaciones
                    </label>
                    <input
                      id="cart-address"
                      type="text"
                      value={addressOrNote}
                      onChange={(e) => setAddressOrNote(e.target.value)}
                      placeholder="Ej. Alerce Norte, calle..."
                      className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510] placeholder:text-[#9D8E80] focus:outline-none focus:border-[#2D3510]"
                    />
                  </div>
                )}

                <div>
                  <span className="block text-xs font-medium text-[#5E5247] mb-1.5">
                    Si pides por WhatsApp, medio preferido:
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: "transferencia", label: "Transferencia" },
                        { id: "efectivo", label: "Efectivo" },
                      ] as const
                    ).map((pm) => (
                      <button
                        key={pm.id}
                        type="button"
                        onClick={() => setPaymentMethod(pm.id)}
                        className={`py-2 px-2 rounded-xl text-[11px] font-medium border transition-colors cursor-pointer ${
                          paymentMethod === pm.id
                            ? "bg-[#2D3510] text-[#FCFCE4] border-[#2D3510]"
                            : "bg-[#FAF6EF] text-[#3D251E] border-[#2D3510]/15"
                        }`}
                      >
                        {pm.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer Summary + Checkout CTAs */}
        {items.length > 0 && (
          <div className="p-5 bg-white border-t border-[#2D3510]/15 space-y-2.5">
            <div className="space-y-1 text-sm pb-1">
              <div className="flex justify-between text-[#5E5247]">
                <span>Subtotal</span>
                <span>{formatCLP(subtotal)}</span>
              </div>
              {promoDiscount > 0 && (
                <div className="flex justify-between text-[#2D3510] font-medium">
                  <span>Descuento Promo 2 × $10.000</span>
                  <span>-{formatCLP(promoDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-[#2D3510] pt-1.5 border-t border-[#2D3510]/10">
                <span>Total productos</span>
                <span className="text-xl">{formatCLP(finalTotal)}</span>
              </div>
            </div>

            {mpError && (
              <div className="rounded-xl bg-[#E1725D]/12 border border-[#E1725D]/35 p-2.5 text-xs text-[#8C3120] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{mpError}</span>
              </div>
            )}

            <button
              type="button"
              disabled={mpLoading}
              onClick={handleMercadoPagoCheckout}
              className="w-full rounded-full bg-[#009EE3] hover:bg-[#008AC7] disabled:opacity-65 text-white py-3.5 px-5 font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer active:scale-[0.99]"
            >
              {mpLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Conectando con Mercado Pago...
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  Pagar online con Mercado Pago
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleWhatsAppCheckout}
              className="w-full rounded-full bg-[#2D3510] text-[#FCFCE4] py-3 px-5 font-medium text-sm flex items-center justify-center gap-2 hover:bg-[#3D3A13] transition-all cursor-pointer active:scale-[0.99]"
            >
              <MessageCircle className="w-4 h-4 text-[#E1BFA6]" />
              Pedir por WhatsApp (Transferencia / Efectivo)
            </button>

            <button
              type="button"
              onClick={handleCopySummary}
              className="w-full rounded-full border border-[#2D3510]/20 text-[#2D3510] py-2 px-4 text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-[#FAF6EF] transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#485C34]" />
                  ¡Resumen copiado al portapapeles!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copiar detalle del pedido
                </>
              )}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
