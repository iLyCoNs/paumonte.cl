import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import type { CatalogState } from "@/data/catalog";
import { getKvConfig } from "@/lib/kvConfig";

const MEDIA_KEY_PREFIX = "paumonte:media:";
const LOCAL_MEDIA_DIR = path.join(process.cwd(), "data", "media");

const memoryMedia = new Map<string, string>();

export function isDataImageUrl(value: unknown): value is string {
  return typeof value === "string" && value.startsWith("data:image/");
}

function hashDataUrl(dataUrl: string): string {
  return createHash("sha256").update(dataUrl).digest("hex").slice(0, 16);
}

function extensionForDataUrl(dataUrl: string): string {
  if (dataUrl.startsWith("data:image/png")) return "png";
  if (dataUrl.startsWith("data:image/webp")) return "webp";
  return "jpg";
}

export async function saveMediaDataUrl(dataUrl: string): Promise<string> {
  const id = hashDataUrl(dataUrl);
  const ext = extensionForDataUrl(dataUrl);
  const publicPath = `/media/${id}.${ext}`;

  memoryMedia.set(id, dataUrl);

  const kv = getKvConfig();
  if (kv) {
    const res = await fetch(kv.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${kv.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(["SET", `${MEDIA_KEY_PREFIX}${id}`, dataUrl]),
    });
    if (!res.ok) {
      throw new Error(`No se pudo persistir media ${id} en Redis.`);
    }
    return publicPath;
  }

  try {
    await fs.mkdir(LOCAL_MEDIA_DIR, { recursive: true });
    await fs.writeFile(path.join(LOCAL_MEDIA_DIR, `${id}.txt`), dataUrl, "utf-8");
  } catch {
    // Keep memoryMedia fallback in read-only runtimes
  }

  return publicPath;
}

export async function resolveMediaBinary(
  fileOrId: string
): Promise<{ buffer: Buffer; mimeType: string } | null> {
  const cleanMatch = /^([a-f0-9]{16})(?:\.(?:jpg|jpeg|png|webp))?$/i.exec(
    fileOrId.trim()
  );
  if (!cleanMatch) return null;
  const id = cleanMatch[1].toLowerCase();

  let dataUrl = memoryMedia.get(id) ?? null;

  if (!dataUrl) {
    const kv = getKvConfig();
    if (kv) {
      try {
        const res = await fetch(
          `${kv.url}/get/${encodeURIComponent(`${MEDIA_KEY_PREFIX}${id}`)}`,
          {
            headers: { Authorization: `Bearer ${kv.token}` },
            cache: "no-store",
          }
        );
        if (res.ok) {
          const json = (await res.json()) as { result?: string | null };
          if (typeof json.result === "string" && json.result.startsWith("data:image/")) {
            dataUrl = json.result;
            memoryMedia.set(id, dataUrl);
          }
        }
      } catch {
        // Ignore transient Redis error
      }
    }
  }

  if (!dataUrl) {
    try {
      const diskText = await fs.readFile(
        path.join(LOCAL_MEDIA_DIR, `${id}.txt`),
        "utf-8"
      );
      if (diskText.startsWith("data:image/")) {
        dataUrl = diskText;
        memoryMedia.set(id, dataUrl);
      }
    } catch {
      // Missing on disk
    }
  }

  if (!dataUrl) return null;

  const parsed = /^data:(image\/(?:jpeg|jpg|png|webp));base64,(.+)$/i.exec(dataUrl);
  if (!parsed) return null;

  const mimeType =
    parsed[1].toLowerCase() === "image/jpg"
      ? "image/jpeg"
      : parsed[1].toLowerCase();
  const buffer = Buffer.from(parsed[2], "base64");
  return { buffer, mimeType };
}

export function catalogHasInlineDataImages(state: CatalogState): boolean {
  if (state.products.some((p) => isDataImageUrl(p.image))) return true;
  if (state.siteConfig.heroShowcaseImages?.some((img) => isDataImageUrl(img))) {
    return true;
  }
  return false;
}

export async function externalizeCatalogMedia(
  state: CatalogState
): Promise<{ state: CatalogState; changed: boolean }> {
  if (!catalogHasInlineDataImages(state)) {
    return { state, changed: false };
  }

  let changed = false;

  const nextProducts = await Promise.all(
    state.products.map(async (product) => {
      if (!isDataImageUrl(product.image)) return product;
      const publicUrl = await saveMediaDataUrl(product.image);
      changed = true;
      return { ...product, image: publicUrl };
    })
  );

  let nextShowcaseImages = state.siteConfig.heroShowcaseImages;
  if (Array.isArray(nextShowcaseImages) && nextShowcaseImages.length > 0) {
    nextShowcaseImages = await Promise.all(
      nextShowcaseImages.map(async (img) => {
        if (!isDataImageUrl(img)) return img;
        const publicUrl = await saveMediaDataUrl(img);
        changed = true;
        return publicUrl;
      })
    );
  }

  if (!changed) {
    return { state, changed: false };
  }

  return {
    changed: true,
    state: {
      ...state,
      products: nextProducts,
      siteConfig: {
        ...state.siteConfig,
        heroShowcaseImages: nextShowcaseImages,
      },
    },
  };
}
