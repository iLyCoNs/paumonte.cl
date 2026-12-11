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
    "Wax Melts y Cera Aromática Chile | Bombones de Cera y Aromas para el Hogar · Paumonté",
  description:
    "Compra cera aromática, wax melts y bombones de cera 100% vegetal en Chile con retiro gratis en Puerto Montt. Alternativa sin hollín a velas aromáticas, quemadores cerámicos y promo 2 × $10.000 CLP.",
  keywords: [
    "cera aromatica",
    "cera aromatica chile",
    "cera aromatica puerto montt",
    "cera aromatica para quemador",
    "ceras aromaticas",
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
      "application/json": [
        {
          title: "Feed de productos Paumonté para OpenAI / ChatGPT Shopping",
          url: `${CANONICAL_ORIGIN}/openai-feed.json`,
        },
      ],
      "application/x-ndjson": [
        {
          title: "Feed OpenAI Merchants (JSONL)",
          url: `${CANONICAL_ORIGIN}/openai-feed.jsonl`,
        },
      ],
    },
  },
  other: {
    "geo.region": "CL-LL",
    "geo.placename": "Alerce, Puerto Montt",
    "geo.position": "-41.4629103;-72.9289706",
    ICBM: "-41.4629103, -72.9289706",
  },
  openGraph: {
    title:
      "Wax Melts y Cera Aromática Chile | Bombones de Cera y Aromas para el Hogar · Paumonté",
    description:
      "Cera aromática, wax melts y bombones de cera 100% vegetal sin humo ni hollín. Envíos a todo Chile y retiro gratis en Puerto Montt. Pack 2 × $10.000 CLP.",
    locale: "es_CL",
    siteName: "Paumonté",
    type: "website",
    url: CANONICAL_ORIGIN,
    images: [
      {
        url: `${CANONICAL_ORIGIN}/images/hero-ritual.jpg`,
        alt: "Paumonté — Cera aromática, wax melts y quemador cerámico turquesa en Puerto Montt y todo Chile",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Wax Melts y Cera Aromática Chile | Paumonté",
    description:
      "Cera aromática 100% vegetal y productos aromáticos para el hogar hechos en Puerto Montt con envíos a todo Chile. Arma tu pack 2 × $10.000 CLP.",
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
