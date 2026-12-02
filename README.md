# Paumonté — Tienda Web Oficial (Perfumería para el Hogar)

Tienda e-commerce diseñada en **Next.js (App Router + TypeScript + Tailwind CSS)** lista para **Vercel** con carrito persistente, checkout online vía **Mercado Pago (Checkout Pro)** y pedidos por **WhatsApp**.

## Características principales
- **Catálogo interactivo (`src/data/catalog.ts`)** con filtros por categoría, familia olfativa (*Gourmand*, *Floral*, *Fresco Cítrico*, *Amaderado*) y búsqueda.
- **Motor de precios seguro (`src/lib/pricing.ts`):** Calcula subtotales y aplica automáticamente la promo **2 × $10.000 CLP** tanto en el navegador como en el servidor al crear pagos.
- **Checkout Pro con Mercado Pago (`src/app/api/checkout/route.ts` + `src/app/api/mercadopago/webhook/route.ts`):**
  - Valida productos, cantidades y promociones en el backend sin confiar en precios del cliente.
  - Redirige a Checkout Pro (`CLP`) y vuelve a `/pago/exito`, `/pago/pendiente` o `/pago/fallo`.
- **Checkout alternativo por WhatsApp (`CartDrawer.tsx`):** Permite coordinar transferencia o efectivo directo con `+56 9 6246 1811`.

## Cómo activar Mercado Pago en Vercel
1. Entra a [Mercado Pago Developers](https://www.mercadopago.cl/developers/panel/app) con la cuenta de Paumonté y crea una aplicación (**Checkout Pro**).
2. Copia tu **Access Token** (`TEST-...` para pruebas o `APP_USR-...` para cobros reales).
3. En **Vercel → Project Settings → Environment Variables**, agrega:
   - `MERCADOPAGO_ACCESS_TOKEN`: tu token privado
   - `NEXT_PUBLIC_SITE_URL`: tu URL final (ej. `https://paumonte.vercel.app`)
4. Haz redeploy en Vercel.

## Desarrollo local
```bash
pnpm install
cp .env.example .env.local
pnpm dev      # http://localhost:3000
pnpm build    # Compilación de producción
```
