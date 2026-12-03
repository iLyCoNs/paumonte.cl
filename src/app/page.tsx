import React from "react";
import type { Metadata } from "next";
import { ArrowDownRight, Flame, Gift, Leaf, MapPin, Sparkles } from "lucide-react";
import { DEFAULT_SITE_CONFIG, assetPath, formatCLP } from "@/data/catalog";
import { getCampaignPreset } from "@/lib/campaigns";
import { getCatalogState } from "@/lib/catalogStore";
import { CANONICAL_ORIGIN, buildHomeGraphSchema } from "@/lib/seo";
import { Navbar } from "@/components/Navbar";
import { BrandMark } from "@/components/BrandMark";
import { HeroVideoBackground } from "@/components/HeroVideoBackground";
import { SeasonalEffects } from "@/components/SeasonalEffects";
import { CountdownBadge } from "@/components/CountdownBadge";
import { CatalogSection } from "@/components/CatalogSection";
import { BundleBuilder } from "@/components/BundleBuilder";
import { FragranceGuide } from "@/components/FragranceGuide";
import { RitualGuide } from "@/components/RitualGuide";
import { GuidesShowcase } from "@/components/GuidesShowcase";
import { FaqSection } from "@/components/FaqSection";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { PaymentMethodsStrip } from "@/components/PaymentMethodsStrip";
import { ToastNotification } from "@/components/ToastNotification";
import { JsonLd } from "@/components/JsonLd";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Paumonté | Wax Melts Artesanales y Perfumería para el Hogar — Chile",
  description:
    "Compra wax melts 100% cera vegetal hechos a mano en Alerce, Puerto Montt. Discovery Sets desde $3.490, Kits con quemador cerámico y promo 2 × $10.000 CLP con envío a todo Chile.",
  alternates: {
    canonical: CANONICAL_ORIGIN,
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
    title: "Paumonté | Wax Melts Artesanales y Perfumería para el Hogar",
    description:
      "Flores que inspiran · Hojas que renuevan · Aromas que acompañan. Arma tu pack 2 × $10.000 CLP con Mercado Pago o WhatsApp.",
    locale: "es_CL",
    siteName: "Paumonté",
    type: "website",
    url: CANONICAL_ORIGIN,
    images: [
      {
        url: `${CANONICAL_ORIGIN}/images/hero-ritual.jpg`,
        alt: "Quemador cerámico turquesa Paumonté junto a cajas kraft Discovery Set",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Paumonté | Wax Melts Artesanales y Perfumería para el Hogar",
    description:
      "Wax melts 100% cera vegetal hechos a mano en Puerto Montt. Promo 2 × $10.000 CLP.",
    images: [`${CANONICAL_ORIGIN}/images/hero-ritual.jpg`],
  },
};

export default async function HomePage() {
  const catalog = await getCatalogState();
  const siteConfig = catalog.siteConfig ?? DEFAULT_SITE_CONFIG;
  const preset = getCampaignPreset(siteConfig.activeCampaignId);
  const visuals = preset.visuals;
  const homeSchema = buildHomeGraphSchema(catalog);

  return (
    <>
      <JsonLd data={homeSchema} />
      <SeasonalEffects />
      <Navbar />

      <main className="flex-1">
        {/* Hero Editorial Section (Configurable from /admin) */}
        <section
          id="inicio"
          style={{
            backgroundColor: visuals.heroBgHex,
            backgroundImage:
              visuals.heroBgCss !== visuals.heroBgHex ? visuals.heroBgCss : undefined,
          }}
          className="relative overflow-hidden transition-colors duration-500"
        >
          <HeroVideoBackground
            videoUrl={siteConfig.heroVideoUrl}
            mobileVideoUrl={siteConfig.heroMobileVideoUrl}
            enabled={siteConfig.heroVideoEnabled}
            opacityPct={siteConfig.heroVideoOpacity}
            tintHex={visuals.heroBgHex}
            isDarkHero={visuals.isDarkHero}
          />

          <div
            className="absolute -top-32 -right-32 z-[1] w-[520px] h-[520px] rounded-full bg-[#E1BFA6]/12 blur-3xl pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <div
                  style={{
                    backgroundColor: visuals.heroEyebrowBgCss,
                    color: visuals.heroEyebrowTextHex,
                    borderColor: visuals.heroEyebrowBorderHex,
                  }}
                  className="inline-flex items-center gap-2 rounded-full backdrop-blur-xs border px-4 py-1.5 text-xs tracking-[0.16em] uppercase"
                >
                  <Leaf className="w-3.5 h-3.5 shrink-0" />
                  {siteConfig.heroEyebrow}
                </div>

                {siteConfig.globalDiscountPercent > 0 && (
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E1725D] text-white px-3.5 py-1.5 text-xs font-bold tracking-wide shadow-sm">
                    <Sparkles className="w-3.5 h-3.5" />
                    -{siteConfig.globalDiscountPercent}% DCTO EN TIENDA
                  </div>
                )}
              </div>

              {siteConfig.countdownEnabled && siteConfig.countdownEndsAt && (
                <CountdownBadge
                  label={siteConfig.countdownLabel}
                  endsAt={siteConfig.countdownEndsAt}
                  variant="hero"
                />
              )}

              <h1
                style={{ color: visuals.heroTitleHex }}
                className="font-serif text-5xl sm:text-6xl lg:text-7xl font-semibold leading-[1.03] tracking-tight"
              >
                {siteConfig.heroTitle}{" "}
                {siteConfig.heroTitleHighlight && (
                  <em
                    style={{ color: visuals.heroHighlightHex }}
                    className="italic font-normal"
                  >
                    {siteConfig.heroTitleHighlight}
                  </em>
                )}
              </h1>

              <p
                style={{ color: visuals.heroSubtitleHex }}
                className="text-base sm:text-lg max-w-xl leading-relaxed"
              >
                {siteConfig.heroSubtitle}
              </p>

              <p
                style={{ color: visuals.heroTrustHex }}
                className="font-serif italic text-lg sm:text-xl"
              >
                {siteConfig.heroPillars.filter(Boolean).join(" · ")}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <a
                  href="#catalogo"
                  style={{
                    backgroundColor: visuals.heroPrimaryBtnBgHex,
                    color: visuals.heroPrimaryBtnTextHex,
                  }}
                  className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold transition-opacity hover:opacity-90 shadow-lg"
                >
                  {siteConfig.heroPrimaryCta}
                  <ArrowDownRight className="w-4 h-4" />
                </a>

                {siteConfig.duoPromoEnabled && siteConfig.heroSecondaryCta && (
                  <a
                    href="#duo-promo"
                    style={{
                      backgroundColor: visuals.heroSecondaryBtnBgCss,
                      borderColor: visuals.heroSecondaryBtnBorderHex,
                      color: visuals.heroSecondaryBtnTextHex,
                    }}
                    className="inline-flex items-center gap-2 rounded-full backdrop-blur-xs border px-6 py-3.5 text-sm font-medium transition-opacity hover:opacity-85"
                  >
                    <Sparkles className="w-4 h-4 text-[#E29242]" />
                    {siteConfig.heroSecondaryCta.includes("$")
                      ? siteConfig.heroSecondaryCta
                      : `${siteConfig.heroSecondaryCta} (${formatCLP(
                          siteConfig.duoPromoPrice
                        )})`}
                  </a>
                )}
              </div>
            </div>

            {/* Editorial Portrait Showcase Frame */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-md">
                <div
                  style={{ borderColor: visuals.heroShowcaseBorderHex }}
                  className="relative aspect-[4/5] rounded-3xl overflow-hidden border shadow-2xl bg-[#1D2309]"
                >
                  <img
                    src={assetPath("/images/hero-ritual.jpg")}
                    alt="Quemador cerámico turquesa artesanal Paumonté junto a caja regalo Discovery Set y flores secas"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1D2309]/85 via-transparent to-transparent flex items-end p-6">
                    <div className="space-y-1">
                      {siteConfig.heroShowcaseBadge && (
                        <div className="text-[11px] uppercase tracking-[0.2em] text-[#E1BFA6] font-semibold">
                          {siteConfig.heroShowcaseBadge}
                        </div>
                      )}
                      <p className="font-serif text-2xl text-[#FCFCE4]">
                        {siteConfig.heroShowcaseTitle}
                      </p>
                      <p className="text-xs text-[#FCFCE4]/85">
                        {siteConfig.heroShowcaseSubtitle}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="hidden sm:block absolute -top-5 -left-5 shadow-xl rounded-full">
                  <BrandMark variant="seal" size="lg" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Brand Pillars Strip */}
        <section className="bg-[#F2E6CD]/65 border-b border-[#2D3510]/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                icon: Leaf,
                title: "100% Cera Vegetal",
                desc: "Ecológica, limpia y libre de parafina",
              },
              {
                icon: Flame,
                title: "Sin Llama Directa",
                desc: "Más duración y menos hollín en tu hogar",
              },
              {
                icon: Gift,
                title: "Listo para Regalar",
                desc: "Kraft natural y cinta satinada crema",
              },
              {
                icon: MapPin,
                title: "Retiro Puerto Montt",
                desc: siteConfig.pickupLocation,
              },
            ].map((pill) => {
              const Icon = pill.icon;
              return (
                <div key={pill.title} className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#2D3510] text-[#E1BFA6] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-xs sm:text-sm font-semibold text-[#2D3510]">
                      {pill.title}
                    </h2>
                    <p className="text-[11px] sm:text-xs text-[#5E5247] mt-0.5 line-clamp-2">
                      {pill.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Full Interactive Catalog */}
        <CatalogSection />

        {/* Trusted Payment Methods Strip */}
        <PaymentMethodsStrip variant="banner" />

        {/* Dynamic Duo Promo Section */}
        <BundleBuilder />

        {/* Fragrance Guide */}
        <FragranceGuide />

        {/* Ritual Guide + Puerto Montt Location */}
        <RitualGuide />

        {/* Featured Chilean SEO & Purchase Guides */}
        <GuidesShowcase />

        {/* Buyer FAQ synchronized 1-to-1 with FAQPage JSON-LD */}
        <FaqSection />
      </main>

      <Footer />
      <CartDrawer />
      <ToastNotification />
    </>
  );
}
