import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Sparkles } from "lucide-react";
import { getCatalogState } from "@/lib/catalogStore";
import {
  CANONICAL_ORIGIN,
  CATEGORY_SEO,
  absoluteAssetUrl,
  absoluteUrl,
  buildFaqSchema,
  buildOrganizationSchema,
  buildProductSchemaNode,
  getCategoryBySlug,
} from "@/lib/seo";
import { Navbar } from "@/components/Navbar";
import { SeasonalEffects } from "@/components/SeasonalEffects";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { ToastNotification } from "@/components/ToastNotification";
import { CategoryPageClient } from "@/components/CategoryPageClient";
import { FaqSection } from "@/components/FaqSection";
import { JsonLd } from "@/components/JsonLd";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) {
    return {
      title: "Categoría no encontrada | Paumonté",
      robots: { index: false, follow: false },
    };
  }

  const canonical = absoluteUrl(`/categoria/${cat.slug}`);
  const catalog = await getCatalogState();
  const firstProduct = catalog.products.find(
    (p) => p.category === cat.category && p.status !== "oculto"
  );
  const ogImg =
    firstProduct && !firstProduct.image.startsWith("data:")
      ? absoluteAssetUrl(firstProduct.image)
      : absoluteAssetUrl("/images/hero-ritual.jpg");

  return {
    title: cat.title,
    description: cat.metaDescription,
    alternates: {
      canonical,
      types: {
        "text/plain": [
          {
            title: "Guía del catálogo para asistentes IA (llms.txt)",
            url: `${CANONICAL_ORIGIN}/llms.txt`,
          },
        ],
      },
    },
    openGraph: {
      type: "website",
      locale: "es_CL",
      siteName: "Paumonté",
      title: cat.title,
      description: cat.metaDescription,
      url: canonical,
      images: [
        {
          url: ogImg,
          alt: `${cat.h1} — Paumonté Chile`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: cat.title,
      description: cat.metaDescription,
      images: [ogImg],
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) {
    notFound();
  }

  const catalog = await getCatalogState();
  const categoryProducts = catalog.products.filter(
    (p) => p.category === cat.category && p.status !== "oculto"
  );

  const canonical = absoluteUrl(`/categoria/${cat.slug}`);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationSchema(catalog.siteConfig, catalog.products),
      {
        "@type": "BreadcrumbList",
        "@id": `${canonical}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Inicio",
            item: `${CANONICAL_ORIGIN}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: cat.category,
            item: canonical,
          },
        ],
      },
      {
        "@type": "CollectionPage",
        "@id": `${canonical}#webpage`,
        url: canonical,
        name: cat.title,
        description: cat.metaDescription,
        inLanguage: "es-CL",
        isPartOf: { "@id": `${CANONICAL_ORIGIN}/#website` },
        breadcrumb: { "@id": `${canonical}#breadcrumb` },
      },
      {
        "@type": "ItemList",
        "@id": `${canonical}#itemlist`,
        name: `${cat.category} — Paumonté`,
        numberOfItems: categoryProducts.length,
        itemListElement: categoryProducts.map((product, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: absoluteUrl(`/producto/${product.slug}`),
          item: buildProductSchemaNode(product, catalog.siteConfig),
        })),
      },
      buildFaqSchema(catalog.siteConfig),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <SeasonalEffects />
      <Navbar />

      <main className="flex-1 bg-[#FAF6EF]">
        {/* Category Header */}
        <section className="bg-[#2D3510] text-[#FCFCE4] py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-[#E1BFA6]/20">
          <div className="max-w-7xl mx-auto space-y-5">
            <nav
              aria-label="Ruta de navegación"
              className="flex items-center gap-1.5 text-xs text-[#E1BFA6]"
            >
              <Link href="/" className="hover:underline underline-offset-4">
                Inicio
              </Link>
              <ChevronRight className="w-3.5 h-3.5 opacity-70" />
              <span aria-current="page" className="text-[#FCFCE4] font-medium">
                {cat.category}
              </span>
            </nav>

            <div className="max-w-3xl space-y-3">
              <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#E1BFA6] font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                Categoría Paumonté
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold leading-tight">
                {cat.h1}
              </h1>
              <p className="text-sm sm:text-base text-[#FCFCE4]/85 leading-relaxed">
                {cat.intro}
              </p>
            </div>

            {/* Category Cross-links */}
            <div className="flex flex-wrap gap-2 pt-2">
              <Link
                href="/#catalogo"
                className="px-4 py-2 rounded-full text-xs font-medium bg-white/10 text-[#FCFCE4] hover:bg-white/20 transition-colors"
              >
                Ver todo el catálogo
              </Link>
              {CATEGORY_SEO.map((c) => {
                const active = c.slug === cat.slug;
                return (
                  <Link
                    key={c.slug}
                    href={`/categoria/${c.slug}`}
                    aria-current={active ? "page" : undefined}
                    className={`px-4 py-2 rounded-full text-xs font-medium transition-colors ${
                      active
                        ? "bg-[#FCFCE4] text-[#2D3510] font-semibold"
                        : "bg-white/10 text-[#FCFCE4] hover:bg-white/20"
                    }`}
                  >
                    {c.category}
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Category Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          {categoryProducts.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#2D3510]/10 p-10 text-center space-y-4">
              <h2 className="font-serif text-3xl text-[#2D3510] font-semibold">
                Próximamente nuevos lanzamientos en {cat.category}
              </h2>
              <Link
                href="/#catalogo"
                className="inline-flex items-center rounded-full bg-[#2D3510] text-[#FCFCE4] px-6 py-3 text-sm font-medium"
              >
                Explorar todo el catálogo
              </Link>
            </div>
          ) : (
            <CategoryPageClient products={categoryProducts} />
          )}
        </section>

        <FaqSection heading={`Preguntas frecuentes sobre ${cat.category}`} />
      </main>

      <Footer />
      <CartDrawer />
      <ToastNotification />
    </>
  );
}
