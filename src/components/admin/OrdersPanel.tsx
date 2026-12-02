"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  ShoppingBag,
  User,
} from "lucide-react";
import { formatCLP } from "@/data/catalog";
import {
  ORDER_FULFILLMENT_META,
  PAYMENT_STATUS_META,
  type FulfillmentStatus,
  type OrderRecord,
} from "@/lib/orderTypes";

interface OrdersPanelProps {
  onShowToast: (type: "ok" | "err", text: string) => void;
  onOrderStockChanged: () => Promise<void>;
}

type OrderFilter =
  | "todos"
  | "approved"
  | "mercadopago_pending"
  | "whatsapp"
  | "pending_fulfillment";

const FULFILLMENT_SEQUENCE: FulfillmentStatus[] = [
  "nuevo",
  "preparando",
  "listo_retiro",
  "despachado",
  "entregado",
  "cancelado",
];

function formatDateCL(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("es-CL", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Santiago",
  }).format(d);
}

function buildWhatsappPhoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("56")) return digits;
  if (digits.length === 9 && digits.startsWith("9")) return `56${digits}`;
  return digits;
}

export function OrdersPanel({
  onShowToast,
  onOrderStockChanged,
}: OrdersPanelProps) {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<OrderFilter>("todos");
  const [search, setSearch] = useState("");

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      if (!res.ok) {
        throw new Error("No se pudieron cargar los pedidos.");
      }
      const data = (await res.json()) as { orders?: OrderRecord[] };
      if (Array.isArray(data.orders)) {
        setOrders(data.orders);
      }
    } catch (err) {
      onShowToast(
        "err",
        err instanceof Error ? err.message : "Error cargando ventas."
      );
    } finally {
      setLoading(false);
    }
  }, [onShowToast]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const metrics = useMemo(() => {
    const approvedOrders = orders.filter((o) => o.paymentStatus === "approved");
    const revenueCLP = approvedOrders.reduce((acc, o) => acc + o.total, 0);
    const mpPaidCount = approvedOrders.filter(
      (o) => o.paymentChannel === "mercadopago"
    ).length;
    const waPendingCount = orders.filter(
      (o) => o.paymentStatus === "whatsapp_pending"
    ).length;
    const activeFulfillmentCount = orders.filter(
      (o) =>
        o.fulfillmentStatus !== "entregado" &&
        o.fulfillmentStatus !== "cancelado"
    ).length;
    return {
      revenueCLP,
      mpPaidCount,
      waPendingCount,
      activeFulfillmentCount,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter === "approved" && o.paymentStatus !== "approved") return false;
      if (
        filter === "mercadopago_pending" &&
        !(o.paymentChannel === "mercadopago" && o.paymentStatus === "pending")
      ) {
        return false;
      }
      if (filter === "whatsapp" && o.paymentChannel !== "whatsapp") return false;
      if (
        filter === "pending_fulfillment" &&
        (o.fulfillmentStatus === "entregado" ||
          o.fulfillmentStatus === "cancelado")
      ) {
        return false;
      }

      if (!q) return true;
      return (
        o.externalReference.toLowerCase().includes(q) ||
        o.customer.name.toLowerCase().includes(q) ||
        o.customer.phone.toLowerCase().includes(q) ||
        o.customer.email.toLowerCase().includes(q) ||
        o.delivery.address.toLowerCase().includes(q) ||
        o.delivery.commune.toLowerCase().includes(q) ||
        (o.mpPaymentId && o.mpPaymentId.toLowerCase().includes(q))
      );
    });
  }, [orders, filter, search]);

  const handleUpdateOrder = async (
    orderId: string,
    patch: { fulfillmentStatus?: FulfillmentStatus; paymentStatus?: "approved" }
  ) => {
    setUpdatingId(orderId);
    try {
      const res = await fetch("/api/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: orderId, ...patch }),
      });
      const data = await res.json();
      if (!res.ok || !data.order) {
        throw new Error(data.error || "No se pudo actualizar el pedido.");
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? (data.order as OrderRecord) : o))
      );
      if (patch.paymentStatus === "approved") {
        await onOrderStockChanged();
      }
      onShowToast("ok", `Pedido ${data.order.externalReference} actualizado`);
    } catch (err) {
      onShowToast(
        "err",
        err instanceof Error ? err.message : "Error actualizando pedido."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sales KPIs */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Ingresos Confirmados",
            value: formatCLP(metrics.revenueCLP),
            sub: "pagos aprobados registrados",
          },
          {
            label: "Pagos Mercado Pago",
            value: metrics.mpPaidCount,
            sub: "ventas pagadas online",
          },
          {
            label: "Pedidos WhatsApp",
            value: metrics.waPendingCount,
            sub: "esperando transferencia/confirmación",
          },
          {
            label: "Por Entregar / Retirar",
            value: metrics.activeFulfillmentCount,
            sub: "pedidos activos en curso",
          },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white rounded-2xl border border-[#2D3510]/12 p-4 shadow-2xs"
          >
            <div className="text-[11px] uppercase tracking-[0.14em] text-[#7A5E48] font-semibold">
              {kpi.label}
            </div>
            <div className="font-serif text-3xl font-semibold text-[#2D3510] mt-1">
              {kpi.value}
            </div>
            <div className="text-xs text-[#5E5247] mt-0.5">{kpi.sub}</div>
          </div>
        ))}
      </section>

      {/* Filters & Refresh */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "todos", label: `Todos (${orders.length})` },
              { id: "approved", label: "Pagados" },
              { id: "pending_fulfillment", label: "Activos por entregar" },
              { id: "whatsapp", label: "WhatsApp" },
              { id: "mercadopago_pending", label: "MP Pendientes" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                filter === f.id
                  ? "bg-[#2D3510] text-[#FCFCE4]"
                  : "bg-white text-[#5E5247] border border-[#2D3510]/12"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-72">
            <Search className="w-4 h-4 text-[#7A5E48] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar cliente, teléfono, PAU-..."
              className="w-full rounded-full border border-[#2D3510]/15 bg-white pl-10 pr-4 py-2 text-sm text-[#2D3510] focus:outline-none focus:border-[#2D3510]"
            />
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={fetchOrders}
            className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#2D3510]/15 px-4 py-2 text-xs font-semibold text-[#2D3510] hover:bg-[#FAF6EF] cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Actualizar
          </button>
        </div>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-[#2D3510]/12 p-12 flex items-center justify-center gap-2 text-sm text-[#5E5247]">
          <Loader2 className="w-5 h-5 animate-spin text-[#2D3510]" />
          Cargando registro de pedidos y ventas...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#2D3510]/12 p-12 text-center space-y-2">
          <ShoppingBag className="w-8 h-8 text-[#9E7B42] mx-auto" />
          <h3 className="font-serif text-2xl text-[#2D3510] font-semibold">
            Aún no hay pedidos que coincidan
          </h3>
          <p className="text-xs sm:text-sm text-[#5E5247] max-w-md mx-auto">
            Cada compra iniciada desde el carrito (por Mercado Pago o WhatsApp)
            quedará registrada automáticamente aquí con nombre, dirección,
            horario, productos y comprobante de pago.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const payMeta = PAYMENT_STATUS_META[order.paymentStatus];
            const fulMeta = ORDER_FULFILLMENT_META[order.fulfillmentStatus];
            const waDigits = buildWhatsappPhoneDigits(order.customer.phone);

            return (
              <article
                key={order.id}
                className="bg-white rounded-3xl border border-[#2D3510]/12 p-5 sm:p-6 shadow-2xs space-y-4"
              >
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#2D3510]/10">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[#2D3510]">
                        {order.externalReference}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${payMeta.bg} ${payMeta.text}`}
                      >
                        {payMeta.label}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${fulMeta.bg} ${fulMeta.text}`}
                      >
                        {fulMeta.label}
                      </span>
                      <span className="rounded-full bg-[#FAF6EF] border border-[#2D3510]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#5E5247]">
                        {order.paymentChannel === "mercadopago"
                          ? "Mercado Pago"
                          : "WhatsApp"}
                      </span>
                    </div>
                    <div className="text-xs text-[#6F6255]">
                      Pedido realizado: <strong>{formatDateCL(order.createdAt)}</strong>
                      {order.mpPaidAt && (
                        <>
                          {" "}
                          · Pagado el:{" "}
                          <strong className="text-[#1F350B]">
                            {formatDateCL(order.mpPaidAt)}
                          </strong>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="text-left sm:text-right">
                    <div className="text-2xl font-bold text-[#2D3510]">
                      {formatCLP(order.total)}
                    </div>
                    {order.promoDiscount > 0 && (
                      <div className="text-[11px] text-[#7A5E48]">
                        Incluye desc. -{formatCLP(order.promoDiscount)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Buyer + Delivery + Payment Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  {/* Customer Details */}
                  <div className="rounded-2xl bg-[#FAF6EF] p-3.5 space-y-1.5">
                    <div className="text-[10px] uppercase tracking-wider font-semibold text-[#7A5E48]">
                      Comprador
                    </div>
                    <div className="flex items-center gap-1.5 font-semibold text-[#2D3510] text-sm">
                      <User className="w-3.5 h-3.5 text-[#9E7B42]" />
                      {order.customer.name}
                    </div>
                    <div className="flex items-center gap-1.5 text-[#3D251E]">
                      <Phone className="w-3.5 h-3.5 text-[#9E7B42]" />
                      <span>{order.customer.phone}</span>
                    </div>
                    {order.customer.email && (
                      <div className="flex items-center gap-1.5 text-[#3D251E] break-all">
                        <Mail className="w-3.5 h-3.5 text-[#9E7B42] shrink-0" />
                        <span>{order.customer.email}</span>
                      </div>
                    )}
                    {waDigits.length >= 8 && (
                      <a
                        href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
                          `¡Hola ${order.customer.name}! Te escribimos desde Paumonté sobre tu pedido ${order.externalReference} ✨`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#2D3510] text-[#FCFCE4] px-3 py-1.5 text-[11px] font-medium hover:bg-[#3D3A13]"
                      >
                        <MessageCircle className="w-3 h-3 text-[#E1BFA6]" />
                        Escribir por WhatsApp
                      </a>
                    )}
                  </div>

                  {/* Delivery & Schedule */}
                  <div className="rounded-2xl bg-[#FAF6EF] p-3.5 space-y-1.5">
                    <div className="text-[10px] uppercase tracking-wider font-semibold text-[#7A5E48]">
                      Entrega y Horario
                    </div>
                    <div className="font-semibold text-[#2D3510]">
                      {order.delivery.label}
                    </div>
                    <div className="flex items-start gap-1.5 text-[#3D251E]">
                      <MapPin className="w-3.5 h-3.5 text-[#9E7B42] shrink-0 mt-0.5" />
                      <span>
                        {order.delivery.address}
                        {order.delivery.commune
                          ? ` (${order.delivery.commune})`
                          : ""}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[#3D251E]">
                      <CalendarClock className="w-3.5 h-3.5 text-[#9E7B42] shrink-0" />
                      <span>
                        <strong>Horario:</strong> {order.delivery.preferredSchedule}
                      </span>
                    </div>
                    {order.delivery.notes && (
                      <div className="text-[11px] italic text-[#5E5247] pt-1 border-t border-[#2D3510]/10">
                        Nota: “{order.delivery.notes}”
                      </div>
                    )}
                  </div>

                  {/* Payment & Products Summary */}
                  <div className="rounded-2xl bg-[#FAF6EF] p-3.5 space-y-1.5">
                    <div className="text-[10px] uppercase tracking-wider font-semibold text-[#7A5E48]">
                      Pago y Comprobante
                    </div>
                    {order.paymentChannel === "mercadopago" ? (
                      <>
                        <div className="flex items-center gap-1.5 text-[#2D3510] font-semibold">
                          <CreditCard className="w-3.5 h-3.5 text-[#009EE3]" />
                          ID Pago MP: {order.mpPaymentId || "Esperando pago"}
                        </div>
                        {order.mpPaymentMethod && (
                          <div className="text-[#3D251E] uppercase">
                            Medio: {order.mpPaymentMethod}
                          </div>
                        )}
                        {order.mpTransactionAmount !== undefined && (
                          <div className="text-[#3D251E]">
                            Monto verificado MP:{" "}
                            <strong>{formatCLP(order.mpTransactionAmount)}</strong>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-[#3D251E]">
                        Preferencia: {order.whatsappPaymentPreference || "Transferencia / Efectivo"}
                      </div>
                    )}
                    <div className="text-[11px] text-[#5E5247] pt-1">
                      Stock descontado:{" "}
                      <strong>{order.stockDeducted ? "Sí" : "Pendiente"}</strong>
                    </div>
                  </div>
                </div>

                {/* Items List */}
                {order.items.length > 0 && (
                  <div className="rounded-2xl border border-[#2D3510]/10 p-3.5 space-y-1.5 text-xs">
                    <div className="text-[10px] uppercase tracking-wider font-semibold text-[#7A5E48]">
                      Productos comprados
                    </div>
                    {order.items.map((item, idx) => (
                      <div
                        key={`${order.id}-item-${idx}`}
                        className="flex flex-wrap items-center justify-between gap-2 text-[#2D3510]"
                      >
                        <span>
                          <strong>{item.quantity}×</strong> {item.productName}
                          {(item.scentName || item.finishName) && (
                            <span className="text-[#7A5E48]">
                              {" "}
                              (
                              {[item.scentName, item.finishName]
                                .filter(Boolean)
                                .join(" · ")}
                              )
                            </span>
                          )}
                        </span>
                        <span className="font-semibold">
                          {formatCLP(item.lineTotal)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Management Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#2D3510]/10">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-medium text-[#5E5247] mr-1">
                      Estado entrega:
                    </span>
                    {FULFILLMENT_SEQUENCE.map((st) => {
                      const active = order.fulfillmentStatus === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          disabled={updatingId === order.id}
                          onClick={() =>
                            handleUpdateOrder(order.id, { fulfillmentStatus: st })
                          }
                          className={`px-3 py-1 rounded-full text-[11px] font-medium cursor-pointer transition-colors ${
                            active
                              ? "bg-[#2D3510] text-[#FCFCE4]"
                              : "bg-[#FAF6EF] text-[#5E5247] hover:bg-[#F2E6CD]"
                          }`}
                        >
                          {ORDER_FULFILLMENT_META[st].label}
                        </button>
                      );
                    })}
                  </div>

                  {order.paymentStatus !== "approved" && (
                    <button
                      type="button"
                      disabled={updatingId === order.id}
                      onClick={() =>
                        handleUpdateOrder(order.id, {
                          paymentStatus: "approved",
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#485C34] hover:bg-[#3A4B29] text-[#FCFCE4] px-4 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Confirmar pago recibido y descontar stock
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
