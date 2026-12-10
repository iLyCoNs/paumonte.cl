import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  MapPin,
  MessageCircle,
  Package,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { BRAND_CONFIG } from "@/data/catalog";
import { getCatalogState } from "@/lib/catalogStore";
import {
  CANONICAL_ORIGIN,
  absoluteAssetUrl,
  absoluteUrl,
  buildMerchantReturnPolicy,
  buildOrganizationSchema,
} from "@/lib/seo";
import { Navbar } from "@/components/Navbar";
import { SeasonalEffects } from "@/components/SeasonalEffects";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { ToastNotification } from "@/components/ToastNotification";
import { JsonLd } from "@/components/JsonLd";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Política de Devoluciones, Cambios y Reembolsos | Paumonté Chile",
  description:
    "Conoce la política de devoluciones, cambios, derecho a retracto de 10 días, garantía legal de 6 meses y plazos de reembolso en Paumonté (Puerto Montt y envíos a todo Chile).",
  alternates: {
    canonical: absoluteUrl("/politica-de-devoluciones"),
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
    title: "Política de Devoluciones, Cambios y Reembolsos | Paumonté",
    description:
      "Condiciones claras de cambios, retracto de 10 días corridos, garantía por falla o daño en transporte y reembolsos en pesos chilenos (CLP).",
    url: absoluteUrl("/politica-de-devoluciones"),
    images: [
      {
        url: absoluteAssetUrl("/images/hero-ritual.jpg"),
        alt: "Paumonté Perfumería Artesanal — Política de Devoluciones Chile",
      },
    ],
  },
};

const RETURN_FAQS = [
  {
    question: "¿Cuántos días tengo para solicitar una devolución o cambio?",
    answer:
      "Tienes 10 días corridos desde que recibes o retiras tu compra para ejercer tu derecho a retracto en compras online si el producto está sin uso y en su empaque original sellado. Además cuentas con 6 meses de garantía legal ante fallas de fabricación.",
  },
  {
    question: "¿Qué pasa si mi quemador cerámico llega dañado por el transporte?",
    answer:
      "Si recibes un quemador o producto dañado por Starken o Chilexpress, escríbenos por WhatsApp dentro de las primeras 48 horas desde la entrega enviando fotografías claras del embalaje y del producto; coordinaremos reposición o reembolso íntegro sin costo adicional para ti.",
  },
  {
    question: "¿Quién cubre el costo de envío al devolver un producto?",
    answer:
      "Si la devolución se debe a error de despacho, daño en transporte acreditado o falla de fabricación, Paumonté asume el 100% del costo de retorno y reenvío. Si se debe a retracto voluntario sin falla del producto, el costo de envío hacia Puerto Montt corre por cuenta del comprador (o puedes entregarlo sin costo en nuestro punto de retiro).",
  },
  {
    question: "¿En cuánto tiempo y cómo recibo mi reembolso en dinero?",
    answer:
      "Una vez recibido y verificado el producto (máximo 2 días hábiles), realizamos la reversa a través de Mercado Pago al medio de pago original o mediante transferencia bancaria dentro de 3 a 5 días hábiles.",
  },
];

