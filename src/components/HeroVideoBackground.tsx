"use client";

import React, { useEffect, useState } from "react";

interface HeroVideoBackgroundProps {
  videoUrl?: string;
  mobileVideoUrl?: string;
  enabled?: boolean;
  opacityPct?: number;
  tintHex: string;
  isDarkHero: boolean;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return { r, g, b };
    }
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return { r, g, b };
    }
  }
  return { r: 45, g: 53, b: 16 };
}

export function HeroVideoBackground({
  videoUrl,
  mobileVideoUrl,
  enabled = true,
  opacityPct = 40,
  tintHex,
  isDarkHero,
}: HeroVideoBackgroundProps) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState<boolean | null>(null);
  const [videoActivated, setVideoActivated] = useState(false);

  useEffect(() => {
    try {
      const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
      const mobileMq = window.matchMedia("(max-width: 767px)");
      setReducedMotion(motionMq.matches);
      setIsMobileViewport(mobileMq.matches);

      const onMotionChange = (e: MediaQueryListEvent) =>
        setReducedMotion(e.matches);
      const onMobileChange = (e: MediaQueryListEvent) => {
        setIsMobileViewport(e.matches);
        setReady(false);
      };

      motionMq.addEventListener("change", onMotionChange);
      mobileMq.addEventListener("change", onMobileChange);

      let idleTimer: number | undefined;
      const activate = () => {
        setVideoActivated(true);
        window.removeEventListener("pointerdown", activate);
        window.removeEventListener("scroll", activate);
        window.removeEventListener("keydown", activate);
        if (idleTimer !== undefined) {
          window.clearTimeout(idleTimer);
        }
      };

      if (!motionMq.matches) {
        window.addEventListener("pointerdown", activate, {
          once: true,
          passive: true,
        });
        window.addEventListener("scroll", activate, {
          once: true,
          passive: true,
        });
        window.addEventListener("wheel", activate, {
          once: true,
          passive: true,
        });
        window.addEventListener("keydown", activate, { once: true });

        const scheduleFallback = () => {
          idleTimer = window.setTimeout(activate, 5200);
        };
        if (document.readyState === "complete") {
          scheduleFallback();
        } else {
          window.addEventListener("load", scheduleFallback, { once: true });
        }
      }

      return () => {
        motionMq.removeEventListener("change", onMotionChange);
        mobileMq.removeEventListener("change", onMobileChange);
        window.removeEventListener("pointerdown", activate);
        window.removeEventListener("scroll", activate);
        window.removeEventListener("wheel", activate);
        window.removeEventListener("keydown", activate);
        if (idleTimer !== undefined) {
          window.clearTimeout(idleTimer);
        }
      };
    } catch {
      setIsMobileViewport(false);
      return undefined;
    }
  }, []);

  const activeVideoSrc =
    !videoActivated || isMobileViewport === null
      ? undefined
      : isMobileViewport && mobileVideoUrl
        ? mobileVideoUrl
        : videoUrl || mobileVideoUrl;

  if (!enabled || (!videoUrl && !mobileVideoUrl) || failed || reducedMotion) {
    return null;
  }

  const { r, g, b } = hexToRgb(tintHex);
  const boundedOpacity = Math.min(0.8, Math.max(0.1, opacityPct / 100));

  // Campaign-aware frosted/tinted palette scrim preserving text legibility
  const directionalScrim = isDarkHero
    ? `linear-gradient(112deg, rgba(${r},${g},${b},0.84) 0%, rgba(${r},${g},${b},0.56) 52%, rgba(${r},${g},${b},0.74) 100%)`
    : `linear-gradient(112deg, rgba(${r},${g},${b},0.88) 0%, rgba(${r},${g},${b},0.70) 54%, rgba(${r},${g},${b},0.84) 100%)`;

  const vignetteScrim = `radial-gradient(ellipse at 65% 45%, transparent 32%, rgba(${r},${g},${b},0.75) 100%)`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {activeVideoSrc && (
        <video
          key={activeVideoSrc}
          src={activeVideoSrc}
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          onCanPlay={() => setReady(true)}
          onError={() => setFailed(true)}
          style={{
            opacity: ready ? boundedOpacity : 0,
          }}
          className={`w-full h-full object-cover scale-[1.03] transition-opacity duration-1000 ${
            isDarkHero
              ? "contrast-[1.06] saturate-[0.88]"
              : "brightness-[1.06] saturate-[0.82]"
          }`}
        />
      )}

      {/* Translucent palette wash + edge blend */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `${vignetteScrim}, ${directionalScrim}`,
        }}
      />
    </div>
  );
}
