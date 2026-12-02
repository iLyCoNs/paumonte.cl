"use client";

import React, { useState } from "react";
import {
  Check,
  Clock,
  Flame,
  ImagePlus,
  Loader2,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  PRODUCT_STATUS_META,
  assetPath,
  formatCLP,
  type Product,
  type ProductCategory,
  type ProductStatus,
  type ScentFamily,
} from "@/data/catalog";

interface ProductEditorModalProps {
  initialProduct: Product | null;
  onSave: (product: Product) => Promise<void>;
  onClose: () => void;
}

const CATEGORIES: ProductCategory[] = [
  "Wax Melts",
  "Discovery Sets",
  "Kits & Quemadores",
  "Edición Limitada",
];

const FAMILIES: ScentFamily[] = [
  "Gourmand",
  "Floral",
  "Fresco Cítrico",
  "Amaderado",
];

const STATUS_OPTIONS: ProductStatus[] = [
  "disponible",
  "ultimas_unidades",
  "agotado",
  "proximamente",
  "oculto",
];

const STUDIO_PRESETS = [
  { label: "Pouch 100 g", path: "/images/pouch-wax-melts.jpg" },
  { label: "Discovery 4", path: "/images/discovery-set-4.jpg" },
  { label: "Discovery 8", path: "/images/discovery-set-8.jpg" },
  { label: "Kit Inicio", path: "/images/kit-inicio.jpg" },
  { label: "Quemadores", path: "/images/quemadores-ceramicos.jpg" },
  { label: "Ed. Limitada", path: "/images/edicion-limitada.jpg" },
];

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Formato de imagen no compatible."));
      img.onload = () => {
        const maxSide = 880;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Error al procesar la imagen."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function makeEmptyProduct(): Product {
  return {
    id: `prod-${Date.now()}`,
    slug: `producto-${Date.now()}`,
    name: "",
    subtitle: "100% cera vegetal · Moldeados a mano",
    category: "Wax Melts",
    families: ["Gourmand"],
    price: 5990,
    compareAtPrice: undefined,
    badge: "",
    weightOrSize: "100 g",
    description: "",
    highlights: ["100% cera vegetal ecológica"],
    image: "/images/pouch-wax-melts.jpg",
    imageAlt: "Producto artesanal Paumonté",
    status: "disponible",
    stock: 15,
    requiresScentSelection: true,
    requiresFinishSelection: false,
    promoEligible2x10k: false,
    featured: false,
  };
}

