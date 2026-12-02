# Paumonté — Tienda Web Oficial (Perfumería para el Hogar)

Tienda e-commerce diseñada en **Next.js (App Router + TypeScript + Tailwind CSS)** lista para **Vercel** con **Panel de Administración (`/admin`)**, carrito persistente, checkout online vía **Mercado Pago (Checkout Pro)** y pedidos por **WhatsApp**.

## Panel de Administración (`/admin`)
- Acceso discreto mediante el botón de **candado** en la barra superior (escritorio), en el menú móvil (*Portal Administración*) o al pie de página (*Acceso Administración*).
- Permite a la dueña:
  - Agregar nuevos productos con carga y compresión automática de fotos desde su celular o PC, vista previa en vivo de la tarjeta, precio actual/anterior, categorías y familias olfativas.
  - Controlar **stock por unidades** o modo bajo pedido, y cambiar con 1 clic entre **Disponible**, **Últimas unidades**, **Agotado**, **Próximamente** o **Oculto / Borrador**.
  - Gestionar y agregar **aromas** (con selector de color de cera y notas) y acabados de quemadores.
  - Los estados `Agotado` / `Próximamente` y límites de stock también se validan en el backend antes de cobrar por Mercado Pago.

## Configuración recomendada en Vercel
1. Conecta el repositorio `iLyCoNs/paumonte.cl` en Vercel.
2. En **Settings → Environment Variables**, agrega:
   - `ADMIN_PASSWORD`: clave secreta para `/admin` (por defecto inicial: `paumonte2026`)
   - `ADMIN_SESSION_SECRET`: cadena aleatoria larga para firmar sesiones
   - `MERCADOPAGO_ACCESS_TOKEN`: Access Token de Checkout Pro (`TEST-...` o `APP_USR-...`)
   - `NEXT_PUBLIC_SITE_URL`: URL final en Vercel (ej. `https://paumonte.vercel.app`)
3. Para que los productos y cambios de stock creados desde `/admin` queden guardados en la nube en Vercel:
   - En Vercel ve a **Storage → Create Database → Upstash Redis** (plan gratuito) y conéctala al proyecto; eso añade automáticamente `UPSTASH_REDIS_REST_URL` y `UPSTASH_REDIS_REST_TOKEN` (también compatible con `KV_REST_API_URL` / `KV_REST_API_TOKEN`).
4. Haz **Redeploy**.

## Desarrollo local
```bash
pnpm install
cp .env.example .env.local
pnpm dev      # http://localhost:3000
pnpm build    # Compilación de producción
```
