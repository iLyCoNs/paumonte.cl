import fs from "node:fs/promises";
import path from "node:path";
import {
  DEFAULT_CATALOG_STATE,
  DEFAULT_SITE_CONFIG,
  type CatalogState,
  type Fragrance,
  type Product,
  type WarmerFinish,
} from "@/data/catalog";
import {
  resolveEffectiveSiteConfig,
  sanitizeSiteConfig,
  upgradeLegacyCampaignConfig,
} from "@/lib/campaigns";
import { getKvConfig } from "@/lib/kvConfig";
import {
  catalogHasInlineDataImages,
  externalizeCatalogMedia,
} from "@/lib/mediaStore";

export { getKvConfig };

export type StorageMode = "kv" | "file" | "memory";

const KV_KEY = "paumonte:catalog:v1";
const LOCAL_FILE_PATH = path.join(process.cwd(), "data", "catalog-store.json");

let memoryCatalog: CatalogState | null = null;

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

  const sanitizedSiteConfig = sanitizeSiteConfig(
    raw.siteConfig,
    DEFAULT_SITE_CONFIG
  );
  const upgradedSiteConfig = upgradeLegacyCampaignConfig(
    sanitizedSiteConfig,
    raw.updatedAt
  );
  const siteConfig = resolveEffectiveSiteConfig(upgradedSiteConfig);

  return {
    products,
    fragrances,
    finishes,
    siteConfig,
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

export async function pingKvConnection(): Promise<{
  configured: boolean;
  ok: boolean;
  latencyMs?: number;
  hasCatalogKey?: boolean;
  message: string;
}> {
  const kv = getKvConfig();
  if (!kv) {
    return {
      configured: false,
      ok: false,
      message:
        "No se detectaron UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN en Vercel.",
    };
  }

  const startedAt = Date.now();
  try {
    const [pingRes, existsRes] = await Promise.all([
      fetch(kv.url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${kv.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(["PING"]),
        cache: "no-store",
      }),
      fetch(kv.url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${kv.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(["EXISTS", KV_KEY]),
        cache: "no-store",
      }),
    ]);

    const latencyMs = Date.now() - startedAt;
    if (!pingRes.ok) {
      return {
        configured: true,
        ok: false,
        latencyMs,
        message: `Upstash respondió HTTP ${pingRes.status}. Revisa tu token y URL.`,
      };
    }

    const pingJson = (await pingRes.json()) as { result?: string };
    const existsJson = existsRes.ok
      ? ((await existsRes.json()) as { result?: number })
      : { result: 0 };

    if (pingJson.result !== "PONG") {
      return {
        configured: true,
        ok: false,
        latencyMs,
        message: "Respuesta inesperada de Upstash Redis.",
      };
    }

    return {
      configured: true,
      ok: true,
      latencyMs,
      hasCatalogKey: Number(existsJson.result) === 1,
      message: `Upstash Redis conectado (${latencyMs} ms) · ${
        Number(existsJson.result) === 1
          ? "Catálogo guardado encontrado en la nube"
          : "Listo para guardar tu primer cambio"
      }.`,
    };
  } catch {
    return {
      configured: true,
      ok: false,
      message: "Error de red al conectar con Upstash Redis.",
    };
  }
}

async function persistCatalogPayload(cleanState: CatalogState): Promise<StorageMode> {
  const kv = getKvConfig();
  if (kv) {
    const res = await fetch(kv.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${kv.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(["SET", KV_KEY, JSON.stringify(cleanState)]),
    });
    if (!res.ok) {
      throw new Error("No se pudo guardar en Vercel KV / Upstash Redis.");
    }
    memoryCatalog = cleanState;
    return "kv";
  }

  memoryCatalog = cleanState;
  try {
    await fs.mkdir(path.dirname(LOCAL_FILE_PATH), { recursive: true });
    await fs.writeFile(LOCAL_FILE_PATH, JSON.stringify(cleanState, null, 2), "utf-8");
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
          const parsedFirst = JSON.parse(json.result) as unknown;
          const parsedObj =
            typeof parsedFirst === "string"
              ? (JSON.parse(parsedFirst) as Partial<CatalogState>)
              : (parsedFirst as Partial<CatalogState>);
          const normalized = normalizeState(parsedObj);
          if (catalogHasInlineDataImages(normalized)) {
            try {
              const { state: externalized, changed } =
                await externalizeCatalogMedia(normalized);
              if (changed) {
                await persistCatalogPayload(externalized).catch(() => undefined);
                return externalized;
              }
            } catch {
              return normalized;
            }
          }
          return normalized;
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
    if (catalogHasInlineDataImages(parsed)) {
      try {
        const { state: externalized, changed } =
          await externalizeCatalogMedia(parsed);
        if (changed) {
          await persistCatalogPayload(externalized).catch(() => undefined);
          return externalized;
        }
      } catch {
        memoryCatalog = parsed;
        return parsed;
      }
    }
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

  const { state: finalState } = await externalizeCatalogMedia(cleanState);
  const storageMode = await persistCatalogPayload(finalState);
  return { state: finalState, storageMode };
}
