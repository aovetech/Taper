# 🛠️ Guía de Instalación y Configuración

Sigue estos pasos para configurar el entorno de desarrollo de **Tupper** en tu máquina local.

## 📋 Requisitos Previos

- **Node.js**: v18.17.0 o superior (LTS recomendado).
- **PostgreSQL**: v14 o superior.
- **PostGIS**: Extensión habilitada en PostgreSQL.
- **Visual Studio Code**: Recomendado con extensión "Prisma" y "Tailwind CSS IntelliSense".

## 🚀 Pasos de Instalación

### 1. Clonar y Preparar

```bash
git clone <url-del-repo>
cd Aplicacion
npm install
```

### 2. Configuración de Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto (`Aplicacion/.env`) con las siguientes variables. 

> **Nota:** Solicita las claves de API (UploadThing, Google) al administrador del proyecto o utiliza tus propias credenciales de desarrollo.

```env
# --- Base de Datos (Azure o Local) ---
# Asegúrate de incluir ?schema=public&sslmode=require si usas Azure
DATABASE_URL="postgresql://username:password@localhost:5432/tupper?schema=public"

# --- Autenticación (NextAuth.js) ---
# Generar uno nuevo con: openssl rand -base64 32
AUTH_SECRET="super-secreto-para-desarrollo-local-123"
AUTH_URL="http://localhost:3000"

# --- Google Maps & Places API ---
# Requerido para: Importación de restaurantes, Geocoding, Mapas
GOOGLE_PLACES_API_KEY="AIzaWy..."

# --- UploadThing (Imágenes) ---
# Requerido para: Subida de imágenes de restaurantes y productos
UPLOADTHING_SECRET="sk_live_..."
UPLOADTHING_APP_ID="abc123..."
```

### 3. Configuración de Base de Datos

El proyecto utiliza **Prisma** con migraciones. No uses `db:push` a menos que estés prototipando; usa `migrate dev` para mantener el historial.

```bash
# 1. Generar cliente de Prisma (Tipos TypeScript)
npm run db:generate

# 2. Ejecutar migraciones (Crea tablas y tipos PostGIS)
npx prisma migrate dev

# 3. Poblar la base de datos (Semilla de datos)
# Crea usuarios de prueba y restaurantes en Bailén
npm run db:seed
```

### 4. Ejecutar el Servidor

```bash
npm run dev
```
Visita [http://localhost:3000](http://localhost:3000).

---

## 🐛 Solución de Problemas Comunes

### Error: "Library not loaded: @prisma/client/runtime"
Ejecuta `npm run db:generate` nuevamente.

### Error: "Extension 'postgis' not found"
Conéctate a tu base de datos (usando pgAdmin o terminal) y ejecuta:
```sql
CREATE EXTENSION IF NOT EXISTS postgis;
```

### Pantalla Blanca en Login
Verifica que `AUTH_SECRET` esté definido en tu `.env`. Si lo acabas de añadir, **reinicia el servidor**.
