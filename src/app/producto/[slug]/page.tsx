import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { formatCLP, isProductPurchasable } from "@/data/catalog";
import { getCatalogState } from "@/lib/catalogStore";
import {
  CANONICAL_ORIGIN,
  absoluteAssetUrl,
  absoluteUrl,
  buildFaqSchema,
  buildOrganizationSchema,
  buildProductSchemaNode,
  getCategoryByName,
} from "@/lib/seo";
import { Navbar } from "@/components/Navbar";
import { SeasonalEffects } from "@/components/SeasonalEffects";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { ToastNotification } from "@/components/ToastNotification";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { FaqSection } from "@/components/FaqSection";
import { JsonLd } from "@/components/JsonLd";
import { applyDiscountedPrice } from "@/lib/campaigns";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const catalog = await getCatalogState();
  const product = catalog.products.find(
    (p) => p.slug === slug && p.status !== "oculto"
  );

  if (!product) {
    return {
      title: "Producto no encontrado | Paumonté",
      robots: { index: false, follow: false },
    };
  }

  const canonical = absoluteUrl(`/producto/${product.slug}`);
  const livePrice = applyDiscountedPrice(
    product.price,
    catalog.siteConfig?.globalDiscountPercent
  );
  const title = `${product.name} · ${product.category} | Paumonté Chile`;
  const promoText =
    product.promoEligible2x10k && catalog.siteConfig?.duoPromoEnabled !== false
      ? ` (Promo 2 × ${formatCLP(catalog.siteConfig?.duoPromoPrice || 10000)})`
      : "";
  const description = `${product.name} (${product.weightOrSize}) a ${formatCLP(
    livePrice
  )} CLP${promoText}. ${product.subtitle}. Compra con Mercado Pago o WhatsApp desde Puerto Montt a todo Chile.`;

  const ogImg = product.image.startsWith("data:")
    ? absoluteAssetUrl("/images/pouch-wax-melts.jpg")
    : absoluteAssetUrl(product.image);

  return {
    title,
    description,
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
      locale: "es_CL",
      siteName: "Paumonté",
      title,
      description,
      url: canonical,
      images: [
        {
          url: ogImg,
          alt: product.imageAlt || `${product.name} — Paumonté`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImg],
    },
    other: {
      "og:type": "product",
      "product:price:amount": String(livePrice),
      "product:price:currency": "CLP",
      "product:availability":
        product.status === "proximamente"
          ? "preorder"
          : isProductPurchasable(product)
            ? "instock"
            : "oos",
      "product:brand": "Paumonté",
      "product:condition": "new",
      "product:retailer_item_id": product.id.toUpperCase(),
      "product:category": product.category,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const catalog = await getCatalogState();
  const product = catalog.products.find(
    (p) => p.slug === slug && p.status !== "oculto"
  );

  if (!product) {
    notFound();
  }

  const categoryInfo = getCategoryByName(product.category);
  const categorySlug = categoryInfo?.slug || "wax-melts";

  const relatedProducts = catalog.products
    .filter((p) => p.id !== product.id && p.status !== "oculto")
    .slice(0, 3);

  const canonical = absoluteUrl(`/producto/${product.slug}`);
  const categoryCanonical = absoluteUrl(`/categoria/${categorySlug}`);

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
            name: product.category,
            item: categoryCanonical,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: product.name,
            item: canonical,
          },
        ],
      },
      buildProductSchemaNode(product, catalog.siteConfig),
      buildFaqSchema(catalog.siteConfig),
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <SeasonalEffects />
      <Navbar />
      <main className="flex-1 bg-[#FAF6EF]">
        <ProductDetailClient
          product={product}
          categorySlug={categorySlug}
          relatedProducts={relatedProducts}
        />
        <FaqSection />
      </main>
      <Footer />
      <CartDrawer />
      <ToastNotification />
    </>
  );
}
