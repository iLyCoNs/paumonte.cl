"use client";

import React, { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Copy,
  Database,
  ExternalLink,
  Flame,
  Loader2,
  LogOut,
  Megaphone,
  Minus,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShoppingCart,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  PRODUCT_STATUS_META,
  assetPath,
  formatCLP,
  type CatalogState,
  type Fragrance,
  type Product,
  type ProductStatus,
  type ScentFamily,
  type SiteConfig,
  type WarmerFinish,
} from "@/data/catalog";
import { useCatalog } from "@/context/CatalogContext";
import { BrandMark } from "@/components/BrandMark";
import { ProductEditorModal } from "./ProductEditorModal";
import { CampaignEditorPanel } from "./CampaignEditorPanel";
import { InventoryMaterialsPanel } from "./InventoryMaterialsPanel";
import { OrdersPanel } from "./OrdersPanel";
import type { StorageMode } from "@/lib/catalogStore";

interface AdminDashboardProps {
  storageMode: StorageMode;
  isDefaultPassword: boolean;
  onLogout: () => void;
}

type AdminTab = "products" | "orders" | "workshop" | "campaigns" | "fragrances";
type StatusFilter = "todos" | ProductStatus;

const FRAGRANCE_FAMILIES: ScentFamily[] = [
  "Gourmand",
  "Floral",
  "Fresco Cítrico",
  "Amaderado",
];

