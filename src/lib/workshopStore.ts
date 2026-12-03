import fs from "node:fs/promises";
import path from "node:path";
import { getKvConfig, type StorageMode } from "@/lib/catalogStore";
import {
  DEFAULT_WORKSHOP_STATE,
  MATERIAL_CATEGORIES,
  type MaterialCategory,
  type MaterialPurchaseStatus,
  type WorkshopMaterial,
  type WorkshopState,
} from "@/lib/workshopTypes";

const KV_WORKSHOP_KEY = "paumonte:workshop:v1";
const LOCAL_WORKSHOP_PATH = path.join(
  process.cwd(),
  "data",
  "workshop-store.json"
);

let memoryWorkshop: WorkshopState | null = null;

const VALID_CATEGORIES = new Set<string>(MATERIAL_CATEGORIES);
const VALID_STATUSES = new Set<MaterialPurchaseStatus>([
  "por_comprar",
  "comprado",
  "en_stock",
  "agotado",
]);

export function sanitizeMaterials(input: unknown): WorkshopMaterial[] {
  if (!Array.isArray(input)) return DEFAULT_WORKSHOP_STATE.materials;

  return input
    .map((raw, idx) => {
      const m = raw as Partial<WorkshopMaterial>;
      const name = String(m.name || "").trim();
      if (!name) return null;

      const category: MaterialCategory =
        m.category && VALID_CATEGORIES.has(m.category)
          ? (m.category as MaterialCategory)
          : "Otro";

      const purchaseStatus: MaterialPurchaseStatus =
        m.purchaseStatus &&
        VALID_STATUSES.has(m.purchaseStatus as MaterialPurchaseStatus)
          ? (m.purchaseStatus as MaterialPurchaseStatus)
          : "por_comprar";

      const id =
        String(m.id || "")
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9-_]/g, "-") || `mat-${Date.now()}-${idx}`;

      const numOrZero = (val: unknown) => {
        const n = Number(val);
        return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : 0;
      };

      return {
        id,
        name: name.slice(0, 120),
        category,
        purchaseStatus,
        currentQty: numOrZero(m.currentQty),
        minQty: numOrZero(m.minQty),
        unit: String(m.unit || "unidades").trim().slice(0, 24) || "unidades",
        qtyToBuy: numOrZero(m.qtyToBuy),
        totalPurchaseCost: Math.max(0, Math.round(Number(m.totalPurchaseCost) || 0)),
        supplier: String(m.supplier || "").trim().slice(0, 100),
        notes: String(m.notes || "").trim().slice(0, 240),
        lastPurchasedAt:
          typeof m.lastPurchasedAt === "string" && m.lastPurchasedAt
            ? m.lastPurchasedAt
            : undefined,
        updatedAt:
          typeof m.updatedAt === "string" && m.updatedAt
            ? m.updatedAt
            : new Date().toISOString(),
      } as WorkshopMaterial;
    })
    .filter((x): x is WorkshopMaterial => x !== null);
}

export async function getWorkshopState(): Promise<WorkshopState> {
  const kv = getKvConfig();
  if (kv) {
    try {
      const res = await fetch(
        `${kv.url}/get/${encodeURIComponent(KV_WORKSHOP_KEY)}`,
        {
          headers: { Authorization: `Bearer ${kv.token}` },
          cache: "no-store",
        }
      );
      if (res.ok) {
        const json = (await res.json()) as { result?: string | null };
        if (json.result) {
          const parsedFirst = JSON.parse(json.result) as unknown;
          const parsedObj =
            typeof parsedFirst === "string"
              ? (JSON.parse(parsedFirst) as Partial<WorkshopState>)
              : (parsedFirst as Partial<WorkshopState>);
          return {
            materials: sanitizeMaterials(parsedObj?.materials),
            updatedAt: parsedObj?.updatedAt || new Date().toISOString(),
          };
        }
      }
    } catch (err) {
      console.error("[WorkshopStore KV Read Error]", err);
    }
  }

  if (memoryWorkshop) return memoryWorkshop;

  try {
    const raw = await fs.readFile(LOCAL_WORKSHOP_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<WorkshopState>;
    const normalized: WorkshopState = {
      materials: sanitizeMaterials(parsed.materials),
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
    memoryWorkshop = normalized;
    return normalized;
  } catch {
    return DEFAULT_WORKSHOP_STATE;
  }
}

export async function saveWorkshopState(next: {
  materials: WorkshopMaterial[];
}): Promise<{ state: WorkshopState; storageMode: StorageMode }> {
  const clean: WorkshopState = {
    materials: sanitizeMaterials(next.materials),
    updatedAt: new Date().toISOString(),
  };

  const kv = getKvConfig();
  if (kv) {
    const res = await fetch(kv.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${kv.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(["SET", KV_WORKSHOP_KEY, JSON.stringify(clean)]),
    });
    if (!res.ok) {
      throw new Error(
        "No se pudo guardar el inventario de insumos en Upstash Redis."
      );
    }
    memoryWorkshop = clean;
    return { state: clean, storageMode: "kv" };
  }

  memoryWorkshop = clean;
  try {
    await fs.mkdir(path.dirname(LOCAL_WORKSHOP_PATH), { recursive: true });
    await fs.writeFile(
      LOCAL_WORKSHOP_PATH,
      JSON.stringify(clean, null, 2),
      "utf-8"
    );
    return { state: clean, storageMode: "file" };
  } catch {
    return { state: clean, storageMode: "memory" };
  }
}
