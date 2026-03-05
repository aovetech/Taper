# Tupper - Plataforma de Delivery Hiper-Local 🛵

Una plataforma de delivery moderna construida con Next.js 14, TypeScript, Prisma y PostGIS para búsquedas geoespaciales precisas. Orientada a la experiencia de usuario premium y gestión eficiente de restaurantes.

## 🚀 Características Principales

### 🌍 Core Geoespacial
- **Búsqueda por Proximidad**: Encuentra restaurantes cercanos usando PostGIS (`ST_DWithin`).
- **Cálculo de Distancias**: Distancias reales calculadas en base a coordenadas geográficas.
- **Importación Inteligente**: Sincronización automática de restaurantes desde Google Places API.

### 🏪 Gestión de Restaurantes (Híbrida)
- **Modo Dual**: Creación manual de restaurantes o importación masiva.
- **Premium Storefront**: Hero con video, navegación sticky, grid visual de productos.
- **Categorización Automática**: Multi-tagging basado en keywords y tipos de Google.
- **UploadThing Integration**: Subida de imágenes optimizada con fallback a URLs externas.

### 🛒 Comercio y Pedidos
- **Carrito Persistente**: Guardado en base de datos para recuperar la sesión.
- **Checkout Transaccional**: Procesamiento atómico de pedidos con Server Actions.
- **Panel de Administración**: Gestión completa de estados (Borrador, Activo, Archivado).

### 🔐 Seguridad y Auth
- **NextAuth v5**: Autenticación robusta con roles (ADMIN, RESTAURANT, CLIENT, RIDER).
- **Protección de Rutas**: Middleware y Server Actions protegidos por rol.

## 🛠️ Instalación Rápida

Para una guía detallada, consulta [INSTALL.md](./INSTALL.md).

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar .env (Ver INSTALL.md)
cp .env.example .env

# 3. Preparar Base de Datos
npx prisma migrate dev
npm run db:seed

# 4. Iniciar Servidor
npm run dev
```

## 🏗️ Tecnología

- **Framework**: Next.js 14 (App Router)
- **Lenguaje**: TypeScript (Strict Mode)
- **Base de Datos**: PostgreSQL + PostGIS (Azure/Local)
- **ORM**: Prisma IO
- **Estilos**: Tailwind CSS + Shadcn/UI
- **Mapas**: Google Places API

## 🚧 Próximos Pasos (Roadmap)

1. **Real Star Ratings**: Integrar sistema de reviews y valoraciones reales.
2. **Product Search/Filter**: Búsqueda y filtrado dentro del menú del restaurante.
3. **Rider App**: Interfaz para repartidores.
4. **Pagos Reales**: Integración con Stripe (Largo Plazo).

---

**Construido con ❤️ para delivery hiper-local**