export function AdminDashboard({
  storageMode: initialStorageMode,
  isDefaultPassword,
  onLogout,
}: AdminDashboardProps) {
  const {
    products,
    fragrances,
    finishes,
    siteConfig,
    setCatalogState,
    refreshCatalog,
  } = useCatalog();
  const [storageMode, setStorageMode] = useState<StorageMode>(initialStorageMode);
  const [activeTab, setActiveTab] = useState<AdminTab>("products");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("todos");
  const [editingProduct, setEditingProduct] = useState<Product | null | undefined>(
    undefined
  );
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [savingGlobal, setSavingGlobal] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [verifyingKv, setVerifyingKv] = useState(false);

  // New Fragrance inline form
  const [newFragName, setNewFragName] = useState("");
  const [newFragFamily, setNewFragFamily] = useState<ScentFamily>("Floral");
  const [newFragColor, setNewFragColor] = useState("#E1725D");
  const [newFragNotes, setNewFragNotes] = useState("");
  const [newFragMood, setNewFragMood] = useState("");
  const [newFragLimited, setNewFragLimited] = useState(false);

  // Editing existing Fragrance inline
  const [editingFragId, setEditingFragId] = useState<string | null>(null);
  const [fragEditDraft, setFragEditDraft] = useState<{
    name: string;
    family: ScentFamily;
    waxColor: string;
    notes: string;
    mood: string;
    limitedEdition: boolean;
  } | null>(null);

  // New / Edit Ceramic Finish inline
  const [newFinishName, setNewFinishName] = useState("");
  const [newFinishColor, setNewFinishColor] = useState("#3182A1");
  const [newFinishNote, setNewFinishNote] = useState("");
  const [editingFinishId, setEditingFinishId] = useState<string | null>(null);
  const [finishEditDraft, setFinishEditDraft] = useState<{
    name: string;
    hex: string;
    note: string;
  } | null>(null);

  const showToast = useCallback((type: "ok" | "err", text: string) => {
    setToast({ type, text });
    window.setTimeout(() => setToast(null), 3200);
  }, []);

  const handleVerifyUpstash = async () => {
    setVerifyingKv(true);
    try {
      const res = await fetch("/api/admin/session?verify=1", {
        cache: "no-store",
      });
      const data = await res.json();
      if (data.storageMode) {
        setStorageMode(data.storageMode);
      }
      if (data.kvHealth) {
        showToast(
          data.kvHealth.ok ? "ok" : "err",
          data.kvHealth.message
        );
      } else {
        showToast("err", "No se pudo verificar la conexión a Upstash.");
      }
    } catch {
      showToast("err", "Error al probar conexión Upstash.");
    } finally {
      setVerifyingKv(false);
    }
  };

  const persistCatalog = async (
    next: Partial<CatalogState>,
    successMsg = "Cambios guardados y publicados en la tienda"
  ) => {
    setSavingGlobal(true);
    try {
      const res = await fetch("/api/catalog", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Error al guardar catálogo.");
      }
      if (data.state) {
        setCatalogState(data.state);
      }
      if (data.storageMode) {
        setStorageMode(data.storageMode);
      }
      showToast("ok", successMsg);
    } catch (err) {
      showToast(
        "err",
        err instanceof Error ? err.message : "No se pudo guardar."
      );
      throw err;
    } finally {
      setSavingGlobal(false);
    }
  };

  const handleSaveProduct = async (
    saved: Product,
    updatedFragrances?: Fragrance[],
    updatedFinishes?: WarmerFinish[]
  ) => {
    const exists = products.some((p) => p.id === saved.id);
    const nextProducts = exists
      ? products.map((p) => (p.id === saved.id ? saved : p))
      : [saved, ...products];

    await persistCatalog(
      {
        products: nextProducts,
        ...(updatedFragrances ? { fragrances: updatedFragrances } : {}),
        ...(updatedFinishes ? { finishes: updatedFinishes } : {}),
      },
      exists
        ? `"${saved.name}" y sus opciones actualizados`
        : `"${saved.name}" publicado en la tienda`
    );
    setEditingProduct(undefined);
  };

  const handleQuickStatus = async (product: Product, nextStatus: ProductStatus) => {
    const nextStock =
      nextStatus === "agotado"
        ? 0
        : product.stock === 0 && nextStatus === "disponible"
          ? 10
          : product.stock;

    const nextProducts = products.map((p) =>
      p.id === product.id ? { ...p, status: nextStatus, stock: nextStock } : p
    );
    await persistCatalog(
      { products: nextProducts },
      `Estado de "${product.name}" → ${PRODUCT_STATUS_META[nextStatus].label}`
    );
  };

  const handleQuickStockDelta = async (product: Product, delta: number) => {
    const current = product.stock ?? 0;
    const nextQty = Math.max(0, current + delta);
    let nextStatus = product.status;
    if (nextQty === 0 && (product.status === "disponible" || product.status === "ultimas_unidades")) {
      nextStatus = "agotado";
    } else if (nextQty > 0 && nextQty <= 5 && product.status === "disponible") {
      nextStatus = "ultimas_unidades";
    } else if (nextQty > 0 && product.status === "agotado") {
      nextStatus = nextQty <= 5 ? "ultimas_unidades" : "disponible";
    }

    const nextProducts = products.map((p) =>
      p.id === product.id ? { ...p, stock: nextQty, status: nextStatus } : p
    );
    await persistCatalog(
      { products: nextProducts },
      `Stock de "${product.name}": ${nextQty} uds`
    );
  };

  const handleDuplicate = async (product: Product) => {
    const copy: Product = {
      ...product,
      id: `${product.slug || "item"}-${Date.now().toString(36)}`,
      slug: `${product.slug}-copia-${Date.now().toString(36)}`,
      name: `${product.name} (Copia)`,
      status: "oculto",
    };
    await persistCatalog(
      { products: [copy, ...products] },
      `Copia creada en Borradores`
    );
  };

  const handleDeleteProduct = async (product: Product) => {
    const nextProducts = products.filter((p) => p.id !== product.id);
    await persistCatalog(
      { products: nextProducts },
      `"${product.name}" eliminado`
    );
    setConfirmDeleteId(null);
  };

  const handleToggleFragrance = async (frag: Fragrance) => {
    const next = fragrances.map((f) =>
      f.id === frag.id ? { ...f, available: f.available === false } : f
    );
    await persistCatalog(
      { fragrances: next },
      `Aroma "${frag.name}" ${frag.available === false ? "activado" : "pausado"}`
    );
  };

  const handleAddFragrance = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newFragName.trim();
    if (!name) return;

    const id = name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-");

    const created: Fragrance = {
      id: `${id}-${Date.now().toString(36)}`,
      name,
      family: newFragFamily,
      notes: newFragNotes
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      mood: newFragMood.trim() || "Fragancia artesanal Paumonté",
      waxColor: newFragColor,
      intensity: 4,
      limitedEdition: newFragLimited,
      available: true,
    };

    await persistCatalog(
      { fragrances: [created, ...fragrances] },
      `Aroma "${created.name}" agregado`
    );
    setNewFragName("");
    setNewFragNotes("");
    setNewFragMood("");
    setNewFragLimited(false);
  };

  const handleToggleFinish = async (finishId: string) => {
    const next = finishes.map((w) =>
      w.id === finishId ? { ...w, available: w.available === false } : w
    );
    await persistCatalog({ finishes: next }, "Acabados actualizados");
  };

  const handleQuickUpdateFragColor = async (fragId: string, nextHex: string) => {
    const next = fragrances.map((f) =>
      f.id === fragId ? { ...f, waxColor: nextHex } : f
    );
    await persistCatalog({ fragrances: next }, "Color de aroma actualizado");
  };

  const handleSaveFragEdit = async (fragId: string) => {
    if (!fragEditDraft || !fragEditDraft.name.trim()) return;
    const next = fragrances.map((f) =>
      f.id === fragId
        ? {
            ...f,
            name: fragEditDraft.name.trim(),
            family: fragEditDraft.family,
            waxColor: fragEditDraft.waxColor,
            notes: fragEditDraft.notes
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
            mood: fragEditDraft.mood.trim() || f.mood,
            limitedEdition: fragEditDraft.limitedEdition,
          }
        : f
    );
    await persistCatalog(
      { fragrances: next },
      `Aroma "${fragEditDraft.name.trim()}" actualizado`
    );
    setEditingFragId(null);
    setFragEditDraft(null);
  };

  const handleDeleteFragrance = async (frag: Fragrance) => {
    if (fragrances.length <= 1) {
      showToast("err", "Debe quedar al menos 1 aroma en el catálogo.");
      return;
    }
    if (!window.confirm(`¿Eliminar el aroma "${frag.name}"?`)) return;
    const nextFrags = fragrances.filter((f) => f.id !== frag.id);
    const nextProducts = products.map((p) =>
      Array.isArray(p.scentIds)
        ? { ...p, scentIds: p.scentIds.filter((id) => id !== frag.id) }
        : p
    );
    await persistCatalog(
      { fragrances: nextFrags, products: nextProducts },
      `Aroma "${frag.name}" eliminado`
    );
  };

  const handleQuickUpdateFinishColor = async (
    finishId: string,
    nextHex: string
  ) => {
    const next = finishes.map((w) =>
      w.id === finishId ? { ...w, hex: nextHex } : w
    );
    await persistCatalog({ finishes: next }, "Color de quemador actualizado");
  };

  const handleSaveFinishEdit = async (finishId: string) => {
    if (!finishEditDraft || !finishEditDraft.name.trim()) return;
    const next = finishes.map((w) =>
      w.id === finishId
        ? {
            ...w,
            name: finishEditDraft.name.trim(),
            hex: finishEditDraft.hex,
            note: finishEditDraft.note.trim() || w.note,
          }
        : w
    );
    await persistCatalog(
      { finishes: next },
      `Acabado "${finishEditDraft.name.trim()}" actualizado`
    );
    setEditingFinishId(null);
    setFinishEditDraft(null);
  };

  const handleAddFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newFinishName.trim();
    if (!name) return;
    const baseId = name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-");
    const created: WarmerFinish = {
      id: `${baseId || "acabado"}-${Date.now().toString(36)}`,
      name,
      hex: newFinishColor,
      note: newFinishNote.trim() || "Cerámica esmaltada artesanal",
      available: true,
    };
    await persistCatalog(
      { finishes: [...finishes, created] },
      `Acabado "${created.name}" agregado`
    );
    setNewFinishName("");
    setNewFinishNote("");
  };

  const handleDeleteFinish = async (finish: WarmerFinish) => {
    if (finishes.length <= 1) {
      showToast("err", "Debe quedar al menos 1 acabado disponible.");
      return;
    }
    if (!window.confirm(`¿Eliminar el acabado "${finish.name}"?`)) return;
    const nextFinishes = finishes.filter((w) => w.id !== finish.id);
    const nextProducts = products.map((p) =>
      Array.isArray(p.finishIds)
        ? { ...p, finishIds: p.finishIds.filter((id) => id !== finish.id) }
        : p
    );
    await persistCatalog(
      { finishes: nextFinishes, products: nextProducts },
      `Acabado "${finish.name}" eliminado`
    );
  };

  const handleResetDefaults = async () => {
    if (
      !window.confirm(
        "¿Restaurar todo el catálogo, aromas y stock a los valores originales?"
      )
    ) {
      return;
    }
    setSavingGlobal(true);
    try {
      const res = await fetch("/api/catalog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset" }),
      });
      const data = await res.json();
      if (res.ok && data.state) {
        setCatalogState(data.state);
        showToast("ok", "Catálogo restaurado a valores originales");
      }
    } finally {
      setSavingGlobal(false);
    }
  };

  const stats = useMemo(() => {
    const availableCount = products.filter(
      (p) => p.status === "disponible" || p.status === "ultimas_unidades"
    ).length;
    const lowStockCount = products.filter(
      (p) =>
        p.status === "ultimas_unidades" ||
        (p.stock !== null && p.stock > 0 && p.stock <= 5)
    ).length;
    const pausedCount = products.filter(
      (p) => p.status === "agotado" || p.status === "proximamente" || p.stock === 0
    ).length;
    return {
      total: products.length,
      availableCount,
      lowStockCount,
      pausedCount,
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (statusFilter !== "todos" && p.status !== statusFilter) return false;
      if (q) {
        const hay = `${p.name} ${p.category} ${p.subtitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, search, statusFilter]);

  return (
    <div className="min-h-screen bg-[#FAF6EF] text-[#2D3510] flex flex-col">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-[#2D3510] text-[#FCFCE4] border-b border-[#E1BFA6]/25 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandMark variant="wordmark" tone="light" size="sm" />
            <span className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-[#E1BFA6]/15 border border-[#E1BFA6]/35 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E1BFA6]">
              Panel Taller
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Storage Mode Pill + Live Verify */}
            <button
              type="button"
              disabled={verifyingKv}
              onClick={handleVerifyUpstash}
              title="Haz clic para probar la conexión a Upstash Redis"
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium border cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-60 ${
                storageMode === "kv"
                  ? "bg-[#485C34]/40 border-[#A3C982]/40 text-[#E5F7D4]"
                  : storageMode === "file"
                    ? "bg-white/10 border-[#E1BFA6]/30 text-[#FCFCE4]"
                    : "bg-[#E29242]/25 border-[#E29242]/60 text-[#FFE1BE]"
              }`}
            >
              {verifyingKv ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Database className="w-3.5 h-3.5" />
              )}
              {storageMode === "kv"
                ? "Nube KV Activa · Probar"
                : storageMode === "file"
                  ? "Guardado Local · Probar"
                  : "Falta KV en Vercel · Probar"}
            </button>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FCFCE4] text-[#2D3510] px-3.5 py-2 text-xs font-semibold hover:bg-[#E1BFA6] transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ver Tienda</span>
            </Link>

            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[#FCFCE4] px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 text-[#E1BFA6]" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-7">
        {/* Helpful Cloud Setup Notice when on Vercel without KV yet */}
        {(storageMode === "memory" || isDefaultPassword) && (
          <div className="rounded-2xl bg-[#F2E6CD] border border-[#E29242]/45 p-4 text-xs text-[#3D251E] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-[#B66617] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                {storageMode === "memory" && (
                  <p>
                    <strong>Base de datos en modo temporal:</strong> En Vercel, conecta{" "}
                    <strong>Upstash Redis (Storage gratis)</strong> para que los nuevos
                    productos y cambios de stock queden guardados para todas tus clientas.
                  </p>
                )}
                {isDefaultPassword && (
                  <p>
                    Estás usando la clave inicial (<code>paumonte2026</code>). Te
                    recomendamos configurar tu propia <code>ADMIN_PASSWORD</code> en Vercel.
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              disabled={verifyingKv}
              onClick={handleVerifyUpstash}
              className="shrink-0 rounded-full bg-[#2D3510] text-[#FCFCE4] px-4 py-2 text-xs font-semibold hover:bg-[#3D3A13] cursor-pointer disabled:opacity-60"
            >
              {verifyingKv ? "Probando..." : "Probar Upstash Redis"}
            </button>
          </div>
        )}

        {/* KPI Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: "Total Catálogo",
              value: stats.total,
              sub: "productos configurados",
              accent: "border-[#2D3510]/15",
            },
            {
              label: "En Venta Activa",
              value: stats.availableCount,
              sub: "listos para carrito y Mercado Pago",
              accent: "border-[#485C34]/35",
            },
            {
              label: "Stock Bajo / Alerta",
              value: stats.lowStockCount,
              sub: "5 unidades o menos",
              accent: "border-[#E29242]/45",
            },
            {
              label: "Agotados / Próximamente",
              value: stats.pausedCount,
              sub: "compra bloqueada en tienda",
              accent: "border-[#E1725D]/40",
            },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className={`bg-white rounded-2xl border p-5 shadow-2xs hover:shadow-md transition-shadow ${kpi.accent}`}
            >
              <div className="text-[11px] uppercase tracking-[0.16em] text-[#7A5E48] font-semibold">
                {kpi.label}
              </div>
              <div className="font-serif text-4xl font-semibold text-[#2D3510] mt-1">
                {kpi.value}
              </div>
              <div className="text-xs text-[#5E5247] mt-0.5">{kpi.sub}</div>
            </div>
          ))}
        </section>

        {/* Tab Switcher + New Product Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#2D3510]/10 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("products")}
              className={`inline-flex items-center gap-2 rounded-full px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "products"
                  ? "bg-[#2D3510] text-[#FCFCE4] shadow-xs"
                  : "bg-white text-[#3D251E] border border-[#2D3510]/12"
              }`}
            >
              <Package className="w-4 h-4 text-[#E1BFA6]" />
              Productos y Stock ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("orders")}
              className={`inline-flex items-center gap-2 rounded-full px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "orders"
                  ? "bg-[#2D3510] text-[#FCFCE4] shadow-xs"
                  : "bg-white text-[#3D251E] border border-[#2D3510]/12"
              }`}
            >
              <ClipboardList className="w-4 h-4 text-[#E1BFA6]" />
              Pedidos, Entregas y Contabilidad
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("workshop")}
              className={`inline-flex items-center gap-2 rounded-full px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "workshop"
                  ? "bg-[#2D3510] text-[#FCFCE4] shadow-xs"
                  : "bg-white text-[#3D251E] border border-[#2D3510]/12"
              }`}
            >
              <ShoppingCart className="w-4 h-4 text-[#E1BFA6]" />
              Materiales y Compras
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("campaigns")}
              className={`inline-flex items-center gap-2 rounded-full px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "campaigns"
                  ? "bg-[#2D3510] text-[#FCFCE4] shadow-xs"
                  : "bg-white text-[#3D251E] border border-[#2D3510]/12"
              }`}
            >
              <Megaphone className="w-4 h-4 text-[#E1BFA6]" />
              Portada y Precios
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("fragrances")}
              className={`inline-flex items-center gap-2 rounded-full px-4 sm:px-5 py-2.5 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "fragrances"
                  ? "bg-[#2D3510] text-[#FCFCE4] shadow-xs"
                  : "bg-white text-[#3D251E] border border-[#2D3510]/12"
              }`}
            >
              <Flame className="w-4 h-4 text-[#E1BFA6]" />
              Aromas y Quemadores ({fragrances.length})
            </button>
          </div>

          {activeTab === "products" && (
            <button
              type="button"
              onClick={() => setEditingProduct(null)}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2D3510] hover:bg-[#3D3A13] text-[#FCFCE4] px-6 py-3 text-sm font-semibold shadow-md transition-all cursor-pointer active:scale-[0.98]"
            >
              <Plus className="w-4 h-4 text-[#E1BFA6]" />
              Nuevo Producto
            </button>
          )}
        </div>

        {/* Tab 1: Products & Stock */}
        {activeTab === "products" && (
          <div className="space-y-5">
            {/* Search & Status Filters */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    "todos",
                    "disponible",
                    "ultimas_unidades",
                    "agotado",
                    "proximamente",
                    "oculto",
                  ] as const
                ).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
                      statusFilter === st
                        ? "bg-[#E1BFA6] text-[#2D3510] font-semibold"
                        : "bg-white text-[#5E5247] border border-[#2D3510]/12 hover:border-[#2D3510]/30"
                    }`}
                  >
                    {st === "todos" ? "Todos" : PRODUCT_STATUS_META[st].label}
                  </button>
                ))}
              </div>

              <div className="relative w-full lg:w-72">
                <Search className="w-4 h-4 text-[#7A5E48] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filtrar producto..."
                  className="w-full rounded-full border border-[#2D3510]/15 bg-white pl-10 pr-4 py-2 text-sm text-[#2D3510] focus:outline-none focus:border-[#2D3510]"
                />
              </div>
            </div>

            {/* Product Management Cards */}
            <div className="space-y-3">
              {filteredProducts.map((product) => {
                const statusMeta = PRODUCT_STATUS_META[product.status];
                return (
                  <div
                    key={product.id}
                    className="bg-white rounded-2xl border border-[#2D3510]/12 p-4 sm:p-5 shadow-2xs hover:shadow-md transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                  >
                    {/* Left Info */}
                    <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                      <img
                        src={assetPath(product.image)}
                        alt={product.name}
                        className="w-20 h-20 rounded-2xl object-cover shrink-0 bg-[#F2E6CD] border border-[#2D3510]/10"
                      />
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] uppercase tracking-[0.14em] text-[#7A5E48] font-semibold">
                            {product.category}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeBg} ${statusMeta.badgeText}`}
                          >
                            {statusMeta.label}
                          </span>
                          {product.promoEligible2x10k && (
                            <span className="rounded-full bg-[#2D3510]/10 text-[#2D3510] px-2 py-0.5 text-[10px] font-semibold">
                              2 × $10.000
                            </span>
                          )}
                        </div>
                        <h3 className="font-serif text-2xl font-semibold text-[#2D3510] truncate">
                          {product.name}
                        </h3>
                        <div className="flex flex-wrap items-center gap-3 text-sm">
                          <span className="font-bold text-[#2D3510]">
                            {formatCLP(product.price)}
                          </span>
                          {product.compareAtPrice && (
                            <span className="text-xs text-[#8D7D6E] line-through">
                              {formatCLP(product.compareAtPrice)}
                            </span>
                          )}
                          <span className="text-xs text-[#7A5E48]">
                            · {product.weightOrSize}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right Quick Controls */}
                    <div className="flex flex-wrap items-center gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-[#2D3510]/10">
                      {/* Quick Status Dropdown */}
                      <div>
                        <label className="sr-only">Estado de {product.name}</label>
                        <select
                          value={product.status}
                          disabled={savingGlobal}
                          onChange={(e) =>
                            handleQuickStatus(
                              product,
                              e.target.value as ProductStatus
                            )
                          }
                          className="rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-xs font-semibold text-[#2D3510] cursor-pointer focus:outline-none focus:border-[#2D3510]"
                        >
                          <option value="disponible">Disponible</option>
                          <option value="ultimas_unidades">Últimas unidades</option>
                          <option value="agotado">Agotado</option>
                          <option value="proximamente">Próximamente</option>
                          <option value="oculto">Oculto / Borrador</option>
                        </select>
                      </div>

                      {/* Quick Stock Stepper */}
                      {product.stock === null ? (
                        <button
                          type="button"
                          onClick={() => handleQuickStockDelta(product, 10)}
                          className="rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-xs font-medium text-[#5E5247] hover:border-[#2D3510] cursor-pointer"
                          title="Cambiar a stock numérico controlado"
                        >
                          Stock: ∞ (Editar)
                        </button>
                      ) : (
                        <div className="inline-flex items-center rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF]">
                          <button
                            type="button"
                            disabled={savingGlobal || product.stock <= 0}
                            onClick={() => handleQuickStockDelta(product, -1)}
                            aria-label="Restar 1 al stock"
                            className="p-2 text-[#2D3510] hover:bg-[#2D3510]/10 disabled:opacity-40 rounded-l-xl cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-bold text-[#2D3510] min-w-[54px] text-center">
                            {product.stock} uds
                          </span>
                          <button
                            type="button"
                            disabled={savingGlobal}
                            onClick={() => handleQuickStockDelta(product, 1)}
                            aria-label="Sumar 1 al stock"
                            className="p-2 text-[#2D3510] hover:bg-[#2D3510]/10 rounded-r-xl cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      {/* Edit / Duplicate / Delete */}
                      <div className="flex items-center gap-1.5 ml-auto">
                        <button
                          type="button"
                          onClick={() => setEditingProduct(product)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#2D3510] text-[#FCFCE4] px-3.5 py-2 text-xs font-medium hover:bg-[#3D3A13] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5 text-[#E1BFA6]" />
                          Editar
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDuplicate(product)}
                          title="Duplicar producto"
                          aria-label={`Duplicar ${product.name}`}
                          className="p-2 rounded-xl border border-[#2D3510]/15 bg-white text-[#5E5247] hover:text-[#2D3510] hover:border-[#2D3510]/40 cursor-pointer"
                        >
                          <Copy className="w-4 h-4" />
                        </button>

                        {confirmDeleteId === product.id ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product)}
                            className="rounded-xl bg-[#E1725D] text-white px-3 py-2 text-xs font-semibold cursor-pointer"
                          >
                            ¿Confirmar?
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(product.id)}
                            title="Eliminar producto"
                            aria-label={`Eliminar ${product.name}`}
                            className="p-2 rounded-xl border border-[#2D3510]/15 bg-white text-[#8D7D6E] hover:text-[#E1725D] hover:border-[#E1725D]/40 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Fragrances & Ceramic Finishes */}
        {activeTab === "fragrances" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
            {/* Fragrances List (Fully Editable Name, Color, Family, Notes & Mood) */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif text-2xl font-semibold text-[#2D3510]">
                  Aromas y colores de cera ({fragrances.length})
                </h2>
                <span className="text-[11px] text-[#7A5E48]">
                  Toca cualquier círculo de color para cambiarlo
                </span>
              </div>
              {fragrances.map((frag) => {
                const isActive = frag.available !== false;
                const isEditingThis = editingFragId === frag.id && fragEditDraft;

                return (
                  <div
                    key={frag.id}
                    className={`bg-white rounded-2xl border border-[#2D3510]/12 p-4 space-y-3 ${
                      !isActive ? "opacity-75" : ""
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        <label
                          title={`Cambiar color de ${frag.name}`}
                          className="relative cursor-pointer shrink-0 group"
                        >
                          <span
                            className="block w-10 h-10 rounded-xl border border-black/20 shadow-2xs group-hover:scale-105 transition-transform"
                            style={{ backgroundColor: frag.waxColor }}
                          />
                          <input
                            type="color"
                            value={frag.waxColor}
                            onChange={(e) =>
                              handleQuickUpdateFragColor(frag.id, e.target.value)
                            }
                            aria-label={`Color de cera para ${frag.name}`}
                            className="sr-only"
                          />
                        </label>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-serif text-xl font-semibold text-[#2D3510] truncate">
                              {frag.name}
                            </h3>
                            <span className="text-[10px] font-mono text-[#7A5E48] bg-[#FAF6EF] px-2 py-0.5 rounded-full border border-[#2D3510]/10">
                              {frag.waxColor}
                            </span>
                            {frag.limitedEdition && (
                              <span className="rounded-full bg-[#E1725D]/15 text-[#9C3321] px-2 py-0.5 text-[10px] font-semibold">
                                Ed. Limitada
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#7A5E48] truncate">
                            {frag.family} · {frag.notes.join(", ")}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            if (isEditingThis) {
                              setEditingFragId(null);
                              setFragEditDraft(null);
                            } else {
                              setEditingFragId(frag.id);
                              setFragEditDraft({
                                name: frag.name,
                                family: frag.family,
                                waxColor: frag.waxColor,
                                notes: frag.notes.join(", "),
                                mood: frag.mood,
                                limitedEdition: Boolean(frag.limitedEdition),
                              });
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-full bg-[#FAF6EF] border border-[#2D3510]/15 px-3 py-1.5 text-xs font-semibold text-[#2D3510] hover:bg-[#F2E6CD] cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                          {isEditingThis ? "Cerrar" : "Editar"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleFragrance(frag)}
                          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                            isActive
                              ? "bg-[#485C34]/15 text-[#2D3510] hover:bg-[#E1725D]/15 hover:text-[#9C3321]"
                              : "bg-[#EAE4D8] text-[#5E5247] hover:bg-[#485C34]/20"
                          }`}
                        >
                          {isActive ? "Activo" : "Pausado"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteFragrance(frag)}
                          title="Eliminar aroma"
                          className="p-1.5 rounded-full text-[#8D7D6E] hover:text-[#9C3321] hover:bg-[#E1725D]/15 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {isEditingThis && fragEditDraft && (
                      <div className="pt-3 border-t border-[#2D3510]/10 space-y-2.5 bg-[#FAF6EF] p-3.5 rounded-xl">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <input
                            type="text"
                            value={fragEditDraft.name}
                            onChange={(e) =>
                              setFragEditDraft((prev) =>
                                prev ? { ...prev, name: e.target.value } : prev
                              )
                            }
                            placeholder="Nombre del aroma"
                            className="rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs text-[#2D3510] font-semibold"
                          />
                          <select
                            value={fragEditDraft.family}
                            onChange={(e) =>
                              setFragEditDraft((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      family: e.target.value as ScentFamily,
                                    }
                                  : prev
                              )
                            }
                            className="rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs text-[#2D3510]"
                          >
                            {FRAGRANCE_FAMILIES.map((f) => (
                              <option key={f} value={f}>
                                {f}
                              </option>
                            ))}
                          </select>
                          <div className="flex items-center gap-2 bg-white rounded-xl border border-[#2D3510]/15 px-2.5 py-1">
                            <input
                              type="color"
                              value={fragEditDraft.waxColor}
                              onChange={(e) =>
                                setFragEditDraft((prev) =>
                                  prev
                                    ? { ...prev, waxColor: e.target.value }
                                    : prev
                                )
                              }
                              className="w-7 h-6 rounded cursor-pointer border-0 bg-transparent"
                            />
                            <span className="text-[11px] font-mono text-[#5E5247]">
                              {fragEditDraft.waxColor}
                            </span>
                          </div>
                        </div>

                        <input
                          type="text"
                          value={fragEditDraft.notes}
                          onChange={(e) =>
                            setFragEditDraft((prev) =>
                              prev ? { ...prev, notes: e.target.value } : prev
                            )
                          }
                          placeholder="Notas separadas por coma"
                          className="w-full rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs text-[#2D3510]"
                        />

                        <input
                          type="text"
                          value={fragEditDraft.mood}
                          onChange={(e) =>
                            setFragEditDraft((prev) =>
                              prev ? { ...prev, mood: e.target.value } : prev
                            )
                          }
                          placeholder="Sensación / descripción corta"
                          className="w-full rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs text-[#2D3510]"
                        />

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <label className="inline-flex items-center gap-1.5 text-xs text-[#2D3510] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={fragEditDraft.limitedEdition}
                              onChange={(e) =>
                                setFragEditDraft((prev) =>
                                  prev
                                    ? {
                                        ...prev,
                                        limitedEdition: e.target.checked,
                                      }
                                    : prev
                                )
                              }
                              className="accent-[#2D3510]"
                            />
                            Edición Limitada
                          </label>
                          <button
                            type="button"
                            disabled={savingGlobal}
                            onClick={() => handleSaveFragEdit(frag.id)}
                            className="rounded-full bg-[#2D3510] text-[#FCFCE4] px-4 py-1.5 text-xs font-semibold hover:bg-[#3D3A13] cursor-pointer"
                          >
                            Guardar aroma
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Right: Add Fragrance + Ceramic Finishes */}
            <div className="lg:col-span-5 space-y-6">
              <form
                onSubmit={handleAddFragrance}
                className="bg-white rounded-2xl border border-[#2D3510]/12 p-5 space-y-3.5"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#E29242]" />
                  <h3 className="font-serif text-2xl font-semibold text-[#2D3510]">
                    Agregar nuevo aroma
                  </h3>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2D3510] mb-1">
                    Nombre del aroma *
                  </label>
                  <input
                    type="text"
                    required
                    value={newFragName}
                    onChange={(e) => setNewFragName(e.target.value)}
                    placeholder="Ej. Coco & Vainilla del Sur"
                    className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#2D3510] mb-1">
                      Familia olfativa
                    </label>
                    <select
                      value={newFragFamily}
                      onChange={(e) =>
                        setNewFragFamily(e.target.value as ScentFamily)
                      }
                      className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
                    >
                      {FRAGRANCE_FAMILIES.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#2D3510] mb-1">
                      Color de la cera
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={newFragColor}
                        onChange={(e) => setNewFragColor(e.target.value)}
                        className="h-9 w-12 rounded-lg border border-[#2D3510]/15 cursor-pointer"
                      />
                      <span className="text-xs font-mono text-[#5E5247]">
                        {newFragColor}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2D3510] mb-1">
                    Notas (separadas por coma)
                  </label>
                  <input
                    type="text"
                    value={newFragNotes}
                    onChange={(e) => setNewFragNotes(e.target.value)}
                    placeholder="Ej. Coco cremoso, Vainilla, Leche tibia"
                    className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2D3510] mb-1">
                    Sensación / Descripción corta
                  </label>
                  <input
                    type="text"
                    value={newFragMood}
                    onChange={(e) => setNewFragMood(e.target.value)}
                    placeholder="Ej. Dulce y relajante para tardes de lectura"
                    className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
                  />
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#2D3510] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newFragLimited}
                    onChange={(e) => setNewFragLimited(e.target.checked)}
                    className="accent-[#2D3510] w-4 h-4"
                  />
                  Marcar como Edición Limitada
                </label>

                <button
                  type="submit"
                  disabled={savingGlobal}
                  className="w-full rounded-full bg-[#2D3510] text-[#FCFCE4] py-3 text-sm font-semibold hover:bg-[#3D3A13] flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#E1BFA6]" />
                  Agregar Aroma al Catálogo
                </button>
              </form>

              {/* Warmer Finishes (Editable Colors, Names & Add Form) */}
              <div className="bg-white rounded-2xl border border-[#2D3510]/12 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-xl font-semibold text-[#2D3510]">
                    Acabados y colores de quemadores
                  </h3>
                  <span className="text-[10px] text-[#7A5E48]">
                    Clic en color para cambiar
                  </span>
                </div>
                <div className="space-y-2">
                  {finishes.map((w) => {
                    const active = w.available !== false;
                    const editingThisFinish =
                      editingFinishId === w.id && finishEditDraft;
                    return (
                      <div
                        key={w.id}
                        className="p-2.5 rounded-xl bg-[#FAF6EF] space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <label className="relative cursor-pointer shrink-0">
                              <span
                                className="block w-6 h-6 rounded-full border border-black/20"
                                style={{ backgroundColor: w.hex }}
                              />
                              <input
                                type="color"
                                value={w.hex}
                                onChange={(e) =>
                                  handleQuickUpdateFinishColor(
                                    w.id,
                                    e.target.value
                                  )
                                }
                                aria-label={`Color de ${w.name}`}
                                className="sr-only"
                              />
                            </label>
                            <span className="text-xs font-semibold text-[#2D3510] truncate">
                              {w.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                if (editingThisFinish) {
                                  setEditingFinishId(null);
                                  setFinishEditDraft(null);
                                } else {
                                  setEditingFinishId(w.id);
                                  setFinishEditDraft({
                                    name: w.name,
                                    hex: w.hex,
                                    note: w.note,
                                  });
                                }
                              }}
                              className="p-1.5 rounded-full bg-white text-[#5E5247] hover:text-[#2D3510] border border-[#2D3510]/10 cursor-pointer"
                              title="Editar acabado"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleFinish(w.id)}
                              className={`rounded-full px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                                active
                                  ? "bg-[#485C34]/15 text-[#2D3510]"
                                  : "bg-[#EAE4D8] text-[#7A5E48]"
                              }`}
                            >
                              {active ? "Disponible" : "Agotado"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteFinish(w)}
                              className="p-1.5 rounded-full text-[#8D7D6E] hover:text-[#9C3321] cursor-pointer"
                              title="Eliminar acabado"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        {editingThisFinish && finishEditDraft && (
                          <div className="space-y-2 pt-2 border-t border-[#2D3510]/10">
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={finishEditDraft.name}
                                onChange={(e) =>
                                  setFinishEditDraft((prev) =>
                                    prev
                                      ? { ...prev, name: e.target.value }
                                      : prev
                                  )
                                }
                                className="flex-1 rounded-lg border border-[#2D3510]/15 bg-white px-2.5 py-1 text-xs text-[#2D3510]"
                              />
                              <input
                                type="color"
                                value={finishEditDraft.hex}
                                onChange={(e) =>
                                  setFinishEditDraft((prev) =>
                                    prev ? { ...prev, hex: e.target.value } : prev
                                  )
                                }
                                className="w-8 h-7 rounded border border-[#2D3510]/20 bg-white cursor-pointer"
                              />
                            </div>
                            <input
                              type="text"
                              value={finishEditDraft.note}
                              onChange={(e) =>
                                setFinishEditDraft((prev) =>
                                  prev
                                    ? { ...prev, note: e.target.value }
                                    : prev
                                )
                              }
                              className="w-full rounded-lg border border-[#2D3510]/15 bg-white px-2.5 py-1 text-xs text-[#2D3510]"
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveFinishEdit(w.id)}
                              className="rounded-full bg-[#2D3510] text-[#FCFCE4] px-3 py-1 text-[11px] font-semibold cursor-pointer"
                            >
                              Guardar acabado
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Add New Finish Form */}
                <form
                  onSubmit={handleAddFinish}
                  className="pt-3 border-t border-[#2D3510]/10 space-y-2"
                >
                  <div className="text-xs font-semibold text-[#2D3510]">
                    + Agregar color / acabado de quemador
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      value={newFinishName}
                      onChange={(e) => setNewFinishName(e.target.value)}
                      placeholder="Ej. Terracota Mate"
                      className="flex-1 rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-1.5 text-xs text-[#2D3510]"
                    />
                    <input
                      type="color"
                      value={newFinishColor}
                      onChange={(e) => setNewFinishColor(e.target.value)}
                      className="w-9 h-8 rounded border border-[#2D3510]/20 bg-white cursor-pointer"
                    />
                  </div>
                  <input
                    type="text"
                    value={newFinishNote}
                    onChange={(e) => setNewFinishNote(e.target.value)}
                    placeholder="Descripción corta (opcional)"
                    className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-1.5 text-xs text-[#2D3510]"
                  />
                  <button
                    type="submit"
                    disabled={savingGlobal}
                    className="w-full rounded-full bg-[#2D3510] text-[#FCFCE4] py-2 text-xs font-semibold hover:bg-[#3D3A13] cursor-pointer"
                  >
                    Agregar acabado al catálogo
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Campaigns, Header & Pricing CMS */}
        {activeTab === "campaigns" && (
          <CampaignEditorPanel
            siteConfig={siteConfig}
            products={products}
            saving={savingGlobal}
            onSave={async (
              nextSiteConfig: SiteConfig,
              nextProducts?: Product[],
              successMsg?: string
            ) => {
              await persistCatalog(
                {
                  siteConfig: nextSiteConfig,
                  ...(nextProducts ? { products: nextProducts } : {}),
                },
                successMsg
              );
            }}
          />
        )}

        {/* Tab 3: Orders, Delivered & Accounting Registry */}
        {activeTab === "orders" && (
          <OrdersPanel
            onShowToast={showToast}
            onOrderStockChanged={async () => {
              await refreshCatalog(true);
            }}
          />
        )}

        {/* Tab 4: Workshop Materials, Shopping List & Stock Replenishment */}
        {activeTab === "workshop" && (
          <InventoryMaterialsPanel
            onShowToast={showToast}
            onReplenishProduct={handleQuickStockDelta}
          />
        )}

        {/* Footer Reset */}
        <div className="pt-6 border-t border-[#2D3510]/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#7A5E48]">
          <span>
            Todos los cambios se reflejan en el catálogo público y en el checkout de
            Mercado Pago.
          </span>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A5E48] hover:text-[#E1725D] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restaurar catálogo original
          </button>
        </div>
      </main>

      {/* Product Create / Edit Modal */}
      {editingProduct !== undefined && (
        <ProductEditorModal
          key={editingProduct?.id ?? "new-product"}
          initialProduct={editingProduct}
          fragrances={fragrances}
          finishes={finishes}
          duoPromoEnabled={siteConfig.duoPromoEnabled}
          duoPromoPrice={siteConfig.duoPromoPrice}
          onSave={handleSaveProduct}
          onClose={() => setEditingProduct(undefined)}
        />
      )}

      {/* Floating Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50">
          <div
            className={`rounded-2xl px-4 py-3 shadow-2xl border flex items-center gap-2.5 text-xs sm:text-sm font-medium ${
              toast.type === "ok"
                ? "bg-[#2D3510] text-[#FCFCE4] border-[#E1BFA6]/35"
                : "bg-[#9C3321] text-white border-white/20"
            }`}
          >
            {savingGlobal ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#E1BFA6]" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#E1BFA6]" />
            )}
            <span>{toast.text}</span>
          </div>
        </div>
      )}
    </div>
  );
}
