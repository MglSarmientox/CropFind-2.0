# Plan de Construcción del Backend — CropFind

> Documento maestro para desarrollar el backend de CropFind (NestJS) **en solitario**,
> sin romper el frontend existente y sin introducir vulnerabilidades.

---

## 0. Principios rectores (leer siempre)

1. **El front actual es el contrato.** No se modifica funcionalidad del front sin
   dejar un fallback. Los contextos (`AuthContext`, `CartContext`, etc.) definen
   entidades y reglas que el back debe respetar.
2. **Nada se rompe**: cada fase termina con el front **funcionando igual** que antes
   (mocks o API, pero sin regresión). El cambio de mock → API es *progresivo*.
3. **Seguridad primero** (nunca después). Cada endpoint nace con auth, validación
   y autorización. No hay endpoints "para después".
4. **Una migración atrás siempre**. Trabajar en ramas, commits pequeños, y poder
   revertir sin drama.
5. **Feature flags**: las nuevas integraciones de API se activan con variables de
   entorno para poder volver a mocks instantáneamente.
6. **No secretos en el repo**. `.env` siempre ignorado (ya lo está).
7. **Defensa en profundidad**: la autorización se repite en front y back; el back
   es la fuente de verdad.

---

## 1. Estado de partida (auditoría del front)

| Aspecto | Estado actual |
|---|---|
| Stack front | React 19 + Vite + Tailwind 4 + React Router 7 |
| Persistencia | 100% `localStorage` (sin backend) |
| Auth | Demo, credenciales en texto plano (`testUsers`), sin tokens |
| Autorización | Solo cliente (`user.verified`, `tipo`) |
| Datos | `src/data/mockData.js` + seeds en contextos |
| Cliente API | `@supabase/supabase-js` instalado, **sin uso** |
| Lint | `oxlint` sin errores (warnings preexistentes) |
| Env | `.env.local` con `VITE_SUPABASE_*` (ignorado por git ✔) |

### Dominios y entidades a modelar (derivados del front)

- **User/Company**: `id, tipo(persona|empresa), empresa, email, sector, location,
  nit, phone, employees, capacity, description, verified, newCompany, slug`
  → ver `AuthContext.jsx` (`sanitizePersistedUser`).
- **Document** (verificación): `sent, docs[], status, correctionNote`
  → ver `MyLocalPage.jsx`, `SellSection.jsx`.
- **Product/Store**: productos propios del usuario → `StoreManagementPage.jsx`.
- **Cart/Order**: `{productId, qty}` → `CartContext.jsx`.
- **Opportunity**: `OPP_KINDS` → `OpportunityContext.jsx`.
- **Follow/Notification**: `followedSlugs`, notificaciones → `FollowContext.jsx`.

> **Nota (módulos descartados):** el antiguo sistema de *solicitudes de compra /
> negociación* (`ApplicationContext`, con estados `solicitud`, `negociacion`,
> `rechazada`, `incidencia`, `finalizado`) fue **eliminado**: ya no se usa. El
> botón "Contactar" del detalle de oportunidad ahora es un contacto externo
> directo (WhatsApp/correo). **No crear** módulo `applications` en el back.
>
> **Nota (planes):** el campo `plan` (`Básico/Pro/Advance/Business`) fue
> **eliminado** del modelo y de los datos. Los planes son una **fase futura**;
> no incluirlos en el esquema inicial.

### Claves `localStorage` actuales (todas con prefijo `cropfind_`)
`cropfind_user`, `cropfind_docs_<id>`, `cropfind_products_<id>`,
`cropfind_cart`, `cropfind_published_opps`,
`cropfind_followed`, `cropfind_show_recognitions_<slug>`.

---

## 2. Arquitectura objetivo

```
cropfind-platform/            (repo front actual)
cropfind-api/                 (NUEVO: backend NestJS, aparte)
  ├─ src/
  │   ├─ common/              (guards, decorators, filters, pipes, interceptors)
  │   ├─ config/             (env validado, configuración tipada)
  │   ├─ prisma/             (PrismaService, PrismaModule)
  │   ├─ auth/               (login, registro, JWT, refresh)
  │   ├─ users/              (perfiles)
  │   ├─ companies/          (empresas, slug, verificación)
  │   ├─ verification/       (documentación legal)
  │   ├─ products/           (catálogo)
  │   ├─ stores/             (Mi Local)
  │   ├─ cart/               (carrito)
  │   ├─ orders/             (pedidos)
  │   ├─ opportunities/      (oportunidades)
  │   ├─ follows/            (seguimiento)
  │   ├─ notifications/      (notificaciones)
  │   └─ news/               (noticias)
  ├─ prisma/schema.prisma
  ├─ test/
  └─ docker-compose.yml
```

