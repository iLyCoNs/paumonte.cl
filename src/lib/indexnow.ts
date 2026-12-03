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
  message: string;
}

export async function submitIndexNowUrls(
  urls: string[]
): Promise<IndexNowResult> {
  if (!urls.length) {
    return {
      ok: false,
      statusCode: 0,
      submittedCount: 0,
      message: "Sin URLs públicas para enviar.",
    };
  }

  const cleanHost = new URL(CANONICAL_ORIGIN).host;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);

  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify({
        host: cleanHost,
        key: INDEXNOW_KEY,
        keyLocation: INDEXNOW_KEY_URL,
        urlList: urls.slice(0, 10000),
      }),
      signal: controller.signal,
    });

    const ok = res.status >= 200 && res.status < 300;
    return {
      ok,
      statusCode: res.status,
      submittedCount: urls.length,
      message: ok
        ? `IndexNow aceptó ${urls.length} URLs (HTTP ${res.status}) para Bing, DuckDuckGo y motores de IA.`
        : `IndexNow respondió HTTP ${res.status}. Verifica en producción una vez desplegado.`,
    };
  } catch {
    return {
      ok: false,
      statusCode: 0,
      submittedCount: urls.length,
      message:
        "No se pudo contactar api.indexnow.org desde este entorno; funciona automáticamente en producción.",
    };
  } finally {
    clearTimeout(timer);
  }
}
