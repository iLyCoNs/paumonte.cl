"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  CreditCard,
  Download,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
  User,
} from "lucide-react";
import { BRAND_CONFIG, formatCLP } from "@/data/catalog";
import { useCatalog } from "@/context/CatalogContext";
import {
  ORDER_FULFILLMENT_META,
  PAYMENT_STATUS_META,
  SCHEDULE_OPTIONS,
  computeElapsedDuration,
  type DeliveryMethod,
  type FulfillmentStatus,
  type OrderRecord,
  type PaymentChannel,
} from "@/lib/orderTypes";
import type { WorkshopMaterial } from "@/lib/workshopTypes";

interface OrdersPanelProps {
  onShowToast: (type: "ok" | "err", text: string) => void;
  onOrderStockChanged: () => Promise<void>;
}

type OrderSubView = "activos" | "entregados" | "contabilidad" | "todos";
type ChannelFilter = "todos" | "mercadopago" | "whatsapp" | "presencial";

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

function escapeCsvCell(val: string | number): string {
  const str = String(val ?? "");
  return `"${str.replace(/"/g, '""')}"`;
}

export function OrdersPanel({
  onShowToast,
  onOrderStockChanged,
}: OrdersPanelProps) {
  const { products, fragrances, finishes, siteConfig } = useCatalog();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [materials, setMaterials] = useState<WorkshopMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [subView, setSubView] = useState<OrderSubView>("activos");
  const [channelFilter, setChannelFilter] = useState<ChannelFilter>("todos");
  const [search, setSearch] = useState("");
  const [, setClockTick] = useState(0);

  // Manual / Presencial Order Modal State
  const [showManualForm, setShowManualForm] = useState(false);
  const [manualSaving, setManualSaving] = useState(false);
  const [manualName, setManualName] = useState("");
  const [manualPhone, setManualPhone] = useState("");
  const [manualProductId, setManualProductId] = useState(
    products[0]?.id ?? ""
  );
  const [manualScentId, setManualScentId] = useState(fragrances[0]?.id ?? "");
  const [manualFinishId, setManualFinishId] = useState(finishes[0]?.id ?? "");
  const [manualQty, setManualQty] = useState(1);
  const [manualTotalOverride, setManualTotalOverride] = useState("");
  const [manualChannel, setManualChannel] =
    useState<PaymentChannel>("presencial");
  const [manualDelivery, setManualDelivery] =
    useState<DeliveryMethod>("retiro");
  const [manualAddress, setManualAddress] = useState("");
  const [manualNotes, setManualNotes] = useState("");
  const [manualDelivered, setManualDelivered] = useState(true);

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    try {
      const [ordersRes, workshopRes] = await Promise.all([
        fetch("/api/orders", { cache: "no-store" }),
        fetch("/api/workshop", { cache: "no-store" }),
      ]);
      if (!ordersRes.ok) {
        throw new Error("No se pudieron cargar los pedidos.");
      }
      const ordersJson = (await ordersRes.json()) as { orders?: OrderRecord[] };
      if (Array.isArray(ordersJson.orders)) {
        setOrders(ordersJson.orders);
      }
      if (workshopRes.ok) {
        const workshopJson = (await workshopRes.json()) as {
          materials?: WorkshopMaterial[];
        };
        if (Array.isArray(workshopJson.materials)) {
          setMaterials(workshopJson.materials);
        }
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
    fetchAllData();
  }, [fetchAllData]);

  // Refresh live elapsed indicators every 60s
  useEffect(() => {
    const id = window.setInterval(() => setClockTick((t) => t + 1), 60000);
    return () => window.clearInterval(id);
  }, []);

  const accounting = useMemo(() => {
    const deliveredOrders = orders.filter(
      (o) => o.fulfillmentStatus === "entregado"
    );
    const activeOrders = orders.filter(
      (o) =>
        o.fulfillmentStatus !== "entregado" &&
        o.fulfillmentStatus !== "cancelado"
    );
    const paidOrders = orders.filter(
      (o) =>
        o.paymentStatus === "approved" || o.fulfillmentStatus === "entregado"
    );

    const totalRevenueCLP = paidOrders.reduce((acc, o) => acc + o.total, 0);
    const deliveredRevenueCLP = deliveredOrders.reduce(
      (acc, o) => acc + o.total,
      0
    );
    const discountsGivenCLP = paidOrders.reduce(
      (acc, o) => acc + (o.promoDiscount || 0),
      0
    );

    const supplyExpensesCLP = materials
      .filter(
        (m) =>
          (m.purchaseStatus === "comprado" || m.purchaseStatus === "en_stock") &&
          m.totalPurchaseCost > 0
      )
      .reduce((acc, m) => acc + m.totalPurchaseCost, 0);

    const byChannel = {
      mercadopago: paidOrders
        .filter((o) => o.paymentChannel === "mercadopago")
        .reduce((acc, o) => acc + o.total, 0),
      whatsapp: paidOrders
        .filter((o) => o.paymentChannel === "whatsapp")
        .reduce((acc, o) => acc + o.total, 0),
      presencial: paidOrders
        .filter((o) => o.paymentChannel === "presencial")
        .reduce((acc, o) => acc + o.total, 0),
    };

    // Units sold & delivered per product
    const productStatsMap = new Map<
      string,
      {
        productId: string;
        productName: string;
        deliveredUnits: number;
        activeUnits: number;
        revenueCLP: number;
      }
    >();

    for (const order of orders) {
      if (order.fulfillmentStatus === "cancelado") continue;
      const isDelivered = order.fulfillmentStatus === "entregado";
      for (const item of order.items) {
        const prev = productStatsMap.get(item.productId) ?? {
          productId: item.productId,
          productName: item.productName,
          deliveredUnits: 0,
          activeUnits: 0,
          revenueCLP: 0,
        };
        if (isDelivered) {
          prev.deliveredUnits += item.quantity;
        } else {
          prev.activeUnits += item.quantity;
        }
        if (order.paymentStatus === "approved" || isDelivered) {
          prev.revenueCLP += item.lineTotal;
        }
        productStatsMap.set(item.productId, prev);
      }
    }

    return {
      activeCount: activeOrders.length,
      deliveredCount: deliveredOrders.length,
      totalRevenueCLP,
      deliveredRevenueCLP,
      discountsGivenCLP,
      supplyExpensesCLP,
      estimatedNetCLP: totalRevenueCLP - supplyExpensesCLP,
      byChannel,
      productRows: Array.from(productStatsMap.values()).sort(
        (a, b) => b.deliveredUnits - a.deliveredUnits
      ),
    };
  }, [orders, materials]);

  const visibleOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = orders.filter((o) => {
      if (
        subView === "activos" &&
        (o.fulfillmentStatus === "entregado" ||
          o.fulfillmentStatus === "cancelado")
      ) {
        return false;
      }
      if (subView === "entregados" && o.fulfillmentStatus !== "entregado") {
        return false;
      }
      if (channelFilter !== "todos" && o.paymentChannel !== channelFilter) {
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
        o.items.some((i) => i.productName.toLowerCase().includes(q)) ||
        (o.mpPaymentId && o.mpPaymentId.toLowerCase().includes(q))
      );
    });

    if (subView === "entregados") {
      return [...filtered].sort(
        (a, b) =>
          Date.parse(b.deliveredAt || b.updatedAt) -
          Date.parse(a.deliveredAt || a.updatedAt)
      );
    }
    return filtered;
  }, [orders, subView, channelFilter, search]);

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
      if (
        patch.paymentStatus === "approved" ||
        patch.fulfillmentStatus === "entregado"
      ) {
        await onOrderStockChanged();
      }
      onShowToast(
        "ok",
        patch.fulfillmentStatus === "entregado"
          ? `Pedido ${data.order.externalReference} registrado como Entregado`
          : `Pedido ${data.order.externalReference} actualizado`
      );
    } catch (err) {
      onShowToast(
        "err",
        err instanceof Error ? err.message : "Error actualizando pedido."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteOrder = async (order: OrderRecord) => {
    if (
      !window.confirm(
        `¿Eliminar el registro ${order.externalReference} de ${order.customer.name}?`
      )
    ) {
      return;
    }
    setUpdatingId(order.id);
    try {
      const res = await fetch(
        `/api/orders?id=${encodeURIComponent(order.id)}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("No se pudo eliminar.");
      setOrders((prev) => prev.filter((o) => o.id !== order.id));
      onShowToast("ok", `Pedido ${order.externalReference} eliminado`);
    } catch {
      onShowToast("err", "No se pudo eliminar el pedido.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCreateManualOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setManualSaving(true);
    try {
      const selectedProduct = products.find((p) => p.id === manualProductId);
      if (!selectedProduct) {
        throw new Error("Selecciona un producto válido.");
      }
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "manual",
          customerName: manualName,
          customerPhone: manualPhone,
          deliveryMethod: manualDelivery,
          address: manualAddress,
          notes: manualNotes,
          preferredSchedule: SCHEDULE_OPTIONS[0],
          paymentChannel: manualChannel,
          markApproved: true,
          markDelivered: manualDelivered,
          totalOverride: manualTotalOverride
            ? Number(manualTotalOverride)
            : undefined,
          items: [
            {
              productId: selectedProduct.id,
              quantity: manualQty,
              scentId: selectedProduct.requiresScentSelection
                ? manualScentId
                : undefined,
              finishId: selectedProduct.requiresFinishSelection
                ? manualFinishId
                : undefined,
            },
          ],
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.order) {
        throw new Error(data.error || "Error registrando venta.");
      }
      setOrders((prev) => [data.order as OrderRecord, ...prev]);
      await onOrderStockChanged();
      setManualName("");
      setManualPhone("");
      setManualAddress("");
      setManualNotes("");
      setManualQty(1);
      setManualTotalOverride("");
      setShowManualForm(false);
      onShowToast(
        "ok",
        `Venta ${data.order.externalReference} registrada y stock actualizado`
      );
    } catch (err) {
      onShowToast(
        "err",
        err instanceof Error ? err.message : "No se pudo registrar."
      );
    } finally {
      setManualSaving(false);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      "Codigo",
      "Fecha Pedido",
      "Fecha Entrega",
      "Tiempo Transcurrido",
      "Canal",
      "Estado Pago",
      "Estado Entrega",
      "Cliente",
      "Telefono",
      "Email",
      "Entrega",
      "Direccion",
      "Comuna",
      "Horario Preferido",
      "Productos",
      "Descuento CLP",
      "Total CLP",
      "ID Mercado Pago",
    ];
    const rows = orders.map((o) => {
      const elapsed = computeElapsedDuration(
        o.createdAt,
        o.fulfillmentStatus === "entregado" ? o.deliveredAt : undefined
      );
      const productsSummary = o.items
        .map(
          (i) =>
            `${i.quantity}x ${i.productName}${
              i.scentName ? ` (${i.scentName})` : ""
            }`
        )
        .join(" | ");
      return [
        o.externalReference,
        formatDateCL(o.createdAt),
        o.deliveredAt ? formatDateCL(o.deliveredAt) : "",
        elapsed.label,
        o.paymentChannel,
        PAYMENT_STATUS_META[o.paymentStatus].label,
        ORDER_FULFILLMENT_META[o.fulfillmentStatus].label,
        o.customer.name,
        o.customer.phone,
        o.customer.email,
        o.delivery.label,
        o.delivery.address,
        o.delivery.commune,
        o.delivery.preferredSchedule,
        productsSummary,
        o.promoDiscount,
        o.total,
        o.mpPaymentId || "",
      ]
        .map(escapeCsvCell)
        .join(",");
    });
    const csv = `\uFEFF${[headers.map(escapeCsvCell).join(","), ...rows].join(
      "\n"
    )}`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `paumonte-ventas-contabilidad-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const selectedManualProduct = products.find((p) => p.id === manualProductId);

  return (
    <div className="space-y-6">
      {/* KPIs de Ventas, Entregas y Contabilidad */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Activos por Entregar",
            value: accounting.activeCount,
            sub: "pedidos en curso",
          },
          {
            label: "Pedidos Entregados",
            value: accounting.deliveredCount,
            sub: `${formatCLP(accounting.deliveredRevenueCLP)} entregados`,
          },
          {
            label: "Ventas Totales Pagadas",
            value: formatCLP(accounting.totalRevenueCLP),
            sub: "Mercado Pago, WhatsApp y presencial",
          },
          {
            label: "Balance Neto Estimado",
            value: formatCLP(accounting.estimatedNetCLP),
            sub:
              accounting.supplyExpensesCLP > 0
                ? `Ventas menos ${formatCLP(accounting.supplyExpensesCLP)} en insumos`
                : "Registra gastos en Materiales y Compras",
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

      {/* Sub-Navigation: Activos / Entregados / Contabilidad / Todos + Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white rounded-2xl border border-[#2D3510]/12 p-3.5">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              {
                id: "activos",
                label: `Activos (${accounting.activeCount})`,
                icon: Clock,
              },
              {
                id: "entregados",
                label: `Entregados (${accounting.deliveredCount})`,
                icon: PackageCheck,
              },
              {
                id: "contabilidad",
                label: "Contabilidad y Stock",
                icon: TrendingUp,
              },
              {
                id: "todos",
                label: `Todos (${orders.length})`,
                icon: ClipboardCheck,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = subView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubView(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  active
                    ? "bg-[#2D3510] text-[#FCFCE4]"
                    : "bg-[#FAF6EF] text-[#5E5247] hover:bg-[#F2E6CD]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowManualForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#2D3510] text-[#FCFCE4] px-4 py-2 text-xs font-semibold hover:bg-[#3D3A13] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#E1BFA6]" />
            {showManualForm ? "Cerrar registro" : "Registrar Venta Manual"}
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF6EF] border border-[#2D3510]/15 px-3.5 py-2 text-xs font-semibold text-[#2D3510] hover:bg-[#F2E6CD] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar CSV
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={fetchAllData}
            className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#2D3510]/15 px-3.5 py-2 text-xs font-semibold text-[#2D3510] hover:bg-[#FAF6EF] cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Actualizar
          </button>
        </div>
      </div>

      {/* Expandable Manual Sale / In-Person Delivered Order Form */}
      {showManualForm && (
        <form
          onSubmit={handleCreateManualOrder}
          className="bg-white rounded-3xl border border-[#2D3510]/20 p-5 sm:p-6 space-y-4 shadow-sm"
        >
          <div>
            <h3 className="font-serif text-xl font-semibold text-[#2D3510]">
              Registrar venta directa (Salón, Instagram o Presencial)
            </h3>
            <p className="text-xs text-[#5E5247]">
              Queda guardada en tu contabilidad y descuenta el stock del
              catálogo automáticamente.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#5E5247] mb-1">
                Nombre del comprador *
              </label>
              <input
                type="text"
                required
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                placeholder="Ej. Daniela Pérez"
                className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5E5247] mb-1">
                Teléfono / WhatsApp
              </label>
              <input
                type="text"
                value={manualPhone}
                onChange={(e) => setManualPhone(e.target.value)}
                placeholder="+56 9 ..."
                className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5E5247] mb-1">
                Canal de venta
              </label>
              <select
                value={manualChannel}
                onChange={(e) =>
                  setManualChannel(e.target.value as PaymentChannel)
                }
                className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
              >
                <option value="presencial">Presencial / Salón / Feria</option>
                <option value="whatsapp">WhatsApp / Instagram DM</option>
                <option value="mercadopago">Link Mercado Pago</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5E5247] mb-1">
                Modalidad entrega
              </label>
              <select
                value={manualDelivery}
                onChange={(e) =>
                  setManualDelivery(e.target.value as DeliveryMethod)
                }
                className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
              >
                <option value="retiro">Retiro en Salón</option>
                <option value="puerto-montt">Despacho Puerto Montt</option>
                <option value="regiones">Envío a regiones</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="lg:col-span-2">
              <label className="block text-xs font-medium text-[#5E5247] mb-1">
                Producto vendido
              </label>
              <select
                value={manualProductId}
                onChange={(e) => setManualProductId(e.target.value)}
                className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatCLP(p.price)})
                  </option>
                ))}
              </select>
            </div>

            {selectedManualProduct?.requiresScentSelection && (
              <div>
                <label className="block text-xs font-medium text-[#5E5247] mb-1">
                  Aroma
                </label>
                <select
                  value={manualScentId}
                  onChange={(e) => setManualScentId(e.target.value)}
                  className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
                >
                  {fragrances.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {selectedManualProduct?.requiresFinishSelection && (
              <div>
                <label className="block text-xs font-medium text-[#5E5247] mb-1">
                  Acabado quemador
                </label>
                <select
                  value={manualFinishId}
                  onChange={(e) => setManualFinishId(e.target.value)}
                  className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
                >
                  {finishes.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#5E5247] mb-1">
                Cantidad
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={manualQty}
                onChange={(e) =>
                  setManualQty(Math.max(1, Number(e.target.value) || 1))
                }
                className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm font-bold text-[#2D3510]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5E5247] mb-1">
                Monto cobrado CLP (opc.)
              </label>
              <input
                type="number"
                min={0}
                value={manualTotalOverride}
                onChange={(e) => setManualTotalOverride(e.target.value)}
                placeholder={
                  selectedManualProduct
                    ? String(selectedManualProduct.price * manualQty)
                    : "Automático"
                }
                className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {manualDelivery !== "retiro" && (
              <input
                type="text"
                value={manualAddress}
                onChange={(e) => setManualAddress(e.target.value)}
                placeholder="Dirección / sector"
                className="rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
              />
            )}
            <input
              type="text"
              value={manualNotes}
              onChange={(e) => setManualNotes(e.target.value)}
              placeholder="Notas adicionales (ej. promo aplicada, regalo)"
              className="rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#2D3510] cursor-pointer">
              <input
                type="checkbox"
                checked={manualDelivered}
                onChange={(e) => setManualDelivered(e.target.checked)}
                className="accent-[#2D3510] w-4 h-4"
              />
              Marcar inmediatamente como Entregado
            </label>

            <button
              type="submit"
              disabled={manualSaving}
              className="rounded-full bg-[#2D3510] text-[#FCFCE4] px-6 py-2.5 text-xs font-semibold hover:bg-[#3D3A13] cursor-pointer"
            >
              {manualSaving ? "Guardando..." : "Guardar venta y descontar stock"}
            </button>
          </div>
        </form>
      )}

      {/* SUB-VIEW: Contabilidad y Stock por Producto */}
      {subView === "contabilidad" ? (
        <div className="space-y-6">
          {/* Financial Breakdown Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl border border-[#2D3510]/12 p-5 sm:p-6 space-y-4">
              <h3 className="font-serif text-2xl font-semibold text-[#2D3510]">
                Resumen Contable General
              </h3>
              <dl className="divide-y divide-[#2D3510]/10 text-sm">
                <div className="py-2.5 flex justify-between">
                  <dt className="text-[#5E5247]">Ingresos por Mercado Pago</dt>
                  <dd className="font-semibold text-[#2D3510]">
                    {formatCLP(accounting.byChannel.mercadopago)}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between">
                  <dt className="text-[#5E5247]">Ingresos por WhatsApp</dt>
                  <dd className="font-semibold text-[#2D3510]">
                    {formatCLP(accounting.byChannel.whatsapp)}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between">
                  <dt className="text-[#5E5247]">
                    Ingresos Presenciales / Manuales
                  </dt>
                  <dd className="font-semibold text-[#2D3510]">
                    {formatCLP(accounting.byChannel.presencial)}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between">
                  <dt className="text-[#7A5E48]">
                    Descuentos / Promos Dúo aplicadas
                  </dt>
                  <dd className="font-medium text-[#7A5E48]">
                    -{formatCLP(accounting.discountsGivenCLP)}
                  </dd>
                </div>
                <div className="py-2.5 flex justify-between">
                  <dt className="text-[#9C3321]">
                    Gasto en Insumos Comprados (Taller)
                  </dt>
                  <dd className="font-semibold text-[#9C3321]">
                    -{formatCLP(accounting.supplyExpensesCLP)}
                  </dd>
                </div>
                <div className="pt-3 flex justify-between text-base font-bold text-[#2D3510]">
                  <dt>Balance Neto (Ventas - Insumos)</dt>
                  <dd>{formatCLP(accounting.estimatedNetCLP)}</dd>
                </div>
              </dl>
            </div>

            <div className="bg-white rounded-3xl border border-[#2D3510]/12 p-5 sm:p-6 space-y-4">
              <h3 className="font-serif text-2xl font-semibold text-[#2D3510]">
                Rotación por Producto e Inventario
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#2D3510]/15 text-[11px] uppercase tracking-wider text-[#7A5E48]">
                      <th className="py-2 pr-3">Producto</th>
                      <th className="py-2 pr-3 text-center">Entregados</th>
                      <th className="py-2 pr-3 text-center">En curso</th>
                      <th className="py-2 pr-3 text-center">Stock actual</th>
                      <th className="py-2 text-right">Facturado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2D3510]/10">
                    {products.map((prod) => {
                      const stat = accounting.productRows.find(
                        (r) => r.productId === prod.id
                      );
                      return (
                        <tr key={prod.id}>
                          <td className="py-2.5 pr-3 font-semibold text-[#2D3510]">
                            {prod.name}
                          </td>
                          <td className="py-2.5 pr-3 text-center font-bold text-[#1F350B]">
                            {stat?.deliveredUnits ?? 0}
                          </td>
                          <td className="py-2.5 pr-3 text-center text-[#8A4D10]">
                            {stat?.activeUnits ?? 0}
                          </td>
                          <td className="py-2.5 pr-3 text-center">
                            {prod.stock === null ? (
                              <span className="text-[11px] text-[#7A5E48]">
                                Ilimitado
                              </span>
                            ) : (
                              <span
                                className={`font-semibold ${
                                  prod.stock <= 5
                                    ? "text-[#9C3321]"
                                    : "text-[#2D3510]"
                                }`}
                              >
                                {prod.stock} uds
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 text-right font-semibold text-[#2D3510]">
                            {formatCLP(stat?.revenueCLP ?? 0)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Filter by channel + search */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "todos", label: "Todos los canales" },
                  { id: "mercadopago", label: "Mercado Pago" },
                  { id: "whatsapp", label: "WhatsApp" },
                  { id: "presencial", label: "Presencial / Manual" },
                ] as const
              ).map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => setChannelFilter(ch.id)}
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer ${
                    channelFilter === ch.id
                      ? "bg-[#E1BFA6] text-[#2D3510]"
                      : "bg-white border border-[#2D3510]/12 text-[#5E5247]"
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-[#7A5E48] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar cliente, producto, PAU-..."
                className="w-full rounded-full border border-[#2D3510]/15 bg-white pl-10 pr-4 py-2 text-sm text-[#2D3510] focus:outline-none focus:border-[#2D3510]"
              />
            </div>
          </div>

          {/* Orders List */}
          {loading ? (
            <div className="bg-white rounded-3xl border border-[#2D3510]/12 p-12 flex items-center justify-center gap-2 text-sm text-[#5E5247]">
              <Loader2 className="w-5 h-5 animate-spin text-[#2D3510]" />
              Cargando pedidos y registros de entrega...
            </div>
          ) : visibleOrders.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#2D3510]/12 p-12 text-center space-y-2">
              <ShoppingBag className="w-8 h-8 text-[#9E7B42] mx-auto" />
              <h3 className="font-serif text-2xl text-[#2D3510] font-semibold">
                {subView === "entregados"
                  ? "Aún no tienes entregas registradas en esta vista"
                  : "No hay pedidos que coincidan"}
              </h3>
              <p className="text-xs sm:text-sm text-[#5E5247] max-w-md mx-auto">
                Cuando marques un pedido como{" "}
                <strong>Entregado</strong> o registres una venta manual,
                aparecerá catalogado con el tiempo exacto de entrega y su impacto
                en contabilidad y stock.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {visibleOrders.map((order) => {
                const payMeta = PAYMENT_STATUS_META[order.paymentStatus];
                const fulMeta = ORDER_FULFILLMENT_META[order.fulfillmentStatus];
                const waDigits = buildWhatsappPhoneDigits(order.customer.phone);
                const isDelivered = order.fulfillmentStatus === "entregado";
                const elapsed = computeElapsedDuration(
                  order.createdAt,
                  isDelivered ? order.deliveredAt : undefined
                );

                const elapsedBadgeStyle = isDelivered
                  ? "bg-[#485C34]/15 text-[#1F350B] border-[#485C34]/30"
                  : elapsed.urgency === "urgent"
                    ? "bg-[#E1725D]/20 text-[#9C3321] border-[#E1725D]/40"
                    : elapsed.urgency === "warning"
                      ? "bg-[#E29242]/20 text-[#8A4D10] border-[#E29242]/40"
                      : "bg-[#3182A1]/15 text-[#1E5C75] border-[#3182A1]/30";

                return (
                  <article
                    key={order.id}
                    className={`bg-white rounded-3xl border p-5 sm:p-6 shadow-2xs space-y-4 ${
                      isDelivered
                        ? "border-[#485C34]/25"
                        : "border-[#2D3510]/12"
                    }`}
                  >
                    {/* Header Row */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#2D3510]/10">
                      <div className="space-y-1.5">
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
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${elapsedBadgeStyle}`}
                          >
                            <Clock className="w-3 h-3" />
                            {isDelivered
                              ? `Entregado en ${elapsed.label}`
                              : `Transcurrido: ${elapsed.label}`}
                          </span>
                          <span className="rounded-full bg-[#FAF6EF] border border-[#2D3510]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#5E5247] capitalize">
                            {order.paymentChannel === "mercadopago"
                              ? "Mercado Pago"
                              : order.paymentChannel === "presencial"
                                ? "Presencial / Directo"
                                : "WhatsApp"}
                          </span>
                        </div>
                        <div className="text-xs text-[#6F6255] flex flex-wrap gap-x-4 gap-y-1">
                          <span>
                            Pedido:{" "}
                            <strong>{formatDateCL(order.createdAt)}</strong>
                          </span>
                          {order.mpPaidAt && (
                            <span>
                              Pagado:{" "}
                              <strong className="text-[#1F350B]">
                                {formatDateCL(order.mpPaidAt)}
                              </strong>
                            </span>
                          )}
                          {order.deliveredAt && (
                            <span>
                              Entregado:{" "}
                              <strong className="text-[#162908]">
                                {formatDateCL(order.deliveredAt)}
                              </strong>
                            </span>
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
                          <div className="pt-2 flex flex-wrap gap-1.5">
                            <a
                              href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
                                `¡Hola ${order.customer.name}! Te escribimos desde Paumonté sobre tu pedido ${order.externalReference} ✨`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#2D3510] text-[#FCFCE4] px-3 py-1.5 text-[11px] font-medium hover:bg-[#3D3A13]"
                            >
                              <MessageCircle className="w-3 h-3 text-[#E1BFA6]" />
                              WhatsApp
                            </a>

                            {isDelivered && (
                              <>
                                <a
                                  href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
                                    siteConfig.googleReviewUrl
                                      ? `¡Hola ${order.customer.name}! Esperamos que estés disfrutando tus aromas Paumonté (pedido ${order.externalReference}) 🌿✨ ¿Nos ayudarías muchísimo dejando tu reseña con estrellas aquí? ${siteConfig.googleReviewUrl} ¡Muchas gracias por apoyar este emprendimiento del sur!`
                                      : `¡Hola ${order.customer.name}! Esperamos que estés disfrutando tus aromas Paumonté (pedido ${order.externalReference}) 🌿✨ ¿Qué aroma te gustó más? Si quieres etiquetarnos o contarnos qué tal te pareció en ${BRAND_CONFIG.instagramHandle}, ¡nos ayudas un montón!`
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title={
                                    siteConfig.googleReviewUrl
                                      ? "Enviar enlace directo de reseña Google Maps"
                                      : "Configura tu link de Google Maps en Portada y Precios para incluirlo aquí"
                                  }
                                  className="inline-flex items-center gap-1 rounded-full bg-[#F2E6CD] border border-[#9E7B42]/40 text-[#2D3510] px-3 py-1.5 text-[11px] font-semibold hover:bg-[#E1BFA6]"
                                >
                                  <Star className="w-3 h-3 text-[#C16F23]" />
                                  Pedir Reseña
                                </a>

                                <a
                                  href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
                                    `¡Hola ${order.customer.name}! Aquí Paumonté ✨ Queríamos contarte que ya tenemos stock renovado y sigue activa nuestra promo 2 Pouches 100 g × ${formatCLP(
                                      siteConfig.duoPromoPrice
                                    )} para renovar tus aromas: https://www.paumonte.cl/#duo-promo 🌿`
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-full bg-[#485C34]/15 border border-[#485C34]/35 text-[#1F350B] px-3 py-1.5 text-[11px] font-semibold hover:bg-[#485C34]/25"
                                >
                                  <Sparkles className="w-3 h-3 text-[#485C34]" />
                                  Recompra 2×{formatCLP(siteConfig.duoPromoPrice)}
                                </a>
                              </>
                            )}
                          </div>
                        )}
                      </div>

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
                            <strong>Horario:</strong>{" "}
                            {order.delivery.preferredSchedule}
                          </span>
                        </div>
                        {order.delivery.notes && (
                          <div className="text-[11px] italic text-[#5E5247] pt-1 border-t border-[#2D3510]/10">
                            Nota: “{order.delivery.notes}”
                          </div>
                        )}
                      </div>

                      <div className="rounded-2xl bg-[#FAF6EF] p-3.5 space-y-1.5">
                        <div className="text-[10px] uppercase tracking-wider font-semibold text-[#7A5E48]">
                          Pago e Inventario
                        </div>
                        {order.paymentChannel === "mercadopago" ? (
                          <>
                            <div className="flex items-center gap-1.5 text-[#2D3510] font-semibold">
                              <CreditCard className="w-3.5 h-3.5 text-[#009EE3]" />
                              ID Pago MP: {order.mpPaymentId || "Esperando"}
                            </div>
                            {order.mpPaymentMethod && (
                              <div className="text-[#3D251E] uppercase">
                                Medio: {order.mpPaymentMethod}
                              </div>
                            )}
                            {order.mpTransactionAmount !== undefined && (
                              <div className="text-[#3D251E]">
                                Monto verificado MP:{" "}
                                <strong>
                                  {formatCLP(order.mpTransactionAmount)}
                                </strong>
                              </div>
                            )}
                          </>
                        ) : (
                          <div className="text-[#3D251E]">
                            Canal:{" "}
                            {order.whatsappPaymentPreference ||
                              (order.paymentChannel === "presencial"
                                ? "Pago presencial / directo"
                                : "Transferencia / Efectivo")}
                          </div>
                        )}
                        <div className="text-[11px] text-[#5E5247] pt-1">
                          Stock descontado de tienda:{" "}
                          <strong
                            className={
                              order.stockDeducted
                                ? "text-[#1F350B]"
                                : "text-[#8A4D10]"
                            }
                          >
                            {order.stockDeducted ? "Sí (Descontado)" : "No aún"}
                          </strong>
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
                              <strong>{item.quantity}×</strong>{" "}
                              {item.productName}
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
                                handleUpdateOrder(order.id, {
                                  fulfillmentStatus: st,
                                })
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

                      <div className="flex flex-wrap items-center gap-2">
                        {!isDelivered &&
                          order.fulfillmentStatus !== "cancelado" && (
                            <button
                              type="button"
                              disabled={updatingId === order.id}
                              onClick={() =>
                                handleUpdateOrder(order.id, {
                                  fulfillmentStatus: "entregado",
                                  paymentStatus: "approved",
                                })
                              }
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#2D3510] hover:bg-[#3D3A13] text-[#FCFCE4] px-4 py-1.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                            >
                              <PackageCheck className="w-3.5 h-3.5 text-[#E1BFA6]" />
                              Registrar como Entregado
                            </button>
                          )}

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
                            Confirmar pago
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={updatingId === order.id}
                          onClick={() => handleDeleteOrder(order)}
                          title="Eliminar registro"
                          className="p-2 rounded-full text-[#8D7D6E] hover:text-[#9C3321] hover:bg-[#E1725D]/15 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