- **Base de datos**: PostgreSQL (Prisma ORM).
- **Auth**: JWT en cookie `HttpOnly` + `Secure` + `SameSite=Strict` (ver Fase 3).
- **Contrato**: REST + Swagger (`@nestjs/swagger`).
- **Front**: consume la API mediante una capa `src/services/apiClient.js` que
  reemplaza gradualmente las llamadas a `localStorage`.

---

## 3. Fases de ejecución

Cada fase es un **punto de retorno seguro**: al terminarla, todo compila, el front
funciona y se puede hacer commit/tag.

---

### FASE 0 — Preparación y red de seguridad
**Objetivo**: poder desarrollar sin miedo a romper.

- [ ] 0.1 Tag del estado actual del front: `git tag front-stable-v1`.
- [ ] 0.2 Crear rama `backend` (o repo `cropfind-api`).
- [ ] 0.3 Documentar el contrato actual (este documento).
- [ ] 0.4 Instalar herramientas: Node LTS, PostgreSQL, Docker (opcional).
- [ ] 0.5 `npm audit` en el front y registrar hallazgos.
- [ ] 0.6 Verificar que `.env.local` NO esté en git (`git ls-files | findstr env`).

**Regla**: si en cualquier fase algo del front se rompe, `git checkout` al tag
`front-stable-v1` y se rehace con más cuidado.

**Duración estimada**: 0.5 día.

---

### FASE 1 — Bootstrap NestJS + infraestructura
**Objetivo**: app Nest corriendo, con config validada y DB lista. Sin lógica.

- [ ] 1.1 `nest new cropfind-api` (strict TS).
- [ ] 1.2 `ConfigModule.forRoot({ isGlobal, validate })` — validar env al arrancar
      (fail-fast si falta una variable).
- [ ] 1.3 `main.ts`: `ValidationPipe` global (`whitelist: true`,
      `forbidNonWhitelisted: true`, `transform: true`).
- [ ] 1.4 CORS restringido **solo** al origen del front (`FRONTEND_ORIGIN`),
      con `credentials: true`.
- [ ] 1.5 `helmet` para headers de seguridad.
- [ ] 1.6 `class-validator` + `class-transformer`.
- [ ] 1.7 Módulo `health` (`GET /health`).
- [ ] 1.8 `.env.example` documentado (sin valores reales).
- [ ] 1.9 Scripts: `lint`, `test`, `start:dev`, `build`.

**Entregable**: `GET /health` → `{ status: 'ok' }`.

**Verificación**: `npm run start:dev` arranca; CORS rechaza orígenes no permitidos.

**Duración estimada**: 0.5–1 día.

---

### FASE 2 — Base de datos y esquema
**Objetivo**: Prisma + Postgres con todo el modelo, migrado y con seed.

- [ ] 2.1 `docker-compose.yml` con PostgreSQL local.
- [ ] 2.2 `prisma init`.
- [ ] 2.3 Modelar en `schema.prisma`:
  - `User` (con `role`, `tipo`, `verified`, `passwordHash`). **Sin `plan`** (fase futura).
  - `Company` (o campos de empresa dentro de User, según diseño elegido).
  - `Document` (verificación).
  - `Product`, `Store`.
  - `Order`, `OrderItem`.
  - `Opportunity`.
  - `Follow`, `Notification`.
  - `RefreshToken` (para rotación segura).
- [ ] 2.4 Relaciones e índices (email único, slug único, FK correctas).
- [ ] 2.5 `PrismaService` (`onModuleInit` → `$connect`).
- [ ] 2.6 Primera migración `init`.
- [ ] 2.7 Seed con los **7 usuarios demo** (hash de contraseñas real, no texto).
- [ ] 2.8 Script `db:reset` seguro.

**Seguridad**:
- Nunca exponer `passwordHash` en queries de salida (usar `select` explícito).
- Índices únicos evitan duplicados/colisiones de slug.

**Entregable**: `npx prisma studio` muestra todas las tablas con datos seed.

**Duración estimada**: 1.5 días.

---

