import type { Metadata } from "next";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/700.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/cormorant-garamond/600-italic.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { CatalogProvider } from "@/context/CatalogContext";
import { getCatalogState } from "@/lib/catalogStore";
import { CANONICAL_ORIGIN } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(CANONICAL_ORIGIN),
  title: "Paumonté | Wax Melts Artesanales y Perfumería para el Hogar — Chile",
  description:
    "Wax melts 100% cera vegetal hechos a mano en Alerce, Puerto Montt. Descubre Discovery Sets, Kits de Inicio con quemador cerámico y promo 2 × $10.000 CLP.",
  keywords: [
    "wax melts chile",
    "wax melts puerto montt",
    "paumonte",
    "cera vegetal",
    "perfumeria para el hogar",
    "quemador ceramico",
    "discovery set aromas",
  ],
  alternates: {
    canonical: CANONICAL_ORIGIN,
    types: {
      "text/plain": [
        {
          title: "Guía del catálogo para asistentes IA (llms.txt)",
          url: `${CANONICAL_ORIGIN}/llms.txt`,
        },
      ],
      "application/rss+xml": [
        {
          title: "Feed de productos Paumonté (Google Merchant XML)",
          url: `${CANONICAL_ORIGIN}/merchant-feed.xml`,
        },
      ],
    },
  },
  other: {
    "geo.region": "CL-LL",
    "geo.placename": "Alerce, Puerto Montt",
  },
  openGraph: {
    title: "Paumonté | Wax Melts Artesanales y Perfumería para el Hogar",
    description:
      "Flores que inspiran · Hojas que renuevan · Aromas que acompañan. Wax melts 100% cera vegetal, kits con quemador y pack 2 × $10.000 CLP.",
    locale: "es_CL",
    siteName: "Paumonté",
    type: "website",
    url: CANONICAL_ORIGIN,
    images: [
      {
        url: `${CANONICAL_ORIGIN}/images/hero-ritual.jpg`,
        alt: "Paumonté — Quemador cerámico turquesa y cajas regalo de wax melts artesanales",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Paumonté | Wax Melts Artesanales y Perfumería para el Hogar",
    description:
      "Wax melts 100% cera vegetal hechos a mano en Puerto Montt. Arma tu pack 2 × $10.000 CLP y paga online con Mercado Pago o WhatsApp.",
    images: [`${CANONICAL_ORIGIN}/images/hero-ritual.jpg`],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const rawCatalog = await getCatalogState();
  const publicCatalog = {
    ...rawCatalog,
    products: rawCatalog.products.filter((p) => p.status !== "oculto"),
    fragrances: rawCatalog.fragrances.filter((f) => f.available !== false),
    finishes: rawCatalog.finishes.filter((w) => w.available !== false),
  };

  return (
    <html lang="es-CL">
      <body className="antialiased min-h-screen flex flex-col">
        <CatalogProvider initialCatalog={publicCatalog}>
          <CartProvider>{children}</CartProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
