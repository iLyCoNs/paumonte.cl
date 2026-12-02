# Paumonté — Tienda Web Oficial (Perfumería para el Hogar)

Tienda e-commerce diseñada en **Next.js (App Router + TypeScript + Tailwind CSS)** respetando la identidad visual de `@paumonte.cl` (paleta oliva profundo `#2D3510`, champagne `#E1BFA6`, marfil `#FCFCE4`, kraft `#E29242`, nogal `#3D251E`, terracota `#E1725D` y cerámica turquesa `#3182A1`).

## Características implementadas
- **Catálogo interactivo (`src/data/catalog.ts`)** con filtros por categoría, familia olfativa (*Gourmand*, *Floral*, *Fresco Cítrico*, *Amaderado*) y búsqueda.
- **Selector de aroma y acabado de quemador** directo en tarjeta y modal de detalle.
- **Constructor de Pack `2 × $10.000 CLP` (`BundleBuilder.tsx`)** + aplicación automática del descuento promocional en el carrito al combinar 2 o más Pouches de 100 g.
- **Carrito persistente (`localStorage`) + Checkout por WhatsApp (`CartDrawer.tsx`)**: calcula subtotales y descuentos en tiempo real, permite elegir retiro en *Salón de Belleza Nicole (Av. Presidente Ibáñez #432, Puerto Montt)*, despacho local o envío a regiones, y genera el mensaje completo hacia `+56 9 6246 1811`.

## Cómo reemplazar las imágenes referenciales por fotos reales
Solo reemplaza los archivos dentro de `public/images/` manteniendo exactamente estos nombres (o actualiza las rutas en `src/data/catalog.ts`):
- `public/images/hero-ritual.jpg` — Foto principal del Hero (horizontal 16:9)
- `public/images/pouch-wax-melts.jpg` — Wax Melts Pouch 100 g
- `public/images/discovery-set-4.jpg` — Discovery Set 4 Aromas
- `public/images/discovery-set-8.jpg` — Discovery Set Deluxe 8 Aromas
- `public/images/kit-inicio.jpg` — Kit de Inicio Completo
- `public/images/quemadores-ceramicos.jpg` — Quemadores Cerámicos
- `public/images/edicion-limitada.jpg` — Wax Melts Edición Limitada

## Comandos locales
```bash
pnpm install
pnpm dev      # Servidor local en http://localhost:3000
pnpm build    # Compilación de producción
```
