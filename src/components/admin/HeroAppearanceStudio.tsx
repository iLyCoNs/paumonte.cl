"use client";

import React, { useEffect, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Film,
  ImagePlus,
  Images,
  LayoutTemplate,
  Loader2,
  Palette,
  Play,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import {
  assetPath,
  type HeroLayoutOrder,
  type HeroPaddingSize,
  type HeroShowcaseAspect,
  type HeroShowcaseMode,
  type HeroShowcaseShape,
  type HeroShowcaseTransition,
  type HeroTextAlign,
  type SiteConfig,
} from "@/data/catalog";
import { resolveHeroVisuals } from "@/lib/campaigns";
import { STUDIO_IMAGE_PRESETS, compressImageFile } from "@/lib/imageUtils";

interface HeroAppearanceStudioProps {
  draft: SiteConfig;
  setDraft: React.Dispatch<React.SetStateAction<SiteConfig>>;
}

const QUICK_BG_SWATCHES = [
  { label: "Oliva", hex: "#2D3510" },
  { label: "Obsidiana", hex: "#15120F" },
  { label: "Vino Navidad", hex: "#5D1915" },
  { label: "Crema Cálida", hex: "#FAF6EF" },
  { label: "Bosque Nocturno", hex: "#1D2A1E" },
  { label: "Terracota", hex: "#7A2F23" },
];

const CTA_TARGET_OPTIONS = [
  { label: "Catálogo completo (#catalogo)", value: "#catalogo" },
  { label: "Armador Pack Dúo (#duo-promo)", value: "#duo-promo" },
  { label: "Guía de Aromas (#aromas)", value: "#aromas" },
  { label: "Guías y Regalos (/guias)", value: "/guias" },
  { label: "Kits & Quemadores", value: "/categoria/kits-y-quemadores" },
  { label: "Discovery Sets", value: "/categoria/discovery-sets" },
  { label: "Edición Limitada", value: "/categoria/edicion-limitada" },
];

export function HeroAppearanceStudio({
  draft,
  setDraft,
}: HeroAppearanceStudioProps) {
  const [uploading, setUploading] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [previewIdx, setPreviewIdx] = useState(0);

  const showcaseImages =
    draft.heroShowcaseImages && draft.heroShowcaseImages.length > 0
      ? draft.heroShowcaseImages
      : ["/images/hero-ritual.jpg"];

  const mode: HeroShowcaseMode = draft.heroShowcaseMode || "single";
  const intervalSec = draft.heroShowcaseIntervalSec || 4;
  const visuals = resolveHeroVisuals(draft);

  useEffect(() => {
    if (mode !== "carousel" || showcaseImages.length <= 1) {
      setPreviewIdx(0);
      return;
    }
    const timer = window.setInterval(() => {
      setPreviewIdx((prev) => (prev + 1) % showcaseImages.length);
    }, Math.max(2000, intervalSec * 1000));
    return () => window.clearInterval(timer);
  }, [mode, showcaseImages.length, intervalSec]);

  const safePreviewImg =
    showcaseImages[previewIdx % showcaseImages.length] || "/images/hero-ritual.jpg";

  const updateImages = (
    updater: (prev: string[]) => string[],
    autoSwitchToCarousel = false
  ) => {
    setDraft((prev) => {
      const current = prev.heroShowcaseImages || ["/images/hero-ritual.jpg"];
      const next = updater(current);
      const nextMode: HeroShowcaseMode =
        next.length === 0
          ? "hidden"
          : autoSwitchToCarousel && next.length > 1
            ? "carousel"
            : prev.heroShowcaseMode === "hidden"
              ? next.length > 1
                ? "carousel"
                : "single"
              : prev.heroShowcaseMode || "single";
      return {
        ...prev,
        heroShowcaseImages: next,
        heroShowcaseMode: nextMode,
      };
    });
  };

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    setUploadError(null);
    try {
      const compressed: string[] = [];
      for (const file of Array.from(files).slice(0, 5)) {
        const dataUrl = await compressImageFile(file, 960, 0.84);
        compressed.push(dataUrl);
      }
      updateImages(
        (prev) => [...prev, ...compressed].slice(0, 8),
        true
      );
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "No se pudo subir la imagen."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleAddExternalUrl = () => {
    const clean = urlInput.trim();
    if (!clean) return;
    if (!clean.startsWith("https://") && !clean.startsWith("/")) {
      setUploadError("La URL debe empezar con https:// o /images/...");
      return;
    }
    setUploadError(null);
    updateImages(
      (prev) => (prev.includes(clean) ? prev : [...prev, clean].slice(0, 8)),
      true
    );
    setUrlInput("");
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    updateImages((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const removeImage = (idx: number) => {
    updateImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const toggleStudioPreset = (path: string) => {
    updateImages((prev) => {
      if (prev.includes(path)) {
        return prev.filter((item) => item !== path);
      }
      return [...prev, path].slice(0, 8);
    }, true);
  };

  const applyEditorialCarouselStarter = () => {
    setDraft((prev) => ({
      ...prev,
      heroShowcaseMode: "carousel",
      heroShowcaseImages: [
        "/images/hero-ritual.jpg",
        "/images/kit-inicio.jpg",
        "/images/discovery-set-8.jpg",
        "/images/edicion-limitada.jpg",
      ],
      heroShowcaseIntervalSec: 4,
      heroShowcaseTransition: "fade",
    }));
  };

  const updatePillar = (index: 0 | 1 | 2, val: string) => {
    setDraft((prev) => {
      const next: [string, string, string] = [...prev.heroPillars];
      next[index] = val;
      return { ...prev, heroPillars: next };
    });
  };

  const isCentered = draft.heroTextAlign === "center";
  const isMediaFirst =
    draft.heroLayoutOrder === "media_first" && mode !== "hidden";

  return (
    <div className="pt-4 border-t border-[#2D3510]/10 space-y-6">
      {/* Live Mini Preview */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-semibold text-[#2D3510] flex items-center gap-1.5">
            <LayoutTemplate className="w-4 h-4 text-[#9E7B42]" />
            Vista Previa Instantánea de Portada
          </div>
          <span className="text-[11px] text-[#6F6255]">
            Modo actual:{" "}
            <strong>
              {mode === "hidden"
                ? "Solo Fondo y Video (sin foto)"
                : mode === "carousel"
                  ? `Rotación automática (${showcaseImages.length} fotos cada ${intervalSec}s)`
                  : "Foto fija única"}
            </strong>
          </span>
        </div>

        <div
          style={{
            backgroundColor: visuals.heroBgHex,
            backgroundImage:
              visuals.heroBgCss !== visuals.heroBgHex
                ? visuals.heroBgCss
                : undefined,
          }}
          className="relative rounded-2xl overflow-hidden border border-[#2D3510]/15 p-5 sm:p-6 transition-colors"
        >
          {draft.heroVideoEnabled && (
            <div className="absolute top-3 right-3 z-20 inline-flex items-center gap-1 rounded-full bg-black/45 text-[#FCFCE4] px-2.5 py-0.5 text-[10px] font-medium">
              <Film className="w-3 h-3 text-[#E1BFA6]" />
              Video fondo ({draft.heroVideoOpacity}%)
            </div>
          )}

          <div
            className={`relative z-10 grid gap-5 items-center ${
              mode === "hidden"
                ? "grid-cols-1"
                : "grid-cols-1 md:grid-cols-12"
            }`}
          >
            <div
              className={`space-y-2.5 ${
                mode === "hidden"
                  ? isCentered
                    ? "text-center mx-auto max-w-xl"
                    : "max-w-xl"
                  : isMediaFirst
                    ? `md:col-span-7 md:order-2 ${isCentered ? "text-center" : ""}`
                    : `md:col-span-7 ${isCentered ? "text-center" : ""}`
              }`}
            >
              {draft.heroEyebrowVisible !== false && (
                <div
                  style={{
                    backgroundColor: visuals.heroEyebrowBgCss,
                    color: visuals.heroEyebrowTextHex,
                    borderColor: visuals.heroEyebrowBorderHex,
                  }}
                  className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[9px] uppercase tracking-wider"
                >
                  {draft.heroEyebrow}
                </div>
              )}

              <div
                style={{ color: visuals.heroTitleHex }}
                className="font-serif text-xl sm:text-2xl font-semibold leading-tight"
              >
                {draft.heroTitle}{" "}
                {draft.heroTitleHighlight && (
                  <em style={{ color: visuals.heroHighlightHex }}>
                    {draft.heroTitleHighlight}
                  </em>
                )}
              </div>

              <p
                style={{ color: visuals.heroSubtitleHex }}
                className="text-[11px] line-clamp-2"
              >
                {draft.heroSubtitle}
              </p>

              {draft.heroPillarsVisible !== false && (
                <div
                  style={{ color: visuals.heroTrustHex }}
                  className="font-serif italic text-xs"
                >
                  {draft.heroPillars.filter(Boolean).join(" · ")}
                </div>
              )}

              <div
                className={`flex flex-wrap gap-2 pt-1 ${
                  isCentered ? "justify-center" : ""
                }`}
              >
                <span
                  style={{
                    backgroundColor: visuals.heroPrimaryBtnBgHex,
                    color: visuals.heroPrimaryBtnTextHex,
                  }}
                  className="rounded-full px-3 py-1 text-[10px] font-semibold"
                >
                  {draft.heroPrimaryCta}
                </span>
                {draft.heroSecondaryBtnVisible !== false &&
                  draft.duoPromoEnabled &&
                  draft.heroSecondaryCta && (
                    <span
                      style={{
                        backgroundColor: visuals.heroSecondaryBtnBgCss,
                        borderColor: visuals.heroSecondaryBtnBorderHex,
                        color: visuals.heroSecondaryBtnTextHex,
                      }}
                      className="rounded-full border px-3 py-1 text-[10px]"
                    >
                      {draft.heroSecondaryCta}
                    </span>
                  )}
              </div>
            </div>

            {mode !== "hidden" && (
              <div
                className={`md:col-span-5 flex justify-center ${
                  isMediaFirst ? "md:order-1 md:justify-start" : "md:justify-end"
                }`}
              >
                <div
                  style={{ borderColor: visuals.heroShowcaseBorderHex }}
                  className={`relative w-36 sm:w-44 overflow-hidden border shadow-lg bg-[#1D2309] ${
                    draft.heroShowcaseAspect === "square"
                      ? "aspect-square"
                      : draft.heroShowcaseAspect === "landscape"
                        ? "aspect-[4/3]"
                        : "aspect-[4/5]"
                  } ${
                    draft.heroShowcaseShape === "arch"
                      ? "rounded-t-full rounded-b-2xl"
                      : draft.heroShowcaseShape === "sharp"
                        ? "rounded-lg"
                        : "rounded-2xl"
                  }`}
                >
                  <img
                    src={assetPath(safePreviewImg)}
                    alt="Vista previa foto de portada"
                    className="w-full h-full object-cover"
                  />
                  {draft.heroShowcaseShowOverlay !== false && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2.5 text-[#FCFCE4]">
                      <div className="text-[8px] uppercase text-[#E1BFA6]">
                        {draft.heroShowcaseBadge}
                      </div>
                      <div className="font-serif text-[11px] leading-tight line-clamp-1">
                        {draft.heroShowcaseTitle}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mode Selector + Multi-Photo Carousel Gallery */}
      <div className="rounded-2xl bg-[#FAF6EF] border border-[#2D3510]/12 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-[#2D3510] flex items-center gap-1.5">
              <Images className="w-4 h-4 text-[#9E7B42]" />
              Foto de Portada: Rotación, Cambio o Solo Fondo
            </h4>
            <p className="text-[11px] text-[#5E5247]">
              Elige si la portada muestra 1 foto fija, un carrusel que rota solo,
              o si prefieres quitar la foto para lucir únicamente tu video/fondo.
            </p>
          </div>
          <button
            type="button"
            onClick={applyEditorialCarouselStarter}
            className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#2D3510] hover:bg-[#3D3A13] text-[#FCFCE4] px-3 py-1.5 text-[11px] font-semibold cursor-pointer"
          >
            <Play className="w-3 h-3 text-[#E1BFA6]" />
            Activar Carrusel con 4 Fotos Oficiales
          </button>
        </div>

        {/* 3 Mode Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {[
            {
              id: "single" as HeroShowcaseMode,
              title: "Foto fija (1 imagen)",
              desc: "Muestra solo la foto #1 de tu lista",
              icon: ImagePlus,
            },
            {
              id: "carousel" as HeroShowcaseMode,
              title: "Carrusel rotativo",
              desc: "Va cambiando sola entre varias fotos",
              icon: Images,
            },
            {
              id: "hidden" as HeroShowcaseMode,
              title: "Quitar foto (solo fondo)",
              desc: "Deja libre el fondo y video ambiental",
              icon: EyeOff,
            },
          ].map((item) => {
            const Icon = item.icon;
            const active = mode === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  setDraft((prev) => ({ ...prev, heroShowcaseMode: item.id }))
                }
                className={`text-left rounded-2xl border p-3 transition-all cursor-pointer ${
                  active
                    ? "bg-[#2D3510] text-[#FCFCE4] border-[#2D3510] shadow-xs"
                    : "bg-white text-[#2D3510] border-[#2D3510]/15 hover:border-[#2D3510]/40"
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-bold">
                  <Icon
                    className={`w-4 h-4 ${
                      active ? "text-[#E1BFA6]" : "text-[#9E7B42]"
                    }`}
                  />
                  {item.title}
                </div>
                <div
                  className={`text-[11px] mt-0.5 ${
                    active ? "text-[#FCFCE4]/80" : "text-[#6F6255]"
                  }`}
                >
                  {item.desc}
                </div>
              </button>
            );
          })}
        </div>

        {/* Photo Manager (shown unless intentionally hidden, or let them manage anyway) */}
        {mode !== "hidden" && (
          <div className="space-y-4 pt-2 border-t border-[#2D3510]/10">
            {/* Upload + External URL */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
              <label className="lg:col-span-5 border-2 border-dashed border-[#2D3510]/25 hover:border-[#2D3510] rounded-2xl p-3 flex items-center justify-center gap-2.5 text-center cursor-pointer bg-white transition-colors">
                {uploading ? (
                  <Loader2 className="w-5 h-5 text-[#2D3510] animate-spin shrink-0" />
                ) : (
                  <Upload className="w-5 h-5 text-[#2D3510] shrink-0" />
                )}
                <div className="text-left">
                  <div className="text-xs font-semibold text-[#2D3510]">
                    Subir 1 o varias fotos desde tu equipo
                  </div>
                  <div className="text-[10px] text-[#7A5E48]">
                    JPG, PNG o WebP (máx. 8 fotos en portada)
                  </div>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={(e) => handleUploadFiles(e.target.files)}
                />
              </label>

              <div className="lg:col-span-7 flex gap-2">
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="Pegar URL de foto (https://... o /images/...)"
                  className="flex-1 rounded-xl border border-[#2D3510]/15 bg-white px-3 py-2 text-xs text-[#2D3510]"
                />
                <button
                  type="button"
                  onClick={handleAddExternalUrl}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#2D3510] hover:bg-[#3D3A13] text-[#FCFCE4] px-3.5 py-2 text-xs font-semibold cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Agregar
                </button>
              </div>
            </div>

            {uploadError && (
              <div className="text-xs font-medium text-[#9C3321]">
                {uploadError}
              </div>
            )}

            {/* Studio Preset Toggle Pills */}
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold text-[#5E5247]">
                Agregar o quitar rápido fotos de tu catálogo:
              </div>
              <div className="flex flex-wrap gap-1.5">
                {STUDIO_IMAGE_PRESETS.map((preset) => {
                  const included = showcaseImages.includes(preset.path);
                  return (
                    <button
                      key={preset.path}
                      type="button"
                      onClick={() => toggleStudioPreset(preset.path)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border cursor-pointer transition-colors ${
                        included
                          ? "bg-[#2D3510] text-[#FCFCE4] border-[#2D3510]"
                          : "bg-white text-[#3D251E] border-[#2D3510]/15 hover:border-[#2D3510]/40"
                      }`}
                    >
                      <span>{included ? "✓" : "+"}</span>
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Slides List */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold text-[#5E5247]">
                Fotos activas en portada ({showcaseImages.length}/8):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {showcaseImages.map((src, idx) => (
                  <div
                    key={`${src.slice(0, 32)}-${idx}`}
                    className="rounded-xl bg-white border border-[#2D3510]/12 p-2 flex items-center gap-2.5"
                  >
                    <img
                      src={assetPath(src)}
                      alt={`Portada ${idx + 1}`}
                      className="w-12 h-14 rounded-lg object-cover border border-black/10 shrink-0"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-[11px] font-bold text-[#2D3510]">
                        {idx === 0 ? "#1 Principal" : `Foto #${idx + 1}`}
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveImage(idx, -1)}
                          title="Subir orden"
                          className="p-1 rounded-md border border-[#2D3510]/15 text-[#2D3510] hover:bg-[#FAF6EF] disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === showcaseImages.length - 1}
                          onClick={() => moveImage(idx, 1)}
                          title="Bajar orden"
                          className="p-1 rounded-md border border-[#2D3510]/15 text-[#2D3510] hover:bg-[#FAF6EF] disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeImage(idx)}
                          title="Quitar de portada"
                          className="p-1 rounded-md border border-[#E1725D]/30 text-[#9C3321] hover:bg-[#E1725D]/15 cursor-pointer ml-auto"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Frame & Rotation Settings */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[#2D3510]/10">
              <div>
                <label className="block text-[11px] font-medium text-[#5E5247] mb-1">
                  Velocidad de rotación
                </label>
                <select
                  disabled={mode !== "carousel"}
                  value={intervalSec}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      heroShowcaseIntervalSec: Number(e.target.value),
                    }))
                  }
                  className="w-full rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs text-[#2D3510] disabled:opacity-50"
                >
                  {[2, 3, 4, 5, 7, 10, 12].map((sec) => (
                    <option key={sec} value={sec}>
                      Cada {sec} segundos
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#5E5247] mb-1">
                  Efecto al cambiar foto
                </label>
                <select
                  disabled={mode !== "carousel"}
                  value={draft.heroShowcaseTransition || "fade"}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      heroShowcaseTransition: e.target
                        .value as HeroShowcaseTransition,
                    }))
                  }
                  className="w-full rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs text-[#2D3510] disabled:opacity-50"
                >
                  <option value="fade">Desvanecido suave (Fade)</option>
                  <option value="slide">Deslizar lateral (Slide)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#5E5247] mb-1">
                  Formato / Proporción
                </label>
                <select
                  value={draft.heroShowcaseAspect || "portrait"}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      heroShowcaseAspect: e.target.value as HeroShowcaseAspect,
                    }))
                  }
                  className="w-full rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs text-[#2D3510]"
                >
                  <option value="portrait">Vertical Editorial (4:5)</option>
                  <option value="square">Cuadrado (1:1)</option>
                  <option value="landscape">Horizontal (4:3)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#5E5247] mb-1">
                  Bordes del marco
                </label>
                <select
                  value={draft.heroShowcaseShape || "rounded"}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      heroShowcaseShape: e.target.value as HeroShowcaseShape,
                    }))
                  }
                  className="w-full rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs text-[#2D3510]"
                >
                  <option value="rounded">Redondeado moderno</option>
                  <option value="arch">Arco Boutique</option>
                  <option value="sharp">Recto clásico</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-[#2D3510]">
              <label className="inline-flex items-center gap-2 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={draft.heroShowcaseShowOverlay !== false}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      heroShowcaseShowOverlay: e.target.checked,
                    }))
                  }
                  className="accent-[#2D3510] w-4 h-4"
                />
                Mostrar título oscuro sobre la foto
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer font-medium">
                <input
                  type="checkbox"
                  checked={draft.heroShowSeal !== false}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      heroShowSeal: e.target.checked,
                    }))
                  }
                  className="accent-[#2D3510] w-4 h-4"
                />
                Mostrar sello circular Paumonté
              </label>
            </div>
          </div>
        )}
      </div>

      {/* Layout, Colors, Pillars & Visibility Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left: Layout & Background Override */}
        <div className="rounded-2xl bg-[#FAF6EF] border border-[#2D3510]/12 p-4 space-y-3.5">
          <h4 className="text-xs uppercase tracking-wider font-bold text-[#7A5E48] flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5" />
            Diseño, Alineación y Color de Fondo
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[11px] font-medium text-[#5E5247] mb-1">
                Alineación de textos
              </label>
              <div className="flex rounded-xl border border-[#2D3510]/15 bg-white p-0.5">
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({ ...prev, heroTextAlign: "left" }))
                  }
                  className={`flex-1 inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold cursor-pointer ${
                    (draft.heroTextAlign || "left") === "left"
                      ? "bg-[#2D3510] text-[#FCFCE4]"
                      : "text-[#5E5247]"
                  }`}
                >
                  <AlignLeft className="w-3 h-3" />
                  Izq.
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({ ...prev, heroTextAlign: "center" }))
                  }
                  className={`flex-1 inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold cursor-pointer ${
                    draft.heroTextAlign === "center"
                      ? "bg-[#2D3510] text-[#FCFCE4]"
                      : "text-[#5E5247]"
                  }`}
                >
                  <AlignCenter className="w-3 h-3" />
                  Centro
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#5E5247] mb-1">
                Lado de la foto (PC)
              </label>
              <select
                disabled={mode === "hidden"}
                value={draft.heroLayoutOrder || "text_first"}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    heroLayoutOrder: e.target.value as HeroLayoutOrder,
                  }))
                }
                className="w-full rounded-xl border border-[#2D3510]/15 bg-white px-2.5 py-1.5 text-xs text-[#2D3510] disabled:opacity-50"
              >
                <option value="text_first">Foto a la derecha</option>
                <option value="media_first">Foto a la izquierda</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#5E5247] mb-1">
                Altura de portada
              </label>
              <select
                value={draft.heroPaddingY || "normal"}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    heroPaddingY: e.target.value as HeroPaddingSize,
                  }))
                }
                className="w-full rounded-xl border border-[#2D3510]/15 bg-white px-2.5 py-1.5 text-xs text-[#2D3510]"
              >
                <option value="compact">Compacta</option>
                <option value="normal">Estándar</option>
                <option value="spacious">Amplia (Editorial)</option>
              </select>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[11px] font-medium text-[#5E5247]">
                Color personalizado de fondo (opcional)
              </label>
              {draft.heroBgOverrideHex && (
                <button
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({ ...prev, heroBgOverrideHex: "" }))
                  }
                  className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#7A5E48] hover:text-[#2D3510] underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Usar color automático de campaña
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="color"
                value={draft.heroBgOverrideHex || visuals.heroBgHex}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    heroBgOverrideHex: e.target.value.toUpperCase(),
                  }))
                }
                aria-label="Selector de color de fondo de portada"
                className="w-9 h-8 rounded-lg border border-[#2D3510]/20 cursor-pointer bg-white p-0.5"
              />
              {QUICK_BG_SWATCHES.map((sw) => (
                <button
                  key={sw.hex}
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      heroBgOverrideHex: sw.hex,
                    }))
                  }
                  title={sw.label}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-medium border cursor-pointer ${
                    draft.heroBgOverrideHex?.toUpperCase() === sw.hex
                      ? "border-[#2D3510] bg-white font-bold text-[#2D3510]"
                      : "border-[#2D3510]/15 bg-white text-[#5E5247]"
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-black/15"
                    style={{ backgroundColor: sw.hex }}
                  />
                  {sw.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#5E5247] mb-1">
              Dónde lleva el botón principal
            </label>
            <select
              value={draft.heroPrimaryBtnTarget || "#catalogo"}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  heroPrimaryBtnTarget: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-xs text-[#2D3510]"
            >
              {CTA_TARGET_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right: Editable Pillars + Element Toggles */}
        <div className="rounded-2xl bg-[#FAF6EF] border border-[#2D3510]/12 p-4 space-y-3.5">
          <h4 className="text-xs uppercase tracking-wider font-bold text-[#7A5E48] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Pilares Poéticos y Elementos Visibles
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {([0, 1, 2] as const).map((idx) => (
              <div key={idx}>
                <label className="block text-[10px] font-medium text-[#5E5247] mb-1">
                  Pilar #{idx + 1}
                </label>
                <input
                  type="text"
                  value={draft.heroPillars[idx] || ""}
                  onChange={(e) => updatePillar(idx, e.target.value)}
                  className="w-full rounded-xl border border-[#2D3510]/15 bg-white px-2.5 py-1.5 text-xs text-[#2D3510]"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs text-[#2D3510]">
            {[
              {
                key: "heroEyebrowVisible" as const,
                label: "Mostrar cintillo superior",
                val: draft.heroEyebrowVisible !== false,
              },
              {
                key: "heroPillarsVisible" as const,
                label: "Mostrar frase de pilares",
                val: draft.heroPillarsVisible !== false,
              },
              {
                key: "heroSecondaryBtnVisible" as const,
                label: "Mostrar 2do botón (Dúo)",
                val: draft.heroSecondaryBtnVisible !== false,
              },
              {
                key: "heroBgBlurGlow" as const,
                label: "Mostrar halo de luz difuso",
                val: draft.heroBgBlurGlow !== false,
              },
              {
                key: "heroShowPillarsStrip" as const,
                label: "Mostrar barra inferior de beneficios",
                val: draft.heroShowPillarsStrip !== false,
              },
            ].map((toggle) => (
              <label
                key={toggle.key}
                className="flex items-center gap-2 rounded-xl bg-white border border-[#2D3510]/10 px-3 py-2 cursor-pointer font-medium"
              >
                <input
                  type="checkbox"
                  checked={toggle.val}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      [toggle.key]: e.target.checked,
                    }))
                  }
                  className="accent-[#2D3510] w-4 h-4"
                />
                {toggle.val ? (
                  <Eye className="w-3.5 h-3.5 text-[#485C34] shrink-0" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5 text-[#8D7D6E] shrink-0" />
                )}
                <span className="text-[11px]">{toggle.label}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
