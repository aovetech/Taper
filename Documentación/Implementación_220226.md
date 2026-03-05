# Implementación y Testeo — 22 de Febrero 2026

**Versión**: MVP 0.9.0  
**Fecha**: 22/02/2026  
**Build Status**: ✅ `tsc --noEmit` — 0 errores en todas las fases

---

## 1. Resumen de Sesión

Esta sesión se centró en una **remedación arquitectónica de 4 fases** para reforzar principios de código limpio y preparar el codebase para escalar:

1. **Phase 1** — Extracción de constantes de lógica de negocio (Configuration over Logic).
2. **Phase 2** — Refactorización de `auth.config.ts` con lookup tables + eliminación de magic strings.
3. **Phase 3** — Separación SRP (reads vs mutations) + extracción de tipos inline.
4. **Phase 4** — Limpieza de debug logs residuales.
5. **Bug Fix** — Corrección de warnings de serialización de `Decimal` en `/partner/history`.
6. **Bug Fix** — Corrección de redirect para Admin en login (previo a esta sesión).
7. **UI Fix** — Unificación del botón "Cerrar Sesión" en todos los layouts.

---

## 2. Nuevos Principios Arquitectónicos

### 2.1 Configuration over Logic (NUEVO)

Los valores de negocio que controlan el comportamiento de la aplicación deben estar **declarados como constantes en archivos dedicados** (`*.constants.ts`), no embebidos inline en la lógica.

**Antes:**
```typescript
// ❌ Magic numbers embedded in business logic
const earnings = amount * 0.15;
const isValid = VALID_TRANSITIONS['PENDING']?.includes(newStatus);
```

**Después:**
```typescript
// ✅ Constants extracted and documented
import { RIDER_COMMISSION_RATE } from './rider.constants';
const earnings = amount * RIDER_COMMISSION_RATE;
```

### 2.2 Lookup Tables (NUEVO)

Para lógica de autorización y routing, reemplazar cadenas `if/else` con **tablas de lookup declarativas**:

**Antes:**
```typescript
// ❌ 4 niveles de if/else anidados
if (userRole === 'RIDER') return Response.redirect('/rider/dashboard');
if (userRole === 'RESTAURANT') return Response.redirect('/partner');
if (userRole === 'ADMIN') return Response.redirect('/admin');
```

**Después:**
```typescript
// ✅ Data-driven routing
const ROLE_HOME_ROUTES = { RIDER: '/rider/dashboard', RESTAURANT: '/partner', ADMIN: '/admin', CLIENT: '/' };
return Response.redirect(ROLE_HOME_ROUTES[userRole] || '/');
```

### 2.3 Explicit Field Mapping (NUEVO)

Al pasar datos de Prisma a Client Components, **nunca usar `...spread`** — mapear campos explícitamente para evitar fugas de tipos `Decimal`:

**Antes:**
```typescript
// ❌ Spreads leak Decimal objects to client
return orders.map(order => ({ ...order, totalAmount: Number(order.totalAmount) }));
```

**Después:**
```typescript
// ✅ Explicit mapping — only serializable fields
return orders.map(order => ({
    id: order.id,
    orderNumber: order.orderNumber,
    totalAmount: Number(order.totalAmount),
    // ... only the fields the client needs
}));
```

---

## 3. Implementaciones Realizadas

### 3.1 Phase 1 — Business Logic Constants

#### Archivo: `src/features/order/order.constants.ts` [NUEVO]

Centraliza todas las constantes del dominio de pedidos:

| Constante | Valor | Uso |
|-----------|-------|-----|
| `DELIVERY_FEE` | `2.99` | Tarifa fija de envío |
| `SERVICE_FEE_RATE` | `0.05` | Comisión de servicio (5%) |
| `ORDER_NUMBER_PREFIX` | `'ORD-'` | Prefijo de número de pedido |
| `VALID_TRANSITIONS` | `Record<OrderStatus, OrderStatus[]>` | Máquina de estados de pedidos |
| `ACTIVE_ORDER_STATUSES` | `['PENDING', 'PREPARING', ...]` | Estados activos |

**Estado**: ✅ Implementado. Usado en `order.actions.ts`.

---

#### Archivo: `src/features/rider/rider.constants.ts` [NUEVO]

