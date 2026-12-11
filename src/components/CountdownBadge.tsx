"use client";

import React, { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { useCatalog } from "@/context/CatalogContext";

interface CountdownBadgeProps {
  label: string;
  endsAt?: string;
  variant?: "dock" | "hero";
}

function computeRemaining(endsAt?: string, nowMs = Date.now()) {
  if (!endsAt || !nowMs) return null;
  const targetMs = Date.parse(endsAt);
  if (Number.isNaN(targetMs)) return null;
  const diff = targetMs - nowMs;
  if (diff <= 0) return null;

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds };
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function CountdownBadge({
  label,
  endsAt,
  variant = "dock",
}: CountdownBadgeProps) {
  const { initialNowMs } = useCatalog();
  const [remaining, setRemaining] = useState<ReturnType<
    typeof computeRemaining
  >>(() => computeRemaining(endsAt, initialNowMs));

  useEffect(() => {
    const sync = () => setRemaining(computeRemaining(endsAt, Date.now()));
    sync();
    const timer = window.setInterval(sync, 1000);
    return () => window.clearInterval(timer);
  }, [endsAt]);

  if (!remaining) return null;

  const formatted =
    remaining.days > 0
      ? `${remaining.days}d ${pad(remaining.hours)}h ${pad(
          remaining.minutes
        )}m ${pad(remaining.seconds)}s`
      : `${pad(remaining.hours)}h ${pad(remaining.minutes)}m ${pad(
          remaining.seconds
        )}s`;

  if (variant === "hero") {
    return (
      <div className="inline-flex items-center gap-2 rounded-full bg-[#14110F]/85 backdrop-blur-xs border border-[#F4B560]/35 px-4 py-1.5 text-xs font-semibold text-[#FCFCE4] tabular-nums shadow-sm">
        <Clock className="w-3.5 h-3.5 text-[#F4B560] shrink-0" />
        <span>{label}:</span>
        <span className="font-mono tracking-wider text-[#F4B560]">
          {formatted}
        </span>
      </div>
    );
  }

  return (
    <span className="hidden md:inline-flex items-center gap-1 rounded-full bg-white/12 px-2 py-0.5 text-[10px] font-semibold tracking-normal normal-case tabular-nums ml-2">
      <Clock className="w-3 h-3 shrink-0" />
      <span>{label}:</span>
      <span className="font-mono">{formatted}</span>
    </span>
  );
}
