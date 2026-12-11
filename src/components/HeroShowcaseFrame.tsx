"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  type HeroShowcaseAspect,
  type HeroShowcaseMode,
  type HeroShowcaseShape,
  type HeroShowcaseTransition,
} from "@/data/catalog";
import { BrandMark } from "./BrandMark";
import { OptimizedImage } from "./OptimizedImage";

interface HeroShowcaseFrameProps {
  mode?: HeroShowcaseMode;
  images?: string[];
  intervalSec?: number;
  transition?: HeroShowcaseTransition;
  aspect?: HeroShowcaseAspect;
  shape?: HeroShowcaseShape;
  showOverlay?: boolean;
  showSeal?: boolean;
  borderColor: string;
  badge?: string;
  title?: string;
  subtitle?: string;
}

const ASPECT_CLASS_MAP: Record<HeroShowcaseAspect, string> = {
  portrait: "aspect-[4/5]",
  square: "aspect-square",
  landscape: "aspect-[4/3]",
};

const SHAPE_CLASS_MAP: Record<HeroShowcaseShape, string> = {
  rounded: "rounded-3xl",
  arch: "rounded-t-full rounded-b-3xl",
  sharp: "rounded-xl",
};

export function HeroShowcaseFrame({
  mode = "single",
  images,
  intervalSec = 4,
  transition = "fade",
  aspect = "portrait",
  shape = "rounded",
  showOverlay = true,
  showSeal = true,
  borderColor,
  badge,
  title,
  subtitle,
}: HeroShowcaseFrameProps) {
  const slides = useMemo(() => {
    const clean = (images || []).filter(
      (s) => typeof s === "string" && s.trim().length > 0
    );
    return clean.length > 0 ? clean : ["/images/hero-ritual.jpg"];
  }, [images]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const safeIndex = activeIndex % slides.length;
  const isCarousel = mode === "carousel" && slides.length > 1;

  useEffect(() => {
    try {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      setReducedMotion(mq.matches);
      const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    } catch {
      return undefined;
    }
  }, []);

  useEffect(() => {
    if (!isCarousel || paused || reducedMotion) return undefined;
    const ms = Math.min(15000, Math.max(2000, intervalSec * 1000));
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, ms);
    return () => window.clearInterval(timer);
  }, [isCarousel, paused, reducedMotion, intervalSec, slides.length]);

  if (mode === "hidden") {
    return null;
  }

  const aspectClass = ASPECT_CLASS_MAP[aspect] || ASPECT_CLASS_MAP.portrait;
  const shapeClass = SHAPE_CLASS_MAP[shape] || SHAPE_CLASS_MAP.rounded;

  const goPrev = () =>
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % slides.length);

  return (
    <div
      className="relative w-full max-w-md"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        style={{ borderColor }}
        className={`relative ${aspectClass} ${shapeClass} overflow-hidden border shadow-2xl bg-[#1D2309]`}
      >
        {isCarousel ? (
          transition === "slide" ? (
            <div
              className="flex h-full transition-transform duration-700 ease-out"
              style={{ transform: `translateX(-${safeIndex * 100}%)` }}
            >
              {slides.map((src, idx) => (
                <div
                  key={`${src.slice(0, 48)}-${idx}`}
                  className="relative w-full h-full shrink-0"
                >
                  <OptimizedImage
                    src={src}
                    alt={
                      idx === 0
                        ? "Paumonté Perfumería Artesanal — Portada"
                        : `Paumonté — Vista portada ${idx + 1}`
                    }
                    fill
                    priority={idx === 0}
                    sizes="(max-width: 1024px) 92vw, 448px"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          ) : (
            slides.map((src, idx) => (
              <div
                key={`${src.slice(0, 48)}-${idx}`}
                className={`absolute inset-0 transition-opacity duration-700 ${
                  idx === safeIndex ? "opacity-100 z-[1]" : "opacity-0 z-0"
                }`}
              >
                <OptimizedImage
                  src={src}
                  alt={
                    idx === 0
                      ? "Paumonté Perfumería Artesanal — Portada"
                      : `Paumonté — Vista portada ${idx + 1}`
                  }
                  fill
                  priority={idx === 0}
                  sizes="(max-width: 1024px) 92vw, 448px"
                  className="object-cover"
                />
              </div>
            ))
          )
        ) : (
          <OptimizedImage
            src={slides[0]}
            alt="Quemador cerámico artesanal Paumonté junto a caja regalo Discovery Set y cera vegetal"
            fill
            priority
            sizes="(max-width: 1024px) 92vw, 448px"
            className="object-cover"
          />
        )}

        {/* Carousel Manual Controls */}
        {isCarousel && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Foto anterior de portada"
              className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-xs text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Siguiente foto de portada"
              className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-xs text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <div className="absolute top-3 right-3 z-20 flex items-center gap-0.5 rounded-full bg-black/45 backdrop-blur-xs px-1.5 py-0.5">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Ver foto ${idx + 1}`}
                  className="w-6 h-6 inline-flex items-center justify-center cursor-pointer"
                >
                  <span
                    className={`h-1.5 rounded-full transition-all ${
                      idx === safeIndex
                        ? "w-4 bg-[#FCFCE4]"
                        : "w-1.5 bg-white/60 hover:bg-white/90"
                    }`}
                  />
                </button>
              ))}
            </div>
          </>
        )}

        {/* Optional Bottom Editorial Overlay */}
        {showOverlay && (badge || title || subtitle) && (
          <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-[#1D2309]/90 via-[#1D2309]/45 to-transparent pt-16 p-6">
            <div className="space-y-1">
              {badge && (
                <div className="text-[11px] uppercase tracking-[0.2em] text-[#E1BFA6] font-semibold">
                  {badge}
                </div>
              )}
              {title && (
                <p className="font-serif text-2xl text-[#FCFCE4] leading-snug">
                  {title}
                </p>
              )}
              {subtitle && (
                <p className="text-xs text-[#FCFCE4]/85">{subtitle}</p>
              )}
            </div>
          </div>
        )}
      </div>

      {showSeal && (
        <div className="hidden sm:block absolute -top-5 -left-5 z-20 shadow-xl rounded-full">
          <BrandMark variant="seal" size="lg" />
        </div>
      )}
    </div>
  );
}
