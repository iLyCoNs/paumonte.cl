import {
  BRAND_CONFIG,
  DEFAULT_SITE_CONFIG,
  formatCLP,
  type SiteConfig,
} from "@/data/catalog";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: "compra" | "envios" | "uso";
}

export function buildStoreFaqs(
  siteConfig: SiteConfig = DEFAULT_SITE_CONFIG
): FaqItem[] {
  const duoPriceText = formatCLP(siteConfig.duoPromoPrice || 10000);
  const pickup = siteConfig.pickupLocation || BRAND_CONFIG.pickupLocation;

  const promoFaq: FaqItem =
    siteConfig.duoPromoEnabled !== false
      ? {
          id: "promo-duo",
          question: `¿Cómo funciona la promoción 2 × ${duoPriceText} CLP en Pouches de 100 g?`,
          answer: `Al agregar cualquier combinación de 2 Pouches de Wax Melts 100 g al carrito (incluso de aromas distintos o Edición Limitada), el descuento promocional se aplica automáticamente, quedando ambos pouches en ${duoPriceText} CLP tanto para pedidos por WhatsApp como al pagar en línea con Mercado Pago.`,
          category: "compra",
        }
      : {
          id: "promo-duo",
          question: "¿Cómo se calculan los precios y descuentos en la tienda?",
          answer:
            "Cada producto muestra su precio vigente en pesos chilenos CLP y cualquier descuento de temporada se calcula automáticamente dentro del carrito de compras antes de pagar con Mercado Pago o WhatsApp.",
          category: "compra",
        };

  return [
    {
      id: "que-son-wax-melts",
      question:
        "¿Qué son los wax melts o bombones de cera y en qué se diferencian de las velas aromáticas?",
      answer:
        "Los wax melts (también conocidos como bombones de cera o ceras aromáticas sin mecha) de Paumonté están elaborados con cera 100% vegetal. Se colocan en el plato superior seco de un quemador cerámico con una velita tealight sin aroma debajo: ofrecen productos aromáticos para el hogar que no generan hollín ni llama directa sobre la esencia, perfuman con mayor intensidad y te permiten cambiar de aroma cuando quieras.",
      category: "uso",
    },
    {
      id: "como-usar-quemador",
      question:
        "¿Cómo se usan los bombones de cera o wax melts para lograr mejores aromas para el hogar?",
      answer:
        "No se debe agregar agua. Coloca 1 o 2 piezas directamente en el plato superior seco del quemador cerámico y enciende una velita tealight sin aroma en la base. Al enfriarse, la cera vuelve a solidificarse para reutilizarla varias veces; cuando pierda aroma, entíbiala unos segundos y retírala con un algodón o papel absorbente.",
      category: "uso",
    },
    promoFaq,
    {
      id: "medios-de-pago",
      question: "¿Qué medios de pago aceptan en Paumonté?",
      answer: `Puedes pagar online directamente desde el carrito con Mercado Pago (tarjetas de débito, crédito, Redcompra y medios habilitados por Mercado Pago en pesos chilenos CLP), o coordinar tu pedido por WhatsApp (${BRAND_CONFIG.whatsappDisplay}) para pagar con transferencia bancaria o efectivo al retirar.`,
      category: "compra",
    },
    {
      id: "retiro-y-envios",
      question: "¿Cómo funcionan el retiro presencial en Puerto Montt y los envíos?",
      answer: `Contamos con retiro sin costo en nuestro punto de venta físico en ${pickup} (${siteConfig.pickupHours}). Además coordinamos ${siteConfig.localDispatchNote} y realizamos envíos a otras regiones de Chile (${siteConfig.regionShippingNote}).`,
      category: "envios",
    },
    {
      id: "stock-y-cambios",
      question:
        "¿Cómo verifico la disponibilidad de stock o consulto por un producto agotado?",
      answer:
        "Cada ficha muestra el estado en tiempo real (Disponible, Últimas unidades, Agotado o Próximamente). Si un aroma estacional está marcado como Próximamente, puedes tocar el botón Avísame para escribirnos directo por WhatsApp y consultar fecha del próximo lote.",
      category: "compra",
    },
  ];
}

export const STORE_FAQS: FaqItem[] = buildStoreFaqs();
