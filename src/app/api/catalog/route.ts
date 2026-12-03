import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { sanitizeSiteConfig } from "@/lib/campaigns";
import { getCatalogState, saveCatalogState } from "@/lib/catalogStore";
import { collectAllPublicUrls, submitIndexNowUrls } from "@/lib/indexnow";
import {
  DEFAULT_CATALOG_STATE,
  DEFAULT_SITE_CONFIG,
  type CatalogState,
  type Fragrance,
  type Product,
  type WarmerFinish,
} from "@/data/catalog";

function sanitizeProducts(input: unknown): Product[] {
  if (!Array.isArray(input)) {
    throw new Error("Listado de productos inválido.");
  }

  return input.map((raw, idx) => {
    const p = raw as Partial<Product>;
    const name = String(p.name || "").trim();
    if (!name) {
      throw new Error(`El producto #${idx + 1} requiere un nombre.`);
    }
    const price = Math.round(Number(p.price));
    if (!Number.isFinite(price) || price <= 0) {
      throw new Error(`Precio inválido para "${name}".`);
    }
    const compareAt =
      p.compareAtPrice !== undefined && p.compareAtPrice !== null && Number(p.compareAtPrice) > 0
        ? Math.round(Number(p.compareAtPrice))
        : undefined;

    const stock =
      p.stock === null || p.stock === undefined || String(p.stock) === ""
        ? null
        : Math.max(0, Math.floor(Number(p.stock)));

    const id =
      String(p.id || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-_]/g, "-") || `prod-${Date.now()}-${idx}`;

    return {
      id,
      slug: String(p.slug || id).trim(),
      name,
      subtitle: String(p.subtitle || "100% cera vegetal · Elaboración artesanal").trim(),
      category: p.category || "Wax Melts",
      families:
        Array.isArray(p.families) && p.families.length > 0
          ? p.families
          : ["Gourmand"],
      price,
      compareAtPrice: compareAt && compareAt > price ? compareAt : undefined,
      badge: p.badge ? String(p.badge).trim() : undefined,
      weightOrSize: String(p.weightOrSize || "Formato artesanal").trim(),
      description: String(p.description || "").trim(),
      highlights: Array.isArray(p.highlights)
        ? p.highlights.map((h) => String(h).trim()).filter(Boolean)
        : [],
      image: String(p.image || "/images/pouch-wax-melts.jpg").trim(),
      imageAlt: String(p.imageAlt || name).trim(),
      status: p.status || "disponible",
      stock,
      requiresScentSelection: Boolean(p.requiresScentSelection),
      scentIds: Array.isArray(p.scentIds)
        ? p.scentIds.map((id) => String(id).trim()).filter(Boolean)
        : undefined,
      requiresFinishSelection: Boolean(p.requiresFinishSelection),
      finishIds: Array.isArray(p.finishIds)
        ? p.finishIds.map((id) => String(id).trim()).filter(Boolean)
        : undefined,
      promoEligible2x10k: Boolean(p.promoEligible2x10k),
      featured: Boolean(p.featured),
      isReferential: Boolean(p.isReferential),
    };
  });
}

function sanitizeFragrances(input: unknown): Fragrance[] {
  if (!Array.isArray(input)) return DEFAULT_CATALOG_STATE.fragrances;
  return input
    .map((raw, idx) => {
      const f = raw as Partial<Fragrance>;
      const name = String(f.name || "").trim();
      if (!name) return null;
      const id =
        String(f.id || "")
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9-_]/g, "-") || `aroma-${Date.now()}-${idx}`;
      return {
        id,
        name,
        family: f.family || "Gourmand",
        notes: Array.isArray(f.notes)
          ? f.notes.map((n) => String(n).trim()).filter(Boolean)
          : ["Notas artesanales"],
        mood: String(f.mood || "").trim(),
        waxColor: String(f.waxColor || "#E59647").trim(),
        intensity: Math.min(5, Math.max(1, Math.round(Number(f.intensity) || 4))),
        limitedEdition: Boolean(f.limitedEdition),
        available: f.available === undefined ? true : Boolean(f.available),
      } as Fragrance;
    })
    .filter((x): x is Fragrance => x !== null);
}

