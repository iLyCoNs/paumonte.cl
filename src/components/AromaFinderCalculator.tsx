"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Calculator,
  Clock,
  Home,
  Plus,
  Sparkles,
  TrendingDown,
} from "lucide-react";
import {
  formatCLP,
  isProductPurchasable,
  type Fragrance,
  type ScentFamily,
} from "@/data/catalog";
import { useCart } from "@/context/CartContext";
import { useCatalog } from "@/context/CatalogContext";
import { applyDiscountedPrice } from "@/lib/campaigns";

type RoomType = "living" | "dormitorio" | "cocina" | "estudio";
type VibeType = "calido" | "sereno" | "fresco" | "romantico";

const ROOM_OPTIONS: Array<{ id: RoomType; label: string; hint: string }> = [
  { id: "living", label: "Living / Comedor", hint: "2 piezas recomendadas" },
  { id: "dormitorio", label: "Dormitorio", hint: "1 pieza suave" },
  { id: "cocina", label: "Cocina / Estar", hint: "1–2 piezas limpias" },
  { id: "estudio", label: "Oficina / Estudio", hint: "1 pieza enfocada" },
];

const VIBE_OPTIONS: Array<{
  id: VibeType;
  label: string;
  preferredFamily: ScentFamily;
  preferredIds: string[];
}> = [
  {
    id: "calido",
    label: "Cálido & Acogedor",
    preferredFamily: "Gourmand",
    preferredIds: ["cafe-caramelo", "manzana-canela-cookies"],
  },
  {
    id: "sereno",
    label: "Sereno & Maderas",
    preferredFamily: "Amaderado",
    preferredIds: ["ambre-sandal"],
  },
  {
    id: "fresco",
    label: "Fresco & Luminoso",
    preferredFamily: "Fresco Cítrico",
    preferredIds: ["mandarina-cake", "pino-naranja-canela"],
  },
  {
    id: "romantico",
    label: "Floral & Delicado",
    preferredFamily: "Floral",
    preferredIds: ["vainilla-rosa-bulgara"],
  },
];

const HOURS_OPTIONS = [
  { value: 6, label: "6 hrs / sem", sub: "2 tardes a la semana" },
  { value: 12, label: "12 hrs / sem", sub: "Uso diario moderado" },
  { value: 20, label: "20 hrs / sem", sub: "Hogar perfumado todo el día" },
];

function pickRecommendation(
  activeFragrances: Fragrance[],
  room: RoomType,
  vibe: VibeType
): { fragrance: Fragrance | undefined; reason: string } {
  if (activeFragrances.length === 0) {
    return { fragrance: undefined, reason: "" };
  }

  const vibeMeta = VIBE_OPTIONS.find((v) => v.id === vibe) ?? VIBE_OPTIONS[0];

  // Room + vibe nuances
  if (room === "cocina" && vibe === "fresco") {
    const citrus = activeFragrances.find((f) => f.id === "mandarina-cake");
    if (citrus) {
      return {
        fragrance: citrus,
        reason:
          "Mandarina dulce neutraliza olores de cocina con sensación limpia sin chocar con comidas.",
      };
    }
  }

  if (room === "dormitorio" && vibe === "calido") {
    const sandalOrVanilla =
      activeFragrances.find((f) => f.id === "vainilla-rosa-bulgara") ||
      activeFragrances.find((f) => f.id === "ambre-sandal");
    if (sandalOrVanilla) {
      return {
        fragrance: sandalOrVanilla,
        reason:
          "Notas envolventes y cremosas ideales para desconectar de noche sin saturar el descanso.",
      };
    }
  }

  for (const id of vibeMeta.preferredIds) {
    const match = activeFragrances.find((f) => f.id === id);
    if (match) {
      return {
        fragrance: match,
        reason: `Calza directo con ambiente ${
          ROOM_OPTIONS.find((r) => r.id === room)?.label.toLowerCase() ?? "de hogar"
        }: ${match.mood}.`,
      };
    }
  }

  const byFamily = activeFragrances.find(
    (f) => f.family === vibeMeta.preferredFamily
  );
  const picked = byFamily ?? activeFragrances[0];
  return {
    fragrance: picked,
    reason: picked.mood,
  };
}