export function ProductEditorModal({
  initialProduct,
  onSave,
  onClose,
}: ProductEditorModalProps) {
  const isEditing = Boolean(initialProduct);
  const [form, setForm] = useState<Product>(
    initialProduct ? { ...initialProduct } : makeEmptyProduct()
  );
  const [newHighlight, setNewHighlight] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploadingImage(true);
    try {
      const compressedDataUrl = await compressImageFile(file);
      setForm((prev) => ({
        ...prev,
        image: compressedDataUrl,
        isReferential: false,
      }));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No pudimos procesar la foto."
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const toggleFamily = (fam: ScentFamily) => {
    setForm((prev) => {
      const exists = prev.families.includes(fam);
      if (exists && prev.families.length === 1) return prev;
      return {
        ...prev,
        families: exists
          ? prev.families.filter((f) => f !== fam)
          : [...prev.families, fam],
      };
    });
  };

  const handleAddHighlight = () => {
    const trimmed = newHighlight.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      highlights: [...prev.highlights, trimmed],
    }));
    setNewHighlight("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("El producto necesita un nombre.");
      return;
    }
    if (!Number.isFinite(form.price) || form.price <= 0) {
      setError("Ingresa un precio válido mayor a $0.");
      return;
    }

    setError(null);
    setSaving(true);
    try {
      const slug = form.name
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

      await onSave({
        ...form,
        name: form.name.trim(),
        subtitle: form.subtitle.trim() || "Elaboración artesanal Paumonté",
        slug: isEditing ? form.slug : slug || form.id,
        id: isEditing ? form.id : `${slug || "prod"}-${Date.now().toString(36)}`,
        badge: form.badge?.trim() || undefined,
        imageAlt: form.imageAlt?.trim() || form.name.trim(),
        compareAtPrice:
          form.compareAtPrice && form.compareAtPrice > form.price
            ? form.compareAtPrice
            : undefined,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al guardar el producto."
      );
    } finally {
      setSaving(false);
    }
  };

  const discountPct =
    form.compareAtPrice && form.compareAtPrice > form.price
      ? Math.round(
          ((form.compareAtPrice - form.price) / form.compareAtPrice) * 100
        )
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? "Editar producto" : "Nuevo producto"}
    >
      <div
        className="fixed inset-0 bg-[#1B1712]/65 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-5xl bg-[#FAF6EF] rounded-3xl shadow-2xl border border-[#2D3510]/15 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-[#2D3510] text-[#FCFCE4] flex items-center justify-between">
          <div>
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#E1BFA6] font-semibold">
              {isEditing ? "Edición de Catálogo" : "Nuevo Lanzamiento"}
            </span>
            <h2 className="font-serif text-2xl font-semibold">
              {isEditing ? `Editar: ${initialProduct?.name}` : "Agregar Nuevo Producto"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar editor"
            className="p-2 rounded-full hover:bg-white/10 text-[#FCFCE4] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-7"
        >
          {/* Left Form Column */}
          <div className="lg:col-span-7 space-y-5">
            {/* Photo Uploader */}
            <div className="bg-white rounded-2xl border border-[#2D3510]/12 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#2D3510]">
                  Fotografía del producto
                </span>
                <span className="text-[11px] text-[#7A5E48]">
                  Se optimiza automáticamente para carga rápida
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                <label className="flex-1 border-2 border-dashed border-[#2D3510]/25 hover:border-[#2D3510] rounded-2xl p-4 flex flex-col items-center justify-center text-center cursor-pointer bg-[#FAF6EF]/70 transition-colors">
                  {uploadingImage ? (
                    <Loader2 className="w-6 h-6 text-[#2D3510] animate-spin mb-1" />
                  ) : (
                    <Upload className="w-6 h-6 text-[#2D3510] mb-1.5" />
                  )}
                  <span className="text-xs font-semibold text-[#2D3510]">
                    Subir foto desde tu dispositivo
                  </span>
                  <span className="text-[11px] text-[#7A5E48] mt-0.5">
                    JPG, PNG o WebP (se comprime sola)
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFileChange(e.target.files?.[0])}
                  />
                </label>

                <div className="sm:w-28 h-28 rounded-2xl overflow-hidden border border-[#2D3510]/15 bg-[#F2E6CD] shrink-0 mx-auto">
                  <img
                    src={assetPath(form.image)}
                    alt="Vista previa"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Studio presets & URL fallback */}
              <div className="space-y-2 pt-1">
                <div className="text-[11px] text-[#7A5E48] font-medium flex items-center gap-1">
                  <ImagePlus className="w-3.5 h-3.5" />
                  O usar una foto existente del catálogo:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {STUDIO_PRESETS.map((preset) => (
                    <button
                      key={preset.path}
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          image: preset.path,
                          isReferential: false,
                        }))
                      }
                      className={`px-2.5 py-1 rounded-full text-[11px] border cursor-pointer ${
                        form.image === preset.path
                          ? "bg-[#2D3510] text-[#FCFCE4] border-[#2D3510]"
                          : "bg-[#FAF6EF] text-[#3D251E] border-[#2D3510]/15"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Name, Subtitle, Category */}
            <div className="bg-white rounded-2xl border border-[#2D3510]/12 p-4 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#2D3510] mb-1">
                    Nombre del producto *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, name: e.target.value }))
                    }
                    placeholder="Ej. Wax Melts Lavanda Nocturna"
                    className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510] focus:outline-none focus:border-[#2D3510]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2D3510] mb-1">
                    Categoría
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        category: e.target.value as ProductCategory,
                      }))
                    }
                    className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510] focus:outline-none focus:border-[#2D3510]"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#2D3510] mb-1">
                    Subtítulo corto
                  </label>
                  <input
                    type="text"
                    value={form.subtitle}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, subtitle: e.target.value }))
                    }
                    placeholder="Ej. 100% cera vegetal · Moldeados a mano"
                    className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510] focus:outline-none focus:border-[#2D3510]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2D3510] mb-1">
                    Peso / Formato
                  </label>
                  <input
                    type="text"
                    value={form.weightOrSize}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        weightOrSize: e.target.value,
                      }))
                    }
                    placeholder="Ej. 100 g (12–16 piezas)"
                    className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510] focus:outline-none focus:border-[#2D3510]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2D3510] mb-1">
                  Descripción completa
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Describe el aroma, presentación y por qué encanta..."
                  className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510] focus:outline-none focus:border-[#2D3510]"
                />
              </div>
            </div>

            {/* Pricing, Status & Stock */}
            <div className="bg-white rounded-2xl border border-[#2D3510]/12 p-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#2D3510] mb-1">
                    Precio actual (CLP) *
                  </label>
                  <input
                    type="number"
                    min={100}
                    step={10}
                    required
                    value={form.price || ""}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        price: Math.max(0, Number(e.target.value)),
                      }))
                    }
                    className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm font-bold text-[#2D3510] focus:outline-none focus:border-[#2D3510]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2D3510] mb-1">
                    Precio anterior tachado
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={10}
                    value={form.compareAtPrice ?? ""}
                    placeholder="Opcional"
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setForm((prev) => ({
                        ...prev,
                        compareAtPrice: val > 0 ? val : undefined,
                      }));
                    }}
                    className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510] focus:outline-none focus:border-[#2D3510]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#2D3510] mb-1">
                    Etiqueta / Badge
                  </label>
                  <input
                    type="text"
                    value={form.badge ?? ""}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, badge: e.target.value }))
                    }
                    placeholder="Ej. Nuevo · Favorito"
                    className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510] focus:outline-none focus:border-[#2D3510]"
                  />
                </div>
              </div>

              {/* Status selector */}
              <div>
                <label className="block text-xs font-semibold text-[#2D3510] mb-2">
                  Estado de disponibilidad en tienda
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {STATUS_OPTIONS.map((st) => {
                    const meta = PRODUCT_STATUS_META[st];
                    const active = form.status === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            status: st,
                            stock:
                              st === "agotado"
                                ? 0
                                : prev.stock === 0 && st === "disponible"
                                  ? 10
                                  : prev.stock,
                          }))
                        }
                        className={`text-left p-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                          active
                            ? "border-[#2D3510] bg-[#2D3510] text-[#FCFCE4] shadow-xs"
                            : "border-[#2D3510]/15 bg-[#FAF6EF] text-[#3D251E] hover:border-[#2D3510]/40"
                        }`}
                      >
                        <div className="font-semibold">{meta.label}</div>
                        <div
                          className={`text-[10px] mt-0.5 leading-tight ${
                            active ? "text-[#E1BFA6]" : "text-[#7A5E48]"
                          }`}
                        >
                          {meta.description}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Stock quantity control */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#2D3510]/10">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#2D3510] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.stock === null}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        stock: e.target.checked ? null : 10,
                      }))
                    }
                    className="rounded accent-[#2D3510] w-4 h-4"
                  />
                  Stock ilimitado / Elaboración bajo pedido
                </label>

                {form.stock !== null && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#5E5247]">
                      Stock actual:
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={9999}
                      value={form.stock}
                      onChange={(e) => {
                        const qty = Math.max(0, Math.floor(Number(e.target.value)));
                        setForm((prev) => ({
                          ...prev,
                          stock: qty,
                          status:
                            qty === 0 && prev.status === "disponible"
                              ? "agotado"
                              : qty > 0 && prev.status === "agotado"
                                ? "disponible"
                                : prev.status,
                        }));
                      }}
                      className="w-24 rounded-xl border border-[#2D3510]/20 bg-[#FAF6EF] px-3 py-1.5 text-sm font-bold text-[#2D3510] text-center"
                    />
                    <span className="text-xs text-[#7A5E48]">uds</span>
                  </div>
                )}
              </div>
            </div>

            {/* Families & Options */}
            <div className="bg-white rounded-2xl border border-[#2D3510]/12 p-4 space-y-4">
              <div>
                <span className="block text-xs font-semibold text-[#2D3510] mb-2">
                  Familias olfativas (para filtros)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {FAMILIES.map((fam) => {
                    const active = form.families.includes(fam);
                    return (
                      <button
                        key={fam}
                        type="button"
                        onClick={() => toggleFamily(fam)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer ${
                          active
                            ? "bg-[#2D3510] text-[#FCFCE4] border-[#2D3510]"
                            : "bg-[#FAF6EF] text-[#5E5247] border-[#2D3510]/15"
                        }`}
                      >
                        {fam}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-[#2D3510]/10 text-xs">
                <label className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FAF6EF] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.requiresScentSelection)}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        requiresScentSelection: e.target.checked,
                      }))
                    }
                    className="accent-[#2D3510] w-4 h-4"
                  />
                  <span>Selector de aroma</span>
                </label>

                <label className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FAF6EF] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.requiresFinishSelection)}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        requiresFinishSelection: e.target.checked,
                      }))
                    }
                    className="accent-[#2D3510] w-4 h-4"
                  />
                  <span>Selector de quemador</span>
                </label>

                <label className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FAF6EF] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.promoEligible2x10k)}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        promoEligible2x10k: e.target.checked,
                      }))
                    }
                    className="accent-[#2D3510] w-4 h-4"
                  />
                  <span>Promo 2 × $10.000</span>
                </label>
              </div>

              {/* Highlights */}
              <div className="pt-2 border-t border-[#2D3510]/10 space-y-2">
                <span className="block text-xs font-semibold text-[#2D3510]">
                  Puntos destacados (aparecen en "Detalles")
                </span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newHighlight}
                    onChange={(e) => setNewHighlight(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddHighlight();
                      }
                    }}
                    placeholder="Ej. Incluye caja regalo con lazo satinado"
                    className="flex-1 rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-xs text-[#2D3510]"
                  />
                  <button
                    type="button"
                    onClick={handleAddHighlight}
                    className="rounded-xl bg-[#2D3510] text-[#FCFCE4] px-3 py-2 text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Añadir
                  </button>
                </div>
                {form.highlights.length > 0 && (
                  <ul className="space-y-1">
                    {form.highlights.map((hl, idx) => (
                      <li
                        key={`${hl}-${idx}`}
                        className="flex items-center justify-between gap-2 bg-[#FAF6EF] px-3 py-1.5 rounded-lg text-xs text-[#3D251E]"
                      >
                        <span className="flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-[#485C34]" />
                          {hl}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              highlights: prev.highlights.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-[#8D7D6E] hover:text-[#E1725D] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>

          {/* Right Live Preview Column */}
          <div className="lg:col-span-5 space-y-4">
            <div className="sticky top-0 space-y-4">
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-[#7A5E48]">
                Vista previa en la tienda
              </div>

              <div className="bg-white rounded-2xl border border-[#2D3510]/12 overflow-hidden shadow-md">
                <div className="relative aspect-square bg-[#F3ECE0]">
                  <img
                    src={assetPath(form.image)}
                    alt={form.name || "Vista previa"}
                    className={`w-full h-full object-cover ${
                      form.status === "agotado" || form.stock === 0
                        ? "grayscale-[45%] brightness-90"
                        : ""
                    }`}
                  />
                  <div className="absolute top-3 left-3 right-3 flex justify-between items-start gap-2">
                    {form.status === "agotado" || form.stock === 0 ? (
                      <span className="rounded-full bg-[#3D251E] text-[#FCFCE4] px-3 py-1 text-[11px] font-semibold uppercase">
                        Agotado
                      </span>
                    ) : form.status === "proximamente" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#3182A1] text-white px-3 py-1 text-[11px] font-semibold">
                        <Clock className="w-3 h-3" />
                        Próximamente
                      </span>
                    ) : form.badge ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#2D3510] text-[#FCFCE4] px-3 py-1 text-[11px] font-medium">
                        <Sparkles className="w-3 h-3 text-[#E1BFA6]" />
                        {form.badge}
                      </span>
                    ) : null}
                    {discountPct > 0 && form.status !== "agotado" && (
                      <span className="ml-auto rounded-full bg-[#E1725D] text-white px-2.5 py-1 text-[11px] font-semibold">
                        -{discountPct}%
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 space-y-2">
                  <div className="flex justify-between text-[11px] uppercase tracking-[0.14em] text-[#7A5E48] font-medium">
                    <span>{form.category}</span>
                    <span>{form.weightOrSize}</span>
                  </div>
                  <h3 className="font-serif text-2xl text-[#2D3510] font-semibold">
                    {form.name || "Nombre de tu producto"}
                  </h3>
                  <p className="text-xs text-[#5E5247]">
                    {form.subtitle || "Subtítulo descriptivo"}
                  </p>

                  <div className="pt-4 border-t border-[#2D3510]/10 flex items-end justify-between">
                    <div>
                      {form.compareAtPrice && form.compareAtPrice > form.price && (
                        <div className="text-xs text-[#8D7D6E] line-through">
                          {formatCLP(form.compareAtPrice)}
                        </div>
                      )}
                      <div className="text-xl font-bold text-[#2D3510]">
                        {formatCLP(form.price || 0)}
                      </div>
                      {form.promoEligible2x10k && (
                        <div className="text-[11px] text-[#3D3A13] flex items-center gap-1">
                          <Flame className="w-3 h-3 text-[#E29242]" />2 × $10.000
                        </div>
                      )}
                    </div>

                    <span className="rounded-full bg-[#2D3510] text-[#FCFCE4] px-4 py-2 text-xs font-medium">
                      {form.status === "agotado" || form.stock === 0
                        ? "Agotado"
                        : form.status === "proximamente"
                          ? "Avísame"
                          : "+ Agregar"}
                    </span>
                  </div>
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-[#E1725D]/15 border border-[#E1725D]/40 px-3.5 py-2.5 text-xs text-[#9C3321]">
                  {error}
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 rounded-full border border-[#2D3510]/20 bg-white text-[#2D3510] py-3 text-sm font-medium hover:bg-[#F2E6CD]/40 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-full bg-[#2D3510] text-[#FCFCE4] py-3 text-sm font-semibold hover:bg-[#3D3A13] shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 text-[#E1BFA6]" />
                      {isEditing ? "Guardar cambios" : "Publicar producto"}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
