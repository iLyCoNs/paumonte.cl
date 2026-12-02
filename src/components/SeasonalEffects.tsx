"use client";

import React from "react";
import { useCatalog } from "@/context/CatalogContext";
import type { SeasonalEffect } from "@/data/catalog";

interface ParticleSeed {
  id: number;
  leftPct: number;
  topPct: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  opacity: number;
  hueIndex: number;
}

const SEEDS: ParticleSeed[] = [
  { id: 1, leftPct: 4, topPct: 12, sizePx: 12, durationSec: 11, delaySec: -2, opacity: 0.75, hueIndex: 0 },
  { id: 2, leftPct: 11, topPct: 28, sizePx: 16, durationSec: 14, delaySec: -7, opacity: 0.65, hueIndex: 1 },
  { id: 3, leftPct: 18, topPct: 8, sizePx: 10, durationSec: 9, delaySec: -4, opacity: 0.8, hueIndex: 2 },
  { id: 4, leftPct: 24, topPct: 45, sizePx: 14, durationSec: 13, delaySec: -9, opacity: 0.6, hueIndex: 0 },
  { id: 5, leftPct: 31, topPct: 19, sizePx: 18, durationSec: 15, delaySec: -3, opacity: 0.7, hueIndex: 1 },
  { id: 6, leftPct: 39, topPct: 62, sizePx: 11, durationSec: 10, delaySec: -6, opacity: 0.75, hueIndex: 2 },
  { id: 7, leftPct: 46, topPct: 15, sizePx: 15, durationSec: 12, delaySec: -1, opacity: 0.65, hueIndex: 0 },
  { id: 8, leftPct: 53, topPct: 37, sizePx: 13, durationSec: 14, delaySec: -10, opacity: 0.72, hueIndex: 1 },
  { id: 9, leftPct: 61, topPct: 9, sizePx: 17, durationSec: 11, delaySec: -5, opacity: 0.68, hueIndex: 2 },
  { id: 10, leftPct: 68, topPct: 54, sizePx: 10, durationSec: 9, delaySec: -8, opacity: 0.8, hueIndex: 0 },
  { id: 11, leftPct: 75, topPct: 22, sizePx: 14, durationSec: 13, delaySec: -2, opacity: 0.66, hueIndex: 1 },
  { id: 12, leftPct: 82, topPct: 41, sizePx: 16, durationSec: 15, delaySec: -11, opacity: 0.64, hueIndex: 2 },
  { id: 13, leftPct: 89, topPct: 14, sizePx: 12, durationSec: 10, delaySec: -4, opacity: 0.78, hueIndex: 0 },
  { id: 14, leftPct: 95, topPct: 33, sizePx: 15, durationSec: 12, delaySec: -7, opacity: 0.62, hueIndex: 1 },
  { id: 15, leftPct: 14, topPct: 74, sizePx: 13, durationSec: 13, delaySec: -5, opacity: 0.6, hueIndex: 2 },
  { id: 16, leftPct: 49, topPct: 78, sizePx: 11, durationSec: 11, delaySec: -9, opacity: 0.65, hueIndex: 0 },
  { id: 17, leftPct: 79, topPct: 70, sizePx: 14, durationSec: 14, delaySec: -3, opacity: 0.7, hueIndex: 1 },
  { id: 18, leftPct: 92, topPct: 82, sizePx: 10, durationSec: 10, delaySec: -6, opacity: 0.75, hueIndex: 2 },
];

export function SeasonalEffects({
  effectOverride,
}: {
  effectOverride?: SeasonalEffect;
}) {
  const { siteConfig } = useCatalog();
  const effect = effectOverride ?? siteConfig.seasonalEffect ?? "none";

  if (effect === "none") return null;

  if (effect === "sparkles" || effect === "cyber_glow") {
    const colors =
      effect === "cyber_glow"
        ? ["#F4B560", "#7AD3EC", "#E29242"]
        : ["#F7C97E", "#E1BFA6", "#E29242"];

    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
      >
        {effect === "cyber_glow" && (
          <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[90vw] max-w-4xl h-48 bg-[radial-gradient(ellipse_at_center,_rgba(226,146,66,0.16),_transparent_70%)] blur-2xl" />
        )}
        {SEEDS.map((s) => (
          <span
            key={s.id}
            className="pau-particle-float absolute block"
            style={{
              left: `${s.leftPct}%`,
              top: `${s.topPct}%`,
              width: `${s.sizePx}px`,
              height: `${s.sizePx}px`,
              animationDuration: `${Math.max(4, s.durationSec * 0.45)}s`,
              animationDelay: `${s.delaySec}s`,
              opacity: s.opacity,
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
              <path
                d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8L12 2Z"
                fill={colors[s.hueIndex % colors.length]}
              />
            </svg>
          </span>
        ))}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {SEEDS.map((s) => {
        if (effect === "snow") {
          return (
            <span
              key={s.id}
              className="pau-particle-fall absolute top-0 rounded-full"
              style={{
                left: `${s.leftPct}%`,
                width: `${Math.max(5, Math.round(s.sizePx * 0.65))}px`,
                height: `${Math.max(5, Math.round(s.sizePx * 0.65))}px`,
                background:
                  "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.25) 75%)",
                boxShadow: "0 0 8px rgba(255,255,255,0.65)",
                animationDuration: `${s.durationSec}s`,
                animationDelay: `${s.delaySec}s`,
                opacity: s.opacity,
              }}
            />
          );
        }

        if (effect === "petals") {
          const petalColors = ["#E1725D", "#F4A498", "#F7C9B6"];
          return (
            <span
              key={s.id}
              className="pau-particle-fall absolute top-0"
              style={{
                left: `${s.leftPct}%`,
                width: `${s.sizePx}px`,
                height: `${Math.round(s.sizePx * 0.72)}px`,
                backgroundColor: petalColors[s.hueIndex % petalColors.length],
                borderRadius: "75% 15% 75% 15%",
                animationDuration: `${s.durationSec + 2}s`,
                animationDelay: `${s.delaySec}s`,
                opacity: s.opacity * 0.75,
              }}
            />
          );
        }

        const autumnColors = ["#C16F23", "#E29242", "#9C3B2B"];
        return (
          <span
            key={s.id}
            className="pau-particle-fall absolute top-0"
            style={{
              left: `${s.leftPct}%`,
              width: `${s.sizePx}px`,
              height: `${s.sizePx}px`,
              backgroundColor: autumnColors[s.hueIndex % autumnColors.length],
              borderRadius: "0 75% 0 75%",
              animationDuration: `${s.durationSec + 1}s`,
              animationDelay: `${s.delaySec}s`,
              opacity: s.opacity * 0.7,
            }}
          />
        );
      })}
    </div>
  );
}