| Constante | Valor | Uso |
|-----------|-------|-----|
| `RIDER_COMMISSION_RATE` | `0.15` | Comisión del rider (15%) |
| `MAX_ORDERS_PER_BATCH` | `3` | Límite de pedidos por lote |
| `WAITING_THRESHOLD_MINUTES` | `8` | Umbral de alerta: pedido esperando |
| `DELIVERY_TARGET_MINUTES` | `15` | Objetivo de entrega |
| `DEFAULT_RIDER_FEEDBACK_MESSAGE` | `'Sigo en camino...'` | Mensaje feedback por defecto |
| `PLACEHOLDER_ON_TIME_PERCENTAGE` | `98` | % on-time placeholder (documentado) |

**Estado**: ✅ Implementado. Usado en `rider.actions.ts`, `rider.service.ts`, `OrderCard.tsx`, `useRiderAlerts.ts`.

---

#### Archivo: `src/features/client/client.constants.ts` [NUEVO]

| Constante | Valor | Uso |
|-----------|-------|-----|
| `DELAY_THRESHOLD_MINUTES` | `30` | Umbral para notificar retraso |
| `POLLING_INTERVAL_MS` | `15000` | Intervalo de polling (15s) |

**Estado**: ✅ Implementado. Usado en `client.actions.ts`, `useOrderTracking.ts`.

---

### 3.2 Phase 2 — Config-over-Logic Refactor

#### Archivo: `src/auth.config.ts` [REFACTORIZADO]

**Cambio principal**: Reemplazadas todas las cadenas `if/else` (~12 complejidad ciclomática) con dos lookup tables:

```typescript
const ROLE_HOME_ROUTES: Record<string, string> = {
    RIDER: '/rider/dashboard',
    RESTAURANT: '/partner',
    ADMIN: '/admin',
    CLIENT: '/',
};

const PROTECTED_ROUTE_ROLES: Record<string, string[]> = {
    '/admin': ['ADMIN'],
    '/partner': ['RESTAURANT', 'ADMIN'],
    '/rider': ['RIDER', 'ADMIN'],
    '/account': ['CLIENT', 'ADMIN'],
};
```

**Funciones helper extraídas**:
- `getHomeRoute(role)` — Devuelve la ruta home del rol.
- `checkRouteAuthorization(pathname, role)` — Verifica si un rol tiene acceso a una ruta.

**Resultado**: Complejidad ciclomática reducida de ~12 a ~5. Añadir un nuevo rol solo requiere una entrada en cada tabla.

**Estado**: ✅ Implementado. Bug de redirect Admin corregido.

---

#### Archivo: `src/features/partner/partner.constants.ts` [NUEVO]

| Constante | Valor | Uso |
|-----------|-------|-----|
| `INCIDENT_RESOLVED_PREFIX` | `'[RESUELTO]'` | Prefijo de incidencias resueltas |
| `DASHBOARD_TIME_WINDOW_MS` | `86400000` | Ventana 24h para dashboard |

**Consumidores actualizados** (12 ocurrencias en 10 archivos):
- `partner.service.ts`, `partner.actions.ts`
- `admin.service.ts`, `admin.actions.ts`
- `partner-incident-modal.tsx`, `incident-detail-modal.tsx`
- `partner/page.tsx`, `partner/claims/page.tsx`, `admin/incidents/page.tsx`

**Estado**: ✅ Implementado. Zero magic strings `'[RESUELTO]'` restantes.

---

#### Archivo: `src/features/admin/admin.constants.ts` [NUEVO]

| Constante | Valor | Uso |
|-----------|-------|-----|
| `ADMIN_DASHBOARD_TIME_WINDOW_MS` | `86400000` | Ventana 24h para métricas admin |

**Estado**: ✅ Implementado. Usado en `admin.service.ts`.

---

### 3.3 Phase 3 — SRP Cleanup

#### Archivo: `src/features/cart/cart.service.ts` [NUEVO]

**Cambio**: Extraída la función `getCart()` de `cart.actions.ts` a un nuevo archivo de servicio.

**Principio**: Las Server Actions (`cart.actions.ts`) ahora solo contienen **mutaciones** (`addToCart`, `updateQuantity`, `removeFromCart`). La lectura de datos está en el **servicio** (`cart.service.ts`).

**Consumidores actualizados** (3 archivos):
- `order.actions.ts` → import from `cart.service`
- `checkout/page.tsx` → import from `cart.service`
- `(client)/layout.tsx` → import from `cart.service`

**Estado**: ✅ Implementado.

---