export default async function ReturnPolicyPage() {
  const catalog = await getCatalogState();
  const siteConfig = catalog.siteConfig;
  const canonical = absoluteUrl("/politica-de-devoluciones");

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      buildOrganizationSchema(siteConfig, catalog.products),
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
            name: "Política de Devoluciones y Reembolsos",
            item: canonical,
          },
        ],
      },
      {
        "@type": "WebPage",
        "@id": `${canonical}#webpage`,
        url: canonical,
        name: "Política de Devoluciones, Cambios y Reembolsos | Paumonté Chile",
        description:
          "Política oficial de devoluciones, cambios, derecho a retracto de 10 días, garantía legal y reembolsos de Paumonté en Chile.",
        inLanguage: "es-CL",
        isPartOf: { "@id": `${CANONICAL_ORIGIN}/#website` },
        breadcrumb: { "@id": `${canonical}#breadcrumb` },
        mainEntity: buildMerchantReturnPolicy(),
      },
      {
        "@type": "FAQPage",
        "@id": `${canonical}#faq`,
        mainEntity: RETURN_FAQS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <SeasonalEffects />
      <Navbar />

      <main className="flex-1 bg-[#FAF6EF]">
        <section className="bg-[#2D3510] text-[#FCFCE4] py-10 sm:py-14 px-4 sm:px-6 lg:px-8 border-b border-[#E1BFA6]/20">
          <div className="max-w-5xl mx-auto space-y-4">
            <nav
              aria-label="Ruta de navegación"
              className="flex items-center gap-1.5 text-xs text-[#E1BFA6]"
            >
              <Link href="/" className="hover:underline underline-offset-4">
                Inicio
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#FCFCE4] font-semibold">
                Política de Devoluciones y Reembolsos
              </span>
            </nav>

            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-[#E1BFA6]/30 px-3.5 py-1 text-xs uppercase tracking-[0.18em] text-[#E1BFA6]">
              <ShieldCheck className="w-3.5 h-3.5" />
              Compra Protegida · Chile (CLP)
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-semibold leading-tight">
              Política de Devoluciones, Cambios y Reembolsos
            </h1>
            <p className="text-sm sm:text-base text-[#FCFCE4]/85 max-w-3xl leading-relaxed">
              En Paumonté elaboramos cada lote artesanalmente en Alerce, Puerto Montt.
              Queremos que compres con total tranquilidad, por lo que nuestras reglas
              de devolución, cambios y garantía son transparentes y conformes a la
              legislación chilena del consumidor.
            </p>
          </div>
        </section>

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
          {/* Quick Summary Grid */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                icon: Clock,
                title: "10 días de retracto",
                desc: "Plazo de 10 días corridos desde que recibes o retiras tu pedido online.",
              },
              {
                icon: Package,
                title: "Estado original",
                desc: "Wax melts sellados sin uso y quemadores intactos en su empaque kraft.",
              },
              {
                icon: CreditCard,
                title: "Reembolso 3–5 días",
                desc: "Devolución íntegra por Mercado Pago o transferencia bancaria tras revisión.",
              },
              {
                icon: RefreshCw,
                title: "6 meses garantía legal",
                desc: "Cobertura total ante fallas de origen o daño acreditado en envío.",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="bg-white rounded-3xl border border-[#2D3510]/12 p-5 space-y-2 shadow-2xs"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#F2E6CD] text-[#2D3510] flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <h2 className="font-serif text-lg font-semibold text-[#2D3510]">
                    {card.title}
                  </h2>
                  <p className="text-xs text-[#5E5247] leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              );
            })}
          </section>

          {/* Policy Clauses */}
          <article className="space-y-6">
            <section className="bg-white rounded-3xl border border-[#2D3510]/12 p-6 sm:p-8 space-y-3">
              <h2 className="font-serif text-2xl font-semibold text-[#2D3510]">
                1. Plazo para devoluciones y derecho a retracto (10 días corridos)
              </h2>
              <p className="text-sm text-[#3D251E] leading-relaxed">
                De acuerdo con la Ley N° 19.496 sobre Protección de los Derechos de
                los Consumidores en Chile, puedes solicitar el cambio o devolución de
                tu compra realizada en <strong>www.paumonte.cl</strong> dentro de un
                plazo máximo de <strong>10 días corridos</strong> contados desde la
                fecha de recepción del envío o retiro presencial.
              </p>
              <ul className="space-y-2 text-sm text-[#3D251E] pt-1">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#485C34] shrink-0 mt-0.5" />
                  <span>
                    Los pouches de wax melts y cajas Discovery Set deben estar{" "}
                    <strong>completamente sellados y sin uso</strong> (sin haberse
                    abierto o fundido piezas).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#485C34] shrink-0 mt-0.5" />
                  <span>
                    Los quemadores cerámicos y kits deben encontrarse intactos, sin
                    trizaduras, manchas de cera ni señales de encendido, conservando su
                    embalaje original.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#485C34] shrink-0 mt-0.5" />
                  <span>
                    Por tratarse de productos aromáticos personalizados a pedido,
                    lotes especiales confeccionados para eventos (recuerdos con
                    etiquetado propio) solo admiten cambio o devolución ante falla de
                    origen o daño en el transporte.
                  </span>
                </li>
              </ul>
            </section>

            <section className="bg-white rounded-3xl border border-[#2D3510]/12 p-6 sm:p-8 space-y-3">
              <h2 className="font-serif text-2xl font-semibold text-[#2D3510]">
                2. Garantía legal (6 meses) y daños durante el envío
              </h2>
              <p className="text-sm text-[#3D251E] leading-relaxed">
                Si un producto presenta una falla de fabricación dentro de los{" "}
                <strong>6 meses</strong> siguientes a la recepción (Ley N° 21.398),
                puedes elegir entre el cambio por un producto nuevo, reposición del
                componente o la devolución total del monto pagado.
              </p>
              <p className="text-sm text-[#3D251E] leading-relaxed">
                En despachos a regiones vía Starken o Chilexpress, si al abrir tu
                caja notas un quemador cerámico trizado o un pedido incompleto o
                equivocado, escríbenos por WhatsApp dentro de las primeras{" "}
                <strong>48 horas</strong> desde la entrega adjuntando fotografías del
                embalaje y del producto para gestionar reposición o devolución
                inmediata sin costo alguno para ti.
              </p>
            </section>

            <section className="bg-white rounded-3xl border border-[#2D3510]/12 p-6 sm:p-8 space-y-3">
              <h2 className="font-serif text-2xl font-semibold text-[#2D3510]">
                3. Costos de envío en devoluciones y cambios
              </h2>
              <ul className="space-y-2 text-sm text-[#3D251E]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#485C34] shrink-0 mt-0.5" />
                  <span>
                    <strong>Sin costo para el cliente ($0 CLP):</strong> cuando la
                    devolución se origine por error en el pedido enviado, defecto de
                    fábrica o daño sufrido durante el envío acreditado dentro de 48 h,
                    o cuando entregues el cambio directamente en nuestro punto de
                    retiro en Puerto Montt.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#485C34] shrink-0 mt-0.5" />
                  <span>
                    <strong>A cargo del comprador:</strong> cuando se trate de un
                    retracto voluntario o cambio por preferencia (sin falla ni error de
                    Paumonté) y se requiera despacho por courier desde otra ciudad
                    hacia Puerto Montt. No cobramos cargos administrativos ni multas
                    de restocking.
                  </span>
                </li>
              </ul>
            </section>

            <section className="bg-white rounded-3xl border border-[#2D3510]/12 p-6 sm:p-8 space-y-3">
              <h2 className="font-serif text-2xl font-semibold text-[#2D3510]">
                4. Cómo iniciar una devolución y plazos de reembolso
              </h2>
              <ol className="list-decimal list-inside space-y-2 text-sm text-[#3D251E] leading-relaxed">
                <li>
                  Contáctanos por WhatsApp al{" "}
                  <strong>{BRAND_CONFIG.whatsappDisplay}</strong> indicando tu número
                  de referencia de pedido (por ejemplo <code>PAU-...</code>), nombre
                  completo y el motivo de cambio o devolución.
                </li>
                <li>
                  Te indicaremos los datos para enviar el paquete de retorno a Puerto
                  Montt (Alerce) o coordinar entrega presencial sin costo en{" "}
                  <strong>{siteConfig.pickupLocation}</strong>.
                </li>
                <li>
                  Al recibir el producto verificamos su estado dentro de un máximo de{" "}
                  <strong>2 días hábiles</strong>.
                </li>
                <li>
                  Aprobada la devolución, procesamos el{" "}
                  <strong>reembolso íntegro dentro de 3 a 5 días hábiles</strong>:
                  si pagaste con <strong>Mercado Pago</strong> (Visa, Mastercard,
                  Débito o CuentaRUT) la reversa va al mismo medio de pago original; si
                  pagaste mediante transferencia o presencial, transferimos directo a
                  tu cuenta bancaria chilena.
                </li>
              </ol>
            </section>

            <section className="bg-white rounded-3xl border border-[#2D3510]/12 p-6 sm:p-8 space-y-4">
              <h2 className="font-serif text-2xl font-semibold text-[#2D3510]">
                5. Preguntas frecuentes sobre devoluciones
              </h2>
              <div className="divide-y divide-[#2D3510]/10">
                {RETURN_FAQS.map((faq) => (
                  <div key={faq.question} className="py-3.5 space-y-1">
                    <h3 className="text-sm sm:text-base font-semibold text-[#2D3510]">
                      {faq.question}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#5E5247] leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </article>

          <section className="rounded-3xl bg-[#2D3510] text-[#FCFCE4] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#E1BFA6] font-semibold">
                <MapPin className="w-3.5 h-3.5" />
                Atención Directa Paumonté · Puerto Montt, Chile
              </div>
              <p className="text-sm text-[#FCFCE4]/85">
                ¿Necesitas gestionar un cambio, garantía o devolución ahora?
                Resolvemos directamente contigo en minutos.
              </p>
            </div>
            <a
              href={`https://wa.me/${BRAND_CONFIG.whatsappNumber}?text=${encodeURIComponent(
                "¡Hola Paumonté! Quisiera gestionar un cambio o devolución para mi pedido ✨"
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-2 rounded-full bg-[#FCFCE4] hover:bg-[#E1BFA6] text-[#2D3510] px-5 py-2.5 text-xs sm:text-sm font-semibold transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Contactar por WhatsApp
            </a>
          </section>
        </div>
      </main>

      <Footer />
      <CartDrawer />
      <ToastNotification />
    </>
  );
}