### FASE 3 — Autenticación y sesión (crítico en seguridad)
**Objetivo**: auth real que reemplaza a `testUsers` sin romper el front.

- [ ] 3.1 Modelo de contraseñas: `argon2` (preferido) o `bcrypt` (cost ≥ 12).
- [ ] 3.2 `POST /auth/register` — valida email (mismo patrón del front:
      `/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/`), hashea, aplica `verified:false`.
- [ ] 3.3 `POST /auth/login` — compara hash, **respuesta genérica** ante fallo
      ("Credenciales incorrectas") para no filtrar si el email existe.
- [ ] 3.4 Emisión de **access token (corto)** + **refresh token (rotativo)**.
- [ ] 3.5 Entrega del token en **cookie HttpOnly + Secure + SameSite=Strict**
      (no `localStorage`) → mitiga robo por XSS.
- [ ] 3.6 `POST /auth/refresh` con rotación y revocación.
- [ ] 3.7 `POST /auth/logout` — revoca refresh token y limpia cookie.
- [ ] 3.8 `GET /auth/me` — usuario actual **sin** `passwordHash`.
- [ ] 3.9 Rate limiting en `/auth/*` (`@nestjs/throttler`) contra fuerza bruta.
- [ ] 3.10 Serialización segura: DTO de salida que omite datos sensibles
      (equivalente a `serializeUser` del front).
- [ ] 3.11 Guard `JwtAuthGuard` global con `@Public()` para rutas abiertas.

**No romper el front**:
- [ ] 3.12 Añadir `VITE_USE_API` en el front (flag). Si es `false`, sigue con
      `testUsers`; si es `true`, usa la API. Así puedes desarrollar y probar sin
      desactivar la demo.

**Entregable**: login real funcionando con cookie segura; front demo intacto.

**Duración estimada**: 2 días.

---

### FASE 4 — Autorización (guards y permisos)
**Objetivo**: materializar las reglas de negocio del front en el back.

- [ ] 4.1 `VerifiedGuard`: solo `verified:true` puede vender/publicar/contactar
      oportunidades (regla documentada en `AuthContext.jsx:103-118`).
- [ ] 4.2 `@CurrentUser()` decorator.
- [ ] 4.3 Regla "pendiente de verificación": comprar ✔ / vender ✘ / ver
      oportunidades solo tablón.
- [ ] 4.4 Ownership guard: un usuario solo edita **sus** productos/documentos/
      pedidos (validar `resource.ownerId === user.id`).

**Seguridad**: nunca confiar en IDs enviados por el cliente para permisos
(evitar IDOR). Siempre comparar contra el `id` del token.

**Entregable**: guards exportados y probados; endpoints protegidos.

**Duración estimada**: 1.5 días.

---

### FASE 5 — Perfiles, empresas y verificación documental
**Objetivo**: gestión de usuario y flujo de verificación.

- [ ] 5.1 `GET/PATCH /users/me` (perfil, con sanitización equivalente al front).
- [ ] 5.2 `GET /companies/:slug` (perfil público).
- [ ] 5.3 `POST /verification/documents` (envío → estado `pending`).
- [ ] 5.4 `GET /verification/status`.
- [ ] 5.5 Endpoint admin (`PATCH /verification/:id/review`) para aprobar/corregir
      → estado `verified` o `needs_correction` (solo rol admin).
- [ ] 5.6 Validación de tamaño/tipo de archivos si se suben documentos
      (límite de peso, MIME permitidos, almacenamiento seguro).

**Duración estimada**: 1.5 días.

---

### FASE 6 — Catálogo: productos y tiendas
**Objetivo**: CRUD de productos y tienda (Mi Local).

- [ ] 6.1 `GET /products` (público, con filtros y paginación).
- [ ] 6.2 `GET /products/:id`.
- [ ] 6.3 `GET /stores/:slug/products`.
- [ ] 6.4 `POST/PATCH/DELETE /stores/me/products` (**VerifiedGuard** + ownership).
- [ ] 6.5 Validación estricta de precios/cantidades (números ≥ 0, límites).
- [ ] 6.6 Paginación obligatoria (evitar fuga de datos / DoS por payloads grandes).

**Entregable**: catálogo servido por API; el front puede listar productos.

**Duración estimada**: 2 días.

---

### FASE 7 — Carrito y pedidos
**Objetivo**: carrito persistente y flujo de compra.