#### Archivo: `src/features/partner/partner.types.ts` [NUEVO]

**Cambio**: Extraídas 4 interfaces inline de `partner.service.ts` a un archivo dedicado:

| Tipo | Propósito |
|------|-----------|
| `PartnerOrderBreakdown` | Stats del dashboard (pending, delivered, incidents) |
| `FeaturedProduct` | Producto serializado para el dashboard |
| `PartnerIncidentOrder` | Pedido con relaciones para incidencias |
| `PartnerIncidents` | Agrupación: pending, resolved, cancelled |

**Estado**: ✅ Implementado. Re-exportados desde `partner.service.ts` para compatibilidad.

---

### 3.4 Phase 4 — Hygiene

**Archivos limpiados**:

| Archivo | Log eliminado |
|---------|--------------|
| `src/auth.ts` | `console.log('Invalid credentials')` |
| `src/components/file-upload.tsx` | `console.log("✅ SUBIDA ÉXITOSA")` + `console.error("❌ ERROR UPLOADTHING")` |
| `src/app/api/uploadthing/core.ts` | `console.log("Upload complete")` + `console.log("file url")` |

**Nota**: Los `console.error` en bloques `catch` de Server Actions se mantienen — son logging legítimo de errores en servidor.

**Estado**: ✅ Implementado.

---

### 3.5 Bug Fix — Decimal Serialization Warnings

**Archivo**: `src/features/order/order.service.ts` — función `getOrderHistory`  
**Problema**: Next.js lanzaba warnings `Only plain objects can be passed to Client Components` al visitar `/partner/history`.

**Causa raíz**: La línea `...order` hacía un spread del objeto Prisma completo, incluyendo los campos `Decimal` (`subtotal`, `deliveryFee`, `serviceFee`, `riderTip`) que no se usaban en el componente `HistoryTable` pero se filtraban igualmente.

**Antes:**
```typescript
return orders.map(order => ({
    ...order,  // ← Leaks Decimal objects
    totalAmount: Number(order.totalAmount),
}));
```

**Después:**
```typescript
return orders.map(order => ({
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    totalAmount: Number(order.totalAmount),
    createdAt: order.createdAt,
    deliveryAddress: order.deliveryAddress,
    deliveryNotes: order.deliveryNotes,
    delayMessage: order.delayMessage,
    items: order.items.map(item => ({ ...item, price: Number(item.price) })),
    customer: order.customer,
    rider: order.rider,
}));
```

**Estado**: ✅ Corregido. Warnings eliminados.

---

### 3.6 Bug Fix — Admin Redirect en Login

**Archivo**: `src/auth.config.ts`  
**Problema**: Cuando un ADMIN iniciaba sesión, faltaba el redirect a `/admin` y caía en la ruta por defecto `/`.

**Corrección**: Añadida rama explícita para `userRole === 'ADMIN'` en el bloque de redirect post-login. Ahora incluido en la tabla `ROLE_HOME_ROUTES`.

**Estado**: ✅ Corregido (incluido en la refactorización Phase 2).

---

### 3.7 UI Fix — Botón "Cerrar Sesión" Unificado

**Archivos**:
- `src/components/auth/logout-button.tsx` — Estilo premium (rojo claro, borde, hover)
- `src/app/(admin)/admin/layout.tsx` — Header top bar con email + botón
- `src/app/(partner)/partner/layout.tsx` — Header top bar con email + botón

**Cambio**: El botón "Cerrar Sesión" se movió del bottom del sidebar a un **header top bar** con el email del usuario, en ambos layouts Admin y Partner.

**Estado**: ✅ Implementado.

---

## 4. Archivos Nuevos Creados

| Archivo | Propósito |
|---------|-----------|
| `src/features/order/order.constants.ts` | Constantes de negocio de pedidos |
| `src/features/rider/rider.constants.ts` | Constantes de negocio del rider |
| `src/features/client/client.constants.ts` | Constantes del dominio cliente |
| `src/features/partner/partner.constants.ts` | Magic strings y time windows del partner |
| `src/features/admin/admin.constants.ts` | Time windows del dashboard admin |
| `src/features/cart/cart.service.ts` | Service layer para lectura de carrito (SRP) |
| `src/features/partner/partner.types.ts` | Tipos extraídos del partner service |

## 5. Archivos Modificados