export function AromaFinderCalculator({
  showGuideLink = true,
}: {
  showGuideLink?: boolean;
}) {
  const { products, fragrances, siteConfig } = useCatalog();
  const { addItem, duoPromoEnabled, duoPromoPrice } = useCart();

  const [room, setRoom] = useState<RoomType>("living");
  const [vibe, setVibe] = useState<VibeType>("calido");
  const [hoursPerWeek, setHoursPerWeek] = useState<number>(12);

  const activeFragrances = useMemo(
    () => fragrances.filter((f) => f.available !== false),
    [fragrances]
  );

  const pouchProduct = useMemo(
    () =>
      products.find((p) => p.id === "pouch-100g" && isProductPurchasable(p)) ??
      products.find((p) => p.promoEligible2x10k && isProductPurchasable(p)) ??
      products.find((p) => p.id === "pouch-100g"),
    [products]
  );

  const kitProduct = useMemo(
    () => products.find((p) => p.id === "kit-inicio" && isProductPurchasable(p)),
    [products]
  );

  const rec = useMemo(
    () => pickRecommendation(activeFragrances, room, vibe),
    [activeFragrances, room, vibe]
  );

  const singlePouchHours = 85;
  const duoHours = 170;

  const liveSinglePrice = applyDiscountedPrice(
    pouchProduct?.price ?? 5990,
    siteConfig.globalDiscountPercent
  );
  const activeDuoTotal = duoPromoEnabled
    ? Math.min(duoPromoPrice || 10000, liveSinglePrice * 2)
    : liveSinglePrice * 2;

  const costPerHourDuo = Math.round(activeDuoTotal / duoHours);
  const retailCandleCostPerHour = 220;
  const savingsPct = Math.max(
    10,
    Math.round(
      ((retailCandleCostPerHour - costPerHourDuo) / retailCandleCostPerHour) *
        100
    )
  );
  const weeksSingle = Math.max(
    1,
    Math.round((singlePouchHours / hoursPerWeek) * 10) / 10
  );
  const weeksDuo = Math.max(
    2,
    Math.round((duoHours / hoursPerWeek) * 10) / 10
  );

  const canBuyRecPouch = Boolean(
    pouchProduct && isProductPurchasable(pouchProduct) && rec.fragrance
  );

  return (
    <div className="mt-12 rounded-3xl bg-[#2D3510] text-[#FCFCE4] p-6 sm:p-8 lg:p-10 shadow-xl border border-[#E1BFA6]/25 space-y-7">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E1BFA6]/15 pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#E1BFA6] font-semibold">
            <Calculator className="w-3.5 h-3.5" />
            Herramienta Interactiva Paumonté
          </div>
          <h3 className="font-serif text-2xl sm:text-3xl font-semibold leading-tight">
            Buscador de Aroma Ideal y Calculadora de Rendimiento
          </h3>
          <p className="text-xs sm:text-sm text-[#FCFCE4]/80">
            Calcula cuántas semanas dura tu cera 100% vegetal, descubre qué
            fragancia calza con tu espacio y compara el costo real por hora frente
            a velas tradicionales en Chile.
          </p>
        </div>

        {showGuideLink && (
          <Link
            href="/guias/cuanto-dura-un-wax-melt"
            className="text-xs font-semibold text-[#E1BFA6] hover:text-white underline underline-offset-4 shrink-0"
          >
            Ver metodología completa →
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls */}
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-[#E1BFA6]">
              <Home className="w-3.5 h-3.5" />
              1. ¿En qué espacio lo encenderás?
            </div>
            <div className="grid grid-cols-2 gap-2">
              {ROOM_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRoom(opt.id)}
                  className={`text-left rounded-2xl border px-3.5 py-2.5 transition-all cursor-pointer ${
                    room === opt.id
                      ? "bg-[#FCFCE4] text-[#2D3510] border-[#FCFCE4] shadow-sm"
                      : "bg-white/6 text-[#FCFCE4] border-white/15 hover:bg-white/12"
                  }`}
                >
                  <div className="text-xs font-bold">{opt.label}</div>
                  <div
                    className={`text-[11px] mt-0.5 ${
                      room === opt.id ? "text-[#5E5247]" : "text-[#FCFCE4]/70"
                    }`}
                  >
                    {opt.hint}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-[#E1BFA6]">
              <Sparkles className="w-3.5 h-3.5" />
              2. ¿Qué atmósfera buscas?
            </div>
            <div className="grid grid-cols-2 gap-2">
              {VIBE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setVibe(opt.id)}
                  className={`text-left rounded-2xl border px-3.5 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                    vibe === opt.id
                      ? "bg-[#E1BFA6] text-[#2D3510] border-[#E1BFA6]"
                      : "bg-white/6 text-[#FCFCE4] border-white/15 hover:bg-white/12"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-[#E1BFA6]">
              <Clock className="w-3.5 h-3.5" />
              3. Frecuencia estimada de uso
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {HOURS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setHoursPerWeek(opt.value)}
                  className={`text-left rounded-2xl border px-3.5 py-2.5 transition-all cursor-pointer ${
                    hoursPerWeek === opt.value
                      ? "bg-[#FCFCE4] text-[#2D3510] border-[#FCFCE4]"
                      : "bg-white/6 text-[#FCFCE4] border-white/15 hover:bg-white/12"
                  }`}
                >
                  <div className="text-xs font-bold">{opt.label}</div>
                  <div
                    className={`text-[10px] mt-0.5 ${
                      hoursPerWeek === opt.value
                        ? "text-[#5E5247]"
                        : "text-[#FCFCE4]/70"
                    }`}
                  >
                    {opt.sub}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Result Card */}
        <div className="lg:col-span-5 rounded-3xl bg-[#FAF6EF] text-[#2D3510] p-5 sm:p-6 space-y-4 shadow-md">
          {rec.fragrance && (
            <div className="space-y-2 pb-4 border-b border-[#2D3510]/12">
              <div className="text-[10px] uppercase tracking-[0.18em] font-bold text-[#7A5E48]">
                Aroma perfecto para ti
              </div>
              <div className="flex items-center gap-3">
                <span
                  className="w-9 h-9 rounded-xl border border-black/15 shrink-0"
                  style={{ backgroundColor: rec.fragrance.waxColor }}
                  aria-hidden="true"
                />
                <div>
                  <h4 className="font-serif text-xl font-bold leading-tight">
                    {rec.fragrance.name}
                  </h4>
                  <div className="text-[11px] font-medium text-[#485C34]">
                    Familia {rec.fragrance.family} · Intensidad{" "}
                    {rec.fragrance.intensity}/5
                  </div>
                </div>
              </div>
              <p className="text-xs text-[#5E5247] leading-relaxed">
                {rec.reason}
              </p>
            </div>
          )}

          {/* Yield Breakdown */}
          <div className="grid grid-cols-2 gap-2.5 text-center">
            <div className="rounded-2xl bg-white border border-[#2D3510]/10 p-3">
              <div className="text-[10px] uppercase tracking-wider text-[#7A5E48] font-semibold">
                Duración Pack Dúo (200 g)
              </div>
              <div className="font-serif text-2xl font-bold text-[#2D3510] mt-0.5">
                ~{weeksDuo} sem
              </div>
              <div className="text-[10px] text-[#5E5247]">
                (~{weeksSingle} sem × 1 pouch)
              </div>
            </div>

            <div className="rounded-2xl bg-[#485C34]/12 border border-[#485C34]/25 p-3">
              <div className="text-[10px] uppercase tracking-wider text-[#1F350B] font-semibold flex items-center justify-center gap-1">
                <TrendingDown className="w-3 h-3" />
                Costo real por hora
              </div>
              <div className="font-serif text-2xl font-bold text-[#1F350B] mt-0.5">
                {formatCLP(costPerHourDuo)}/h
              </div>
              <div className="text-[10px] text-[#1F350B]">
                ~{savingsPct}% más barato que vela común
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-1">
            {canBuyRecPouch && pouchProduct && rec.fragrance && (
              <button
                type="button"
                onClick={() =>
                  addItem({
                    product: pouchProduct,
                    quantity: 1,
                    scentId: rec.fragrance!.id,
                  })
                }
                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#2D3510] hover:bg-[#3D3A13] text-[#FCFCE4] py-2.5 px-4 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#E1BFA6]" />
                Agregar {rec.fragrance.name} ({formatCLP(liveSinglePrice)})
              </button>
            )}

            {kitProduct && rec.fragrance && (
              <button
                type="button"
                onClick={() =>
                  addItem({
                    product: kitProduct,
                    quantity: 1,
                    scentId: rec.fragrance!.id,
                  })
                }
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#F2E6CD] hover:bg-[#E1BFA6] border border-[#9E7B42]/30 text-[#2D3510] py-2 px-4 text-xs font-semibold transition-colors cursor-pointer"
              >
                ¿Primera vez? Llevar Kit con Quemador (
                {formatCLP(
                  applyDiscountedPrice(
                    kitProduct.price,
                    siteConfig.globalDiscountPercent
                  )
                )}
                )
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
