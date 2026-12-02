"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import {
  DEFAULT_CATALOG_STATE,
  type CatalogState,
  type Fragrance,
  type Product,
  type WarmerFinish,
} from "@/data/catalog";

interface CatalogContextValue {
  products: Product[];
  fragrances: Fragrance[];
  finishes: WarmerFinish[];
  updatedAt: string;
  setCatalogState: (next: CatalogState) => void;
  refreshCatalog: (includeHidden?: boolean) => Promise<void>;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({
  children,
  initialCatalog = DEFAULT_CATALOG_STATE,
}: {
  children: React.ReactNode;
  initialCatalog?: CatalogState;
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

  return (
    <CatalogContext.Provider
      value={{
        products: catalog.products,
        fragrances: catalog.fragrances,
        finishes: catalog.finishes,
        updatedAt: catalog.updatedAt,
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
