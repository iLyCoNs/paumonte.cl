"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Download,
  Factory,
  Loader2,
  Minus,
  PackagePlus,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { formatCLP, type Product } from "@/data/catalog";
import { useCatalog } from "@/context/CatalogContext";
import type { OrderRecord } from "@/lib/orderTypes";
import {
  MATERIAL_CATEGORIES,
  MATERIAL_STATUS_META,
  MATERIAL_UNITS,
  type MaterialCategory,
  type MaterialPurchaseStatus,
  type WorkshopMaterial,
} from "@/lib/workshopTypes";

interface InventoryMaterialsPanelProps {
  onShowToast: (type: "ok" | "err", text: string) => void;
  onReplenishProduct: (product: Product, addUnits: number) => Promise<void>;
}

type MaterialFilter = "todos" | MaterialPurchaseStatus | "alerta_stock";

function formatDateCL(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("es-CL", {
    dateStyle: "medium",
    timeZone: "America/Santiago",
  }).format(d);
}

export function InventoryMaterialsPanel({
  onShowToast,
  onReplenishProduct,
}: InventoryMaterialsPanelProps) {
  const { products } = useCatalog();
  const [materials, setMaterials] = useState<WorkshopMaterial[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [filter, setFilter] = useState<MaterialFilter>("todos");
  const [categoryFilter, setCategoryFilter] = useState<string>("Todas");
  const [search, setSearch] = useState("");
  const [copiedShoppingList, setCopiedShoppingList] = useState(false);

  // Custom replenishment input per product
  const [customAddByProduct, setCustomAddByProduct] = useState<
    Record<string, string>
  >({});

  // Add new material form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] =
    useState<MaterialCategory>("Ceras y Aditivos");
  const [newStatus, setNewStatus] =
    useState<MaterialPurchaseStatus>("por_comprar");
  const [newCurrentQty, setNewCurrentQty] = useState("0");
  const [newMinQty, setNewMinQty] = useState("2");
  const [newQtyToBuy, setNewQtyToBuy] = useState("1");
  const [newUnit, setNewUnit] = useState<string>("unidades");
  const [newCost, setNewCost] = useState("0");
  const [newSupplier, setNewSupplier] = useState("");
  const [newNotes, setNewNotes] = useState("");

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<WorkshopMaterial | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [wRes, oRes] = await Promise.all([
        fetch("/api/workshop", { cache: "no-store" }),
        fetch("/api/orders", { cache: "no-store" }),
      ]);
      if (!wRes.ok) throw new Error("Error cargando materiales.");
      const wJson = (await wRes.json()) as { materials?: WorkshopMaterial[] };
      if (Array.isArray(wJson.materials)) {
        setMaterials(wJson.materials);
      }
      if (oRes.ok) {
        const oJson = (await oRes.json()) as { orders?: OrderRecord[] };
        if (Array.isArray(oJson.orders)) setOrders(oJson.orders);
      }
    } catch (err) {
      onShowToast(
        "err",
        err instanceof Error ? err.message : "No se pudieron cargar insumos."
      );
    } finally {
      setLoading(false);
    }
  }, [onShowToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const persistMaterials = async (
    nextList: WorkshopMaterial[],
    msg = "Inventario de insumos guardado"
  ) => {
    setSaving(true);
    try {
      const res = await fetch("/api/workshop", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ materials: nextList }),
      });
      const data = await res.json();
      if (!res.ok || !data.state) {
        throw new Error(data.error || "No se pudo guardar.");
      }
      setMaterials(data.state.materials);
      onShowToast("ok", msg);
    } catch (err) {
      onShowToast(
        "err",
        err instanceof Error ? err.message : "Error al guardar."
      );
    } finally {
      setSaving(false);
    }
  };

  const soldByProductMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const o of orders) {
      if (o.fulfillmentStatus === "cancelado") continue;
      for (const item of o.items) {
        map.set(item.productId, (map.get(item.productId) ?? 0) + item.quantity);
      }
    }
    return map;
  }, [orders]);

  const metrics = useMemo(() => {
    const productsLowStock = products.filter(
      (p) =>
        p.status === "agotado" ||
        p.status === "ultimas_unidades" ||
        (p.stock !== null && p.stock <= 5)
    ).length;

    const toBuyItems = materials.filter(
      (m) => m.purchaseStatus === "por_comprar" || m.purchaseStatus === "agotado"
    );
    const boughtItems = materials.filter(
      (m) => m.purchaseStatus === "comprado"
    );
    const estimatedToBuyCost = toBuyItems.reduce(
      (sum, m) => sum + (m.totalPurchaseCost || 0),
      0
    );
    const totalInvestedCost = materials
      .filter(
        (m) =>
          (m.purchaseStatus === "comprado" || m.purchaseStatus === "en_stock") &&
          m.totalPurchaseCost > 0
      )
      .reduce((sum, m) => sum + m.totalPurchaseCost, 0);

    return {
      productsLowStock,
      toBuyCount: toBuyItems.length,
      boughtCount: boughtItems.length,
      estimatedToBuyCost,
      totalInvestedCost,
    };
  }, [materials, products]);

  const filteredMaterials = useMemo(() => {
    const q = search.trim().toLowerCase();
    return materials.filter((m) => {
      if (filter === "alerta_stock") {
        if (m.currentQty > m.minQty && m.purchaseStatus !== "agotado") {
          return false;
        }
      } else if (filter !== "todos" && m.purchaseStatus !== filter) {
        return false;
      }

      if (categoryFilter !== "Todas" && m.category !== categoryFilter) {
        return false;
      }
      if (q) {
        const hay = `${m.name} ${m.category} ${m.supplier} ${m.notes}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [materials, filter, categoryFilter, search]);

  const handleAddMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newName.trim();
    if (!cleanName) return;

    const slug = cleanName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const now = new Date().toISOString();
    const created: WorkshopMaterial = {
      id: `${slug || "insumo"}-${Date.now().toString(36)}`,
      name: cleanName,
      category: newCategory,
      purchaseStatus: newStatus,
      currentQty: Math.max(0, Number(newCurrentQty) || 0),
      minQty: Math.max(0, Number(newMinQty) || 0),
      qtyToBuy: Math.max(0, Number(newQtyToBuy) || 1),
      unit: newUnit.trim() || "unidades",
      totalPurchaseCost: Math.max(0, Math.round(Number(newCost) || 0)),
      supplier: newSupplier.trim(),
      notes: newNotes.trim(),
      lastPurchasedAt: newStatus === "comprado" ? now : undefined,
      updatedAt: now,
    };

    await persistMaterials(
      [created, ...materials],
      `"${created.name}" agregado a tu lista`
    );
    setNewName("");
    setNewSupplier("");
    setNewNotes("");
    setNewCost("0");
    setShowAddForm(false);
  };

  const handleStatusChange = async (
    mat: WorkshopMaterial,
    nextStatus: MaterialPurchaseStatus
  ) => {
    const now = new Date().toISOString();
    const nextList = materials.map((m) =>
      m.id === mat.id
        ? {
            ...m,
            purchaseStatus: nextStatus,
            lastPurchasedAt:
              nextStatus === "comprado" ? now : m.lastPurchasedAt,
            updatedAt: now,
          }
        : m
    );
    await persistMaterials(
      nextList,
      `"${mat.name}" → ${MATERIAL_STATUS_META[nextStatus].label}`
    );
  };

  const handleReceiveIntoWorkshopStock = async (mat: WorkshopMaterial) => {
    const now = new Date().toISOString();
    const addAmt = Math.max(0, mat.qtyToBuy || 0);
    const nextList = materials.map((m) =>
      m.id === mat.id
        ? {
            ...m,
            currentQty: Math.round((m.currentQty + addAmt) * 100) / 100,
            purchaseStatus: "en_stock" as MaterialPurchaseStatus,
            lastPurchasedAt: m.lastPurchasedAt || now,
            updatedAt: now,
          }
        : m
    );
    await persistMaterials(
      nextList,
      `+${addAmt} ${mat.unit} sumados al stock de "${mat.name}"`
    );
  };

  const handleQtyDelta = async (mat: WorkshopMaterial, delta: number) => {
    const nextQty = Math.max(0, Math.round((mat.currentQty + delta) * 100) / 100);
    const autoStatus: MaterialPurchaseStatus =
      nextQty === 0
        ? "agotado"
        : nextQty <= mat.minQty && mat.purchaseStatus === "en_stock"
          ? "por_comprar"
          : mat.purchaseStatus;

    const nextList = materials.map((m) =>
      m.id === mat.id
        ? {
            ...m,
            currentQty: nextQty,
            purchaseStatus: autoStatus,
            updatedAt: new Date().toISOString(),
          }
        : m
    );
    await persistMaterials(nextList, `Stock taller "${mat.name}": ${nextQty} ${mat.unit}`);
  };

  const handleSaveEdit = async () => {
    if (!editDraft || !editDraft.name.trim()) return;
    const nextList = materials.map((m) =>
      m.id === editDraft.id
        ? { ...editDraft, name: editDraft.name.trim(), updatedAt: new Date().toISOString() }
        : m
    );
    await persistMaterials(nextList, `"${editDraft.name.trim()}" actualizado`);
    setEditingId(null);
    setEditDraft(null);
  };

  const handleDeleteMaterial = async (mat: WorkshopMaterial) => {
    if (!window.confirm(`¿Eliminar "${mat.name}" de tus materiales?`)) return;
    const nextList = materials.filter((m) => m.id !== mat.id);
    await persistMaterials(nextList, `"${mat.name}" eliminado`);
  };

  const handleResetDefaults = async () => {
    if (
      !window.confirm(
        "¿Restaurar la lista sugerida inicial de materiales e insumos?"
      )
    ) {
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/workshop", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset" }),
      });
      const data = await res.json();
      if (res.ok && data.state) {
        setMaterials(data.state.materials);
        onShowToast("ok", "Lista de insumos restaurada");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCopyShoppingList = async () => {
    const items = materials.filter(
      (m) => m.purchaseStatus === "por_comprar" || m.purchaseStatus === "agotado"
    );
    const text =
      items.length === 0
        ? "✅ ¡No hay materiales pendientes por comprar en Paumonté!"
        : [
            "🛒 *LISTA DE COMPRAS TALLER — PAUMONTÉ*",
            "",
            ...items.map(
              (m) =>
                `• ${m.name}: comprar ${m.qtyToBuy} ${m.unit}${
                  m.supplier ? ` (${m.supplier})` : ""
                }${m.totalPurchaseCost > 0 ? ` — Est. ${formatCLP(m.totalPurchaseCost)}` : ""}`
            ),
          ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopiedShoppingList(true);
      window.setTimeout(() => setCopiedShoppingList(false), 2200);
      onShowToast("ok", "Lista de compras copiada para tu celular / WhatsApp");
    } catch {
      onShowToast("err", "No se pudo copiar al portapapeles.");
    }
  };

  const handleExportCsv = () => {
    const headers = [
      "Material",
      "Categoria",
      "Estado",
      "Stock Actual",
      "Minimo Alerta",
      "Por Comprar",
      "Unidad",
      "Costo CLP",
      "Proveedor",
      "Notas",
    ];
    const escape = (v: string | number) =>
      `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = materials.map((m) =>
      [
        m.name,
        m.category,
        MATERIAL_STATUS_META[m.purchaseStatus].label,
        m.currentQty,
        m.minQty,
        m.qtyToBuy,
        m.unit,
        m.totalPurchaseCost,
        m.supplier,
        m.notes,
      ]
        .map(escape)
        .join(",")
    );
    const csv = `\uFEFF${[headers.map(escape).join(","), ...rows].join("\n")}`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `paumonte-materiales-taller-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* KPIs */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Productos con Stock Bajo",
            value: metrics.productsLowStock,
            sub: "en tienda con 5 uds o menos",
          },
          {
            label: "Materiales Por Comprar",
            value: metrics.toBuyCount,
            sub:
              metrics.estimatedToBuyCost > 0
                ? `presupuesto est. ${formatCLP(metrics.estimatedToBuyCost)}`
                : "listos para tu próxima compra",
          },
          {
            label: "Compras por Ingresar",
            value: metrics.boughtCount,
            sub: "comprados listos para sumar al taller",
          },
          {
            label: "Inversión en Insumos",
            value: formatCLP(metrics.totalInvestedCost),
            sub: "registrado en Contabilidad",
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

      {/* Section A: Reposición de Fabricación → Stock en Tienda */}
      <section className="bg-white rounded-3xl border border-[#2D3510]/12 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#2D3510] flex items-center gap-2">
              <Factory className="w-5 h-5 text-[#9E7B42]" />
              Reposición de Fabricación → Stock en Tienda
            </h2>
            <p className="text-xs text-[#5E5247] mt-0.5">
              Compara las ventas entregadas/en curso contra tu stock online actual
              y suma unidades recién fabricadas con 1 clic.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#2D3510]/15 text-[11px] uppercase tracking-wider text-[#7A5E48]">
                <th className="py-2.5 pr-4">Producto en Vitrina</th>
                <th className="py-2.5 pr-4 text-center">Vendidos / Pedidos</th>
                <th className="py-2.5 pr-4 text-center">Stock en Tienda</th>
                <th className="py-2.5">Reponer unidades fabricadas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2D3510]/10">
              {products.map((product) => {
                const isLow =
                  product.status === "agotado" ||
                  product.status === "ultimas_unidades" ||
                  (product.stock !== null && product.stock <= 5);
                const soldCount = soldByProductMap.get(product.id) ?? 0;
                const customVal = customAddByProduct[product.id] ?? "";

                return (
                  <tr key={product.id}>
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-[#2D3510]">
                        {product.name}
                      </div>
                      <div className="text-[11px] text-[#7A5E48]">
                        {product.category}
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-center font-medium text-[#3D251E]">
                      {soldCount} uds
                    </td>
                    <td className="py-3 pr-4 text-center">
                      {product.stock === null ? (
                        <span className="rounded-full bg-[#FAF6EF] px-2.5 py-0.5 text-[11px] font-medium text-[#5E5247]">
                          Ilimitado / Bajo pedido
                        </span>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            isLow
                              ? "bg-[#E1725D]/20 text-[#9C3321]"
                              : "bg-[#485C34]/15 text-[#1F350B]"
                          }`}
                        >
                          {isLow && <AlertTriangle className="w-3 h-3" />}
                          {product.stock} uds
                        </span>
                      )}
                    </td>
                    <td className="py-3">
                      {product.stock === null ? (
                        <span className="text-[11px] text-[#7A5E48]">
                          No requiere conteo numérico
                        </span>
                      ) : (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {[5, 10, 20].map((amt) => (
                            <button
                              key={amt}
                              type="button"
                              onClick={() => onReplenishProduct(product, amt)}
                              className="rounded-full bg-[#FAF6EF] border border-[#2D3510]/15 hover:bg-[#2D3510] hover:text-[#FCFCE4] px-2.5 py-1 text-xs font-semibold text-[#2D3510] transition-colors cursor-pointer"
                            >
                              +{amt}
                            </button>
                          ))}
                          <div className="inline-flex items-center gap-1 ml-1">
                            <input
                              type="number"
                              min={1}
                              max={500}
                              placeholder="+N"
                              value={customVal}
                              onChange={(e) =>
                                setCustomAddByProduct((prev) => ({
                                  ...prev,
                                  [product.id]: e.target.value,
                                }))
                              }
                              className="w-16 rounded-full border border-[#2D3510]/20 bg-white px-2.5 py-1 text-xs text-center text-[#2D3510]"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const qty = Math.floor(Number(customVal));
                                if (qty > 0) {
                                  onReplenishProduct(product, qty);
                                  setCustomAddByProduct((prev) => ({
                                    ...prev,
                                    [product.id]: "",
                                  }));
                                }
                              }}
                              className="rounded-full bg-[#2D3510] text-[#FCFCE4] px-3 py-1 text-xs font-semibold hover:bg-[#3D3A13] cursor-pointer"
                            >
                              Sumar
                            </button>
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Section B: Editable Materials & Shopping Checklist */}
      <section className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#2D3510] flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-[#9E7B42]" />
              Materiales a Comprar, Comprados e Inventario del Taller
            </h2>
            <p className="text-xs text-[#5E5247] mt-0.5">
              100% editable: agrega insumos por comprar, márcalos como
              comprados con su costo real y súmalos al stock del taller.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#2D3510] text-[#FCFCE4] px-4 py-2 text-xs font-semibold hover:bg-[#3D3A13] cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#E1BFA6]" />
              {showAddForm ? "Cerrar formulario" : "Nuevo material / insumo"}
            </button>

            <button
              type="button"
              onClick={handleCopyShoppingList}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F2E6CD] border border-[#2D3510]/15 text-[#2D3510] px-3.5 py-2 text-xs font-semibold hover:bg-[#E1BFA6] cursor-pointer"
            >
              {copiedShoppingList ? (
                <Check className="w-3.5 h-3.5 text-[#1F350B]" />
              ) : (
                <ClipboardCopy className="w-3.5 h-3.5" />
              )}
              Copiar lista por comprar
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#2D3510]/15 text-[#2D3510] px-3.5 py-2 text-xs font-semibold hover:bg-[#FAF6EF] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              CSV
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={loadData}
              className="inline-flex items-center gap-1 rounded-full bg-white border border-[#2D3510]/15 px-3 py-2 text-xs font-semibold text-[#2D3510] cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
              />
            </button>
          </div>
        </div>

        {/* Add Material Form */}
        {showAddForm && (
          <form
            onSubmit={handleAddMaterial}
            className="bg-white rounded-3xl border border-[#2D3510]/20 p-5 sm:p-6 space-y-4 shadow-sm"
          >
            <h3 className="font-serif text-xl font-semibold text-[#2D3510]">
              Agregar material o insumo al taller
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#5E5247] mb-1">
                  Nombre del material o producto a comprar *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ej. Esencia Vainilla Búlgara 250ml"
                  className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E5247] mb-1">
                  Categoría
                </label>
                <select
                  value={newCategory}
                  onChange={(e) =>
                    setNewCategory(e.target.value as MaterialCategory)
                  }
                  className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
                >
                  {MATERIAL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E5247] mb-1">
                  Estado inicial
                </label>
                <select
                  value={newStatus}
                  onChange={(e) =>
                    setNewStatus(e.target.value as MaterialPurchaseStatus)
                  }
                  className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
                >
                  <option value="por_comprar">Por comprar</option>
                  <option value="comprado">Ya comprado</option>
                  <option value="en_stock">En stock taller</option>
                  <option value="agotado">Agotado</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#5E5247] mb-1">
                  Stock actual
                </label>
                <input
                  type="number"
                  step="any"
                  min={0}
                  value={newCurrentQty}
                  onChange={(e) => setNewCurrentQty(e.target.value)}
                  className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E5247] mb-1">
                  Mínimo alerta
                </label>
                <input
                  type="number"
                  step="any"
                  min={0}
                  value={newMinQty}
                  onChange={(e) => setNewMinQty(e.target.value)}
                  className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E5247] mb-1">
                  Cant. a comprar
                </label>
                <input
                  type="number"
                  step="any"
                  min={0}
                  value={newQtyToBuy}
                  onChange={(e) => setNewQtyToBuy(e.target.value)}
                  className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E5247] mb-1">
                  Unidad
                </label>
                <select
                  value={newUnit}
                  onChange={(e) => setNewUnit(e.target.value)}
                  className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
                >
                  {MATERIAL_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E5247] mb-1">
                  Costo compra (CLP)
                </label>
                <input
                  type="number"
                  min={0}
                  step={10}
                  value={newCost}
                  onChange={(e) => setNewCost(e.target.value)}
                  className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm font-semibold text-[#2D3510]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#5E5247] mb-1">
                  Proveedor / Tienda
                </label>
                <input
                  type="text"
                  value={newSupplier}
                  onChange={(e) => setNewSupplier(e.target.value)}
                  placeholder="Ej. Mercado Libre"
                  className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <input
                type="text"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="Notas (ej. medidas, enlace proveedor, prioridad)"
                className="flex-1 rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
              />
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-[#2D3510] text-[#FCFCE4] px-6 py-2.5 text-xs font-semibold hover:bg-[#3D3A13] cursor-pointer"
              >
                {saving ? "Guardando..." : "Guardar en lista de materiales"}
              </button>
            </div>
          </form>
        )}

        {/* Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "todos", label: `Todos (${materials.length})` },
                { id: "por_comprar", label: "Por comprar" },
                { id: "comprado", label: "Comprados" },
                { id: "en_stock", label: "En stock taller" },
                { id: "agotado", label: "Agotados" },
                { id: "alerta_stock", label: "Stock bajo alerta" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  filter === f.id
                    ? "bg-[#2D3510] text-[#FCFCE4]"
                    : "bg-white text-[#5E5247] border border-[#2D3510]/12"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-full border border-[#2D3510]/15 bg-white px-3.5 py-2 text-xs font-medium text-[#2D3510]"
            >
              <option value="Todas">Todas las categorías</option>
              {MATERIAL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#7A5E48] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar material o proveedor..."
                className="w-full rounded-full border border-[#2D3510]/15 bg-white pl-10 pr-4 py-2 text-sm text-[#2D3510]"
              />
            </div>
          </div>
        </div>

        {/* Materials List */}
        {loading ? (
          <div className="bg-white rounded-3xl border border-[#2D3510]/12 p-10 flex items-center justify-center gap-2 text-sm text-[#5E5247]">
            <Loader2 className="w-5 h-5 animate-spin text-[#2D3510]" />
            Cargando inventario y materiales del taller...
          </div>
        ) : filteredMaterials.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#2D3510]/12 p-10 text-center space-y-2">
            <ShoppingCart className="w-7 h-7 text-[#9E7B42] mx-auto" />
            <p className="font-serif text-2xl font-semibold text-[#2D3510]">
              Sin materiales en este filtro
            </p>
            <p className="text-xs text-[#5E5247]">
              Cambia el filtro o agrega un nuevo material para comprar.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredMaterials.map((mat) => {
              const stMeta = MATERIAL_STATUS_META[mat.purchaseStatus];
              const isEditingThis = editingId === mat.id && editDraft;
              const isLowAlert = mat.currentQty <= mat.minQty;

              return (
                <article
                  key={mat.id}
                  className="bg-white rounded-2xl border border-[#2D3510]/12 p-4 sm:p-5 space-y-3 shadow-2xs"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Left Info */}
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] uppercase tracking-[0.14em] text-[#7A5E48] font-semibold">
                          {mat.category}
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${stMeta.bg} ${stMeta.text}`}
                        >
                          {stMeta.label}
                        </span>
                        {isLowAlert && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#E1725D]/15 text-[#9C3321] px-2.5 py-0.5 text-[10px] font-semibold">
                            <AlertTriangle className="w-3 h-3" />
                            Stock bajo (mín. {mat.minQty} {mat.unit})
                          </span>
                        )}
                      </div>

                      <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#2D3510]">
                        {mat.name}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5E5247]">
                        <span>
                          Stock taller:{" "}
                          <strong className="text-[#2D3510]">
                            {mat.currentQty} {mat.unit}
                          </strong>
                        </span>
                        <span>
                          A comprar:{" "}
                          <strong className="text-[#8A4D10]">
                            {mat.qtyToBuy} {mat.unit}
                          </strong>
                        </span>
                        {mat.totalPurchaseCost > 0 && (
                          <span>
                            Costo:{" "}
                            <strong className="text-[#2D3510]">
                              {formatCLP(mat.totalPurchaseCost)}
                            </strong>
                          </span>
                        )}
                        {mat.supplier && (
                          <span>
                            Proveedor: <strong>{mat.supplier}</strong>
                          </span>
                        )}
                        {mat.lastPurchasedAt && (
                          <span>
                            Últ. compra:{" "}
                            <strong>{formatDateCL(mat.lastPurchasedAt)}</strong>
                          </span>
                        )}
                      </div>
                      {mat.notes && (
                        <p className="text-xs italic text-[#7A5E48]">
                          {mat.notes}
                        </p>
                      )}
                    </div>

                    {/* Right Stepper + Actions */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <div className="inline-flex items-center rounded-full border border-[#2D3510]/15 bg-[#FAF6EF]">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleQtyDelta(mat, -1)}
                          aria-label="Restar stock taller"
                          className="p-2 text-[#2D3510] hover:bg-[#2D3510]/10 rounded-l-full cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-bold text-[#2D3510]">
                          {mat.currentQty} {mat.unit}
                        </span>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleQtyDelta(mat, 1)}
                          aria-label="Sumar stock taller"
                          className="p-2 text-[#2D3510] hover:bg-[#2D3510]/10 rounded-r-full cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {(mat.purchaseStatus === "por_comprar" ||
                        mat.purchaseStatus === "agotado") && (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleStatusChange(mat, "comprado")}
                          className="inline-flex items-center gap-1 rounded-full bg-[#3182A1] hover:bg-[#276B85] text-white px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Ya Comprado
                        </button>
                      )}

                      {mat.purchaseStatus === "comprado" && (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleReceiveIntoWorkshopStock(mat)}
                          className="inline-flex items-center gap-1 rounded-full bg-[#485C34] hover:bg-[#3A4B29] text-[#FCFCE4] px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          <PackagePlus className="w-3.5 h-3.5" />
                          Sumar +{mat.qtyToBuy} al Stock
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          if (isEditingThis) {
                            setEditingId(null);
                            setEditDraft(null);
                          } else {
                            setEditingId(mat.id);
                            setEditDraft({ ...mat });
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-[#FAF6EF] border border-[#2D3510]/15 px-3 py-1.5 text-xs font-semibold text-[#2D3510] hover:bg-[#F2E6CD] cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        {isEditingThis ? "Cerrar" : "Editar"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteMaterial(mat)}
                        title="Eliminar material"
                        className="p-2 rounded-full text-[#8D7D6E] hover:text-[#9C3321] hover:bg-[#E1725D]/15 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Quick Status Selector Bar */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#2D3510]/10 text-[11px]">
                    <span className="text-[#7A5E48] font-medium mr-1">
                      Estado compra:
                    </span>
                    {(
                      [
                        "por_comprar",
                        "comprado",
                        "en_stock",
                        "agotado",
                      ] as MaterialPurchaseStatus[]
                    ).map((st) => {
                      const active = mat.purchaseStatus === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          disabled={saving}
                          onClick={() => handleStatusChange(mat, st)}
                          className={`px-2.5 py-1 rounded-full font-medium cursor-pointer transition-colors ${
                            active
                              ? "bg-[#2D3510] text-[#FCFCE4]"
                              : "bg-[#FAF6EF] text-[#5E5247] hover:bg-[#F2E6CD]"
                          }`}
                        >
                          {MATERIAL_STATUS_META[st].label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Full Inline Edit Drawer */}
                  {isEditingThis && editDraft && (
                    <div className="pt-3 border-t border-[#2D3510]/15 bg-[#FAF6EF] rounded-2xl p-4 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-medium text-[#5E5247] mb-1">
                            Nombre del insumo
                          </label>
                          <input
                            type="text"
                            value={editDraft.name}
                            onChange={(e) =>
                              setEditDraft((prev) =>
                                prev ? { ...prev, name: e.target.value } : prev
                              )
                            }
                            className="w-full rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs text-[#2D3510] font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-[#5E5247] mb-1">
                            Categoría
                          </label>
                          <select
                            value={editDraft.category}
                            onChange={(e) =>
                              setEditDraft((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      category: e.target.value as MaterialCategory,
                                    }
                                  : prev
                              )
                            }
                            className="w-full rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs text-[#2D3510]"
                          >
                            {MATERIAL_CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-[#5E5247] mb-1">
                            Proveedor / Tienda
                          </label>
                          <input
                            type="text"
                            value={editDraft.supplier}
                            onChange={(e) =>
                              setEditDraft((prev) =>
                                prev
                                  ? { ...prev, supplier: e.target.value }
                                  : prev
                              )
                            }
                            className="w-full rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs text-[#2D3510]"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-medium text-[#5E5247] mb-1">
                            Stock taller
                          </label>
                          <input
                            type="number"
                            step="any"
                            min={0}
                            value={editDraft.currentQty}
                            onChange={(e) =>
                              setEditDraft((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      currentQty: Math.max(
                                        0,
                                        Number(e.target.value) || 0
                                      ),
                                    }
                                  : prev
                              )
                            }
                            className="w-full rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs text-[#2D3510]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-[#5E5247] mb-1">
                            Mínimo alerta
                          </label>
                          <input
                            type="number"
                            step="any"
                            min={0}
                            value={editDraft.minQty}
                            onChange={(e) =>
                              setEditDraft((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      minQty: Math.max(
                                        0,
                                        Number(e.target.value) || 0
                                      ),
                                    }
                                  : prev
                              )
                            }
                            className="w-full rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs text-[#2D3510]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-[#5E5247] mb-1">
                            Cant. a comprar
                          </label>
                          <input
                            type="number"
                            step="any"
                            min={0}
                            value={editDraft.qtyToBuy}
                            onChange={(e) =>
                              setEditDraft((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      qtyToBuy: Math.max(
                                        0,
                                        Number(e.target.value) || 0
                                      ),
                                    }
                                  : prev
                              )
                            }
                            className="w-full rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs text-[#2D3510]"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-[#5E5247] mb-1">
                            Unidad
                          </label>
                          <select
                            value={editDraft.unit}
                            onChange={(e) =>
                              setEditDraft((prev) =>
                                prev ? { ...prev, unit: e.target.value } : prev
                              )
                            }
                            className="w-full rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs text-[#2D3510]"
                          >
                            {MATERIAL_UNITS.map((u) => (
                              <option key={u} value={u}>
                                {u}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-medium text-[#5E5247] mb-1">
                            Costo compra CLP
                          </label>
                          <input
                            type="number"
                            min={0}
                            step={10}
                            value={editDraft.totalPurchaseCost}
                            onChange={(e) =>
                              setEditDraft((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      totalPurchaseCost: Math.max(
                                        0,
                                        Math.round(Number(e.target.value) || 0)
                                      ),
                                    }
                                  : prev
                              )
                            }
                            className="w-full rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs font-bold text-[#2D3510]"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-2.5 justify-between items-stretch sm:items-center">
                        <input
                          type="text"
                          value={editDraft.notes}
                          onChange={(e) =>
                            setEditDraft((prev) =>
                              prev ? { ...prev, notes: e.target.value } : prev
                            )
                          }
                          placeholder="Notas de compra / taller"
                          className="flex-1 rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs text-[#2D3510]"
                        />
                        <button
                          type="button"
                          disabled={saving}
                          onClick={handleSaveEdit}
                          className="rounded-full bg-[#2D3510] text-[#FCFCE4] px-5 py-1.5 text-xs font-semibold hover:bg-[#3D3A13] cursor-pointer"
                        >
                          Guardar cambios del insumo
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#7A5E48] hover:text-[#9C3321] cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            Restaurar plantilla inicial de insumos
          </button>
        </div>
      </section>
    </div>
  );
}
