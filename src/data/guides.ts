export type GuideCategoryLabel =
  | "Guías de Compra"
  | "Uso y Cuidado"
  | "Regalos y Eventos"
  | "Aromas del Sur";

export interface GuideTable {
  headers: string[];
  rows: string[][];
}

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: GuideTable;
}

export interface GuideFaq {
  question: string;
  answer: string;
}

export interface SeoGuide {
  slug: string;
  categoryLabel: GuideCategoryLabel;
  title: string;
  metaTitle: string;
  metaDescription: string;
  keywords: string[];
  quickAnswer: string;
  coverImage: string;
  coverImageAlt: string;
  readTimeMinutes: number;
  publishedAt: string;
  updatedAt: string;
  featuredOnHome?: boolean;
  sections: GuideSection[];
  faqs: GuideFaq[];
  recommendedProductSlugs: string[];
  relatedSlugs: string[];
}

export const SEO_GUIDES: SeoGuide[] = [
  {
    slug: "regalos-navidad-puerto-montt-chile",
    categoryLabel: "Regalos y Eventos",
    title:
      "Regalos artesanales de Navidad y Amigo Secreto en Puerto Montt y todo Chile desde $3.490",
    metaTitle:
      "Regalos Navidad Puerto Montt y Amigo Secreto desde $3.490 | Paumonté",
    metaDescription:
      "Ideas listas para regalar esta Navidad en Puerto Montt y todo Chile: Discovery Sets desde $3.490, Kits con quemador cerámico ($9.990) y edición limitada festiva con cinta satinada.",
    keywords: [
      "regalos navidad puerto montt",
      "cera aromatica puerto montt",
      "hornito quemador ceramica puerto montt",
      "kits regalo navidad cera aromatica",
      "amigo secreto chile 3500",
      "regalos originales puerto montt",
      "regalos artesanales cera vegetal chile",
      "packs regalo hogar navidad chile",
    ],
    quickAnswer:
      "Si buscas un regalo artesanal listo para entregar en Puerto Montt o enviar a regiones de Chile desde $3.490 CLP, los Discovery Sets en caja kraft con cinta satinada y el Kit de Inicio Completo ($9.990 CLP) de Paumonté llegan listos sin necesidad de envolver, con pago seguro vía Mercado Pago o retiro sin costo en Puerto Montt.",
    coverImage: "/images/edicion-limitada.jpg",
    coverImageAlt:
      "Wax melts Edición Limitada y cajas regalo kraft Paumonté con cinta satinada en Puerto Montt",
    readTimeMinutes: 4,
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-11",
    featuredOnHome: true,
    sections: [
      {
        heading: "Qué regalar según tu presupuesto (sin salir corriendo al mall)",
        paragraphs: [
          "En diciembre casi todos terminamos comprando regalos repetidos por falta de tiempo. Un detalle aromático hecho a mano con cera 100% vegetal destaca porque se usa de verdad en casa y transmite dedicación desde que abren la caja.",
          "Cada presentación de Paumonté sale de nuestro taller en Alerce en bolsa kraft sellada o caja regalo con lazo satinado crema, lista para pasar directo al árbol o al amigo secreto.",
        ],
        table: {
          headers: ["Presupuesto aprox.", "Opción ideal", "Para quién funciona mejor"],
          rows: [
            [
              "Desde $3.490 CLP",
              "Discovery Set · 4 Aromas",
              "Amigo secreto, colegas de oficina, profesoras o primer detalle",
            ],
            [
              "Desde $5.990 CLP (o promo 2×)",
              "Pouch 100 g / Edición Limitada",
              "Quien ya tiene quemador cerámico y ama cambiar aromas",
            ],
            [
              "Desde $6.490 CLP",
              "Discovery Set Deluxe · 8 Aromas",
              "Anfitrionas, familia y amantes de la decoración del hogar",
            ],
            [
              "Desde $9.990 CLP",
              "Kit de Inicio Completo",
              "Regalo protagonista: incluye quemador cerámico, pouch 100 g y 2 tealights",
            ],
          ],
        },
      },
      {
        heading: "Aromas festivos de temporada que evocan Navidad en el sur",
        paragraphs: [
          "Durante Navidad elaboramos lotes acotados pensados para acompañar tardes familiares, cenas y tardes frías o lluviosas del sur de Chile:",
        ],
        bullets: [
          "Manzana Canela & Cookies: notas tibias de manzana horneada, canela molida y galleta artesanal recién salida del horno.",
          "Pino, Naranja Dulce & Canela: equilibrio entre bosque sureño fresco y cítricos especiados.",
          "Mandarina Cake y Café Caramelo: favoritos de todo el año que funcionan muy bien en mesas navideñas y living.",
        ],
      },
      {
        heading: "Retiro gratis en Puerto Montt y envíos a todo Chile",
        paragraphs: [
          "Si estás en Puerto Montt o Alerce puedes coordinar despacho local o retirar sin costo en nuestro punto de retiro oficial en Av. Presidente Ibáñez #432 (Salón de Belleza Nicole, previa compra y confirmación).",
          "Si envías regalos a Santiago, Concepción, Valdivia, Osorno o cualquier región de Chile, despachamos por Starken o Chilexpress bien protegidos y embalados desde Puerto Montt.",
        ],
      },
    ],
    faqs: [
      {
        question: "¿Los regalos vienen listos para entregar?",
        answer:
          "Sí. Tanto los pouches de 100 g como las cajas Discovery Set y los Kits de Inicio se entregan en presentación kraft artesanal con cinta satinada crema.",
      },
      {
        question: "¿Puedo comprar online desde otra ciudad y retirarlo alguien en Puerto Montt?",
        answer:
          "Sí. Al completar el carrito con Mercado Pago o WhatsApp puedes indicar en notas el nombre de la persona que retira en Av. Presidente Ibáñez #432, Puerto Montt.",
      },
      {
        question: "¿Cómo funciona la promoción de Navidad?",
        answer:
          "Cuando hay campaña navideña activa en la tienda, el descuento de campaña se calcula automáticamente en el catálogo y el carrito hasta el 25 de diciembre (hora de Chile).",
      },
    ],
    recommendedProductSlugs: [
      "kit-de-inicio-completo",
      "discovery-set-4-aromas",
      "wax-melts-edicion-limitada",
    ],
    relatedSlugs: [
      "que-son-wax-melts-vs-velas",
      "regalos-corporativos-puerto-montt",
      "aromas-dias-de-lluvia-sur-chile",
    ],
  },
  {
    slug: "que-son-wax-melts-vs-velas",
    categoryLabel: "Guías de Compra",
    title: "Qué son los wax melts y en qué se diferencian de una vela aromática tradicional",
    metaTitle: "Qué son los Wax Melts vs Velas Aromáticas en Chile | Paumonté",
    metaDescription:
      "Descubre qué son los wax melts de cera 100% vegetal, por qué liberan más aroma sin generar hollín en paredes y cómo se comparan frente a una vela con mecha.",
    keywords: [
      "que son los wax melts",
      "wax melts vs velas aromaticas",
      "cera aromatica sin mecha chile",
      "velas sin hollin cera vegetal",
      "perfumeria para el hogar puerto montt",
    ],
    quickAnswer:
      "Los wax melts son piezas sólidas de cera aromática sin mecha que se funden suavemente en un quemador cerámico usando una velita tealight debajo. A diferencia de una vela tradicional, la esencia nunca entra en contacto directo con la llama, por lo que liberan aroma de forma pareja, duran más por gramo y no ensucian el ambiente con humo ni hollín.",
    coverImage: "/images/hero-ritual.jpg",
    coverImageAlt:
      "Quemador cerámico turquesa Paumonté junto a cajas regalo y flores botánicas",
    readTimeMinutes: 4,
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    featuredOnHome: true,
    sections: [
      {
        heading: "Comparativa directa: Wax Melts de cera vegetal vs. Vela común",
        paragraphs: [
          "Muchas personas buscan cómo perfumar su living o dormitorio sin terminar con olor a mecha quemada ni manchas grises cerca de cortinas y muros. Esta tabla resume la diferencia práctica entre ambos formatos:",
        ],
        table: {
          headers: ["Característica", "Wax Melts Paumonté (100% Cera Vegetal)", "Vela aromática común (Parafina / Mecha)"],
          rows: [
            ["Llama sobre la esencia", "No: la cera reposa en el plato superior", "Sí: la llama quema parte de la fragancia"],
            ["Hollín y humo al apagar", "Sin hollín directo desde la cera perfumada", "Puede generar humo negro al soplar la mecha"],
            ["Cambio de aroma", "Instantáneo: limpias en frío y pones otro aroma", "Debes esperar a terminar todo el frasco"],
            ["Control de intensidad", "Agregas 1 pieza para suave o 2–3 para ambiente amplio", "Intensidad fija"],
            ["Reutilización del recipiente", "El quemador cerámico dura años; solo repones pouches", "Descartas o reciclas el envase cada vez"],
          ],
        },
      },
      {
        heading: "Por qué la cera 100% vegetal marca diferencia en casas cerradas en invierno",
        paragraphs: [
          "En ciudades húmedas y frías como Puerto Montt, Valdivia o Santiago en invierno pasamos más horas con ventanas cerradas. Usar derivados de parafina de baja calidad suele dejar sensación pesada en espacios pequeños.",
          "La cera vegetal de soya funde a menor temperatura que la parafina, lo que permite que los aceites aromáticos se liberen suavemente durante horas sin degradarse ni saturar el aire.",
        ],
      },
      {
        heading: "Cómo empezar sin gastar de más",
        paragraphs: [
          "Solo necesitas un quemador cerámico (como nuestro Kit de Inicio Completo a $9.990 CLP con pouch de 100 g y 2 velitas tealight incluidas) o, si ya tienes quemador en casa, combinar dos pouches de 100 g aprovechando la promoción Dúo.",
        ],
      },
    ],
    faqs: [
      {
        question: "¿La cera del wax melt se evapora al derretirse?",
        answer:
          "No. A diferencia de una vela, la cera sirve únicamente como vehículo del aroma: se derrite, libera fragancia y al apagar la velita inferior vuelve a solidificarse. Puedes reutilizar esas mismas piezas varias veces hasta que pierdan intensidad.",
      },
      {
        question: "¿Se le debe poner agua al plato del quemador?",
        answer:
          "No, nunca agregues agua ni aceite de cocina a los wax melts. Se colocan directamente secos sobre el plato cerámico.",
      },
      {
        question: "¿Qué pasa si quiero probar varios aromas antes de elegir pouch grande?",
        answer:
          "Puedes partir con el Discovery Set de 4 Aromas ($3.490 CLP) o el Deluxe de 8 Aromas ($6.490 CLP), ambos compatibles con cualquier quemador cerámico estándar.",
      },
    ],
    recommendedProductSlugs: [
      "kit-de-inicio-completo",
      "wax-melts-pouch-100g",
      "discovery-set-4-aromas",
    ],
    relatedSlugs: [
      "cera-aromatica-para-quemador-chile",
      "como-usar-quemador-ceramico",
      "cera-vegetal-vs-parafina-hogar",
    ],
  },
  {
    slug: "como-usar-quemador-ceramico",
    categoryLabel: "Uso y Cuidado",
    title: "Cómo usar un quemador cerámico con wax melts sin agua paso a paso (y cómo limpiarlo fácil)",
    metaTitle: "Cómo usar y limpiar un Quemador Cerámico con Wax Melts | Paumonté",
    metaDescription:
      "Aprende en 4 pasos cómo usar tu quemador cerámico de cera aromática sin agregar agua, qué velitas tealight usar y dos métodos limpios para retirar la cera usada.",
    keywords: [
      "como usar quemador de cera",
      "quemador ceramico lleva agua o no",
      "como limpiar quemador de wax melts",
      "como sacar cera de quemador ceramico",
    ],
    quickAnswer:
      "Para usar un quemador cerámico con wax melts coloca 1 o 2 piezas directamente en el plato superior completamente seco (sin agregar agua), enciende una velita tealight sin aroma en la cavidad inferior y disfruta el aroma por 2 a 4 horas por encendido. Cuando la cera ya no tenga fragancia, retírala fácil en tibio con papel absorbente o despega el disco sólido enfriado.",
    coverImage: "/images/quemadores-ceramicos.jpg",
    coverImageAlt:
      "Quemadores cerámicos esmaltados Turquesa, Crema y Mostaza de Paumonté",
    readTimeMinutes: 3,
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    featuredOnHome: true,
    sections: [
      {
        heading: "Paso a paso correcto de uso (regla de oro: cero agua)",
        paragraphs: [
          "El error más frecuente de quien viene de usar aceites esenciales diluidos es agregar agua al plato superior. Con wax melts no se usa agua porque la cera fundida es 100% anhidra y mezclarla con agua puede salpicar al calentarse.",
        ],
        bullets: [
          "1. Ubica tu quemador cerámico sobre una superficie firme, nivelada y resistente al calor (lejos de corrientes de aire o cortinas).",
          "2. Coloca 1 pieza de wax melt para dormitorios/oficinas pequeñas, o 2 piezas para living o comedor en el plato superior seco.",
          "3. Enciende 1 velita tealight sin aroma (de 3 a 4 horas de quemado estándar) en la base inferior.",
          "4. Al apagar la tealight, deja la cera enfriar allí mismo: la próxima vez solo vuelves a encender otra velita hasta agotar el aroma.",
        ],
      },
      {
        heading: "Dos métodos simples para limpiar el quemador sin rayar el esmalte",
        paragraphs: [
          "Cuando notes que la cera derretida ya cumplió su ciclo aromático, evita raspar la cerámica con cuchillos o tenedores metálicos porque dañan el glaseado artesanal. Usa una de estas dos técnicas:",
        ],
        bullets: [
          "Método algodón o papel absorbente (en tibio): con la cera líquida y la velita ya apagada, sumerge 2 discos de algodón o servilleta absorbente; absorberán toda la cera líquida en segundos y el plato queda brillante.",
          "Método disco sólido (en tibio breve): si la cera está fría y dura, enciende la tealight solo 20 a 30 segundos para ablandar apenas la base inferior; presiona un borde con tu dedo o un palito de madera y el disco entero saldrá de una sola pieza.",
        ],
      },
    ],
    faqs: [
      {
        question: "¿Qué velita debo usar debajo del quemador cerámico?",
        answer:
          "Siempre usa velitas tealight estándar sin aroma (de aluminio, idealmente de 4 horas). Si usas tealights perfumadas baratas, su humo alterará el aroma fino de los wax melts.",
      },
      {
        question: "¿Cuánto rato seguido puedo dejar encendido el quemador?",
        answer:
          "Recomendamos sesiones de 2 a 4 horas (el tiempo de una tealight), luego apagar y dejar descansar la cerámica.",
      },
      {
        question: "¿Qué pasa si quiero cambiar de aroma antes de que se acabe el actual?",
        answer:
          "Retira la cera con el método de algodón en tibio o déjala endurecer, despega el disco presionando 25 segundos con calor suave y guárdalo en una bolsita hermética si aún tiene aroma.",
      },
    ],
    recommendedProductSlugs: [
      "quemador-ceramico-artesanal",
      "kit-de-inicio-completo",
      "wax-melts-pouch-100g",
    ],
    relatedSlugs: [
      "que-son-wax-melts-vs-velas",
      "cuanto-dura-un-wax-melt",
      "guia-familias-olfativas-hogar",
    ],
  },
  {
    slug: "cera-vegetal-vs-parafina-hogar",
    categoryLabel: "Uso y Cuidado",
    title: "Cera 100% vegetal vs. parafina: por qué importa si tienes niños o mascotas en casa",
    metaTitle: "Cera 100% Vegetal vs Parafina en el Hogar y Mascotas | Paumonté",
    metaDescription:
      "Conoce las diferencias entre cera de soya vegetal y parafina derivada del petróleo al aromatizar ambientes cerrados en Chile, y buenas prácticas con perros y gatos.",
    keywords: [
      "cera vegetal vs parafina",
      "velas seguras mascotas perros gatos chile",
      "cera de soya sin hollin chile",
      "aromatizar hogar sin humo",
    ],
    quickAnswer:
      "La cera vegetal proviene de aceites vegetales renovables (como la soya) y funde a menor temperatura con menor emisión de hollín que la parafina derivada del petróleo. Al usarla en formato wax melt sin mecha expuesta ni humo directo, ofrece una aromatización más limpia; aun así, con mascotas o niños pequeños siempre ubica el quemador fuera de su alcance y ventila regularmente.",
    coverImage: "/images/pouch-wax-melts.jpg",
    coverImageAlt:
      "Wax melts artesanales 100% cera vegetal Paumonté en envase kraft",
    readTimeMinutes: 4,
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    sections: [
      {
        heading: "Qué estás respirando cuando aromatizas tu casa",
        paragraphs: [
          "Gran parte de las velas económicas de supermercado se fabrican con parafina, un subproducto de la refinación del petróleo que requiere punto de fusión más alto y suele dejar residuos negros en frascos y muros.",
          "En Paumonté trabajamos exclusivamente con cera 100% vegetal y pigmentos minerales suaves para lograr un derretido limpio, textura cremosa y liberación gradual de aroma.",
        ],
      },
      {
        heading: "Buenas prácticas si convives con gatos, perros o niños pequeños",
        paragraphs: [
          "Ningún producto con calor o fragancia debe subestimarse cuando hay curiosos en casa. Estas cuatro medidas hacen el ritual seguro:",
        ],
        bullets: [
          "Ubica siempre el quemador en repisas altas o muebles firmes lejos de colas, patas y manos pequeñas.",
          "En presencia de gatos o perros sensibles, mantén la puerta entreabierta o una rendija de ventilación para que el animal pueda salir si el aroma le resulta intenso.",
          "Usa 1 pieza en lugar de 3 cuando estés en habitaciones pequeñas o probando una fragancia nueva.",
          "Nunca dejes una velita tealight encendida sin supervisión o al salir de casa.",
        ],
      },
    ],
    faqs: [
      {
        question: "¿Por qué la superficie del wax melt vegetal a veces se ve mate o con leve textura blanca?",
        answer:
          "Se llama 'frosting' o cristalización natural de la cera 100% vegetal sin químicos endurecedores derivados del petróleo. No afecta en absoluto la intensidad ni duración del aroma.",
      },
      {
        question: "¿Pueden derramarse gotas calientes fuera del quemador?",
        answer:
          "Los quemadores Paumonté tienen plato superior amplio de 10,5 cm de altura total pensado para contener hasta 2–3 piezas fundidas sin rebalsar cuando están sobre una mesa nivelada.",
      },
    ],
    recommendedProductSlugs: [
      "wax-melts-pouch-100g",
      "kit-de-inicio-completo",
      "discovery-set-4-aromas",
    ],
    relatedSlugs: [
      "que-son-wax-melts-vs-velas",
      "como-usar-quemador-ceramico",
      "cuanto-dura-un-wax-melt",
    ],
  },
  {
    slug: "cuanto-dura-un-wax-melt",
    categoryLabel: "Guías de Compra",
    title: "Cuánto dura un wax melt y cuántas horas rinde realmente un pouch de 100 g",
    metaTitle: "Cuánto dura un Wax Melt y cuánto rinde 1 Pouch 100 g | Paumonté",
    metaDescription:
      "Calcula cuántas horas reales de aroma entrega cada pieza de wax melt de cera vegetal y por qué la promo 2 Pouches × $10.000 rinde meses en tu hogar.",
    keywords: [
      "cuanto dura un wax melt",
      "duracion cera aromatica quemador",
      "rendimiento pouch 100g wax melts",
      "promo wax melts chile",
    ],
    quickAnswer:
      "Cada pieza individual de wax melt de cera vegetal suele rendir entre 6 y 10 horas totales de aroma distribuido en varios encendidos (2 a 3 sesiones por pieza). Como un pouch de 100 g trae entre 12 y 16 figuras artesanales, un solo envase ofrece más de 70 a 100 horas acumuladas de perfumería para el hogar.",
    coverImage: "/images/pouch-wax-melts.jpg",
    coverImageAlt: "Pouch de 100 g de wax melts artesanales Paumonté con cinta satinada",
    readTimeMinutes: 3,
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    sections: [
      {
        heading: "Cálculo transparente de rendimiento por formato",
        paragraphs: [
          "Muchos compradores dudan al ver por primera vez un pouch de 100 g frente a velas grandes en frasco. Cuando mides horas efectivas de aroma, el wax melt suele rendir bastante más por cada peso invertido:",
        ],
        table: {
          headers: ["Formato Paumonté", "Contenido aprox.", "Horas acumuladas estimadas", "Costo ref. por sesión (3 h)"],
          rows: [
            ["Discovery Set · 4 Aromas ($3.490)", "4 sobrecitos (~80 g total)", "30+ horas combinadas", "~$350 CLP"],
            ["1 Pouch 100 g ($5.990)", "12–16 figuras botánicas", "75–110 horas", "~$180 CLP"],
            ["Pack Promo 2 Pouches ($10.000 normal)", "200 g (24–32 figuras)", "150–220 horas", "~$145 CLP"],
          ],
        },
      },
      {
        heading: "Factores que alargan o acortan la vida de cada pieza",
        paragraphs: [
          "No todas las familias olfativas se comportan igual ni todos los espacios retienen el aroma al mismo ritmo:",
        ],
        bullets: [
          "Notas intensas Gourmand y Amaderadas (como Café Caramelo o Ambre Sandal) suelen sostener más encendidos que notas cítricas volátiles.",
          "Encender en sesiones de 2–3 horas en lugar de 6 horas seguidas preserva mejor los aceites aromáticos de salida.",
          "Guardar el pouch bien cerrado con su ziploc en lugar fresco y lejos del sol directo mantiene intacta la potencia del lote.",
        ],
      },
    ],
    faqs: [
      {
        question: "¿Cómo sé exactamente cuándo toca cambiar la cera del quemador?",
        answer:
          "Cuando enciendes la velita inferior, la cera se derrite por completo y al acercarte notas olor suave a cera tibia casi sin fragancia. Ese es el momento de retirarla con algodón y poner piezas frescas.",
      },
      {
        question: "¿La promoción 2 × $10.000 permite combinar aromas distintos?",
        answer:
          "Sí, el carrito aplica automáticamente el precio de promoción Dúo al agregar cualquier combinación de 2 pouches de 100 g (incluidos blends clásicos y de Edición Limitada).",
      },
    ],
    recommendedProductSlugs: [
      "wax-melts-pouch-100g",
      "wax-melts-edicion-limitada",
      "discovery-set-8-aromas",
    ],
    relatedSlugs: [
      "como-usar-quemador-ceramico",
      "guia-familias-olfativas-hogar",
      "que-son-wax-melts-vs-velas",
    ],
  },
  {
    slug: "recuerdos-matrimonios-bautizos-chile",
    categoryLabel: "Regalos y Eventos",
    title: "Recuerdos aromáticos artesanales para matrimonios, bautizos y baby shower en Chile",
    metaTitle: "Recuerdos Aromáticos Matrimonios, Bautizos y Baby Shower Chile | Paumonté",
    metaDescription:
      "Sorprende a tus invitados con recuerdos artesanales útiles de cera vegetal: mini formatos en papel kraft con cinta satinada desde Puerto Montt con envíos a todo Chile.",
    keywords: [
      "recuerdos matrimonios originales chile",
      "recuerdos baby shower bautizo chile",
      "souvenirs cera aromatica puerto montt",
      "recuerdos utiles eventos chile",
    ],
    quickAnswer:
      "Los recuerdos aromáticos de cera vegetal en formato sobre kraft con lazo satinado son una alternativa elegante y útil frente a souvenirs que terminan guardados en un cajón. En Paumonté preparamos pedidos por volumen desde Puerto Montt con despacho a todo Chile eligiendo fragancia y color de cinta según la estética de tu evento.",
    coverImage: "/images/discovery-set-8.jpg",
    coverImageAlt:
      "Cajas regalo artesanales en papel kraft con cinta satinada para eventos Paumonté",
    readTimeMinutes: 4,
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    sections: [
      {
        heading: "Por qué los invitados sí se llevan y usan recuerdos aromáticos",
        paragraphs: [
          "En matrimonios, bautizos, primeras comuniones y baby showers, el mayor desperdicio ocurre cuando se entregan recuerdos puramente decorativos sin función práctica.",
          "Una bolsita kraft con figuras botánicas aromáticas sirve incluso como aromatizador de clóset/cajón si el invitado no tiene quemador, o como experiencia de fundido si ya tiene uno o se combina con un set completo.",
        ],
      },
      {
        heading: "Qué opciones preparamos por lote para tu evento",
        paragraphs: [
          "Trabajamos lotes artesanales coordinados con anticipación según cantidad de invitados y fecha:",
        ],
        bullets: [
          "Mini sobres kraft individuales (~20 g a 30 g) con figuras botánicas, aroma a elección y etiqueta conmemorativa.",
          "Cajas Discovery de 4 o 8 aromas para mesas principales, padrinos, damas de honor o regalos especiales.",
          "Aromas recomendados para eventos: Vainilla & Rosa Búlgara (romántico/floral), Mandarina Cake (fresco/alegre) o Ambre Sandal (elegante nocturno).",
        ],
      },
      {
        heading: "Plazos sugeridos y cómo cotizar rápido",
        paragraphs: [
          "Para lotes de 20 a 100+ recuerdos recomendamos reservar al menos 15 a 25 días antes de tu evento para asegurar curado óptimo de la cera vegetal, etiquetado personalizado y despacho oportuno a cualquier ciudad de Chile.",
        ],
      },
    ],
    faqs: [
      {
        question: "¿Se puede personalizar el aroma o la presentación para un evento?",
        answer:
          "Sí. Escríbenos directo por WhatsApp (+56 9 6246 1811) indicando cantidad aproximada, fecha del evento y ciudad para preparar una cotización a medida.",
      },
      {
        question: "¿Envían pedidos de eventos fuera de Puerto Montt?",
        answer:
          "Sí, despachamos cajas protegidas a todo Chile vía Starken o Chilexpress por pagar desde la Región de Los Lagos.",
      },
    ],
    recommendedProductSlugs: [
      "discovery-set-4-aromas",
      "discovery-set-8-aromas",
      "wax-melts-pouch-100g",
    ],
    relatedSlugs: [
      "regalos-corporativos-puerto-montt",
      "regalos-navidad-puerto-montt-chile",
      "guia-familias-olfativas-hogar",
    ],
  },
  {
    slug: "regalos-corporativos-puerto-montt",
    categoryLabel: "Regalos y Eventos",
    title: "Regalos corporativos y detalles para equipos en Puerto Montt y Región de Los Lagos",
    metaTitle: "Regalos Corporativos Artesanales en Puerto Montt y Los Lagos | Paumonté",
    metaDescription:
      "Cajas regalo de perfumería artesanal para empresas, salones, estudios y pymes en Puerto Montt, Puerto Varas y todo Chile. Factibilidad por lotes y entrega coordinada.",
    keywords: [
      "regalos corporativos puerto montt",
      "regalos empresas pymes los lagos",
      "detalles fin de ano equipos chile",
      "cajas regalo emprendimiento local",
    ],
    quickAnswer:
      "Regalar kits aromáticos artesanales hechos en Puerto Montt permite a empresas y pymes entregar un obsequio memorable de bienestar para el hogar apoyando manufactura local del sur de Chile, con opciones desde $3.490 por persona (Discovery Set) hasta packs ejecutivos con quemador cerámico ($9.990).",
    coverImage: "/images/discovery-set-4.jpg",
    coverImageAlt:
      "Discovery Set en caja kraft con cinta satinada listo para regalos corporativos",
    readTimeMinutes: 3,
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    sections: [
      {
        heading: "Tres alternativas listas para empresas, clínicas estéticas, estudios y pymes",
        paragraphs: [
          "Cada fin de año, Día de la Mujer, Día de la Madre o cierre de proyecto, equipos de RR.HH. y dueños de pymes buscan salir de la clásica caja genérica de supermercado.",
        ],
        bullets: [
          "Detalle bienvenida o agradecimiento ($3.490 ref.): Discovery Set 4 Aromas en caja kraft con ventana y lazo satinado.",
          "Pack colección ($6.490 ref.): Discovery Set Deluxe · 8 Aromas con guía de notas olfativas.",
          "Regalo VIP clientes clave o jefaturas ($9.990 ref.): Kit de Inicio Completo con quemador cerámico esmaltado y pouch de 100 g.",
        ],
      },
      {
        heading: "Logística local sin complicaciones en Puerto Montt y Puerto Varas",
        paragraphs: [
          "Coordinamos entrega programada en oficinas dentro de Puerto Montt y Alerce, retiro en Av. Presidente Ibáñez #432 o despacho consolidado a sucursales en todo Chile.",
        ],
      },
    ],
    faqs: [
      {
        question: "¿Qué cantidad mínima consideran pedido por volumen?",
        answer:
          "Desde 10 unidades ya podemos coordinar surtido fijo de aromas, empaque uniforme y reserva anticipada de stock.",
      },
      {
        question: "¿Con cuánta anticipación debemos reservar para diciembre o Día de la Madre?",
        answer:
          "Idealmente con 2 semanas de anticipación en temporada alta, o consultando disponibilidad inmediata por WhatsApp al +56 9 6246 1811.",
      },
    ],
    recommendedProductSlugs: [
      "discovery-set-8-aromas",
      "kit-de-inicio-completo",
      "discovery-set-4-aromas",
    ],
    relatedSlugs: [
      "regalos-navidad-puerto-montt-chile",
      "recuerdos-matrimonios-bautizos-chile",
      "regalos-san-valentin-y-dia-de-la-mama-chile",
    ],
  },
  {
    slug: "aromas-dias-de-lluvia-sur-chile",
    categoryLabel: "Aromas del Sur",
    title: "Mejores aromas cálidos para días de lluvia, frío y tardes acogedoras en el sur de Chile",
    metaTitle: "Aromas Cálidos para Días de Lluvia y Frío en el Sur de Chile | Paumonté",
    metaDescription:
      "Descubre qué notas aromáticas (Café Caramelo, Manzana Canela, Ambre Sandal y Pino) transforman ambientes húmedos en espacios cálidos sin recargar.",
    keywords: [
      "aromas para dias de lluvia casa",
      "aromatizantes calidos invierno chile",
      "aroma cafe caramelo cera",
      "aromas acogedores sur de chile",
    ],
    quickAnswer:
      "En días fríos y lluviosos las fragancias que mejor abrazan la casa combinan notas Gourmand tostadas (como Café Caramelo o Manzana Canela & Cookies) con maderas suaves (Ambre Sandal) o notas resinosas equilibradas con naranja (Pino, Naranja Dulce & Canela), evitando perfumes florales demasiado agudos en ambientes húmedos.",
    coverImage: "/images/kit-inicio.jpg",
    coverImageAlt:
      "Kit de inicio Paumonté encendido en ambiente cálido del sur de Chile",
    readTimeMinutes: 3,
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    featuredOnHome: true,
    sections: [
      {
        heading: "La curaduría de aromas pensada desde Puerto Montt",
        paragraphs: [
          "Vivir en la Región de Los Lagos nos enseñó exactamente cómo se comportan las fragancias cuando llueve afuera y la estufa o calefacción está encendida. Un buen aroma invernal debe sentirse tibio, limpio y acogedor sin empalagar:",
        ],
        bullets: [
          "Café Caramelo (Intensidad 5/5): espresso tostado con caramelo dorado y crema tibia — perfecto para mañanas lluviosas, home office o sobremesa.",
          "Manzana Canela & Cookies (Intensidad 5/5 · Edición Limitada): repostería casera recién horneada con canela cálida.",
          "Ambre Sandal (Intensidad 4/5): ámbar dorado y sándalo cremoso para bajar revoluciones de noche antes de dormir.",
          "Pino, Naranja Dulce & Canela (Intensidad 4/5 · Edición Limitada): bosque húmedo del sur iluminado con cítrico dulce.",
        ],
      },
      {
        heading: "Cómo combinar fragancias para crear una firma propia",
        paragraphs: [
          "Como en los quemadores puedes poner más de una pieza pequeña a la vez, prueba fundir medio bloque de Café Caramelo junto a medio bloque de Ambre Sandal: obtendrás un ambiente de cafetería amaderada de lujo.",
        ],
      },
    ],
    faqs: [
      {
        question: "¿Qué aroma recomiendan si quiero sensación fresca pero no cítrica ácida?",
        answer:
          "Mandarina Cake mezcla mandarina luminosa con fondo de bizcocho y vainilla suave: refresca el ambiente manteniendo calidez acogedora.",
      },
      {
        question: "¿Puedo probar los aromas invernales antes de comprar pouches grandes?",
        answer:
          "Sí, el Discovery Set Deluxe de 8 aromas ($6.490) suele incluir surtido de aromas clásicos y blends de temporada según disponibilidad.",
      },
    ],
    recommendedProductSlugs: [
      "wax-melts-edicion-limitada",
      "wax-melts-pouch-100g",
      "kit-de-inicio-completo",
    ],
    relatedSlugs: [
      "guia-familias-olfativas-hogar",
      "cuanto-dura-un-wax-melt",
      "regalos-navidad-puerto-montt-chile",
    ],
  },
  {
    slug: "guia-familias-olfativas-hogar",
    categoryLabel: "Aromas del Sur",
    title: "Guía de familias olfativas: cómo elegir el aroma ideal para cada habitación de tu casa",
    metaTitle: "Guía de Familias Olfativas para tu Hogar (Gourmand, Floral, Cítrico) | Paumonté",
    metaDescription:
      "Aprende qué familia olfativa funciona mejor en living, cocina, dormitorio o espacio de trabajo entre Gourmand, Floral, Fresco Cítrico y Amaderado.",
    keywords: [
      "familias olfativas aromas hogar",
      "aromas recomendados dormitorio living",
      "fragancias gourmand floral amaderado casa",
    ],
    quickAnswer:
      "Para acertar al elegir fragancia por habitación: usa notas Fresco Cítricas o Gourmand ligeras en cocina y comedor, notas Amaderadas o Florales suaves en dormitorio, y Gourmand intensos o Ámbar en living para recibir visitas.",
    coverImage: "/images/discovery-set-4.jpg",
    coverImageAlt: "Caja Discovery Set de 4 familias olfativas Paumonté",
    readTimeMinutes: 3,
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    sections: [
      {
        heading: "Mapa rápido habitación por habitación",
        paragraphs: [
          "Elegir una fragancia no depende solo de si te gusta el dulce o lo fresco: depende del tamaño de la habitación y la actividad que realizas ahí.",
        ],
        table: {
          headers: ["Espacio del hogar", "Familia olfativa ideal", "Aroma Paumonté sugerido"],
          rows: [
            ["Living / Comedor", "Gourmand o Amaderado", "Manzana Canela & Cookies / Ambre Sandal"],
            ["Cocina / Desayunador", "Fresco Cítrico o Café", "Mandarina Cake / Café Caramelo"],
            ["Dormitorio / Lectura", "Floral cremoso o Sándalo", "Vainilla & Rosa Búlgara / Ambre Sandal"],
            ["Espacio de trabajo / Estudio", "Cítrico especiado o Café", "Pino, Naranja Dulce & Canela / Café Caramelo"],
          ],
        },
      },
      {
        heading: "Si dudas, el Discovery Set elimina el riesgo",
        paragraphs: [
          "Nuestro Discovery Set · 4 Aromas reúne exactamente una muestra representativa de nuestras cuatro familias olfativas (Gourmand, Floral, Fresco Cítrico y Amaderado) para que las pruebes en tu casa antes de pedir tus pouches de 100 g.",
        ],
      },
    ],
    faqs: [
      {
        question: "¿Qué aroma es el favorito de quienes no soportan aromas muy dulces?",
        answer:
          "Ambre Sandal (amaderado sereno) y Pino, Naranja Dulce & Canela (fresco resinoso) son las mejores opciones alejadas de lo empalagoso.",
      },
      {
        question: "¿Cuál es el más intenso para casas con techo alto o espacios amplios?",
        answer:
          "Café Caramelo y Manzana Canela & Cookies tienen intensidad 5/5 y proyectan rápido usando 2 piezas en el quemador.",
      },
    ],
    recommendedProductSlugs: [
      "discovery-set-4-aromas",
      "discovery-set-8-aromas",
      "wax-melts-pouch-100g",
    ],
    relatedSlugs: [
      "aromas-dias-de-lluvia-sur-chile",
      "cuanto-dura-un-wax-melt",
      "como-usar-quemador-ceramico",
    ],
  },
  {
    slug: "regalos-san-valentin-y-dia-de-la-mama-chile",
    categoryLabel: "Regalos y Eventos",
    title: "Regalos aromáticos artesanales para San Valentín, Día de la Mamá y aniversarios en Chile",
    metaTitle: "Regalos Aromáticos San Valentín y Día de la Mamá en Chile | Paumonté",
    metaDescription:
      "Sorprende en San Valentín (14 feb) y Día de la Mamá con kits de quemador cerámico, cajas Discovery y aromas florales de Vainilla & Rosa Búlgara con envío a todo Chile.",
    keywords: [
      "regalos dia de la mama chile",
      "regalo san valentin artesanal chile",
      "regalo mujer kit aromaterapia chile",
      "regalos especiales puerto montt",
    ],
    quickAnswer:
      "Un regalo aromático artesanal funciona todo el año en San Valentín, Día de la Mamá, cumpleaños o agradecimientos porque une diseño decorativo (quemador cerámico en acabado Turquesa, Crema o Mostaza) con ritual de bienestar diario listo para usar y con envío a todo Chile.",
    coverImage: "/images/kit-inicio.jpg",
    coverImageAlt:
      "Kit de inicio con quemador cerámico y pouch aromático para regalar",
    readTimeMinutes: 3,
    publishedAt: "2026-12-03",
    updatedAt: "2026-12-03",
    sections: [
      {
        heading: "Qué combinar según la ocasión",
        paragraphs: [
          "En fechas especiales como el 14 de febrero o el 2° domingo de mayo en Chile, los productos más elegidos combinan presentación estética y aroma memorable:",
        ],
        bullets: [
          "Para San Valentín o aniversario: Kit de Inicio Completo en acabado Crema o Turquesa con Vainilla & Rosa Búlgara (notas románticas florales) o Café Caramelo.",
          "Para el Día de la Mamá: Kit de Inicio Completo + 1 pouch extra aprovechando que puedes llevar variedad de aromas para su espacio favorito.",
          "Para complementar flores o chocolates: Discovery Set · 4 u 8 Aromas en caja kraft con cinta satinada.",
        ],
      },
      {
        heading: "Compra en línea segura en CLP desde cualquier región",
        paragraphs: [
          "En paumonte.cl puedes pagar directo desde el carrito con Mercado Pago (Visa, Mastercard, Débito y CuentaRUT en CLP) o coordinar transferencia y entrega por WhatsApp, con envíos a todo Chile o retiro sin costo en Puerto Montt.",
        ],
      },
    ],
    faqs: [
      {
        question: "¿Puedo pedir que el envío llegue directo a la dirección de la persona festejada?",
        answer:
          "Sí. Al completar los datos de entrega indicas la dirección y teléfono de quien recibe, y en notas puedes pedir incluir una dedicatoria breve.",
      },
      {
        question: "¿Las campañas de San Valentín y Día de la Mamá tienen descuentos?",
        answer:
          "Sí, en fechas comerciales activamos promociones y precios especiales temporales directamente visibles en la tienda y aplicados automáticamente en el carrito.",
      },
    ],
    recommendedProductSlugs: [
      "kit-de-inicio-completo",
      "discovery-set-8-aromas",
      "quemador-ceramico-artesanal",
    ],
    relatedSlugs: [
      "regalos-navidad-puerto-montt-chile",
      "guia-familias-olfativas-hogar",
      "regalos-corporativos-puerto-montt",
    ],
  },
  {
    slug: "bombones-de-cera-aromatica-chile",
    categoryLabel: "Guías de Compra",
    title:
      "Bombones de cera aromática en Chile: qué son, cuánto rinden y dónde comprar cera vegetal",
    metaTitle:
      "Bombones de Cera Aromática Chile (100% Cera Vegetal desde $5.990) | Paumonté",
    metaDescription:
      "Guía completa sobre bombones de cera aromática o wax melts en Chile: por qué rinden más que las velas aromáticas comunes, cuánto duran y envío a todo Chile desde Puerto Montt.",
    keywords: [
      "bombones de cera",
      "bombones de cera chile",
      "bombones aromaticos de cera vegetal",
      "wax melts chile",
      "cera para quemador ceramico",
    ],
    quickAnswer:
      "Los bombones de cera aromática (también llamados wax melts) son piezas sólidas de cera vegetal perfumada sin mecha que se derriten en un quemador cerámico. En Chile, un pouch de 100 g de Paumonté ($5.990 CLP o 2 × $10.000 CLP en promo Dúo) entrega entre 75 y 110 horas de aromas para el hogar sin humo ni hollín, con envíos a todas las regiones.",
    coverImage: "/images/pouch-wax-melts.jpg",
    coverImageAlt:
      "Bombones de cera vegetal y wax melts Paumonté en pouch kraft 100 g",
    readTimeMinutes: 4,
    publishedAt: "2026-12-04",
    updatedAt: "2026-12-04",
    sections: [
      {
        heading: "Bombones de cera vs. velas aromáticas tradicionales: por qué cambiaron el estándar",
        paragraphs: [
          "En Chile muchas personas buscan 'bombones de cera' porque quieren disfrutar un perfume intenso en su living o dormitorio sin el humo ni el desgaste irregular de las velas aromáticas de mecha clásica.",
          "Como los bombones se colocan en el plato superior de un quemador de cerámica y no en contacto directo con fuego, toda la fragancia se aprovecha de principio a fin y puedes combinar distintos aromas en la misma sesión.",
        ],
        table: {
          headers: ["Criterio en Chile", "Bombones de Cera Paumonté (100 g)", "Alternativas promedio mercado"],
          rows: [
            ["Valor unitario 100 g", "$5.990 CLP (Promo 2 × $10.000)", "$6.500 – $12.990 CLP"],
            ["Base de cera", "100% cera vegetal sin parafina", "Muchas mezclan parafina"],
            ["Kit inicial c/ quemador", "$9.990 CLP completo (listo para usar)", "$15.000 – $25.000 CLP"],
            ["Despacho Chile", "Starken / Chilexpress + retiro gratis Pto. Montt", "Solo courier pagado"],
          ],
        },
      },
      {
        heading: "Aromas recomendados si es tu primera vez con bombones de cera",
        paragraphs: [
          "Si buscas probar varias notas antes de elegir tus pouches de 100 g, parte con el Discovery Set de 4 Aromas ($3.490 CLP), o elige directo nuestros favoritos nacionales:",
        ],
        bullets: [
          "Café Caramelo y Manzana Canela & Cookies: intensidad alta ideal para salas amplias.",
          "Mandarina Cake y Pino, Naranja Dulce & Canela: notas frescas y cítricas limpias.",
          "Vainilla & Rosa Búlgara y Ambre Sandal: calidez floral o amaderada para dormitorios.",
        ],
      },
    ],
    faqs: [
      {
        question: "¿Son lo mismo los bombones de cera y los wax melts?",
        answer:
          "Sí. Ambos nombres se refieren a piezas aromáticas de cera sin mecha diseñadas para fundirse en quemadores cerámicos o hornillos.",
      },
      {
        question: "¿Envían bombones de cera desde Puerto Montt hacia Santiago y todo Chile?",
        answer:
          "Sí, despachamos pedidos todas las semanas vía Starken o Chilexpress a Santiago, Viña del Mar, Concepción, Temuco, Valdivia y todo Chile, además de entrega gratuita en nuestro punto de retiro en Puerto Montt.",
      },
    ],
    recommendedProductSlugs: [
      "wax-melts-pouch-100g",
      "kit-de-inicio-completo",
      "discovery-set-4-aromas",
    ],
    relatedSlugs: [
      "productos-aromaticos-para-el-hogar-chile",
      "que-son-wax-melts-vs-velas",
      "cuanto-dura-un-wax-melt",
    ],
  },
  {
    slug: "productos-aromaticos-para-el-hogar-chile",
    categoryLabel: "Aromas del Sur",
    title:
      "Productos aromáticos para el hogar en Chile: comparativa entre velas aromáticas, difusores y wax melts",
    metaTitle:
      "Productos Aromáticos y Aromas para el Hogar en Chile | Paumonté",
    metaDescription:
      "Compara productos aromáticos para el hogar en Chile: velas aromáticas tradicionales, difusores de varillas y wax melts de cera vegetal para perfumar tu casa por menos costo.",
    keywords: [
      "productos aromaticos para el hogar",
      "aromas para el hogar chile",
      "velas aromaticas sin llama chile",
      "como perfumar la casa sin humo",
      "wax melts vs difusor varillas",
    ],
    quickAnswer:
      "Al elegir productos aromáticos para el hogar en Chile, los wax melts o bombones de cera vegetal superan en intensidad por peso a la mayoría de difusores de varillas y evitan el hollín de las velas aromáticas comunes, con un costo desde ~$59 CLP por hora de aroma al usar el pack 2 × $10.000 CLP.",
    coverImage: "/images/hero-ritual.jpg",
    coverImageAlt:
      "Productos aromáticos artesanales para el hogar Paumonté con quemador cerámico y cera vegetal",
    readTimeMinutes: 4,
    publishedAt: "2026-12-04",
    updatedAt: "2026-12-04",
    sections: [
      {
        heading: "Comparativa real para elegir aromas para tu casa o departamento",
        paragraphs: [
          "Cuando buscas renovar los aromas para el hogar en Chile, no todos los formatos funcionan igual en espacios cerrados o abiertos:",
        ],
        table: {
          headers: ["Tipo de producto", "Ventaja principal", "Limitación frente a Wax Melts"],
          rows: [
            [
              "Velas aromáticas con mecha",
              "Aportan luz cálida tradicional",
              "Consumen esencia directo en la llama y generan hollín si se apagan mal",
            ],
            [
              "Difusores de varillas / spray",
              "Sin fuente de calor",
              "Evaporan alcohol rápido en climas secos o calefaccionados y pierden potencia",
            ],
            [
              "Wax Melts / Bombones de cera Paumonté",
              "Control total de intensidad, sin hollín ni humo directo, reutilizables",
              "Requieren quemador cerámico + tealight (incluidos en Kit de Inicio $9.990)",
            ],
          ],
        },
      },
      {
        heading: "Cómo armar tu rutina completa de aromas para el hogar desde el sur hacia todo Chile",
        paragraphs: [
          "Nuestro taller en Alerce, Puerto Montt combina fórmulas pensadas para perfumar departamentos en Santiago y casas amplias del sur de Chile con ingredientes vegetales nobles y empaque listo para regalar.",
        ],
        bullets: [
          "Usa notas Cítricas/Gourmand ligeras de día (Mandarina Cake) en living y comedor.",
          "Reserva Café Caramelo o Ambre Sandal para tardes de descanso o trabajo en casa.",
          "Combina 2 pouches de 100 g con envío nacional para ahorrar por hora encendida.",
        ],
      },
    ],
    faqs: [
      {
        question: "¿Son mejores los wax melts que las velas aromáticas para departamentos?",
        answer:
          "En departamentos donde las ventanas pasan más tiempo cerradas, fundir cera 100% vegetal sin quemar una mecha ni parafina ayuda a mantener el ambiente limpio sin manchas en muros ni humo al apagar.",
      },
      {
        question: "¿Cuál es el set más completo para partir desde cero?",
        answer:
          "El Kit de Inicio Completo ($9.990 CLP) incluye quemador cerámico a elección, 1 pouch de 100 g de aroma y 2 velitas tealight sin aroma listas para encender.",
      },
    ],
    recommendedProductSlugs: [
      "kit-de-inicio-completo",
      "discovery-set-8-aromas",
      "wax-melts-pouch-100g",
    ],
    relatedSlugs: [
      "bombones-de-cera-aromatica-chile",
      "guia-familias-olfativas-hogar",
      "como-usar-quemador-ceramico",
    ],
  },
  {
    slug: "cera-aromatica-para-quemador-chile",
    categoryLabel: "Guías de Compra",
    title:
      "Cera aromática para quemador en Chile y Puerto Montt: guía completa de cera vegetal sin humo",
    metaTitle:
      "Cera Aromática Chile y Puerto Montt (100% Cera Vegetal) | Paumonté",
    metaDescription:
      "Compra cera aromática artesanal 100% vegetal para quemador desde $5.990 CLP (o 2 × $10.000) con envío a todo Chile y retiro gratis en Puerto Montt. Más limpia y duradera que una vela común.",
    keywords: [
      "cera aromatica",
      "cera aromatica chile",
      "cera aromatica puerto montt",
      "cera aromatica para quemador",
      "ceras aromaticas vegetales chile",
    ],
    quickAnswer:
      "La cera aromática para quemador (conocida en inglés como wax melts o bombones de cera) está elaborada en Paumonté con 100% cera vegetal de soya para fundirse sin llama directa ni hollín. Elaborada en Alerce, Puerto Montt, ofrece entre 75 y 110 horas de fragancia por pouch de 100 g ($5.990 CLP o 2 × $10.000 CLP) con envío a todo Chile y retiro gratis en Puerto Montt.",
    coverImage: "/images/quemadores-ceramicos.jpg",
    coverImageAlt:
      "Cera aromática 100% vegetal y quemadores cerámicos artesanales Paumonté en Puerto Montt y Chile",
    readTimeMinutes: 4,
    publishedAt: "2026-12-07",
    updatedAt: "2026-12-07",
    sections: [
      {
        heading: "Qué diferencia a nuestra cera aromática artesanal hecha en Puerto Montt",
        paragraphs: [
          "Muchas ceras aromáticas importadas o de bajo costo mezclan parafina derivada del petróleo que quema rápido y deja sensación pesada al cerrar ventanas. En Paumonté formulamos cada lote en Alerce, Puerto Montt exclusivamente con cera vegetal de soya y esencias finas equilibradas.",
          "Eso permite que tanto hogares del sur lluvioso como departamentos en Santiago o regiones disfruten un perfume continuo y nítido desde la primera pieza.",
        ],
        table: {
          headers: ["Aspecto clave", "Cera Aromática Paumonté", "Cera económica o vela común"],
          rows: [
            ["Base vegetal", "100% cera de soya artesanal", "Frecuente uso de parafina industrial"],
            ["Precio 100 g en Chile", "$5.990 CLP (Promo 2 × $10.000)", "$6.500 – $12.990 CLP en otras tiendas"],
            ["Kit con quemador incluido", "$9.990 CLP completo listo para usar", "$15.000 – $25.000 CLP promedio"],
            ["Entrega local y nacional", "Retiro gratis en Puerto Montt + Starken/Chilexpress", "Solo despacho courier"],
          ],
        },
      },
      {
        heading: "Cómo usar y retirar la cera aromática del quemador correctamente",
        paragraphs: [
          "Coloca 1 o 2 figuras de cera aromática en el plato superior completamente seco de tu quemador cerámico (sin agua) y enciende una velita tealight sin aroma en la base. Al enfriarse se solidifica limpia para volver a usarse varias veces.",
        ],
        bullets: [
          "Usa 1 pieza en dormitorios o escritorios y 2 piezas en livings amplios.",
          "Cuando termine el aroma, entibia 25 segundos con la velita para retirar el disco sólido de una sola vez.",
          "Combina aromas Gourmand, Florales, Fresco Cítricos o Amaderados según la hora del día.",
        ],
      },
    ],
    faqs: [
      {
        question: "¿Dónde comprar cera aromática en Puerto Montt con retiro el mismo día o sin costo?",
        answer:
          "Puedes comprar online en www.paumonte.cl pagando con Mercado Pago o WhatsApp y elegir retiro gratuito en nuestro punto de retiro en Puerto Montt (Av. Presidente Ibáñez #432, previa coordinación), además de despacho local en Alerce y Puerto Montt.",
      },
      {
        question: "¿Hacen envíos de cera aromática y kits a Santiago y otras regiones de Chile?",
        answer:
          "Sí. Despachamos pouches de cera aromática, Discovery Sets y kits con quemadores cerámicos bien protegidos a todo Chile mediante Starken o Chilexpress.",
      },
      {
        question: "¿Cuánto rinde un pouch de 100 g de cera aromática?",
        answer:
          "Cada pouch incluye entre 12 y 16 figuras que entregan entre 75 y 110 horas totales de aroma acumulado, bajando a ~$59 CLP por hora con la promo Dúo 2 × $10.000 CLP.",
      },
    ],
    recommendedProductSlugs: [
      "wax-melts-pouch-100g",
      "kit-de-inicio-completo",
      "quemador-ceramico-artesanal",
    ],
    relatedSlugs: [
      "bombones-de-cera-aromatica-chile",
      "como-usar-quemador-ceramico",
      "productos-aromaticos-para-el-hogar-chile",
    ],
  },
];

export function getGuideBySlug(slug: string): SeoGuide | undefined {
  return SEO_GUIDES.find((g) => g.slug === slug);
}

export function getGuidesBySlugs(slugs: string[]): SeoGuide[] {
  const bySlug = new Map(SEO_GUIDES.map((g) => [g.slug, g]));
  return slugs
    .map((s) => bySlug.get(s))
    .filter((g): g is SeoGuide => Boolean(g));
}