function sanitizeFinishes(input: unknown): WarmerFinish[] {
  if (!Array.isArray(input)) return DEFAULT_CATALOG_STATE.finishes;
  return input
    .map((raw, idx) => {
      const w = raw as Partial<WarmerFinish>;
      const name = String(w.name || "").trim();
      if (!name) return null;
      const id =
        String(w.id || "")
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9-_]/g, "-") || `finish-${Date.now()}-${idx}`;
      return {
        id,
        name,
        hex: String(w.hex || "#3182A1").trim(),
        note: String(w.note || "").trim(),
        available: w.available === undefined ? true : Boolean(w.available),
      } as WarmerFinish;
    })
    .filter((x): x is WarmerFinish => x !== null);
}

export async function GET(req: NextRequest) {
  const includeHidden = req.nextUrl.searchParams.get("includeHidden") === "1";
  const authed = includeHidden ? await isAdminAuthenticated() : false;
  const state = await getCatalogState();

  if (includeHidden && authed) {
    return NextResponse.json(state);
  }

  return NextResponse.json({
    ...state,
    products: state.products.filter((p) => p.status !== "oculto"),
    fragrances: state.fragrances.filter((f) => f.available !== false),
    finishes: state.finishes.filter((w) => w.available !== false),
  });
}

export async function PUT(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  let body: Partial<CatalogState>;
  try {
    body = (await req.json()) as Partial<CatalogState>;
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  try {
    const current = await getCatalogState();
    const nextState: CatalogState = {
      products:
        body.products !== undefined
          ? sanitizeProducts(body.products)
          : current.products,
      fragrances:
        body.fragrances !== undefined
          ? sanitizeFragrances(body.fragrances)
          : current.fragrances,
      finishes:
        body.finishes !== undefined
          ? sanitizeFinishes(body.finishes)
          : current.finishes,
      siteConfig:
        body.siteConfig !== undefined
          ? sanitizeSiteConfig(body.siteConfig, current.siteConfig || DEFAULT_SITE_CONFIG)
          : current.siteConfig || DEFAULT_SITE_CONFIG,
      updatedAt: new Date().toISOString(),
    };

    const result = await saveCatalogState(nextState);
    revalidatePath("/");
    revalidatePath("/guias");
    revalidatePath("/politica-de-devoluciones");
    revalidatePath("/sitemap.xml");
    revalidatePath("/merchant-feed.xml");
    revalidatePath("/llms.txt");
    revalidatePath("/llms-full.txt");
    for (const product of result.state.products) {
      revalidatePath(`/producto/${product.slug}`);
    }
    await submitIndexNowUrls(collectAllPublicUrls(result.state)).catch(
      () => undefined
    );
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "No se pudo guardar el catálogo.",
      },
      { status: 400 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  let body: { action?: string } = {};
  try {
    body = (await req.json()) as { action?: string };
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }

  if (body.action === "reset") {
    const result = await saveCatalogState({
      ...DEFAULT_CATALOG_STATE,
      updatedAt: new Date().toISOString(),
    });
    revalidatePath("/");
    revalidatePath("/guias");
    revalidatePath("/politica-de-devoluciones");
    revalidatePath("/sitemap.xml");
    revalidatePath("/merchant-feed.xml");
    revalidatePath("/llms.txt");
    revalidatePath("/llms-full.txt");
    for (const product of result.state.products) {
      revalidatePath(`/producto/${product.slug}`);
    }
    await submitIndexNowUrls(collectAllPublicUrls(result.state)).catch(
      () => undefined
    );
    return NextResponse.json(result);
  }

  return NextResponse.json({ error: "Acción no soportada." }, { status: 400 });
}
