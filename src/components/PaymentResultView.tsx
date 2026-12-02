"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  MessageCircle,
  ShoppingBag,
} from "lucide-react";
import { BrandMark } from "./BrandMark";
import { useCart } from "@/context/CartContext";
import { BRAND_CONFIG, formatCLP } from "@/data/catalog";

type PaymentStatusType = "success" | "pending" | "failure";

interface SavedOrderSnapshot {
  externalReference: string;
  customerName?: string;
  deliveryLabel?: string;
  addressOrNote?: string;
  total?: number;
  summaryLines?: string[];
}

interface PaymentResultViewProps {
  outcome: PaymentStatusType;
}

const OUTCOME_CONTENT: Record<
  PaymentStatusType,
  {
    badge: string;
    title: string;
    subtitle: string;
    toneBg: string;
    toneText: string;
  }
> = {
  success: {
    badge: "Pago aprobado",
    title: "¡Gracias por tu compra en Paumonté!",
    subtitle:
      "Tu pago con Mercado Pago fue procesado correctamente. Envíanos tu comprobante por WhatsApp con un clic para coordinar entrega o retiro.",
    toneBg: "bg-[#485C34]/15",
    toneText: "text-[#2D3510]",
  },
  pending: {
    badge: "Pago pendiente",
    title: "Tu pago está en verificación",
    subtitle:
      "Mercado Pago está confirmando el medio de pago seleccionado. Si deseas agilizar tu pedido o consultar stock, escríbenos por WhatsApp.",
    toneBg: "bg-[#E29242]/15",
    toneText: "text-[#8A4D10]",
  },
  failure: {
    badge: "Pago no completado",
    title: "No pudimos completar el pago",
    subtitle:
      "No se realizó ningún cobro y conservamos los productos en tu carrito. Puedes reintentar con otro medio de pago o pedir por WhatsApp.",
    toneBg: "bg-[#E1725D]/15",
    toneText: "text-[#A03B28]",
  },
};

function PaymentResultInner({ outcome }: PaymentResultViewProps) {
  const searchParams = useSearchParams();
  const { clearCart, openCart } = useCart();
  const [savedOrder, setSavedOrder] = useState<SavedOrderSnapshot | null>(null);

  const paymentId =
    searchParams.get("payment_id") || searchParams.get("collection_id");
  const externalRef = searchParams.get("external_reference");
  const mpStatus = searchParams.get("status") || searchParams.get("collection_status");

  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem("paumonte_last_order");
      if (raw) {
        setSavedOrder(JSON.parse(raw) as SavedOrderSnapshot);
      }
    } catch {
      // Ignore sessionStorage errors
    }

    if (outcome === "success") {
      clearCart();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outcome]);

  const copy = OUTCOME_CONTENT[outcome];
  const refCode = externalRef || savedOrder?.externalReference;

  const whatsappText = [
    outcome === "success"
      ? "✅ *PAGO CONFIRMADO EN MERCADO PAGO — PAUMONTÉ*"
      : outcome === "pending"
        ? "⏳ *PAGO PENDIENTE EN MERCADO PAGO — PAUMONTÉ*"
        : "🌿 *CONSULTA DE PEDIDO — PAUMONTÉ*",
    "",
    ...(refCode ? [`🔖 *Código pedido:* ${refCode}`] : []),
    ...(paymentId ? [`💳 *ID Pago Mercado Pago:* ${paymentId}`] : []),
    ...(savedOrder?.customerName ? [`👤 *Cliente:* ${savedOrder.customerName}`] : []),
    ...(savedOrder?.summaryLines?.length
      ? ["", "🛍️ *Detalle:*", ...savedOrder.summaryLines]
      : []),
    ...(savedOrder?.total ? ["", `💰 *Total:* ${formatCLP(savedOrder.total)}`] : []),
    ...(savedOrder?.deliveryLabel
      ? [`📦 *Entrega:* ${savedOrder.deliveryLabel}`]
      : []),
    ...(savedOrder?.addressOrNote
      ? [`📍 *Dirección / Nota:* ${savedOrder.addressOrNote}`]
      : []),
  ].join("\n");

  const Icon =
    outcome === "success"
      ? CheckCircle2
      : outcome === "pending"
        ? Clock
        : AlertCircle;

  return (
    <main className="min-h-screen bg-[#FAF6EF] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl bg-white rounded-3xl border border-[#2D3510]/12 shadow-xl overflow-hidden">
        <div className="bg-[#2D3510] px-6 py-5 flex items-center justify-between">
          <BrandMark variant="wordmark" tone="light" size="sm" />
          <span className="text-[11px] uppercase tracking-[0.18em] text-[#E1BFA6] font-semibold">
            Mercado Pago
          </span>
        </div>

        <div className="p-7 sm:p-9 space-y-6 text-center">
          <div
            className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center ${copy.toneBg}`}
          >
            <Icon className={`w-8 h-8 ${copy.toneText}`} />
          </div>

          <div className="space-y-2">
            <span
              className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${copy.toneBg} ${copy.toneText}`}
            >
              {copy.badge}
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2D3510]">
              {copy.title}
            </h1>
            <p className="text-sm text-[#5E5247] leading-relaxed">
              {copy.subtitle}
            </p>
          </div>

          {(refCode || paymentId || mpStatus) && (
            <div className="rounded-2xl bg-[#FAF6EF] border border-[#2D3510]/10 p-4 text-left text-xs space-y-1.5 text-[#3D251E]">
              {refCode && (
                <div className="flex justify-between gap-2">
                  <span className="text-[#7A5E48]">Referencia de pedido:</span>
                  <span className="font-semibold text-[#2D3510]">{refCode}</span>
                </div>
              )}
              {paymentId && (
                <div className="flex justify-between gap-2">
                  <span className="text-[#7A5E48]">N° operación Mercado Pago:</span>
                  <span className="font-semibold text-[#2D3510]">{paymentId}</span>
                </div>
              )}
              {savedOrder?.total && (
                <div className="flex justify-between gap-2">
                  <span className="text-[#7A5E48]">Monto:</span>
                  <span className="font-semibold text-[#2D3510]">
                    {formatCLP(savedOrder.total)}
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="space-y-3 pt-2">
            <a
              href={`https://wa.me/${BRAND_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                whatsappText
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full rounded-full bg-[#2D3510] text-[#FCFCE4] py-3.5 px-6 text-sm font-medium flex items-center justify-center gap-2 hover:bg-[#3D3A13] transition-colors shadow-sm"
            >
              <MessageCircle className="w-4 h-4 text-[#E1BFA6]" />
              {outcome === "success"
                ? "Coordinar entrega por WhatsApp"
                : "Escribir a Paumonté por WhatsApp"}
            </a>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <Link
                href="/"
                onClick={() => {
                  if (outcome === "failure") {
                    openCart();
                  }
                }}
                className="flex-1 rounded-full border border-[#2D3510]/20 text-[#2D3510] py-3 px-5 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#FAF6EF] transition-colors"
              >
                {outcome === "failure" ? (
                  <>
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Volver al carrito
                  </>
                ) : (
                  <>
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Volver a la tienda
                  </>
                )}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export function PaymentResultView({ outcome }: PaymentResultViewProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF6EF] flex items-center justify-center text-sm text-[#2D3510]">
          Cargando estado de tu pago...
        </div>
      }
    >
      <PaymentResultInner outcome={outcome} />
    </Suspense>
  );
}
