import fs from "node:fs/promises";
import path from "node:path";
import {
  DEFAULT_CATALOG_STATE,
  type CatalogState,
  type Fragrance,
  type Product,
  type WarmerFinish,
} from "@/data/catalog";

export type StorageMode = "kv" | "file" | "memory";

const KV_KEY = "paumonte:catalog:v1";
const LOCAL_FILE_PATH = path.join(process.cwd(), "data", "catalog-store.json");

let memoryCatalog: CatalogState | null = null;

function getKvConfig(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL?.trim() ||
    process.env.KV_REST_API_URL?.trim();
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ||
    process.env.KV_REST_API_TOKEN?.trim();

  if (url && token) {
    return { url: url.replace(/\/+$/, ""), token };
  }
  return null;
}

function normalizeState(raw: Partial<CatalogState> | null | undefined): CatalogState {
  if (!raw) return DEFAULT_CATALOG_STATE;
  const products: Product[] = Array.isArray(raw.products)
    ? raw.products.map((p) => ({
        ...p,
        status: p.status || "disponible",
        stock: p.stock === undefined ? null : p.stock,
        families: Array.isArray(p.families) && p.families.length ? p.families : ["Gourmand"],
        highlights: Array.isArray(p.highlights) ? p.highlights : [],
      }))
    : DEFAULT_CATALOG_STATE.products;

  const fragrances: Fragrance[] = Array.isArray(raw.fragrances)
    ? raw.fragrances.map((f) => ({
        ...f,
        available: f.available === undefined ? true : Boolean(f.available),
      }))
    : DEFAULT_CATALOG_STATE.fragrances;

  const finishes: WarmerFinish[] = Array.isArray(raw.finishes)
    ? raw.finishes.map((w) => ({
        ...w,
        available: w.available === undefined ? true : Boolean(w.available),
      }))
    : DEFAULT_CATALOG_STATE.finishes;

  return {
    products,
    fragrances,
    finishes,
    updatedAt: raw.updatedAt || new Date().toISOString(),
  };
}

export async function detectStorageMode(): Promise<StorageMode> {
  if (getKvConfig()) return "kv";
  try {
    const dir = path.dirname(LOCAL_FILE_PATH);
    await fs.mkdir(dir, { recursive: true });
    return "file";
  } catch {
    return "memory";
  }
}

export async function getCatalogState(): Promise<CatalogState> {
  const kv = getKvConfig();
  if (kv) {
    try {
      const res = await fetch(`${kv.url}/get/${encodeURIComponent(KV_KEY)}`, {
        headers: { Authorization: `Bearer ${kv.token}` },
        cache: "no-store",
      });
      if (res.ok) {
        const json = (await res.json()) as { result?: string | null };
        if (json.result) {
          return normalizeState(JSON.parse(json.result) as Partial<CatalogState>);
        }
      }
    } catch (err) {
      console.error("[CatalogStore KV Read Error]", err);
    }
  }

  if (memoryCatalog) {
    return memoryCatalog;
  }

  try {
    const raw = await fs.readFile(LOCAL_FILE_PATH, "utf-8");
    const parsed = normalizeState(JSON.parse(raw) as Partial<CatalogState>);
    memoryCatalog = parsed;
    return parsed;
  } catch {
    return DEFAULT_CATALOG_STATE;
  }
}

export async function saveCatalogState(nextState: CatalogState): Promise<{
  state: CatalogState;
  storageMode: StorageMode;
}> {
  const cleanState: CatalogState = normalizeState({
    ...nextState,
    updatedAt: new Date().toISOString(),
  });

  const kv = getKvConfig();
  if (kv) {
    const res = await fetch(`${kv.url}/set/${encodeURIComponent(KV_KEY)}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${kv.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(JSON.stringify(cleanState)),
    });
    if (!res.ok) {
      throw new Error("No se pudo guardar en Vercel KV / Upstash Redis.");
    }
    memoryCatalog = cleanState;
    return { state: cleanState, storageMode: "kv" };
  }

  memoryCatalog = cleanState;
  try {
    await fs.mkdir(path.dirname(LOCAL_FILE_PATH), { recursive: true });
    await fs.writeFile(LOCAL_FILE_PATH, JSON.stringify(cleanState, null, 2), "utf-8");
    return { state: cleanState, storageMode: "file" };
  } catch {
    return { state: cleanState, storageMode: "memory" };
  }
}
