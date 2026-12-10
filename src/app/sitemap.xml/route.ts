import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { SEO_GUIDES } from "@/data/guides";
import { getCatalogState } from "@/lib/catalogStore";
import { CANONICAL_ORIGIN, CATEGORY_SEO, absoluteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function resolveVerifiedPublicImage(imgPath: string): string | null {
  if (!imgPath || imgPath.startsWith("data:") || imgPath.startsWith("http")) {
    return null;
  }
  if (/^\/media\/[a-f0-9]{16}\.(jpg|jpeg|png|webp)$/i.test(imgPath)) {
    return `${CANONICAL_ORIGIN}${imgPath}`;
  }
  const cleanRel = imgPath.replace(/^\/+/, "");
  const absDiskPath = path.join(process.cwd(), "public", cleanRel);
  if (!fs.existsSync(absDiskPath)) {
    return null;
  }
  return `${CANONICAL_ORIGIN}/${cleanRel}`;
}

interface SitemapImageEntry {
  loc: string;
  title: string;
  caption: string;
}

interface SitemapUrlEntry {
  loc: string;
  lastmod: string;
  changefreq: "daily" | "weekly";
  priority: string;
  images: SitemapImageEntry[];
}

export async function GET() {
  const catalog = await getCatalogState();
  const visibleProducts = catalog.products.filter((p) => p.status !== "oculto");
  const lastmod = (catalog.updatedAt || new Date().toISOString()).split("T")[0];

  const entries: SitemapUrlEntry[] = [];

  // 1. Home page with verified hero + distinct product imagery
  const homeImages: SitemapImageEntry[] = [];
  const seenHomeImgs = new Set<string>();
  const pushHomeImg = (imgPath: string, title: string, caption: string) => {
    const loc = resolveVerifiedPublicImage(imgPath);
    if (loc && !seenHomeImgs.has(loc)) {
      seenHomeImgs.add(loc);
      homeImages.push({ loc, title, caption });
    }
  };

  pushHomeImg(
    "/images/hero-ritual.jpg",
    "Paumonté Perfumería Artesanal para el Hogar — Wax Melts y Quemador Turquesa",
    "Wax melts artesanales 100% cera vegetal junto a quemador cerámico turquesa y cajas regalo en Puerto Montt, Chile"
  );
  for (const p of visibleProducts) {
    pushHomeImg(p.image, `${p.name} — Paumonté`, p.imageAlt || p.subtitle);
  }

  entries.push({
    loc: absoluteUrl("/"),
    lastmod,
    changefreq: "daily",
    priority: "1.0",
    images: homeImages,
  });

  // 2. Category landing pages
  for (const cat of CATEGORY_SEO) {
    const catProducts = visibleProducts.filter((p) => p.category === cat.category);
    if (catProducts.length === 0) continue;

    const catImages: SitemapImageEntry[] = [];
    const seenCatImgs = new Set<string>();
    for (const p of catProducts) {
      const loc = resolveVerifiedPublicImage(p.image);
      if (loc && !seenCatImgs.has(loc)) {
        seenCatImgs.add(loc);
        catImages.push({
          loc,
          title: `${p.name} — ${cat.category}`,
          caption: p.imageAlt || p.subtitle,
        });
      }
    }

    entries.push({
      loc: absoluteUrl(`/categoria/${cat.slug}`),
      lastmod,
      changefreq: "weekly",
      priority: "0.85",
      images: catImages,
    });
  }

  // 3. Individual product pages
  for (const product of visibleProducts) {
    const productImages: SitemapImageEntry[] = [];
    const imgLoc = resolveVerifiedPublicImage(product.image);
    if (imgLoc) {
      productImages.push({
        loc: imgLoc,
        title: `${product.name} | Paumonté Chile`,
        caption: product.imageAlt || product.description || product.subtitle,
      });
    }

    entries.push({
      loc: absoluteUrl(`/producto/${product.slug}`),
      lastmod,
      changefreq: "weekly",
      priority: "0.9",
      images: productImages,
    });
  }

  // 4. Guides index and SEO/GEO editorial pages
  const guidesIndexImgs: SitemapImageEntry[] = [];
  const heroLoc = resolveVerifiedPublicImage("/images/hero-ritual.jpg");
  if (heroLoc) {
    guidesIndexImgs.push({
      loc: heroLoc,
      title: "Guías de Wax Melts, Regalos y Aromas en Chile | Paumonté",
      caption: "Guías prácticas sobre wax melts 100% cera vegetal y regalos en Chile",
    });
  }
  entries.push({
    loc: absoluteUrl("/guias"),
    lastmod,
    changefreq: "weekly",
    priority: "0.85",
    images: guidesIndexImgs,
  });

  for (const guide of SEO_GUIDES) {
    const guideImgs: SitemapImageEntry[] = [];
    const coverLoc = resolveVerifiedPublicImage(guide.coverImage);
    if (coverLoc) {
      guideImgs.push({
        loc: coverLoc,
        title: guide.metaTitle,
        caption: guide.coverImageAlt,
      });
    }
    entries.push({
      loc: absoluteUrl(`/guias/${guide.slug}`),
      lastmod: guide.updatedAt || lastmod,
      changefreq: "weekly",
      priority: "0.8",
      images: guideImgs,
    });
  }

  entries.push({
    loc: absoluteUrl("/politica-de-devoluciones"),
    lastmod,
    changefreq: "weekly",
    priority: "0.7",
    images: [],
  });

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
    '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...entries.map((entry) => {
      const imgsXml = entry.images
        .map(
          (img) =>
            `    <image:image>\n` +
            `      <image:loc>${escapeXml(img.loc)}</image:loc>\n` +
            `      <image:title>${escapeXml(img.title)}</image:title>\n` +
            `      <image:caption>${escapeXml(img.caption)}</image:caption>\n` +
            `    </image:image>`
        )
        .join("\n");

      return (
        `  <url>\n` +
        `    <loc>${escapeXml(entry.loc)}</loc>\n` +
        `    <lastmod>${escapeXml(entry.lastmod)}</lastmod>\n` +
        `    <changefreq>${entry.changefreq}</changefreq>\n` +
        `    <priority>${entry.priority}</priority>\n` +
        (imgsXml ? `${imgsXml}\n` : "") +
        `  </url>`
      );
    }),
    "</urlset>",
    "",
  ].join("\n");

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=1800, s-maxage=1800",
    },
  });
}
