"use client";

import React, { useState } from "react";
import {
  Check,
  Clock,
  Flame,
  ImagePlus,
  Loader2,
  Palette,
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
  getProductFinishOptions,
  getProductScentOptions,
  type Fragrance,
  type Product,
  type ProductCategory,
  type ProductStatus,
  type ScentFamily,
  type WarmerFinish,
} from "@/data/catalog";
import { formatProductBadge } from "@/lib/campaigns";

interface ProductEditorModalProps {
  initialProduct: Product | null;
  fragrances: Fragrance[];
  finishes: WarmerFinish[];
  duoPromoEnabled?: boolean;
  duoPromoPrice?: number;
  onSave: (
    product: Product,
    updatedFragrances?: Fragrance[],
    updatedFinishes?: WarmerFinish[]
  ) => Promise<void>;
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

const WAX_COLOR_SWATCHES = [
  "#E59647",
  "#E1725D",
  "#6B442E",
  "#D6B78D",
  "#C16F23",
  "#485C34",
  "#8B293B",
  "#9B72AA",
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
    scentIds: undefined,
    requiresFinishSelection: false,
    finishIds: undefined,
    promoEligible2x10k: false,
    featured: false,
  };
}

export function ProductEditorModal({
  initialProduct,
  fragrances,
  finishes,
  duoPromoEnabled = true,
  duoPromoPrice = 10000,
  onSave,
  onClose,
}: ProductEditorModalProps) {
  const isEditing = Boolean(initialProduct);
  const [form, setForm] = useState<Product>(
    initialProduct ? { ...initialProduct } : makeEmptyProduct()
  );

  // Editable fragrance & ceramic finish drafts directly inside this product modal
  const [fragDrafts, setFragDrafts] = useState<Fragrance[]>(() =>
    fragrances.map((f) => ({ ...f }))
  );
  const [finishDrafts, setFinishDrafts] = useState<WarmerFinish[]>(() =>
    finishes.map((w) => ({ ...w }))
  );
  const [fragsModified, setFragsModified] = useState(false);
  const [finishesModified, setFinishesModified] = useState(false);

  // Quick-add new fragrance inside modal
  const [showNewFragForm, setShowNewFragForm] = useState(false);
  const [newFragName, setNewFragName] = useState("");
  const [newFragFamily, setNewFragFamily] = useState<ScentFamily>("Floral");
  const [newFragColor, setNewFragColor] = useState("#E1725D");
  const [newFragNotes, setNewFragNotes] = useState("");
  const [newFragLimited, setNewFragLimited] = useState(false);

  // Quick-add new ceramic finish inside modal
  const [showNewFinishForm, setShowNewFinishForm] = useState(false);
  const [newFinishName, setNewFinishName] = useState("");
  const [newFinishColor, setNewFinishColor] = useState("#3182A1");

  const [newHighlight, setNewHighlight] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Preview card selection state
  const previewScents = getProductScentOptions(form, fragDrafts);
  const previewFinishes = getProductFinishOptions(form, finishDrafts);
  const [previewScentId, setPreviewScentId] = useState<string>(
    previewScents[0]?.id ?? ""
  );
  const [previewFinishId, setPreviewFinishId] = useState<string>(
    previewFinishes[0]?.id ?? ""
  );

  const selectedPreviewScent =
    previewScents.find((f) => f.id === previewScentId) ?? previewScents[0];
  const selectedPreviewFinish =
    previewFinishes.find((w) => w.id === previewFinishId) ?? previewFinishes[0];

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

  const isCustomScentMode =
    Array.isArray(form.scentIds) && form.scentIds.length > 0;

  const toggleProductScent = (fragId: string) => {
    setForm((prev) => {
      const currentResolved = isCustomScentMode
        ? prev.scentIds || []
        : getProductScentOptions(prev, fragDrafts).map((f) => f.id);
      const exists = currentResolved.includes(fragId);
      if (exists && currentResolved.length === 1) {
        return prev;
      }
      const nextIds = exists
        ? currentResolved.filter((id) => id !== fragId)
        : [...currentResolved, fragId];
      return {
        ...prev,
        requiresScentSelection: true,
        scentIds: nextIds,
      };
    });
  };

  const handleUpdateFragColor = (fragId: string, nextHex: string) => {
    setFragDrafts((prev) =>
      prev.map((f) => (f.id === fragId ? { ...f, waxColor: nextHex } : f))
    );
    setFragsModified(true);
  };

  const handleCreateInlineFragrance = () => {
    const cleanName = newFragName.trim();
    if (!cleanName) {
      setError("Escribe un nombre para el nuevo aroma.");
      return;
    }
    setError(null);
    const baseSlug = cleanName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const created: Fragrance = {
      id: `${baseSlug || "aroma"}-${Date.now().toString(36)}`,
      name: cleanName,
      family: newFragFamily,
      notes: newFragNotes
        .split(",")
        .map((n) => n.trim())
        .filter(Boolean),
      mood: "Fragancia artesanal Paumonté",
      waxColor: newFragColor,
      intensity: 4,
      limitedEdition: newFragLimited,
      available: true,
    };

    const nextFrags = [created, ...fragDrafts];
    setFragDrafts(nextFrags);
    setFragsModified(true);

    setForm((prev) => {
      const currentIds =
        Array.isArray(prev.scentIds) && prev.scentIds.length > 0
          ? prev.scentIds
          : getProductScentOptions(prev, fragDrafts).map((f) => f.id);
      return {
        ...prev,
        requiresScentSelection: true,
        scentIds: Array.from(new Set([...currentIds, created.id])),
      };
    });
    setPreviewScentId(created.id);
    setNewFragName("");
    setNewFragNotes("");
    setNewFragLimited(false);
    setShowNewFragForm(false);
  };

  const isCustomFinishMode =
    Array.isArray(form.finishIds) && form.finishIds.length > 0;

  const toggleProductFinish = (finishId: string) => {
    setForm((prev) => {
      const currentResolved = isCustomFinishMode
        ? prev.finishIds || []
        : getProductFinishOptions(prev, finishDrafts).map((w) => w.id);
      const exists = currentResolved.includes(finishId);
      if (exists && currentResolved.length === 1) {
        return prev;
      }
      const nextIds = exists
        ? currentResolved.filter((id) => id !== finishId)
        : [...currentResolved, finishId];
      return {
        ...prev,
        requiresFinishSelection: true,
        finishIds: nextIds,
      };
    });
  };

  const handleUpdateFinishColor = (finishId: string, nextHex: string) => {
    setFinishDrafts((prev) =>
      prev.map((w) => (w.id === finishId ? { ...w, hex: nextHex } : w))
    );
    setFinishesModified(true);
  };

  const handleCreateInlineFinish = () => {
    const cleanName = newFinishName.trim();
    if (!cleanName) {
      setError("Escribe un nombre para el nuevo acabado/color.");
      return;
    }
    setError(null);
    const baseSlug = cleanName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const created: WarmerFinish = {
      id: `${baseSlug || "acabado"}-${Date.now().toString(36)}`,
      name: cleanName,
      hex: newFinishColor,
      note: "Acabado cerámico esmaltado artesanal",
      available: true,
    };

    setFinishDrafts((prev) => [...prev, created]);
    setFinishesModified(true);

    setForm((prev) => {
      const currentIds =
        Array.isArray(prev.finishIds) && prev.finishIds.length > 0
          ? prev.finishIds
          : getProductFinishOptions(prev, finishDrafts).map((w) => w.id);
      return {
        ...prev,
        requiresFinishSelection: true,
        finishIds: Array.from(new Set([...currentIds, created.id])),
      };
    });
    setPreviewFinishId(created.id);
    setNewFinishName("");
    setShowNewFinishForm(false);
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

      const finalProduct: Product = {
        ...form,
        name: form.name.trim(),
        subtitle: form.subtitle.trim() || "Elaboración artesanal Paumonté",
        slug: isEditing ? form.slug : slug || form.id,
        id: isEditing
          ? form.id
          : `${slug || "prod"}-${Date.now().toString(36)}`,
        badge: form.badge?.trim() || undefined,
        imageAlt: form.imageAlt?.trim() || form.name.trim(),
        compareAtPrice:
          form.compareAtPrice && form.compareAtPrice > form.price
            ? form.compareAtPrice
            : undefined,
        scentIds: form.requiresScentSelection ? form.scentIds : undefined,
        finishIds: form.requiresFinishSelection ? form.finishIds : undefined,
      };

      await onSave(
        finalProduct,
        fragsModified ? fragDrafts : undefined,
        finishesModified ? finishDrafts : undefined
      );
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

  const previewBadge = formatProductBadge(
    form,
    duoPromoEnabled,
    duoPromoPrice
  );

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
              {isEditing
                ? `Editar: ${initialProduct?.name}`
                : "Agregar Nuevo Producto"}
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

            {/* Aromas, Colores & Finishes Included */}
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
                  <span className="font-medium">Selector de aroma</span>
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
                  <span className="font-medium">Selector de quemador</span>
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
                  <span className="font-medium">
                    Promo 2 × {formatCLP(duoPromoPrice)}
                  </span>
                </label>
              </div>

              {/* Aromas & Colors Assignment + Color Picker */}
              {form.requiresScentSelection && (
                <div className="pt-3 border-t border-[#2D3510]/10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-[#2D3510] flex items-center gap-1.5">
                        <Palette className="w-3.5 h-3.5 text-[#9E7B42]" />
                        Aromas incluidos y colores de cera
                      </span>
                      <p className="text-[11px] text-[#7A5E48]">
                        Marca los aromas de este producto y haz clic en cualquier
                        círculo de color para editar el tono de la cera.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowNewFragForm((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#2D3510] text-[#FCFCE4] px-3 py-1.5 text-[11px] font-semibold hover:bg-[#3D3A13] cursor-pointer"
                    >
                      <Plus className="w-3 h-3 text-[#E1BFA6]" />
                      {showNewFragForm ? "Cerrar" : "Crear aroma nuevo"}
                    </button>
                  </div>

                  {/* Scope selector: All active vs Specific */}
                  <div className="flex flex-wrap gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, scentIds: undefined }))
                      }
                      className={`px-3 py-1 rounded-full border cursor-pointer font-medium ${
                        !isCustomScentMode
                          ? "bg-[#2D3510] text-[#FCFCE4] border-[#2D3510]"
                          : "bg-[#FAF6EF] text-[#5E5247] border-[#2D3510]/15"
                      }`}
                    >
                      Usar todos los aromas del catálogo
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          scentIds:
                            prev.scentIds && prev.scentIds.length > 0
                              ? prev.scentIds
                              : getProductScentOptions(prev, fragDrafts).map(
                                  (f) => f.id
                                ),
                        }))
                      }
                      className={`px-3 py-1 rounded-full border cursor-pointer font-medium ${
                        isCustomScentMode
                          ? "bg-[#2D3510] text-[#FCFCE4] border-[#2D3510]"
                          : "bg-[#FAF6EF] text-[#5E5247] border-[#2D3510]/15"
                      }`}
                    >
                      Elegir aromas específicos ({previewScents.length})
                    </button>
                  </div>

                  {/* Aroma rows with inline color pickers */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {fragDrafts.map((frag) => {
                      const included = isCustomScentMode
                        ? form.scentIds?.includes(frag.id)
                        : previewScents.some((s) => s.id === frag.id);

                      return (
                        <div
                          key={frag.id}
                          className={`flex items-center justify-between gap-2 p-2 rounded-xl border transition-colors ${
                            included
                              ? "border-[#2D3510]/35 bg-[#FAF6EF]"
                              : "border-[#2D3510]/10 bg-white opacity-70"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleProductScent(frag.id)}
                            className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                          >
                            <span
                              className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                                included
                                  ? "bg-[#2D3510] border-[#2D3510] text-[#FCFCE4]"
                                  : "bg-white border-[#2D3510]/25"
                              }`}
                            >
                              {included && <Check className="w-3 h-3" />}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-[#2D3510] truncate">
                                {frag.name}
                              </div>
                              <div className="text-[10px] text-[#7A5E48] truncate">
                                {frag.family}
                                {frag.limitedEdition ? " · Ed. Limitada" : ""}
                              </div>
                            </div>
                          </button>

                          <label
                            title={`Editar color de ${frag.name}`}
                            className="inline-flex items-center gap-1 cursor-pointer shrink-0 bg-white border border-[#2D3510]/15 rounded-full px-1.5 py-0.5"
                          >
                            <input
                              type="color"
                              value={frag.waxColor}
                              onChange={(e) =>
                                handleUpdateFragColor(frag.id, e.target.value)
                              }
                              aria-label={`Color de ${frag.name}`}
                              className="w-5 h-5 rounded-full border-0 p-0 bg-transparent cursor-pointer"
                            />
                            <span className="text-[10px] font-mono text-[#5E5247]">
                              {frag.waxColor}
                            </span>
                          </label>
                        </div>
                      );
                    })}
                  </div>

                  {/* Quick Create New Fragrance Inside Modal */}
                  {showNewFragForm && (
                    <div className="rounded-2xl bg-[#F2E6CD]/65 border border-[#2D3510]/15 p-3.5 space-y-2.5">
                      <div className="text-xs font-semibold text-[#2D3510]">
                        Nuevo aroma para incluir en esta publicación
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          value={newFragName}
                          onChange={(e) => setNewFragName(e.target.value)}
                          placeholder="Ej. Lavanda & Bergamota"
                          className="rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs text-[#2D3510]"
                        />
                        <select
                          value={newFragFamily}
                          onChange={(e) =>
                            setNewFragFamily(e.target.value as ScentFamily)
                          }
                          className="rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs text-[#2D3510]"
                        >
                          {FAMILIES.map((f) => (
                            <option key={f} value={f}>
                              {f}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-medium text-[#3D251E]">
                          Color de cera:
                        </span>
                        <input
                          type="color"
                          value={newFragColor}
                          onChange={(e) => setNewFragColor(e.target.value)}
                          className="w-8 h-7 rounded cursor-pointer border border-[#2D3510]/20 bg-white"
                        />
                        <div className="flex flex-wrap gap-1">
                          {WAX_COLOR_SWATCHES.map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              onClick={() => setNewFragColor(hex)}
                              className={`w-5 h-5 rounded-full border cursor-pointer ${
                                newFragColor.toUpperCase() === hex
                                  ? "border-[#2D3510] scale-110"
                                  : "border-black/20"
                              }`}
                              style={{ backgroundColor: hex }}
                              aria-label={`Color sugerido ${hex}`}
                            />
                          ))}
                        </div>
                      </div>

                      <input
                        type="text"
                        value={newFragNotes}
                        onChange={(e) => setNewFragNotes(e.target.value)}
                        placeholder="Notas (ej. Lavanda silvestre, bergamota, sándalo)"
                        className="w-full rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs text-[#2D3510]"
                      />

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <label className="inline-flex items-center gap-1.5 text-[11px] text-[#2D3510] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newFragLimited}
                            onChange={(e) =>
                              setNewFragLimited(e.target.checked)
                            }
                            className="accent-[#2D3510]"
                          />
                          Edición Limitada
                        </label>
                        <button
                          type="button"
                          onClick={handleCreateInlineFragrance}
                          className="rounded-full bg-[#2D3510] text-[#FCFCE4] px-4 py-1.5 text-xs font-semibold hover:bg-[#3D3A13] cursor-pointer"
                        >
                          + Añadir aroma a este producto
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Warmers / Ceramic Finishes Assignment & Color Picker */}
              {form.requiresFinishSelection && (
                <div className="pt-3 border-t border-[#2D3510]/10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-[#2D3510] flex items-center gap-1.5">
                        <Palette className="w-3.5 h-3.5 text-[#3182A1]" />
                        Colores / acabados de quemador incluidos
                      </span>
                      <p className="text-[11px] text-[#7A5E48]">
                        Activa los acabados disponibles o ajusta el color del
                        esmalte.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowNewFinishForm((v) => !v)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#2D3510] text-[#FCFCE4] px-3 py-1.5 text-[11px] font-semibold hover:bg-[#3D3A13] cursor-pointer"
                    >
                      <Plus className="w-3 h-3 text-[#E1BFA6]" />
                      {showNewFinishForm ? "Cerrar" : "Nuevo color quemador"}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {finishDrafts.map((w) => {
                      const included = isCustomFinishMode
                        ? form.finishIds?.includes(w.id)
                        : previewFinishes.some((pw) => pw.id === w.id);

                      return (
                        <div
                          key={w.id}
                          className={`flex items-center justify-between gap-2 p-2 rounded-xl border ${
                            included
                              ? "border-[#2D3510]/35 bg-[#FAF6EF]"
                              : "border-[#2D3510]/10 bg-white opacity-70"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleProductFinish(w.id)}
                            className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
                          >
                            <span
                              className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                                included
                                  ? "bg-[#2D3510] border-[#2D3510] text-[#FCFCE4]"
                                  : "bg-white border-[#2D3510]/25"
                              }`}
                            >
                              {included && <Check className="w-3 h-3" />}
                            </span>
                            <span className="text-xs font-semibold text-[#2D3510] truncate">
                              {w.name}
                            </span>
                          </button>

                          <label className="inline-flex items-center gap-1 cursor-pointer shrink-0 bg-white border border-[#2D3510]/15 rounded-full px-1.5 py-0.5">
                            <input
                              type="color"
                              value={w.hex}
                              onChange={(e) =>
                                handleUpdateFinishColor(w.id, e.target.value)
                              }
                              aria-label={`Color de ${w.name}`}
                              className="w-5 h-5 rounded-full border-0 p-0 bg-transparent cursor-pointer"
                            />
                            <span className="text-[10px] font-mono text-[#5E5247]">
                              {w.hex}
                            </span>
                          </label>
                        </div>
                      );
                    })}
                  </div>

                  {showNewFinishForm && (
                    <div className="rounded-2xl bg-[#F2E6CD]/65 border border-[#2D3510]/15 p-3 flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={newFinishName}
                        onChange={(e) => setNewFinishName(e.target.value)}
                        placeholder="Ej. Verde Salvia Mate"
                        className="flex-1 min-w-[160px] rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs text-[#2D3510]"
                      />
                      <input
                        type="color"
                        value={newFinishColor}
                        onChange={(e) => setNewFinishColor(e.target.value)}
                        className="w-9 h-8 rounded border border-[#2D3510]/20 bg-white cursor-pointer"
                      />
                      <button
                        type="button"
                        onClick={handleCreateInlineFinish}
                        className="rounded-full bg-[#2D3510] text-[#FCFCE4] px-3.5 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        + Añadir color
                      </button>
                    </div>
                  )}
                </div>
              )}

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
                              highlights: prev.highlights.filter(
                                (_, i) => i !== idx
                              ),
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

          {/* Right Live Preview Column (mirrors Storefront Card + Scent/Finish selectors!) */}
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
                    ) : previewBadge ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#2D3510] text-[#FCFCE4] px-3 py-1 text-[11px] font-medium">
                        <Sparkles className="w-3 h-3 text-[#E1BFA6]" />
                        {previewBadge}
                      </span>
                    ) : null}
                    {discountPct > 0 && form.status !== "agotado" && (
                      <span className="ml-auto rounded-full bg-[#E1725D] text-white px-2.5 py-1 text-[11px] font-semibold">
                        -{discountPct}%
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <div>
                    <div className="flex justify-between text-[11px] uppercase tracking-[0.14em] text-[#7A5E48] font-medium">
                      <span>{form.category}</span>
                      <span>{form.weightOrSize}</span>
                    </div>
                    <h3 className="font-serif text-2xl text-[#2D3510] font-semibold mt-1">
                      {form.name || "Nombre de tu producto"}
                    </h3>
                    <p className="text-xs text-[#5E5247]">
                      {form.subtitle || "Subtítulo descriptivo"}
                    </p>
                  </div>

                  {/* Interactive Preview: Aromas & Colors */}
                  {form.requiresScentSelection && previewScents.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#5E5247] font-medium">Aroma:</span>
                        <span className="text-[#2D3510] font-semibold flex items-center gap-1.5">
                          <span
                            className="w-2.5 h-2.5 rounded-full border border-black/15"
                            style={{
                              backgroundColor: selectedPreviewScent?.waxColor,
                            }}
                          />
                          {selectedPreviewScent?.name}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {previewScents.map((frag) => {
                          const active = frag.id === selectedPreviewScent?.id;
                          return (
                            <button
                              key={frag.id}
                              type="button"
                              onClick={() => setPreviewScentId(frag.id)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border cursor-pointer ${
                                active
                                  ? "bg-[#2D3510] text-[#FCFCE4] border-[#2D3510]"
                                  : "bg-[#FAF6EF] text-[#3D251E] border-[#2D3510]/15"
                              }`}
                            >
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: frag.waxColor }}
                              />
                              {frag.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Interactive Preview: Ceramic Finishes */}
                  {form.requiresFinishSelection && previewFinishes.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#5E5247] font-medium">
                          Acabado:
                        </span>
                        <span className="text-[#2D3510] font-semibold">
                          {selectedPreviewFinish?.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {previewFinishes.map((finish) => {
                          const active = finish.id === selectedPreviewFinish?.id;
                          return (
                            <button
                              key={finish.id}
                              type="button"
                              onClick={() => setPreviewFinishId(finish.id)}
                              className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                                active
                                  ? "border-[#2D3510] scale-110"
                                  : "border-[#2D3510]/20"
                              }`}
                              style={{ backgroundColor: finish.hex }}
                              aria-label={finish.name}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}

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
                      {form.promoEligible2x10k && duoPromoEnabled && (
                        <div className="text-[11px] text-[#3D3A13] flex items-center gap-1">
                          <Flame className="w-3 h-3 text-[#E29242]" />2 ×{" "}
                          {formatCLP(duoPromoPrice)}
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