- [ ] 7.1 `GET/POST/PATCH/DELETE /cart`.
- [ ] 7.2 Validar siempre `productId` contra catálogo real (nunca confiar en
      datos del cliente) — como hace `CartContext` con `mockData`.
- [ ] 7.3 `POST /orders` — crea pedido desde carrito, **calcula precios en
      servidor** (nunca confiar en precios enviados por el cliente).
- [ ] 7.4 `GET /orders`, `GET /orders/:id` (solo dueño).
- [ ] 7.5 Estados de pedido y transiciones válidas.

**Seguridad crítica**: el total del pedido se calcula en el back. El cliente
nunca define el precio final (evita manipulación de precios).

**Duración estimada**: 2 días.

---

### FASE 8 — Oportunidades
**Objetivo**: tablero de oportunidades. **Sin** flujo de solicitudes/negociación
(eliminado del front).

- [ ] 8.1 `GET/POST /opportunities` (publicar solo verificado).
- [ ] 8.2 Filtros y tipos (`OPP_KINDS`).
- [ ] 8.3 Gate de verificación: no verificado ve tablón, pero detalle bloqueado
      con aviso "Tu empresa está en validación".
- [ ] 8.4 El contacto con la empresa es **externo** (WhatsApp/correo); no hay
      persistencia de solicitudes en el back.

**Duración estimada**: 1.5 días.

---

### FASE 9 — Seguimiento, notificaciones y noticias
**Objetivo**: features de engagement.

- [ ] 9.1 `GET/POST/DELETE /follows` (slugs seguidos).
- [ ] 9.2 `GET /notifications`, `PATCH /notifications/:id/read`.
- [ ] 9.3 `GET /news` (o proxy a la fuente externa usada por `useNoticias`).

**Duración estimada**: 1.5 días.

---

### FASE 10 — Endurecimiento de seguridad (hardening)
**Objetivo**: cerrar la superficie de ataque. **No se salta.**

- [ ] 10.1 Auditoría de todos los endpoints: cada uno con auth salvo `@Public`.
- [ ] 10.2 Revisar IDOR: cada recurso valida ownership.
- [ ] 10.3 Revisar inyección: Prisma parametriza queries por defecto ✔
      (evitar `$queryRawUnsafe`).
- [ ] 10.4 Rate limiting global + por endpoint sensible.
- [ ] 10.5 Validación de entrada completa (whitelist, límites de longitud,
      tipos). Rechazar campos desconocidos.
- [ ] 10.6 Headers: Helmet, CSP, HSTS (si HTTPS).
- [ ] 10.7 CORS estricto (sin `*`, lista blanca de orígenes).
- [ ] 10.8 Logs sin datos sensibles (nunca loguear tokens/passwords).
- [ ] 10.9 `npm audit` del back + `npm audit fix`.
- [ ] 10.10 Sanitización de respuestas (nunca devolver entidades crudas).
- [ ] 10.11 Manejo de errores global (no filtrar stack traces en producción).
- [ ] 10.12 Gestión de secretos: variables de entorno, rotación de JWT secret.

**Duración estimada**: 2 días.

---

### FASE 11 — Pruebas
**Objetivo**: confianza para no romper nada.

- [ ] 11.1 Unit tests de servicios clave (auth, orders, opportunities).
- [ ] 11.2 E2E: registro → login → publicar producto → comprar → pedido.
- [ ] 11.3 E2E: flujo de verificación documental.
- [ ] 11.4 E2E: contacto de oportunidad (verificación habilitada, contacto
      externo disponible).
- [ ] 11.5 Tests de seguridad: acceso sin token → 401; recurso ajeno → 403;
      no verificado intenta vender → 403.
- [ ] 11.6 Cobertura mínima acordada (p. ej. 70% en servicios críticos).

**Duración estimada**: 3 días.

---

### FASE 12 — Integración progresiva con el front
**Objetivo**: migrar de `localStorage` a API **sin romper**.

- [ ] 12.1 Crear `src/services/apiClient.js` en el front (fetch con
      `credentials: 'include'`, manejo de errores centralizado).
- [ ] 12.2 Migrar **un dominio a la vez**, detrás de `VITE_USE_API`:
  1. `AuthContext` (login/me/logout).
  2. `FollowContext`.
  3. `OpportunityContext`.
  4. `CartContext`.
  5. `StoreManagementPage` / productos.
  6. `MyLocalPage` / documentos.
