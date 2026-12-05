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
  title:
    "Wax Melts Chile, Bombones de Cera y Aromas para el Hogar | Paumonté",
  description:
    "Compra wax melts y bombones de cera vegetal 100% artesanales con envío a todo Chile y retiro gratis en Puerto Montt. Alternativa limpia a velas aromáticas, productos aromáticos para el hogar, quemadores cerámicos y promo 2 × $10.000 CLP.",
  keywords: [
    "wax melts",
    "wax melts chile",
    "bombones de cera",
    "bombones de cera aromatica",
    "velas aromaticas",
    "velas aromaticas sin llama",
    "productos aromaticos para el hogar",
    "aromas para el hogar",
    "wax melts puerto montt",
    "cera vegetal",
    "perfumeria para el hogar",
    "quemador ceramico",
    "paumonte",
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
    title:
      "Wax Melts Chile, Bombones de Cera y Aromas para el Hogar | Paumonté",
    description:
      "Wax melts y bombones de cera 100% vegetal: alternativa sin humo a velas aromáticas. Envíos a todo Chile y retiro gratis en Puerto Montt. Pack 2 × $10.000 CLP.",
    locale: "es_CL",
    siteName: "Paumonté",
    type: "website",
    url: CANONICAL_ORIGIN,
    images: [
      {
        url: `${CANONICAL_ORIGIN}/images/hero-ritual.jpg`,
        alt: "Paumonté — Wax melts, bombones de cera y quemador cerámico turquesa en Chile",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Wax Melts Chile y Bombones de Cera Vegetal | Paumonté",
    description:
      "Productos aromáticos para el hogar y wax melts sin humo hechos en Puerto Montt con envíos a todo Chile. Arma tu pack 2 × $10.000 CLP.",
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
