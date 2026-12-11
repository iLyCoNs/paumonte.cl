"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  DEFAULT_CATALOG_STATE,
  DEFAULT_SITE_CONFIG,
  type CatalogState,
  type Fragrance,
  type Product,
  type SiteConfig,
  type WarmerFinish,
} from "@/data/catalog";
import { isCampaignExpired, resolveEffectiveSiteConfig } from "@/lib/campaigns";

interface CatalogContextValue {
  products: Product[];
  fragrances: Fragrance[];
  finishes: WarmerFinish[];
  siteConfig: SiteConfig;
  updatedAt: string;
  initialNowMs: number;
  setCatalogState: (next: CatalogState) => void;
  refreshCatalog: (includeHidden?: boolean) => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({
  children,
  initialCatalog = DEFAULT_CATALOG_STATE,
  initialNowMs = 0,
}: {
  children: React.ReactNode;
  initialCatalog?: CatalogState;
  initialNowMs?: number;
}) {
  const [catalog, setCatalog] = useState<CatalogState>(initialCatalog);

  const refreshCatalog = useCallback(async (includeHidden = false) => {
    try {
      const url = includeHidden
        ? "/api/catalog?includeHidden=1"
        : "/api/catalog";
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as CatalogState;
        if (Array.isArray(data.products)) {
          setCatalog(data);
        }
      }
    } catch {
      // Ignore refresh network failures
    }
  }, []);

  useEffect(() => {
    const cfg = catalog.siteConfig;
    if (
      !cfg ||
      cfg.activeCampaignId === "normal" ||
      !cfg.countdownEnabled ||
      !cfg.countdownEndsAt
    ) {
      return;
    }

    const endMs = Date.parse(cfg.countdownEndsAt);
    if (Number.isNaN(endMs)) return;

    const revertIfExpired = () => {
      setCatalog((prev) => ({
        ...prev,
        siteConfig: resolveEffectiveSiteConfig(prev.siteConfig),
      }));
    };

    const remainingMs = endMs - Date.now();
    if (remainingMs <= 0) {
      revertIfExpired();
      return;
    }

    const waitMs = Math.min(remainingMs + 500, 2_000_000_000);
    const timer = window.setTimeout(() => {
      if (isCampaignExpired(cfg)) {
        revertIfExpired();
      } else {
        void refreshCatalog();
      }
    }, waitMs);

    return () => window.clearTimeout(timer);
  }, [catalog.siteConfig, refreshCatalog]);

  return (
    <CatalogContext.Provider
      value={{
        products: catalog.products,
        fragrances: catalog.fragrances,
        finishes: catalog.finishes,
        siteConfig: catalog.siteConfig || DEFAULT_SITE_CONFIG,
        updatedAt: catalog.updatedAt,
        initialNowMs,
        setCatalogState: setCatalog,
        refreshCatalog,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error("useCatalog must be used within a CatalogProvider");
  }
  return ctx;
}
