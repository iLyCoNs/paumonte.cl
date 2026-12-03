"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CalendarClock,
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
import { SCHEDULE_OPTIONS } from "@/lib/orderTypes";
import { PaymentMethodsStrip } from "./PaymentMethodsStrip";

type DeliveryOption = "retiro" | "puerto-montt" | "regiones";
type PaymentOption = "transferencia" | "efectivo";

export function CartDrawer() {
  const { products, siteConfig } = useCatalog();
  const {
    items,
    isOpen,
    totalItems,
    subtotal,
    promoPairsCount,
    promoDiscount,
    remainingForNextPromo,
    duoPromoEnabled,
    duoPromoPrice,
    globalDiscountPercent,
    effectivePriceMap,
    finalTotal,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
    addItem,
  } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryOption>("retiro");
  const [address, setAddress] = useState("");
  const [commune, setCommune] = useState("Puerto Montt / Alerce");
  const [preferredSchedule, setPreferredSchedule] = useState<string>(
    SCHEDULE_OPTIONS[0]
  );
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentOption>("transferencia");
  const [copied, setCopied] = useState(false);
  const [mpLoading, setMpLoading] = useState(false);
  const [waLoading, setWaLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  if (!isOpen) return null;

  const deliveryLabels: Record<DeliveryOption, string> = {
    retiro: `Retiro presencial sin costo (${siteConfig.pickupLocation})`,
    "puerto-montt": `Despacho domicilio Puerto Montt / Alerce`,
    regiones: `Envío a regiones (Starken / Chilexpress por pagar)`,
  };

  const paymentLabels: Record<PaymentOption, string> = {
    transferencia: "Transferencia bancaria",
    efectivo: "Efectivo al retirar / recibir",
  };

  const getLineTotal = (productId: string, fallbackUnit: number, qty: number) =>
    (effectivePriceMap[productId] ?? fallbackUnit) * qty;

  const formatItemLines = () =>
    items.map((item) => {
      const variant = [item.scentName, item.finishName]
        .filter(Boolean)
        .join(" · ");
      const lineTotal = getLineTotal(item.productId, item.unitPrice, item.quantity);
      return `• ${item.quantity}× ${item.name}${
        variant ? ` (${variant})` : ""
      } — ${formatCLP(lineTotal)}`;
    });

  const validateFormClient = (): string | null => {
    if (customerName.trim().length < 2) {
      return "Por favor ingresa tu nombre completo para identificar tu pedido.";
    }
    if (customerPhone.replace(/\D/g, "").length < 8) {
      return "Por favor ingresa tu teléfono o WhatsApp (mínimo 8 dígitos) para coordinar entrega.";
    }
    if (
      !customerEmail.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())
    ) {
      return "Por favor ingresa un correo electrónico válido para tu comprobante.";
    }
    if (deliveryMethod !== "retiro" && address.trim().length < 5) {
      return "Ingresa la dirección exacta donde deseas recibir tu pedido (calle, número y depto/casa).";
    }
    if (deliveryMethod === "regiones" && commune.trim().length < 2) {
      return "Indica tu ciudad o comuna de destino para el envío a regiones.";
    }
    return null;
  };

  const resolvedAddressText =
    deliveryMethod === "retiro"
      ? siteConfig.pickupLocation
      : `${address.trim()}${commune.trim() ? `, ${commune.trim()}` : ""}`;

  const buildOrderMessage = (externalRef?: string) => {
    const lines: string[] = [
      "🌿 *NUEVO PEDIDO — PAUMONTÉ*",
      ...(externalRef ? [`🔖 *Código:* ${externalRef}`] : []),
      "",
      ...(customerName.trim() ? [`👤 *Cliente:* ${customerName.trim()}`] : []),
      ...(customerPhone.trim()
        ? [`📱 *Teléfono / WhatsApp:* ${customerPhone.trim()}`]
        : []),
      ...(customerEmail.trim() ? [`✉️ *Email:* ${customerEmail.trim()}`] : []),
      "",
      "🛍️ *Detalle de productos:*",
      ...formatItemLines(),
      "",
      `Subtotal: ${formatCLP(subtotal)}`,
      ...(promoDiscount > 0
        ? [
            `✨ Promo 2×${formatCLP(duoPromoPrice)} (${promoPairsCount} ${
              promoPairsCount === 1 ? "dúo" : "dúos"
            }): -${formatCLP(promoDiscount)}`,
          ]
        : []),
      `💰 *Total a pagar:* ${formatCLP(finalTotal)}`,
      "",
      `📦 *Entrega:* ${deliveryLabels[deliveryMethod]}`,
      `📍 *Dirección / Retiro:* ${resolvedAddressText}`,
      `🕒 *Horario preferido:* ${preferredSchedule}`,
      ...(notes.trim() ? [`📝 *Notas:* ${notes.trim()}`] : []),
      `💳 *Medio de pago preferido:* ${paymentLabels[paymentMethod]}`,
      "",
      "¡Hola Paumonté! Confirmo mi pedido para coordinar disponibilidad y pago ✨",
    ];
    return lines.join("\n");
  };

  const handleMercadoPagoCheckout = async () => {
    setCheckoutError(null);
    const clientErr = validateFormClient();
    if (clientErr) {
      setCheckoutError(clientErr);
      return;
    }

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
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim(),
          deliveryMethod,
          address: address.trim(),
          commune: commune.trim(),
          preferredSchedule,
          notes: notes.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.checkoutUrl) {
        setCheckoutError(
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
            customerPhone: customerPhone.trim(),
            customerEmail: customerEmail.trim(),
            deliveryLabel: deliveryLabels[deliveryMethod],
            addressOrNote: resolvedAddressText,
            preferredSchedule,
            total: data.total,
            summaryLines: formatItemLines(),
          })
        );
      } catch {
        // Ignore sessionStorage errors
      }

      window.location.href = data.checkoutUrl;
    } catch {
      setCheckoutError(
        "Error de conexión al iniciar Mercado Pago. Puedes finalizar por WhatsApp."
      );
    } finally {
      setMpLoading(false);
    }
  };

  const handleWhatsAppCheckout = async () => {
    setCheckoutError(null);
    const clientErr = validateFormClient();
    if (clientErr) {
      setCheckoutError(clientErr);
      return;
    }

    setWaLoading(true);
    let recordedRef: string | undefined;
    try {
      const res = await fetch("/api/orders", {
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
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim(),
          deliveryMethod,
          address: address.trim(),
          commune: commune.trim(),
          preferredSchedule,
          notes: notes.trim(),
          whatsappPaymentPreference: paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCheckoutError(
          data.error || "No pudimos registrar el pedido. Revisa los campos."
        );
        setWaLoading(false);
        return;
      }
      recordedRef = data?.order?.externalReference;
    } catch {
      // Allow WhatsApp fallback if transient network error occurred
    } finally {
      setWaLoading(false);
    }

    const message = encodeURIComponent(buildOrderMessage(recordedRef));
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
                  : `${totalItems} ${
                      totalItems === 1
                        ? "producto seleccionado"
                        : "productos seleccionados"
                    }`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeCart}
            aria-label="Cerrar carrito"
            className="p-2 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dynamic Promo Banner */}
        {(duoPromoEnabled || globalDiscountPercent > 0) && (
          <div className="px-5 py-2.5 bg-[#F2E6CD] border-b border-[#2D3510]/10 text-xs">
            {duoPromoEnabled && promoPairsCount > 0 ? (
              <div className="flex items-center justify-between gap-2 text-[#2D3510]">
                <span className="flex items-center gap-1.5 font-medium">
                  <Sparkles className="w-4 h-4 text-[#C16F23] shrink-0" />
                  Promo 2 × {formatCLP(duoPromoPrice)} activa (×
                  {promoPairsCount})
                </span>
                {promoDiscount > 0 && (
                  <span className="font-bold bg-[#2D3510]/10 px-2 py-0.5 rounded-full">
                    -{formatCLP(promoDiscount)}
                  </span>
                )}
              </div>
            ) : duoPromoEnabled && remainingForNextPromo === 1 && pouchProduct ? (
              <div className="flex items-center justify-between gap-2 text-[#3D251E]">
                <span>
                  ¡Agrega <strong>1 Pouch 100 g</strong> más y activa el{" "}
                  <strong>2 × {formatCLP(duoPromoPrice)}</strong>!
                </span>
                <button
                  type="button"
                  onClick={() => addItem({ product: pouchProduct, quantity: 1 })}
                  className="shrink-0 rounded-full bg-[#2D3510] text-[#FCFCE4] px-2.5 py-1 text-[11px] font-medium hover:bg-[#3D3A13] cursor-pointer"
                >
                  +1 Pouch
                </button>
              </div>
            ) : duoPromoEnabled ? (
              <div className="flex items-center gap-2 text-[#3D251E]">
                <Sparkles className="w-4 h-4 text-[#C16F23] shrink-0" />
                <span>
                  Combina cualquier par de <strong>Wax Melts 100 g</strong> por{" "}
                  <strong>{formatCLP(duoPromoPrice)} CLP</strong> automáticamente.
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-[#2D3510] font-medium">
                <Sparkles className="w-4 h-4 text-[#C16F23] shrink-0" />
                <span>
                  Campaña activa: {globalDiscountPercent}% DCTO aplicado en
                  productos seleccionados.
                </span>
              </div>
            )}
          </div>
        )}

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
                Descubre nuestros Discovery Sets para probar 4 u 8 aromas, o
                arma tu dúo de Wax Melts 100 g.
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
                {items.map((item) => {
                  const lineTotal = getLineTotal(
                    item.productId,
                    item.unitPrice,
                    item.quantity
                  );
                  return (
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
                            {[item.scentName, item.finishName]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}

                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center rounded-full border border-[#2D3510]/15 bg-[#FAF6EF]">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.cartKey, item.quantity - 1)
                              }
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
                              onClick={() =>
                                updateQuantity(item.cartKey, item.quantity + 1)
                              }
                              aria-label="Aumentar cantidad"
                              className="p-1.5 text-[#2D3510] hover:bg-[#2D3510]/10 rounded-r-full cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="text-sm font-bold text-[#2D3510]">
                            {formatCLP(lineTotal)}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}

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

              {/* Complete Buyer & Delivery Form */}
              <div className="bg-white rounded-2xl border border-[#2D3510]/12 p-4 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg font-semibold text-[#2D3510]">
                    Datos de comprador y entrega
                  </h3>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#9C3321]">
                    * Obligatorio
                  </span>
                </div>

                <div className="space-y-2.5">
                  <div>
                    <label
                      htmlFor="cart-name"
                      className="block text-xs font-medium text-[#5E5247] mb-1"
                    >
                      Nombre completo <span className="text-[#9C3321]">*</span>
                    </label>
                    <input
                      id="cart-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        if (checkoutError) setCheckoutError(null);
                      }}
                      placeholder="Ej. Camila Morales"
                      className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510] placeholder:text-[#9D8E80] focus:outline-none focus:border-[#2D3510]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="cart-phone"
                        className="block text-xs font-medium text-[#5E5247] mb-1"
                      >
                        WhatsApp / Teléfono{" "}
                        <span className="text-[#9C3321]">*</span>
                      </label>
                      <input
                        id="cart-phone"
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => {
                          setCustomerPhone(e.target.value);
                          if (checkoutError) setCheckoutError(null);
                        }}
                        placeholder="+56 9 1234 5678"
                        className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510] placeholder:text-[#9D8E80] focus:outline-none focus:border-[#2D3510]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cart-email"
                        className="block text-xs font-medium text-[#5E5247] mb-1"
                      >
                        Correo electrónico{" "}
                        <span className="text-[#9C3321]">*</span>
                      </label>
                      <input
                        id="cart-email"
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => {
                          setCustomerEmail(e.target.value);
                          if (checkoutError) setCheckoutError(null);
                        }}
                        placeholder="tu@correo.cl"
                        className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510] placeholder:text-[#9D8E80] focus:outline-none focus:border-[#2D3510]"
                      />
                    </div>
                  </div>
                </div>

                {/* Delivery Method */}
                <div>
                  <span className="block text-xs font-medium text-[#5E5247] mb-1.5">
                    ¿Dónde entregamos tu pedido?
                  </span>
                  <div className="space-y-1.5">
                    {[
                      {
                        id: "retiro" as const,
                        title: "Retiro gratis en punto establecido",
                        sub: `${siteConfig.pickupLocation} · ${siteConfig.pickupHours}`,
                        icon: MapPin,
                      },
                      {
                        id: "puerto-montt" as const,
                        title: "Despacho a domicilio (Alerce / Puerto Montt)",
                        sub: siteConfig.localDispatchNote,
                        icon: Truck,
                      },
                      {
                        id: "regiones" as const,
                        title: "Envío a otras comunas / regiones",
                        sub: siteConfig.regionShippingNote,
                        icon: Truck,
                      },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      const active = deliveryMethod === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setDeliveryMethod(opt.id);
                            if (opt.id === "regiones" && commune === "Puerto Montt / Alerce") {
                              setCommune("");
                            } else if (opt.id === "puerto-montt" && !commune) {
                              setCommune("Puerto Montt / Alerce");
                            }
                            if (checkoutError) setCheckoutError(null);
                          }}
                          className={`w-full text-left p-2.5 rounded-xl border flex items-start gap-2.5 transition-all cursor-pointer ${
                            active
                              ? "border-[#2D3510] bg-[#2D3510]/6"
                              : "border-[#2D3510]/12 hover:border-[#2D3510]/30"
                          }`}
                        >
                          <Icon className="w-4 h-4 text-[#2D3510] mt-0.5 shrink-0" />
                          <div className="text-xs leading-snug">
                            <div className="font-semibold text-[#2D3510]">
                              {opt.title}
                            </div>
                            <div className="text-[#6F6255] mt-0.5">{opt.sub}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Address & Commune when shipping */}
                {deliveryMethod !== "retiro" && (
                  <div className="space-y-2.5 pt-1">
                    <div>
                      <label
                        htmlFor="cart-address"
                        className="block text-xs font-medium text-[#5E5247] mb-1"
                      >
                        Dirección exacta (calle, número, depto/casa){" "}
                        <span className="text-[#9C3321]">*</span>
                      </label>
                      <input
                        id="cart-address"
                        type="text"
                        required
                        value={address}
                        onChange={(e) => {
                          setAddress(e.target.value);
                          if (checkoutError) setCheckoutError(null);
                        }}
                        placeholder="Ej. Av. Gabriela Mistral 1420, Casa 4"
                        className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510] placeholder:text-[#9D8E80] focus:outline-none focus:border-[#2D3510]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cart-commune"
                        className="block text-xs font-medium text-[#5E5247] mb-1"
                      >
                        Ciudad / Comuna{" "}
                        {deliveryMethod === "regiones" && (
                          <span className="text-[#9C3321]">*</span>
                        )}
                      </label>
                      <input
                        id="cart-commune"
                        type="text"
                        value={commune}
                        onChange={(e) => {
                          setCommune(e.target.value);
                          if (checkoutError) setCheckoutError(null);
                        }}
                        placeholder={
                          deliveryMethod === "puerto-montt"
                            ? "Ej. Alerce Norte / Puerto Montt"
                            : "Ej. Valdivia, Osorno, Concepción, Santiago..."
                        }
                        className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510] placeholder:text-[#9D8E80] focus:outline-none focus:border-[#2D3510]"
                      />
                    </div>
                  </div>
                )}

                {/* Preferred Schedule */}
                <div>
                  <label
                    htmlFor="cart-schedule"
                    className="flex items-center gap-1.5 text-xs font-medium text-[#5E5247] mb-1"
                  >
                    <CalendarClock className="w-3.5 h-3.5 text-[#7A5E48]" />
                    Horario preferido de{" "}
                    {deliveryMethod === "retiro" ? "retiro" : "entrega"}
                  </label>
                  <select
                    id="cart-schedule"
                    value={preferredSchedule}
                    onChange={(e) => setPreferredSchedule(e.target.value)}
                    className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510] focus:outline-none focus:border-[#2D3510]"
                  >
                    {SCHEDULE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Notes */}
                <div>
                  <label
                    htmlFor="cart-notes"
                    className="block text-xs font-medium text-[#5E5247] mb-1"
                  >
                    Indicaciones adicionales / dedicatoria de regalo (opcional)
                  </label>
                  <input
                    id="cart-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ej. Referencia de portón, es para regalo, etc."
                    className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510] placeholder:text-[#9D8E80] focus:outline-none focus:border-[#2D3510]"
                  />
                </div>

                {/* WhatsApp Payment Preference */}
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
                  <span>Descuento Promo 2 × {formatCLP(duoPromoPrice)}</span>
                  <span>-{formatCLP(promoDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-[#2D3510] pt-1.5 border-t border-[#2D3510]/10">
                <span>Total productos</span>
                <span className="text-xl">{formatCLP(finalTotal)}</span>
              </div>
            </div>

            {checkoutError && (
              <div
                role="alert"
                className="rounded-xl bg-[#E1725D]/12 border border-[#E1725D]/35 p-2.5 text-xs text-[#8C3120] flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{checkoutError}</span>
              </div>
            )}

            <button
              type="button"
              disabled={mpLoading || waLoading}
              onClick={handleMercadoPagoCheckout}
              className="w-full rounded-full bg-[#009EE3] hover:bg-[#008AC7] disabled:opacity-65 text-white py-3.5 px-5 font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer active:scale-[0.99]"
            >
              {mpLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Registrando y conectando...
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4" />
                  Pagar online (Visa, Mastercard, Débito)
                </>
              )}
            </button>

            <PaymentMethodsStrip variant="compact" className="py-1" />

            <button
              type="button"
              disabled={mpLoading || waLoading}
              onClick={handleWhatsAppCheckout}
              className="w-full rounded-full bg-[#2D3510] text-[#FCFCE4] py-3 px-5 font-medium text-sm flex items-center justify-center gap-2 hover:bg-[#3D3A13] disabled:opacity-65 transition-all cursor-pointer active:scale-[0.99]"
            >
              {waLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#E1BFA6]" />
                  Registrando pedido...
                </>
              ) : (
                <>
                  <MessageCircle className="w-4 h-4 text-[#E1BFA6]" />
                  Pedir por WhatsApp (Transferencia / Efectivo)
                </>
              )}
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