- [ ] 12.3 Mantener `localStorage` como caché temporal hasta validar.
- [ ] 12.4 Prueba manual de cada dominio antes de pasar al siguiente.
- [ ] 12.5 Al final, dejar de usar `localStorage` como fuente de verdad
      (solo caché opcional, y sin datos sensibles).

**Regla de oro**: si un dominio migrado falla, `VITE_USE_API=false` y el front
vuelve a mocks sin redeploy complicado.

**Duración estimada**: 3 días.

---

### FASE 13 — Despliegue y observabilidad
**Objetivo**: producción segura.

- [ ] 13.1 Dockerfile multi-stage + docker-compose prod.
- [ ] 13.2 HTTPS obligatorio, cookies `Secure`.
- [ ] 13.3 Variables de entorno en el proveedor (nunca en repo).
- [ ] 13.4 Migraciones en deploy (`prisma migrate deploy`).
- [ ] 13.5 Logs estructurados + monitoreo de errores.
- [ ] 13.6 Backups de base de datos.
- [ ] 13.7 Plan de rollback (tag + migración reversible).
- [ ] 13.8 CI/CD: lint → test → build → deploy.

**Duración estimada**: 2 días.

---

## 4. Estimación total

| Fase | Días (1 persona) |
|---|---|
| 0. Preparación | 0.5 |
| 1. Bootstrap | 0.5–1 |
| 2. Base de datos | 1.5 |
| 3. Auth | 2 |
| 4. Autorización | 1.5 |
| 5. Perfiles/verificación | 1.5 |
| 6. Catálogo | 2 |
| 7. Carrito/pedidos | 2 |
| 8. Oportunidades | 1.5 |
| 9. Engagement | 1.5 |
| 10. Hardening seguridad | 2 |
| 11. Pruebas | 3 |
| 12. Integración front | 3 |
| 13. Despliegue | 2 |
| **Total** | **~25–27 días** (≈ 5–6 semanas) |

---

## 5. Invariantes de seguridad (checklist permanente)

Aplicar en **cada** endpoint, sin excepción:

1. **Auth por defecto**: todo protegido salvo `@Public()` explícito.
2. **Autorización por recurso**: validar ownership (anti-IDOR).
3. **Validación de entrada**: DTOs con `whitelist` + `forbidNonWhitelisted`.
4. **Sin datos sensibles en respuestas**: nunca `passwordHash`, tokens,
   stack traces.
5. **Precios y totales calculados en servidor**.
6. **Contraseñas con hash fuerte** (argon2/bcrypt ≥ 12).
7. **Tokens en cookies HttpOnly** (no `localStorage`).
8. **Rate limiting** en auth y acciones sensibles.
9. **CORS estricto** con lista blanca.
10. **Errores genéricos** al cliente en auth (no filtrar existencia de cuentas).
11. **Logs sin PII ni secretos**.
12. **`npm audit` limpio** antes de cada fase de cierre.

---

## 6. Estrategia anti-ruptura (resumen)

| Riesgo | Mitigación |
|---|---|
| Romper el front | Feature flag `VITE_USE_API`; migración dominio a dominio |
| Perder el estado estable | Tag `front-stable-v1` + commits pequeños + ramas |
| Regresión silenciosa | Tests e2e antes de migrar cada dominio |
| Dejar vulnerabilidades | Hardening (Fase 10) obligatoria + checklist §5 |
| Filtrar secretos | `.env` ignorado; `.env.example`; CI sin secretos |
| Migraciones irreversibles | `prisma migrate` versionado + backups |

---

## 7. Decisiones pendientes a tomar antes de la Fase 2

- [ ] ¿Supabase se descarta o se usa solo como Postgres?
      (Recomendación: **Nest + Postgres propio** para no duplicar capas.)
- [ ] ¿JWT en cookie HttpOnly o Bearer con refresh? (Recomendación: **cookie**.)
- [ ] ¿Planes (`Básico/Pro/Advance/Business`) restringen features? Definir reglas.
- [ ] ¿Almacenamiento de documentos: disco local, S3/equivalente?
- [ ] ¿Rol admin separado para aprobar verificaciones?

---

## 8. Primer commit recomendado

```
git checkout -b backend
git tag front-stable-v1
# crear carpeta cropfind-api o repo aparte
```

> Empezar por **Fase 0 y Fase 1**. No avanzar a Fase 2 sin Fase 1 verificada.
