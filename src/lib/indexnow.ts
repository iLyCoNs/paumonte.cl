import type { CatalogState } from "@/data/catalog";
import { SEO_GUIDES } from "@/data/guides";
import { CANONICAL_ORIGIN, CATEGORY_SEO, absoluteUrl } from "@/lib/seo";

export const INDEXNOW_KEY = "paumonte2026indexnow8a4c9e1b";
export const INDEXNOW_KEY_URL = `${CANONICAL_ORIGIN}/${INDEXNOW_KEY}.txt`;

export function collectAllPublicUrls(catalog: CatalogState): string[] {
  const urls = new Set<string>([
    `${CANONICAL_ORIGIN}/`,
    absoluteUrl("/guias"),
    absoluteUrl("/politica-de-devoluciones"),
    `${CANONICAL_ORIGIN}/sitemap.xml`,
    `${CANONICAL_ORIGIN}/llms.txt`,
    `${CANONICAL_ORIGIN}/llms-full.txt`,
    `${CANONICAL_ORIGIN}/merchant-feed.xml`,
    `${CANONICAL_ORIGIN}/openai-feed.jsonl`,
    `${CANONICAL_ORIGIN}/openai-feed.json`,
  ]);

  const visibleProducts = catalog.products.filter((p) => p.status !== "oculto");
  for (const cat of CATEGORY_SEO) {
    if (visibleProducts.some((p) => p.category === cat.category)) {
      urls.add(absoluteUrl(`/categoria/${cat.slug}`));
    }
  }

  for (const product of visibleProducts) {
    urls.add(absoluteUrl(`/producto/${product.slug}`));
  }

  for (const guide of SEO_GUIDES) {
    urls.add(absoluteUrl(`/guias/${guide.slug}`));
  }

  return Array.from(urls);
}

export interface IndexNowResult {
  ok: boolean;
  statusCode: number;
  submittedCount: number;
  endpoints: Array<{ name: string; ok: boolean; statusCode: number }>;
  message: string;
}

const INDEXNOW_ENDPOINTS = [
  { name: "IndexNow Global", url: "https://api.indexnow.org/indexnow" },
  { name: "Bing IndexNow", url: "https://www.bing.com/indexnow" },
];

export async function submitIndexNowUrls(
  urls: string[]
): Promise<IndexNowResult> {
  if (!urls.length) {
    return {
      ok: false,
      statusCode: 0,
      submittedCount: 0,
      endpoints: [],
      message: "Sin URLs públicas para enviar.",
    };
  }

  const cleanHost = new URL(CANONICAL_ORIGIN).host;
  const payload = JSON.stringify({
    host: cleanHost,
    key: INDEXNOW_KEY,
    keyLocation: INDEXNOW_KEY_URL,
    urlList: urls.slice(0, 10000),
  });

  const results = await Promise.all(
    INDEXNOW_ENDPOINTS.map(async (ep) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      try {
        const res = await fetch(ep.url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json; charset=utf-8",
          },
          body: payload,
          signal: controller.signal,
        });
        return {
          name: ep.name,
          ok: res.status >= 200 && res.status < 300,
          statusCode: res.status,
        };
      } catch {
        return {
          name: ep.name,
          ok: false,
          statusCode: 0,
        };
      } finally {
        clearTimeout(timer);
      }
    })
  );

  const anyOk = results.some((r) => r.ok);
  const firstOk = results.find((r) => r.ok) ?? results[0];
  const detailText = results
    .map((r) => `${r.name}: HTTP ${r.statusCode || "sin respuesta"}`)
    .join(" · ");

  return {
    ok: anyOk,
    statusCode: firstOk?.statusCode ?? 0,
    submittedCount: urls.length,
    endpoints: results,
    message: anyOk
      ? `Enviadas ${urls.length} URLs a Bing/IA (${detailText}).`
      : `Sin confirmación inmediata de IndexNow (${detailText}). Verifica en producción.`,
  };
}
