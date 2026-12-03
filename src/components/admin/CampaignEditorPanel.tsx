"use client";

import React, { useEffect, useState } from "react";
import {
  CalendarClock,
  Check,
  Film,
  Globe,
  Loader2,
  MapPin,
  Megaphone,
  Radio,
  Save,
  Sparkles,
  Tag,
  Wand2,
} from "lucide-react";
import {
  DEFAULT_SITE_CONFIG,
  formatCLP,
  type CampaignPresetId,
  type Product,
  type SiteConfig,
} from "@/data/catalog";
import {
  CAMPAIGN_PRESETS,
  SEASONAL_EFFECT_OPTIONS,
  applyDiscountedPrice,
  formatChileDateTimeLabel,
  fromChileDatetimeLocalValue,
  getExactCampaignEndIso,
  toChileDatetimeLocalValue,
} from "@/lib/campaigns";
import { HeroAppearanceStudio } from "./HeroAppearanceStudio";

interface CampaignEditorPanelProps {
  siteConfig: SiteConfig;
  products: Product[];
  saving: boolean;
  onSave: (
    nextSiteConfig: SiteConfig,
    nextProducts?: Product[],
    successMsg?: string
  ) => Promise<void>;
}

export function CampaignEditorPanel({
  siteConfig,
  products,
  saving,
  onSave,
}: CampaignEditorPanelProps) {
  const [draft, setDraft] = useState<SiteConfig>(
    siteConfig || DEFAULT_SITE_CONFIG
  );
  const [priceDrafts, setPriceDrafts] = useState<
    Record<string, { price: string; compareAtPrice: string }>
  >({});
  const [indexNowLoading, setIndexNowLoading] = useState(false);
  const [indexNowFeedback, setIndexNowFeedback] = useState<string | null>(null);

  useEffect(() => {
    setDraft(siteConfig || DEFAULT_SITE_CONFIG);
  }, [siteConfig]);

  useEffect(() => {
    const map: Record<string, { price: string; compareAtPrice: string }> = {};
    for (const p of products) {
      map[p.id] = {
        price: String(p.price),
        compareAtPrice: p.compareAtPrice ? String(p.compareAtPrice) : "",
      };
    }
    setPriceDrafts(map);
  }, [products]);

  const handleApplyPreset = async (
    presetId: CampaignPresetId,
    publishImmediately: boolean
  ) => {
    const preset = CAMPAIGN_PRESETS[presetId];
    const nextEndsAt =
      presetId === "normal"
        ? ""
        : getExactCampaignEndIso(presetId, new Date());

    const nextConfig: SiteConfig = {
      ...draft,
      ...preset.patch,
      countdownEndsAt: nextEndsAt,
    };
    setDraft(nextConfig);

    if (publishImmediately) {
      await onSave(
        nextConfig,
        undefined,
        nextEndsAt
          ? `Campaña "${preset.name}" activada hasta el ${formatChileDateTimeLabel(
              nextEndsAt
            )} (hora Chile)`
          : `Campaña "${preset.name}" activada en la portada`
      );
    }
  };

  const buildUpdatedProducts = (): Product[] => {
    return products.map((p) => {
      const row = priceDrafts[p.id];
      if (!row) return p;
      const parsedPrice = Math.round(Number(row.price));
      const validPrice =
        Number.isFinite(parsedPrice) && parsedPrice >= 100
          ? parsedPrice
          : p.price;
      const parsedCompare = Math.round(Number(row.compareAtPrice));
      const validCompare =
        row.compareAtPrice.trim() !== "" &&
        Number.isFinite(parsedCompare) &&
        parsedCompare > validPrice
          ? parsedCompare
          : undefined;
      return {
        ...p,
        price: validPrice,
        compareAtPrice: validCompare,
      };
    });
  };

  const handlePublishAll = async (e: React.FormEvent) => {
    e.preventDefault();
    const updatedProducts = buildUpdatedProducts();
    await onSave(
      draft,
      updatedProducts,
      "Portada, campañas y todos los precios actualizados en la tienda"
    );
  };

  const handleTriggerIndexNow = async () => {
    setIndexNowLoading(true);
    setIndexNowFeedback(null);
    try {
      const res = await fetch("/api/seo/indexnow", { method: "POST" });
      const data = (await res.json()) as { message?: string };
      setIndexNowFeedback(
        data.message ||
          (res.ok
            ? "URLs enviadas a IndexNow."
            : "No se pudo notificar a IndexNow.")
      );
    } catch {
      setIndexNowFeedback("Error de red al notificar IndexNow.");
    } finally {
      setIndexNowLoading(false);
    }
  };

  const presetList = Object.values(CAMPAIGN_PRESETS);

  return (
    <form onSubmit={handlePublishAll} className="space-y-8">
      {/* Top Save Bar */}
      <div className="rounded-2xl bg-[#2D3510] text-[#FCFCE4] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-md">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#E1BFA6] font-semibold">
            <Sparkles className="w-4 h-4" />
            Centro de Campañas, Portada y Precios
          </div>
          <p className="text-xs sm:text-sm text-[#FCFCE4]/85 mt-1">
            Activa fechas comerciales en 1 clic (Black Friday, Navidad, CyberMonday, Mamá, San Valentín), edita textos del header y ajusta cualquier precio del catálogo.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-[#FCFCE4] hover:bg-[#E1BFA6] text-[#2D3510] px-6 py-3 text-sm font-semibold transition-colors shadow-sm cursor-pointer disabled:opacity-60"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Publicando...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Publicar Todos los Cambios
            </>
          )}
        </button>
      </div>

      {/* 1. 1-Click Presets */}
      <section className="bg-white rounded-3xl border border-[#2D3510]/12 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#2D3510] flex items-center gap-2">
              <Wand2 className="w-5 h-5 text-[#9E7B42]" />
              Modo Comercial y Presets de Temporada
            </h2>
            <p className="text-xs text-[#5E5247] mt-0.5">
              Cambia con 1 clic la estética completa de la portada, dock superior, efectos visuales y promo sugerida.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#2D3510] bg-[#F2E6CD] px-3 py-1 rounded-full self-start">
            Activo: {CAMPAIGN_PRESETS[draft.activeCampaignId]?.name}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {presetList.map((preset) => {
            const isSelected = draft.activeCampaignId === preset.id;
            const exactEndIso = getExactCampaignEndIso(preset.id);
            const exactEndText = exactEndIso
              ? formatChileDateTimeLabel(exactEndIso)
              : "";
            return (
              <div
                key={preset.id}
                className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-all ${
                  isSelected
                    ? "border-[#2D3510] bg-[#FAF6EF] shadow-sm"
                    : "border-[#2D3510]/12 bg-white hover:border-[#2D3510]/30"
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="w-8 h-8 rounded-full border border-black/15 shrink-0 shadow-2xs"
                      style={{ background: preset.previewSwatch }}
                    />
                    {isSelected && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#2D3510] text-[#FCFCE4] px-2.5 py-0.5 text-[10px] font-semibold">
                        <Check className="w-3 h-3" />
                        En uso
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-[#2D3510] leading-tight">
                    {preset.name}
                  </h3>
                  <p className="text-[11px] text-[#5E5247] leading-relaxed">
                    {preset.description}
                  </p>
                  <div className="text-[10px] font-medium text-[#485C34] bg-[#485C34]/8 rounded-lg px-2 py-1 leading-snug">
                    {exactEndText
                      ? `Fin exacto: ${exactEndText} Chile`
                      : preset.dateRuleLabel}
                  </div>
                </div>

                <div className="flex gap-1.5 pt-1">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleApplyPreset(preset.id, true)}
                    className={`flex-1 rounded-full py-2 px-3 text-xs font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#485C34] text-[#FCFCE4]"
                        : "bg-[#2D3510] text-[#FCFCE4] hover:bg-[#3D3A13]"
                    }`}
                  >
                    {isSelected ? "Reaplicar y Publicar" : "Activar en Portada"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Seasonal Effects + Countdown + Dock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Visual Effects & Countdown */}
        <section className="bg-white rounded-3xl border border-[#2D3510]/12 p-5 sm:p-6 space-y-4">
          <h3 className="font-serif text-xl font-semibold text-[#2D3510] flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#E29242]" />
            Efectos Exclusivos y Contador de Oferta
          </h3>

          <div>
            <span className="block text-xs font-semibold text-[#5E5247] mb-2">
              Efecto visual ambiental en la tienda pública
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SEASONAL_EFFECT_OPTIONS.map((opt) => {
                const active = draft.seasonalEffect === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, seasonalEffect: opt.id }))
                    }
                    className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                      active
                        ? "border-[#2D3510] bg-[#FAF6EF]"
                        : "border-[#2D3510]/12 hover:border-[#2D3510]/30"
                    }`}
                  >
                    <div className="text-xs font-semibold text-[#2D3510]">
                      {opt.label}
                    </div>
                    <div className="text-[11px] text-[#6F6255] mt-0.5 leading-snug">
                      {opt.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-3 border-t border-[#2D3510]/10 space-y-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#2D3510] cursor-pointer">
              <input
                type="checkbox"
                checked={draft.countdownEnabled}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    countdownEnabled: e.target.checked,
                    countdownEndsAt:
                      e.target.checked &&
                      !prev.countdownEndsAt &&
                      prev.activeCampaignId !== "normal"
                        ? getExactCampaignEndIso(prev.activeCampaignId)
                        : prev.countdownEndsAt,
                  }))
                }
                className="accent-[#2D3510] w-4 h-4"
              />
              <CalendarClock className="w-4 h-4 text-[#9E7B42]" />
              Mostrar reloj de cuenta regresiva en vivo
            </label>

            {draft.countdownEnabled && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#5E5247] mb-1">
                      Texto del contador
                    </label>
                    <input
                      type="text"
                      value={draft.countdownLabel}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          countdownLabel: e.target.value,
                        }))
                      }
                      placeholder="Ej. Oferta termina en"
                      className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#5E5247] mb-1">
                      Fecha y hora de término (Chile)
                    </label>
                    <input
                      type="datetime-local"
                      value={toChileDatetimeLocalValue(draft.countdownEndsAt)}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          countdownEndsAt: fromChileDatetimeLocalValue(
                            e.target.value
                          ),
                        }))
                      }
                      className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6F6255]">
                  <span>
                    Hora oficial de Chile. Al cumplirse esta fecha exacta, la
                    campaña finaliza automáticamente y la tienda vuelve a Clásico
                    Paumonté.
                  </span>
                  {draft.activeCampaignId !== "normal" && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          countdownEndsAt: getExactCampaignEndIso(
                            prev.activeCampaignId,
                            new Date()
                          ),
                        }))
                      }
                      className="shrink-0 font-semibold text-[#2D3510] underline hover:text-[#485C34] cursor-pointer"
                    >
                      Usar fecha exacta de campaña
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Top Dock & Header Editor */}
        <section className="bg-white rounded-3xl border border-[#2D3510]/12 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-serif text-xl font-semibold text-[#2D3510] flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-[#9E7B42]" />
              Dock Superior y Etiqueta Header
            </h3>
            <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2D3510] cursor-pointer">
              <input
                type="checkbox"
                checked={draft.announcementVisible}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    announcementVisible: e.target.checked,
                  }))
                }
                className="accent-[#2D3510] w-4 h-4"
              />
              Visible
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#5E5247] mb-1">
                Prefijo destacado del dock
              </label>
              <input
                type="text"
                value={draft.announcementBadge}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    announcementBadge: e.target.value,
                  }))
                }
                placeholder="Ej. BLACK FRIDAY / Alerce"
                className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5E5247] mb-1">
                Etiqueta junto al logo (Header)
              </label>
              <input
                type="text"
                value={draft.headerBadgeText}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    headerBadgeText: e.target.value,
                  }))
                }
                placeholder="Ej. Edición Navidad"
                className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5E5247] mb-1">
              Mensaje central del dock superior
            </label>
            <input
              type="text"
              value={draft.announcementText}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  announcementText: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5E5247] mb-1">
              Texto resaltado en color cálido
            </label>
            <input
              type="text"
              value={draft.announcementHighlight}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  announcementHighlight: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
            />
          </div>
        </section>
      </div>

      {/* 3. Hero Complete Content */}
      <section className="bg-white rounded-3xl border border-[#2D3510]/12 p-5 sm:p-6 space-y-4">
        <h3 className="font-serif text-xl font-semibold text-[#2D3510]">
          Contenido Completo de Portada (Hero Principal)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#5E5247] mb-1">
              Cintillo superior (Eyebrow)
            </label>
            <input
              type="text"
              value={draft.heroEyebrow}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, heroEyebrow: e.target.value }))
              }
              className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5E5247] mb-1">
              Título H1 principal
            </label>
            <input
              type="text"
              value={draft.heroTitle}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, heroTitle: e.target.value }))
              }
              className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5E5247] mb-1">
              Frase final destacada (cursiva)
            </label>
            <input
              type="text"
              value={draft.heroTitleHighlight}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  heroTitleHighlight: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#5E5247] mb-1">
            Subtítulo descriptivo de portada
          </label>
          <textarea
            rows={2}
            value={draft.heroSubtitle}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, heroSubtitle: e.target.value }))
            }
            className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label className="block text-xs font-medium text-[#5E5247] mb-1">
              Botón principal
            </label>
            <input
              type="text"
              value={draft.heroPrimaryCta}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  heroPrimaryCta: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5E5247] mb-1">
              Botón secundario (Dúo)
            </label>
            <input
              type="text"
              value={draft.heroSecondaryCta}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  heroSecondaryCta: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5E5247] mb-1">
              Etiqueta foto derecha
            </label>
            <input
              type="text"
              value={draft.heroShowcaseBadge}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  heroShowcaseBadge: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5E5247] mb-1">
              Título foto derecha
            </label>
            <input
              type="text"
              value={draft.heroShowcaseTitle}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  heroShowcaseTitle: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5E5247] mb-1">
              Bajada foto derecha
            </label>
            <input
              type="text"
              value={draft.heroShowcaseSubtitle}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  heroShowcaseSubtitle: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
            />
          </div>
        </div>

        {/* Dynamic Portada Studio: Photo Carousel / Removal / Layout / Colors / Visibility */}
        <HeroAppearanceStudio draft={draft} setDraft={setDraft} />

        {/* Video de Fondo de Portada */}
        <div className="pt-4 border-t border-[#2D3510]/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#2D3510] cursor-pointer">
              <input
                type="checkbox"
                checked={draft.heroVideoEnabled}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    heroVideoEnabled: e.target.checked,
                  }))
                }
                className="accent-[#2D3510] w-4 h-4"
              />
              <Film className="w-4 h-4 text-[#9E7B42]" />
              Mostrar video ambiental en loop de fondo en la portada
            </label>
            <button
              type="button"
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  heroVideoEnabled: true,
                  heroVideoUrl: DEFAULT_SITE_CONFIG.heroVideoUrl,
                  heroMobileVideoUrl: DEFAULT_SITE_CONFIG.heroMobileVideoUrl,
                  heroVideoOpacity: DEFAULT_SITE_CONFIG.heroVideoOpacity,
                }))
              }
              className="text-[11px] font-semibold text-[#7A5E48] hover:text-[#2D3510] underline underline-offset-2 cursor-pointer"
            >
              Usar videos oficiales predeterminados
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
            <div className="lg:col-span-4">
              <label className="block text-xs font-medium text-[#5E5247] mb-1">
                URL video Escritorio (MP4)
              </label>
              <input
                type="url"
                disabled={!draft.heroVideoEnabled}
                value={draft.heroVideoUrl}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    heroVideoUrl: e.target.value,
                  }))
                }
                placeholder="https://.../escritorio.mp4"
                className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510] disabled:opacity-50"
              />
            </div>

            <div className="lg:col-span-4">
              <label className="block text-xs font-medium text-[#5E5247] mb-1">
                URL video Móvil / Vertical (MP4)
              </label>
              <input
                type="url"
                disabled={!draft.heroVideoEnabled}
                value={draft.heroMobileVideoUrl}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    heroMobileVideoUrl: e.target.value,
                  }))
                }
                placeholder="https://.../vertical.mp4"
                className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510] disabled:opacity-50"
              />
            </div>

            <div className="lg:col-span-4">
              <div className="flex items-center justify-between text-xs font-medium text-[#5E5247] mb-1">
                <span>Visibilidad / transparencia del video</span>
                <span className="font-bold text-[#2D3510]">
                  {draft.heroVideoOpacity}%
                </span>
              </div>
              <input
                type="range"
                min={15}
                max={75}
                step={5}
                disabled={!draft.heroVideoEnabled}
                value={draft.heroVideoOpacity}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    heroVideoOpacity: Number(e.target.value),
                  }))
                }
                className="w-full accent-[#2D3510] cursor-pointer disabled:opacity-50"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. All Storefront Pricing (Global % + Duo Promo + Product Table) */}
      <section className="bg-white rounded-3xl border border-[#2D3510]/12 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-serif text-2xl font-semibold text-[#2D3510] flex items-center gap-2">
              <Tag className="w-5 h-5 text-[#9E7B42]" />
              Editor Completo de Precios y Promociones
            </h3>
            <p className="text-xs text-[#5E5247] mt-0.5">
              Los cambios aquí actualizan la vitrina, la ficha SEO/Google, el carrito y el cobro exacto de Mercado Pago.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 bg-[#FAF6EF] rounded-2xl p-4 border border-[#2D3510]/10">
          <div>
            <label className="block text-xs font-semibold text-[#2D3510] mb-1">
              Descuento Global de Campaña (% DCTO)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={0}
                max={80}
                value={draft.globalDiscountPercent}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    globalDiscountPercent: Math.min(
                      80,
                      Math.max(0, Math.round(Number(e.target.value) || 0))
                    ),
                  }))
                }
                className="w-28 rounded-xl border border-[#2D3510]/20 bg-white px-3 py-2 text-sm font-bold text-[#2D3510]"
              />
              <span className="text-xs text-[#5E5247]">
                {draft.globalDiscountPercent > 0
                  ? `Aplicando -${draft.globalDiscountPercent}% sobre todos los productos`
                  : "0% (se usan los precios base individuales)"}
              </span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-[#2D3510]">
                Precio Promo Dúo (2 Pouches 100 g)
              </label>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#2D3510] cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.duoPromoEnabled}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      duoPromoEnabled: e.target.checked,
                    }))
                  }
                  className="accent-[#2D3510]"
                />
                Activa
              </label>
            </div>
            <input
              type="number"
              min={1000}
              step={10}
              disabled={!draft.duoPromoEnabled}
              value={draft.duoPromoPrice}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  duoPromoPrice: Math.max(
                    1000,
                    Math.round(Number(e.target.value) || 10000)
                  ),
                }))
              }
              className="w-full rounded-xl border border-[#2D3510]/20 bg-white px-3 py-2 text-sm font-bold text-[#2D3510] disabled:opacity-50"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#2D3510] mb-1">
              Título sección Arma tu Dúo
            </label>
            <input
              type="text"
              value={draft.duoPromoTitle}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, duoPromoTitle: e.target.value }))
              }
              className="w-full rounded-xl border border-[#2D3510]/20 bg-white px-3 py-2 text-sm text-[#2D3510]"
            />
          </div>
        </div>

        {/* Product Prices Matrix */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#2D3510]/15 text-[11px] uppercase tracking-wider text-[#7A5E48]">
                <th className="py-2.5 pr-4">Producto</th>
                <th className="py-2.5 pr-4">Precio Base (CLP)</th>
                <th className="py-2.5 pr-4">Precio Tachado Anterior</th>
                <th className="py-2.5">Precio Final al Público</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2D3510]/10">
              {products.map((product) => {
                const row = priceDrafts[product.id] ?? {
                  price: String(product.price),
                  compareAtPrice: product.compareAtPrice
                    ? String(product.compareAtPrice)
                    : "",
                };
                const numericBase = Math.max(
                  100,
                  Math.round(Number(row.price) || product.price)
                );
                const effectivePublic = applyDiscountedPrice(
                  numericBase,
                  draft.globalDiscountPercent
                );

                return (
                  <tr key={product.id}>
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-[#2D3510]">
                        {product.name}
                      </div>
                      <div className="text-[11px] text-[#7A5E48]">
                        {product.category}
                        {product.promoEligible2x10k ? " · Aplica en Dúo" : ""}
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <input
                        type="number"
                        min={100}
                        step={10}
                        value={row.price}
                        onChange={(e) =>
                          setPriceDrafts((prev) => ({
                            ...prev,
                            [product.id]: { ...row, price: e.target.value },
                          }))
                        }
                        className="w-32 rounded-xl border border-[#2D3510]/20 bg-[#FAF6EF] px-3 py-1.5 font-semibold text-[#2D3510]"
                      />
                    </td>
                    <td className="py-3 pr-4">
                      <input
                        type="number"
                        min={0}
                        step={10}
                        placeholder="Sin tachado"
                        value={row.compareAtPrice}
                        onChange={(e) =>
                          setPriceDrafts((prev) => ({
                            ...prev,
                            [product.id]: {
                              ...row,
                              compareAtPrice: e.target.value,
                            },
                          }))
                        }
                        className="w-32 rounded-xl border border-[#2D3510]/15 bg-white px-3 py-1.5 text-[#5E5247]"
                      />
                    </td>
                    <td className="py-3 font-bold text-[#2D3510]">
                      {formatCLP(effectivePublic)}
                      {draft.globalDiscountPercent > 0 && (
                        <span className="ml-2 text-[11px] font-semibold text-[#9C3321]">
                          (-{draft.globalDiscountPercent}%)
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* 5. Default Pickup & Shipping Configuration */}
      <section className="bg-white rounded-3xl border border-[#2D3510]/12 p-5 sm:p-6 space-y-4">
        <h3 className="font-serif text-xl font-semibold text-[#2D3510] flex items-center gap-2">
          <MapPin className="w-5 h-5 text-[#9E7B42]" />
          Punto de Retiro por Defecto y Mensajes de Entrega
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#5E5247] mb-1">
              Dirección oficial de retiro sin costo
            </label>
            <input
              type="text"
              value={draft.pickupLocation}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  pickupLocation: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5E5247] mb-1">
              Horarios de atención para retiro
            </label>
            <input
              type="text"
              value={draft.pickupHours}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, pickupHours: e.target.value }))
              }
              className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5E5247] mb-1">
              Nota de despacho local (Alerce / Puerto Montt)
            </label>
            <input
              type="text"
              value={draft.localDispatchNote}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  localDispatchNote: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5E5247] mb-1">
              Nota de envíos a otras regiones
            </label>
            <input
              type="text"
              value={draft.regionShippingNote}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  regionShippingNote: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
            />
          </div>

          <div className="sm:col-span-2 pt-2 border-t border-[#2D3510]/10">
            <label className="block text-xs font-medium text-[#5E5247] mb-1">
              Link directo de Reseñas Google Maps (Area de Servicio Alerce / Puerto Montt)
            </label>
            <input
              type="url"
              value={draft.googleReviewUrl || ""}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  googleReviewUrl: e.target.value,
                }))
              }
              placeholder="https://g.page/r/tu-codigo/review"
              className="w-full rounded-xl border border-[#2D3510]/15 bg-[#FAF6EF] px-3 py-2 text-sm text-[#2D3510]"
            />
            <p className="text-[11px] text-[#6F6255] mt-1">
              Al pegarlo aquí y publicar, el botón <strong>Pedir Reseña</strong>{" "}
              en <em>Pedidos → Entregados</em> enviará este enlace directo por
              WhatsApp para sumar estrellas en Google.
            </p>
          </div>
        </div>
      </section>

      {/* 6. SEO, Shopping Feed & IndexNow Radar */}
      <section className="bg-white rounded-3xl border border-[#2D3510]/12 p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-xl font-semibold text-[#2D3510] flex items-center gap-2">
              <Globe className="w-5 h-5 text-[#9E7B42]" />
              Radar SEO, Google Shopping e IndexNow (Buscadores e IA)
            </h3>
            <p className="text-xs text-[#5E5247] mt-0.5">
              Rutas vivas conectadas a Google, Bing, ChatGPT Search y Merchant Center.
              Al guardar cambios arriba, IndexNow se notifica automáticamente.
            </p>
          </div>

          <button
            type="button"
            onClick={handleTriggerIndexNow}
            disabled={indexNowLoading}
            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-[#2D3510] hover:bg-[#3D3A13] text-[#FCFCE4] px-4 py-2 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60"
          >
            {indexNowLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Notificando...
              </>
            ) : (
              <>
                <Radio className="w-3.5 h-3.5 text-[#E1BFA6]" />
                Notificar ahora a IndexNow
              </>
            )}
          </button>
        </div>

        {indexNowFeedback && (
          <div className="rounded-xl bg-[#485C34]/12 border border-[#485C34]/25 px-3.5 py-2 text-xs font-medium text-[#1F350B]">
            {indexNowFeedback}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
          {[
            {
              label: "Sitemap XML (Google & Bing)",
              url: "https://www.paumonte.cl/sitemap.xml",
            },
            {
              label: "Feed Productos (Google Merchant)",
              url: "https://www.paumonte.cl/merchant-feed.xml",
            },
            {
              label: "Guías SEO & Conversión",
              url: "https://www.paumonte.cl/guias",
            },
            {
              label: "Resumen IAs (llms.txt)",
              url: "https://www.paumonte.cl/llms.txt",
            },
            {
              label: "Catálogo Completo IAs",
              url: "https://www.paumonte.cl/llms-full.txt",
            },
            {
              label: "Política Devoluciones (Merchant)",
              url: "https://www.paumonte.cl/politica-de-devoluciones",
            },
            {
              label: "Verificación IndexNow",
              url: "https://www.paumonte.cl/paumonte2026indexnow8a4c9e1b.txt",
            },
          ].map((endpoint) => (
            <div
              key={endpoint.url}
              className="rounded-xl bg-[#FAF6EF] border border-[#2D3510]/10 p-3 space-y-1"
            >
              <div className="font-semibold text-[#2D3510]">
                {endpoint.label}
              </div>
              <div className="font-mono text-[11px] text-[#5E5247] break-all">
                {endpoint.url}
              </div>
            </div>
          ))}
        </div>
      </section>
    </form>
  );
}
