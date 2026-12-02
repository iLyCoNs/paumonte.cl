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
import { assetPath } from "@/data/catalog";
import { getCatalogState } from "@/lib/catalogStore";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://paumonte.vercel.app"
  ),
  title: "Paumonté | Wax Melts & Perfumería Artesanal para el Hogar — Puerto Montt",
  description:
    "Wax melts 100% cera vegetal hechos a mano en Alerce, Puerto Montt. Descubre Discovery Sets, Kits de Inicio con quemador cerámico y nuestra promo 2 × $10.000 CLP.",
  keywords: [
    "wax melts chile",
    "wax melts puerto montt",
    "paumonte",
    "cera vegetal",
    "perfumeria para el hogar",
    "quemador ceramico",
    "discovery set aromas",
  ],
  openGraph: {
    title: "Paumonté | Perfumería Artesanal para el Hogar",
    description:
      "Flores que inspiran · Hojas que renuevan · Aromas que acompañan. Arma tu pack 2 × $10.000 y pide directo por WhatsApp.",
    locale: "es_CL",
    type: "website",
    images: [assetPath("/images/hero-ritual.jpg")],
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
    <html lang="es">
      <body className="antialiased min-h-screen flex flex-col">
        <CatalogProvider initialCatalog={publicCatalog}>
          <CartProvider>{children}</CartProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}