| Archivo | Tipo de Cambio |
|---------|----------------|
| `src/auth.config.ts` | Refactorización completa: lookup tables |
| `src/auth.ts` | Limpieza: `console.log` eliminado |
| `src/components/auth/logout-button.tsx` | UI: estilo premium rojo |
| `src/components/file-upload.tsx` | Limpieza: debug logs eliminados |
| `src/app/api/uploadthing/core.ts` | Limpieza: debug logs eliminados |
| `src/app/(admin)/admin/layout.tsx` | UI: header top bar |
| `src/app/(partner)/partner/layout.tsx` | UI: header top bar |
| `src/app/(partner)/partner/page.tsx` | Constantes: `DASHBOARD_TIME_WINDOW_MS`, `INCIDENT_RESOLVED_PREFIX` |
| `src/app/(partner)/partner/claims/page.tsx` | Constante: `INCIDENT_RESOLVED_PREFIX` |
| `src/app/(admin)/admin/incidents/page.tsx` | Constante: `INCIDENT_RESOLVED_PREFIX` |
| `src/features/order/order.actions.ts` | Import: `getCart` desde `cart.service`, constantes |
| `src/features/order/order.service.ts` | Fix: explicit field mapping (Decimal) |
| `src/features/rider/rider.actions.ts` | Import: `MAX_ORDERS_PER_BATCH` |
| `src/features/rider/rider.service.ts` | Import: `RIDER_COMMISSION_RATE`, `PLACEHOLDER_ON_TIME_PERCENTAGE` |
| `src/features/rider/components/OrderCard.tsx` | Import: `RIDER_COMMISSION_RATE` |
| `src/features/rider/hooks/useRiderAlerts.ts` | Import: umbrales de tiempo |
| `src/features/client/client.actions.ts` | Import: `DELAY_THRESHOLD_MINUTES`, `ACTIVE_ORDER_STATUSES` |
| `src/features/client/hooks/useOrderTracking.ts` | Import: `POLLING_INTERVAL_MS` |
| `src/features/partner/partner.service.ts` | Types extraídos, re-export |
| `src/features/partner/partner.actions.ts` | Import: `INCIDENT_RESOLVED_PREFIX` |
| `src/features/partner/components/partner-incident-modal.tsx` | Import: `INCIDENT_RESOLVED_PREFIX` |
| `src/features/admin/admin.service.ts` | Import: constantes |
| `src/features/admin/admin.actions.ts` | Import: `INCIDENT_RESOLVED_PREFIX` |
| `src/features/admin/components/incident-detail-modal.tsx` | Import: `INCIDENT_RESOLVED_PREFIX` |
| `src/features/cart/cart.actions.ts` | Extraída `getCart()`, solo mutaciones |
| `src/app/(client)/checkout/page.tsx` | Import: `getCart` desde `cart.service` |
| `src/app/(client)/layout.tsx` | Import: `getCart` desde `cart.service` |

---

## 6. Testeo de Build

### Resultado (`tsc --noEmit`)

```
✓ Phase 1: 0 errores
✓ Phase 2: 0 errores
✓ Phase 3: 0 errores
✓ Phase 4: 0 errores (verificación final)
```

### Error Preexistente (Fuera de Scope)

| Error | Ubicación | Estado |
|-------|-----------|--------|
| `Cannot find module './order-invoice-dialog'` | `history-table.tsx:5` | 🔍 Preexistente — módulo no creado aún |

---

## 7. Estructura de Constants Actualizada

```
src/features/
├── order/
│   └── order.constants.ts       ← Fees, transitions, prefixes
├── rider/
│   └── rider.constants.ts       ← Commission, thresholds, limits
├── client/
│   └── client.constants.ts      ← Delays, polling intervals
├── partner/
│   ├── partner.constants.ts     ← Resolved prefix, time windows
│   └── partner.types.ts         ← Extracted interfaces
├── admin/
│   └── admin.constants.ts       ← Dashboard time window
└── cart/
    └── cart.service.ts           ← Extracted getCart() (SRP)
```

---

## 8. Próximos Pasos

1. **Crear `order-invoice-dialog.tsx`** — Resolver lint error preexistente en `history-table.tsx`.
2. **Testing** — Agregar tests unitarios para las constantes y la lógica de autorización refactorizada.
3. **Error Boundaries** — Implementar manejo de errores en UI según `PROJECT_CONTEXT.md`.
4. **Real-time Notifications** — WebSocket/SSE para reemplazar polling.
