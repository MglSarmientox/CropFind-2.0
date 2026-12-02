# Análisis de Seguridad — CropFind

> **Documento:** Revisión estática de seguridad del frontend y de la configuración del repositorio.
> **Proyecto:** CropFind — Plataforma Digital Agroindustrial.
> **Repositorio:** `https://github.com/MglSarmientox/CropFind-Platform`
> **Commit analizado:** `9dc962b` (`fix(auth): limpiar UI y estado de sesión al cerrar sesión`)
> **Fecha del análisis:** 27 de noviembre de 2026
> **Autor:** Revisión asistida de código (análisis estático, sin explotación dinámica).
> **Clasificación:** Documento interno / uso del equipo de desarrollo.

---

## 1. Resumen ejecutivo

CropFind es actualmente una **aplicación SPA (React + Vite)** que funciona como **demo funcional**: no tiene backend propio, persiste casi toda la información en `localStorage` y usa Supabase únicamente para leer noticias de forma opcional. Bajo ese modelo, la aplicación **no está lista para producción** desde el punto de vista de seguridad, porque **la autenticación, la autorización y las reglas de negocio viven exclusivamente en el cliente** y pueden ser modificadas por cualquier usuario con las herramientas del navegador.

### Resultado general

| Severidad | Cantidad |
|---|---:|
| Crítica | 2 |
| Alta | 2 |
| Media | 4 |
| Baja | 5 |
| Informativa | 2 |
| **Total** | **15** |

### Hallazgos principales

1. **Autenticación solo en cliente (Crítica, CF-01).** Las credenciales están hardcodeadas en el bundle (`testUsers`) y la sesión es un objeto de `localStorage` sin firma, sin expiración y sin validación contra un servidor. Cualquiera puede iniciar sesión como una empresa demo verificada o fabricar una sesión a mano.
2. **Autorización basada en un campo editable (Crítica, CF-02).** El permiso para vender, publicar oportunidades, pujar y gestionar inventario depende de `user.verified`, un booleano que el propio usuario puede cambiar en `localStorage`. No existe ninguna comprobación del lado servidor.
3. **Ausencia de backend y de validación de reglas de negocio (Alta, CF-03).** Productos, precios, stock, documentos, oportunidades y subastas se guardan y validan en el navegador. Cualquier regla puede saltarse editando el almacenamiento local.
4. **Verificación de empresas puramente cosmética (Alta, CF-04).** El formulario de documentos solo guarda el **nombre** del archivo y un estado local; no sube el archivo, no lo valida y no existe un proceso real de aprobación. El sello "Empresa Verificada" no aporta ninguna garantía.
5. **Credenciales de Supabase en el historial de Git (Media, CF-05).** El archivo `.env.example` del commit `cf1fe65` contiene la URL real del proyecto Supabase y una clave publicable. Aunque ese tipo de clave está diseñada para ser pública, la exposición en el historial debe tratarse y la seguridad real depende por completo de las políticas RLS.
6. **Sesión y datos residuales en `localStorage` (Media, CF-07).** El cierre de sesión solo elimina `cropfind_user`; los productos, documentos, inventario, seguidos y oportunidades publicadas quedan en el navegador. En equipos compartidos esto facilita la fuga de datos entre cuentas.
7. **Carga de archivos sin controles (Media, CF-08).** Las imágenes se convierten a data URLs y se guardan en `localStorage` sin límite de tamaño ni validación real de tipo. Un archivo grande puede agotar la cuota y romper la aplicación.

### Conclusión

El código tiene **buenas prácticas puntuales** (React escapa por defecto, no hay sinks peligrosos de HTML, los enlaces externos se sanean a HTTPS, los SVG generados se escapan y `npm audit` no reporta vulnerabilidades). Sin embargo, **esas defensas no compensan la ausencia de un límite de confianza**: hoy el navegador es a la vez cliente, autoridad de autenticación, autorizador y base de datos. Antes de cualquier despliegue real es obligatorio mover autenticación, autorización, validación y persistencia sensible a un backend, y tratar `localStorage` solo como caché no confiable.

> **Nota importante:** varias severidades "Crítica/Alta" son críticas **para un despliegue real**. Si el objetivo es únicamente una demo local sin datos reales, el riesgo operativo baja, pero el documento mantiene la severidad porque el repositorio ya está publicado y podría desplegarse tal cual.

---

## 2. Alcance y metodología

### 2.1 Alcance

| Elemento | Incluido |
|---|---|
| Código fuente del frontend (`src/`) | Sí |
| Configuración de build (`vite.config.js`, `package.json`, `index.html`) | Sí |
| Persistencia en `localStorage` | Sí |
| Integración Supabase (cliente y servicio de noticias) | Sí |
| Historial de Git y archivos de entorno versionados | Sí |
| Dependencias (`npm audit`) | Sí |
| Backend / API propia | No existe |
| Proyecto Supabase (panel, RLS, políticas) | No accesible |
| Infraestructura de despliegue (Vercel/Netlify/Nginx) | No hay configuración en el repo |
| Pruebas dinámicas de explotación | No realizadas |
| Ingeniería social, phishing o pruebas de red | Fuera de alcance |

### 2.2 Metodología

1. Revisión manual del árbol de archivos y de los puntos de entrada (`index.html`, `main.jsx`, rutas).
2. Revisión de contextos de estado y persistencia (`AuthContext`, `CartContext`, `FollowContext`, `OpportunityContext`, `InventoryContext`).
3. Búsqueda de sinks peligrosos: `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, `document.write`.
4. Revisión de enlaces externos, `window.open`, `mailto:`, `wa.me` y atributos `rel`.
5. Revisión de carga y visualización de archivos (imágenes, PDFs, documentos).
6. Revisión de la integración Supabase y del saneamiento de datos remotos.
7. Revisión del historial de Git en busca de secretos.
8. Ejecución de `npm audit --json`.
9. Clasificación de hallazgos con una escala cualitativa de riesgo.

### 2.3 Escala de severidad utilizada

| Severidad | Criterio |
|---|---|
| **Crítica** | Permite tomar control de cuentas, suplantar identidades o saltarse por completo la autorización sin conocimientos avanzados. |
| **Alta** | Permite manipular datos o reglas de negocio relevantes, o afecta la integridad/confianza del sistema. |
| **Media** | Requiere condiciones específicas (equipo compartido, configuración incorrecta, acceso al historial) pero puede exponer datos o facilitar ataques. |
| **Baja** | Debilita la defensa en profundidad o causa impacto limitado (DoS local, fuga menor, ruido). |
| **Informativa** | Recomendación de endurecimiento o higiene, sin impacto directo demostrado. |

### 2.4 Limitaciones

- No se tuvo acceso al proyecto Supabase, por lo que **no se pudo verificar si RLS está habilitado** ni qué políticas existen. Las conclusiones sobre Supabase son condicionales.
- No se realizaron pruebas de penetración dinámicas ni de explotación en un entorno desplegado.
- No se auditó el servidor de hosting porque no hay configuración de despliegue en el repositorio.
- El análisis refleja el commit indicado; cambios posteriores pueden modificar los hallazgos.

---

## 3. Arquitectura y superficie de ataque

### 3.1 Arquitectura actual

```
┌─────────────────────────────────────────────────────────────┐
│ Navegador (cliente)                                         │
│                                                             │
│  React 19 + Vite + React Router                             │
│  ├── AuthContext      → testUsers + localStorage            │
│  ├── CartContext      → localStorage (cropfind_cart)        │
│  ├── FollowContext    → localStorage por usuario            │
│  ├── OpportunityContext → localStorage global               │
│  └── InventoryContext → localStorage por usuario            │
│                                                             │
│  Datos mock: src/data/mockData.js, agroNews.js              │
└───────────────┬─────────────────────────────────────────────┘
                │ HTTPS (solo lectura de noticias)
                ▼
┌─────────────────────────────────────────────────────────────┐
│ Supabase (opcional)                                         │
│  Tabla: noticias_agricolas                                  │
│  Cliente: @supabase/supabase-js con anon/publishable key    │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 Límites de confianza

| Límite | Situación actual |
|---|---|
| Usuario ↔ aplicación | **No existe**: el usuario controla el estado, el almacenamiento y las reglas. |
| Aplicación ↔ Supabase | Existe, pero solo para lectura de noticias. La clave es pública por diseño. |
| Aplicación ↔ backend propio | **No existe**. |

### 3.3 Superficie de ataque relevante

- `localStorage` (todas las claves `cropfind_*`).
- Formularios de login, registro, publicación de productos, oportunidades y subastas.
- Carga de archivos (imágenes y PDFs).
- Renderizado de Markdown proveniente de Supabase.
- Enlaces externos generados (`wa.me`, `mailto:`, URLs de noticias).
- Historial de Git y artefactos publicados.

---

## 4. Hallazgos detallados

### Matriz resumen

| ID | Severidad | Hallazgo | Archivo principal |
|---|---|---|---|
| CF-01 | **Crítica** | Autenticación solo cliente y credenciales demo hardcodeadas | `src/context/AuthContext.jsx`, `src/pages/AuthPage.jsx` |
| CF-02 | **Crítica** | Autorización basada en `verified` editable en `localStorage` | `src/context/AuthContext.jsx`, páginas protegidas |
| CF-03 | **Alta** | Reglas de negocio y datos sensibles solo en el cliente | Contextos y páginas de tienda/inventario/oportunidades |
| CF-04 | **Alta** | Verificación de empresas cosmética y sin carga real de documentos | `src/pages/MyLocalPage.jsx` |
| CF-05 | **Media** | URL y clave de Supabase expuestas en el historial de Git | `.env.example` en `cf1fe65` |
| CF-06 | **Media** | Seguridad de Supabase dependiente de RLS; errores filtran detalles | `src/services/noticiasService.js` |
| CF-07 | **Media** | Sesión sin expiración/firma y datos residuales tras logout | `src/context/AuthContext.jsx`, contextos |
| CF-08 | **Media** | Carga de archivos sin validación; data URLs en `localStorage` | `src/components/ui/AddProductModal.jsx` |
| CF-09 | **Baja** | Ausencia de CSP y cabeceras de seguridad | `index.html`, configuración de hosting |
| CF-10 | **Baja** | `SafeImage` acepta `http://` y `data:image` sin límites | `src/components/ui/SafeImage.jsx` |
| CF-11 | **Baja** | `CartContext.persist` sin manejo de cuota | `src/context/CartContext.jsx` |
| CF-12 | **Baja** | Datos de oportunidades/documentos no saneados al cargar | `src/context/OpportunityContext.jsx`, `MyLocalPage.jsx` |
| CF-13 | **Baja** | Markdown remoto con enlaces/imágenes externas sin allowlist estricta | `src/components/news/NoticiasFeed.jsx` |
| CF-14 | **Informativa** | Email del autor visible en el historial de Git | Historial de Git |
| CF-15 | **Informativa** | Sin configuración de despliegue ni verificación de cabeceras | Repositorio |

---

### CF-01 — Autenticación solo en cliente y credenciales demo hardcodeadas

| Campo | Valor |
|---|---|
| **Severidad** | Crítica |
| **Categoría** | Autenticación / Gestión de sesión (OWASP A07: Identification and Authentication Failures) |
| **Archivos** | `src/context/AuthContext.jsx:6-79`, `src/context/AuthContext.jsx:139-166`, `src/pages/AuthPage.jsx:121-146` |

#### Evidencia

Las credenciales de las cuentas demo están escritas en el código y se incluyen en el bundle de producción:

```js
// src/context/AuthContext.jsx:6-16
export const testUsers = [
  {
    id: 1,
    empresa: 'AgroVerde SAS',
    email: 'agroverde@test.com',
    password: 'demo123',
    verified: true,
    // ...
  },
  // ... más usuarios con password: '1234'
];
```

El login únicamente compara contra esa lista local:

```js
// src/context/AuthContext.jsx:156-166
const login = useCallback((email, password) => {
  const found = testUsers.find(
    (u) => u.email.toLowerCase() === String(email).trim().toLowerCase() && u.password === password
  );
  if (!found) {
    return { ok: false, error: 'Credenciales incorrectas. Revisa el email y la contraseña.' };
  }
  const safe = serializeUser(found);
  setUser(safe);
  return { ok: true, user: safe };
}, []);
```

La pantalla de login, además, muestra las cuentas de prueba y **rellena email y contraseña con un clic**:

```jsx
// src/pages/AuthPage.jsx:128-132
{testUsers.map((u) => (
  <button
    onClick={() => { setEmail(u.email); setPassword(u.password); setError(''); }}
```

La sesión se hidrata directamente desde `localStorage`, sin token ni verificación remota:

```js
// src/context/AuthContext.jsx:139-145
const [user, setUser] = useState(() => {
  try {
    return sanitizePersistedUser(JSON.parse(localStorage.getItem('cropfind_user')));
  } catch {
    return null;
  }
});
```

#### Impacto

- Cualquier persona puede iniciar sesión como **AgroVerde SAS, FrutiAndes, CafeSur, AgroPack o Trópico Cacao**, todas marcadas como verificadas, usando credenciales públicas.
- Cualquiera puede fabricar una sesión válida escribiendo un JSON en `localStorage`; no hay firma, token, expiración ni comprobación con el servidor.
- El registro (`register`, líneas 168-195) crea una sesión sin verificar la contraseña ni enviar nada a un servidor; no existe recuperación de contraseña ni verificación de email.
- No hay separación entre entorno demo y producción: si se despliega el build actual, las cuentas demo viajan en el bundle.

#### Prueba de concepto (local)

```js
// En la consola del navegador, con la app abierta:
localStorage.setItem('cropfind_user', JSON.stringify({
  id: 1,
  tipo: 'empresa',
  empresa: 'AgroVerde SAS',
  email: 'agroverde@test.com',
  sector: 'Cacao',
  location: 'Valle del Cauca',
  verified: true,
  slug: 'agroverde-sas'
}));
location.reload();
```

Tras recargar, la aplicación trata al visitante como la empresa verificada.

#### Recomendación

1. **Eliminar `testUsers` del build de producción** o aislarlo detrás de `import.meta.env.DEV` y de una bandera explícita de demo.
2. Implementar autenticación real en backend (ver `docs/PLAN_BACKEND.md`):
   - hash de contraseñas con Argon2id o bcrypt;
   - verificación de email;
   - recuperación de contraseña con tokens de un solo uso;
   - bloqueo progresivo y rate limiting en login.
3. Emitir una sesión firmada por el servidor (JWT de corta duración + refresh token, o cookie `HttpOnly; Secure; SameSite=Lax/Strict`).
4. Validar la sesión contra el backend al arrancar (`GET /auth/me`); `localStorage` debe ser solo una pista/caché, nunca la autoridad.
5. No mostrar credenciales demo en la UI de producción.

---

### CF-02 — Autorización basada en `verified` editable en `localStorage`

| Campo | Valor |
|---|---|
| **Severidad** | Crítica |
| **Categoría** | Control de acceso / Autorización (OWASP A01: Broken Access Control) |
| **Archivos** | `src/context/AuthContext.jsx:113-135`, `src/pages/StoreManagementPage.jsx:66`, `src/pages/InventoryPage.jsx:477`, `src/pages/OpportunitiesPage.jsx:233`, `src/components/ui/OpportunityDetailModal.jsx:39-51`, `src/components/auctions/AuctionDetailModal.jsx:67-83` |

#### Evidencia

`sanitizePersistedUser` limita los campos permitidos, pero **acepta `verified` tal como venga** del almacenamiento:

```js
// src/context/AuthContext.jsx:119-134
return {
  id: Number.isFinite(id) ? Math.floor(id) : Date.now(),
  // ...
  verified: raw.verified === true,
  // ...
};
```

Todas las protecciones funcionales consultan ese valor en el cliente:

```jsx
// src/pages/StoreManagementPage.jsx:66
if (!user.verified) {
  // muestra "Verifica tu cuenta para vender"
}
```

```jsx
// src/pages/InventoryPage.jsx:477
if (!user.verified) {
  // bloquea inventario
}
```

```jsx
// src/pages/OpportunitiesPage.jsx:228-236
const openPublish = () => {
  if (!user) { setAccessReason('login'); return; }
  if (!user.verified) { setAccessReason('pending'); return; }
  // permite publicar
};
```

```jsx
// src/components/ui/OpportunityDetailModal.jsx:39-43
const handleContact = () => {
  if (!user?.verified) {
    setAccessReason(user ? 'pending' : 'login');
    return;
  }
  // genera enlace de contacto
};
```

```jsx
// src/components/auctions/AuctionDetailModal.jsx:67-75
const handlePlaceBid = () => {
  if (!user) { setAccessReason('login'); return; }
  if (!user.verified) { setAccessReason('pending'); return; }
  // registra la puja
};
```

#### Impacto

- Un usuario recién registrado (`verified: false`) puede cambiarlo a `true` y desbloquear **venta, inventario, publicación de oportunidades, contacto y pujas**.
- No hay ninguna llamada al servidor que confirme el estado de verificación; el "sello verde" es autoasignable.
- En un marketplace B2B, esto rompe la confianza del modelo: cualquier atacante puede hacerse pasar por empresa verificada y publicar ofertas o contactar a otras empresas.

#### Prueba de concepto (local)

```js
const user = JSON.parse(localStorage.getItem('cropfind_user'));
user.verified = true;
localStorage.setItem('cropfind_user', JSON.stringify(user));
location.reload();
```

Después de recargar, `/mi-local/tienda`, `/mi-local/inventario` y las acciones de oportunidades quedan habilitadas.

#### Recomendación

1. **La verificación debe ser una decisión del servidor.** El backend debe devolver `verified` en un endpoint autenticado y calcularlo a partir de documentos aprobados, nunca aceptarlo del cliente.
2. Aplicar autorización en **cada endpoint** (no solo en la UI): `POST /products`, `POST /opportunities`, `POST /bids`, `POST /documents`, etc.
3. Implementar RBAC/ABAC: roles (`buyer`, `seller`, `admin`) y estados (`pending`, `verified`, `suspended`) evaluados en servidor.
4. En el frontend, tratar `verified` solo como dato de presentación; si el backend lo niega, mostrar el estado correcto.
5. Añadir pruebas automatizadas de autorización (usuario no verificado no puede vender/publicar/pujar).

---

### CF-03 — Reglas de negocio y datos sensibles solo en el cliente

| Campo | Valor |
|---|---|
| **Severidad** | Alta |
| **Categoría** | Integridad de datos / Lógica de negocio |
| **Archivos** | `src/pages/StoreManagementPage.jsx:23-32,86-93`, `src/context/OpportunityContext.jsx:42-49,79-83,90-133`, `src/utils/inventory.js:3,50-58`, `src/context/CartContext.jsx:9-30` |

#### Evidencia

Los productos del vendedor se leen y escriben directamente en `localStorage`, con la clave derivada del id del usuario:

```js
// src/pages/StoreManagementPage.jsx:23-32
const [userProducts, setUserProducts] = useState(() => {
  const saved = readJson(`cropfind_products_${user?.id}`);
  return Array.isArray(saved) ? saved : [];
});
```

```js
// src/pages/StoreManagementPage.jsx:86-93
const persistProducts = (next) => {
  setUserProducts(next);
  try {
    localStorage.setItem(`cropfind_products_${user.id}`, JSON.stringify(next));
  } catch { /* ... */ }
};
```

Las oportunidades publicadas se guardan en una **clave global** (`cropfind_published_opps`), sin distinguir usuario:

```js
// src/context/OpportunityContext.jsx:7
const STORAGE_KEY = 'cropfind_published_opps';
```

```js
// src/context/OpportunityContext.jsx:42-49
function loadPublished() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}
```

El inventario usa claves por usuario, pero igualmente locales:

```js
// src/utils/inventory.js:3
export const INVENTORY_KEY_PREFIX = 'cropfind_inventory_v1_';
```

El carrito persiste sin `try/catch`:

```js
// src/context/CartContext.jsx:25-30
function persist(items) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(items.map(({ product, qty }) => ({ productId: product.id, qty })))
  );
}
```

#### Impacto

- Un usuario puede modificar **precios, stock, descripciones, certificaciones y disponibilidad** de sus productos sin pasar por ninguna validación.
- Puede inyectar oportunidades falsas en `cropfind_published_opps`, incluyendo `companyVerified: true`, y aparecerán en el tablón como si fueran legítimas.
- Puede alterar su inventario para simular stock inexistente o disparar alertas del agente.
- No hay auditoría, historial de cambios ni posibilidad de reconstruir la verdad desde el servidor.
- La lógica de negocio (límites, precios mínimos, categorías, unidades, fechas) es evitable por completo.

#### Prueba de concepto (local)

```js
// Inyectar una oportunidad falsa marcada como verificada:
const opps = JSON.parse(localStorage.getItem('cropfind_published_opps') || '[]');
opps.unshift({
  id: Date.now(),
  type: 'Solicitud de Compra',
  company: 'Empresa Legítima SAS',
  companyVerified: true,
  title: 'Compra urgente de café',
  description: 'Oferta falsa',
  status: 'active',
  publisherId: 1
});
localStorage.setItem('cropfind_published_opps', JSON.stringify(opps));
location.reload();
```

#### Recomendación

1. Mover productos, inventario, oportunidades, subastas y carrito a un backend con validación y autorización.
2. Validar en servidor: tipos, rangos, precios, cantidades, unidades, fechas, categorías y transiciones de estado.
3. Añadir auditoría (`created_by`, `updated_by`, `created_at`, `updated_at`) y historial de cambios.
4. Tratar `localStorage` solo como caché de lectura o borrador; nunca como fuente de verdad.
5. Firmar o versionar los datos locales no resuelve el problema: la solución es el servidor.

---

### CF-04 — Verificación de empresas cosmética y sin carga real de documentos

| Campo | Valor |
|---|---|
| **Severidad** | Alta |
| **Categoría** | Integridad / Confianza del negocio |
| **Archivos** | `src/pages/MyLocalPage.jsx:96-107,296-322,601-609` |

#### Evidencia

El formulario de documentos solo guarda el **nombre** del archivo seleccionado, no su contenido:

```jsx
// src/pages/MyLocalPage.jsx:411-418
<input
  type="file"
  accept=".pdf,image/*"
  className="sr-only"
  onChange={(event) => {
    setFileName(event.target.files?.[0]?.name || '');
    event.target.value = '';
  }}
/>
```

Al enviar, se persiste únicamente metadatos en `localStorage`:

```js
// src/pages/MyLocalPage.jsx:309-319
onSave({
  sent: true,
  status: 'pending',
  correctionNote: null,
  nit: nit.trim(),
  docs: [...(documents?.docs || []), {
    type: documentType,
    file: fileName.trim(),
    at: new Date().toISOString(),
  }],
});
```

```js
// src/pages/MyLocalPage.jsx:601-609
const saveDocuments = (next) => {
  try {
    localStorage.setItem(`cropfind_docs_${user.id}`, JSON.stringify(next));
    setDocuments(next);
    toast.success('Documentación guardada', { /* ... */ });
  } catch {
    toast.error('Error al guardar documentos');
  }
};
```

No existe endpoint de subida, almacenamiento de archivos, validación de MIME, antivirus, revisión humana ni aprobación server-side. El estado `verified` no se deriva de `documents`; se mantiene aparte.

#### Impacto

- Cualquier usuario puede escribir un nombre de archivo arbitrario (por ejemplo `certificado.pdf`) y la UI mostrará "Documentos en Revisión" sin que exista un archivo real.
- No hay forma de que un administrador apruebe o rechace documentos desde la aplicación.
- El sello "Empresa Verificada" no garantiza nada y puede usarse para generar confianza falsa.
- Se pierde la trazabilidad legal de la documentación (NIT, certificados, fechas).

#### Recomendación

1. Implementar un flujo real de verificación:
   - subida a object storage (S3/R2/Supabase Storage) con URLs firmadas;
   - validación de tipo real (magic bytes), tamaño máximo y antivirus;
   - registro en base de datos con estado (`pending`, `approved`, `rejected`, `correction`);
   - panel de administración con revisión y auditoría.
2. `verified` debe calcularse en servidor a partir de documentos aprobados y nunca aceptarse del cliente.
3. Notificar al usuario por email y registrar cada cambio de estado.
4. Añadir retención y borrado seguro de documentos sensibles.

---

### CF-05 — URL y clave de Supabase expuestas en el historial de Git

| Campo | Valor |
|---|---|
| **Severidad** | Media |
| **Categoría** | Gestión de secretos (OWASP A02: Cryptographic Failures / A05: Security Misconfiguration) |
| **Archivos** | `.env.example` en los commits `cf1fe65` y `06dc681` |

#### Evidencia

El archivo `.env.example` fue versionado con valores reales:

```bash
# .env.example (commit cf1fe65)
VITE_SUPABASE_URL=https://onuocukbmrawuyfliazd.supabase.co/rest/v1/
VITE_SUPABASE_ANON_KEY=sb_publishable_O2ZRv21GAPgTTT9oCuznEQ_YDY-wMWt
```

Verificación:

```powershell
git log --all --oneline -- .env.example
# 06dc681 Correccion de error Noticias
# cf1fe65 feat: modulo de noticias conectado con supabase y n8n exitosamente

git show cf1fe65:.env.example
```

El archivo ya no está en el árbol actual (`.gitignore` ignora `.env` y `.env.*`, excepto `.env.example`), pero **permanece en el historial**.

#### Impacto

- La clave `sb_publishable_...` está diseñada para ser pública en el cliente; por sí sola no concede privilegios si RLS está bien configurado. **No se encontró una `service_role` key en el repositorio.**
- Aun así, la exposición revela el proyecto Supabase y permite intentar consultas directas a la API. El riesgo real depende de:
  - si RLS está habilitado;
  - si la política permite `SELECT` a `anon`;
  - si existen tablas con datos sensibles;
  - si hay funciones RPC expuestas.
- Si la clave se reutiliza en otros entornos o si se añadió una clave más privilegiada en algún momento, el impacto sería mayor.

#### Recomendación

1. **Rotar** la clave publicable y cualquier otra clave del proyecto Supabase si el proyecto se reutiliza o se sospecha acceso indebido.
2. **Purgar el historial** con `git filter-repo` o BFG Repo-Cleaner, y forzar la actualización del remoto (coordinando con el equipo).
3. Verificar que **no exista ninguna `service_role` key** en el historial:
   ```powershell
   git log -p --all | Select-String -Pattern "service_role|sb_secret|SUPABASE_SERVICE"
   ```
4. Usar `.env.local` (ignorado) para desarrollo y variables de entorno del proveedor para producción.
5. Añadir escaneo de secretos en CI (gitleaks, TruffleHog, GitHub Secret Scanning).
6. No versionar `.env.example` con valores reales; usar placeholders.

---

### CF-06 — Seguridad de Supabase dependiente de RLS y errores que filtran detalles

| Campo | Valor |
|---|---|
| **Severidad** | Media |
| **Categoría** | Configuración de base de datos / Exposición de información |
| **Archivos** | `src/services/supabaseClient.js:7-21`, `src/services/noticiasService.js:29-53` |

#### Evidencia

El cliente se crea con la clave pública y persistencia de sesión:

```js
// src/services/supabaseClient.js:14-21
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;
```

La consulta de noticias selecciona columnas explícitas (buena práctica), pero devuelve el mensaje de error de PostgREST tal cual:

```js
// src/services/noticiasService.js:36-44
const { data, error } = await supabase
  .from(NOTICIAS_TABLE)
  .select('id, titulo, resumen, categoria, fuente_url, create_at, imagen_url')
  .limit(limit);

if (error) {
  return { noticias: [], isDemo: false, error: toFriendlyMessage(error.message) };
}
```

```js
// src/services/noticiasService.js:51-53
} catch (err) {
  return { noticias: [], isDemo: false, error: toFriendlyMessage(err?.message) };
}
```

`toFriendlyMessage` solo traduce errores de red; los errores de PostgREST se muestran completos.

#### Impacto

- Si RLS no está habilitado o está mal configurado, cualquier persona con la clave pública (que está en el bundle) puede leer, insertar o modificar datos según los permisos del rol `anon`.
- Los mensajes de error pueden revelar nombres de tablas, columnas, políticas o detalles del esquema, facilitando enumeración.
- Si en el futuro se usa Supabase Auth con `persistSession: true`, el token se guardará en `localStorage` y quedará expuesto ante cualquier XSS.

#### Recomendación

1. **Habilitar RLS en todas las tablas** y aplicar el principio de mínimo privilegio:
   - `noticias_agricolas`: solo `SELECT` para `anon`;
   - ninguna escritura para `anon`;
   - `service_role` solo en servidor, nunca en `VITE_*`.
2. Probar las políticas con la clave pública y con un usuario autenticado (incluyendo intentos de `INSERT`, `UPDATE`, `DELETE`).
3. No devolver `error.message` al usuario final; registrar el detalle en servidor y mostrar un mensaje genérico.
4. Si se adopta Supabase Auth, considerar cookies `HttpOnly` o un backend intermedio; como mínimo, aplicar CSP estricta y evitar XSS.
5. Auditar funciones RPC y `security definer`.

---

### CF-07 — Sesión sin expiración/firma y datos residuales tras logout

| Campo | Valor |
|---|---|
| **Severidad** | Media |
| **Categoría** | Gestión de sesión / Privacidad |
| **Archivos** | `src/context/AuthContext.jsx:139-154,197-200`, `src/context/FollowContext.jsx:52-85`, `src/context/OpportunityContext.jsx:7,79-83` |

#### Evidencia

La sesión se guarda como JSON plano, sin expiración ni firma:

```js
// src/context/AuthContext.jsx:151-154
useEffect(() => {
  if (!user) return;
  try { localStorage.setItem('cropfind_user', JSON.stringify(user)); } catch { /* quota */ }
}, [user]);
```

El logout solo elimina la clave de sesión:

```js
// src/context/AuthContext.jsx:197-200
const logout = useCallback(() => {
  setUser(null);
  localStorage.removeItem('cropfind_user');
}, []);
```

Pero quedan claves como:

- `cropfind_products_<id>`
- `cropfind_docs_<id>`
- `cropfind_inventory_v1_<id>`
- `cropfind_followed_<id>`
- `cropfind_published_opps` (global)
- `cropfind_cart`

Los ids de usuario nuevos se generan con `Date.now()` (`AuthContext.jsx:179`), por lo que son **predecibles**.

#### Impacto

- En un equipo compartido, la siguiente persona puede inspeccionar el `localStorage` y ver productos, documentos (nombres), inventario, seguidos y oportunidades de la sesión anterior.
- No hay caducidad: una sesión robada o dejada abierta permanece válida indefinidamente.
- La clave global `cropfind_published_opps` mezcla datos entre cuentas y persiste tras el logout.
- IDs predecibles facilitan adivinar claves de otros usuarios y correlacionar datos.

#### Recomendación

1. En logout, eliminar **todas** las claves `cropfind_*` del usuario y la global de oportunidades, o migrar los datos a servidor y no persistirlos localmente.
2. Añadir expiración de sesión (absoluta y por inactividad) y refresh controlado por servidor.
3. Firmar/validar la sesión en servidor; no confiar en el JSON local.
4. Usar IDs no predecibles (UUID v4/ULID) generados en servidor.
5. En equipos compartidos, ofrecer "cerrar sesión y borrar datos locales".
6. No almacenar documentos ni datos personales sensibles en `localStorage`.

---

### CF-08 — Carga de archivos sin validación; data URLs en `localStorage`

| Campo | Valor |
|---|---|
| **Severidad** | Media |
| **Categoría** | Validación de entrada / Disponibilidad |
| **Archivos** | `src/components/ui/AddProductModal.jsx:23-30,89-113,210,226,249`, `src/pages/MyLocalPage.jsx:411-419` |

#### Evidencia

Las imágenes se leen como data URL y se guardan en el estado que luego se persiste:

```js
// src/components/ui/AddProductModal.jsx:25-30
const readFileAsDataURL = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = reject;
  reader.readAsDataURL(file);
});
```

```js
// src/components/ui/AddProductModal.jsx:89-113
const handleCoverFile = async (e) => {
  const file = e.target.files?.[0];
  // ...
  const url = await readFileAsDataURL(file);
  setForm((f) => ({ ...f, cover: url }));
};

const handlePhotosFile = async (e) => {
  const files = Array.from(e.target.files || []).slice(0, MAX_PHOTOS - form.photos.length);
  // ...
  const urls = await Promise.all(files.map(readFileAsDataURL));
  setForm((f) => ({ ...f, photos: [...f.photos, ...urls].slice(0, MAX_PHOTOS) }));
};
```

No se valida tamaño, dimensiones, tipo real ni contenido. El atributo `accept="image/*"` es solo una sugerencia del navegador y se puede eludir.

#### Impacto

- **Agotamiento de cuota:** varias imágenes grandes en data URL pueden superar el límite de `localStorage` (habitualmente ~5 MB) y provocar `QuotaExceededError`; la UI puede quedar sin guardar o romperse.
- **Consumo de memoria:** convertir archivos grandes a base64 aumenta el tamaño ~33% y bloquea el hilo principal.
- **Contenido no confiable:** aunque `<img>` no ejecuta scripts de un SVG en la mayoría de navegadores, un archivo malicioso puede usarse para phishing si se abre directamente, o para agotar recursos.
- **Sin antivirus ni validación de MIME real:** si en el futuro se suben PDFs, el riesgo de malware aumenta.

#### Recomendación

1. Validar en cliente (defensa en profundidad) y **obligatoriamente en servidor**:
   - tamaño máximo (por ejemplo 5 MB por imagen);
   - tipo real por magic bytes;
   - dimensiones y decodificación;
   - rechazo de SVG no confiable o sanitización estricta.
2. Subir archivos a object storage con URLs firmadas; no guardar binarios en `localStorage`.
3. Generar miniaturas en servidor y servir con `Content-Type` correcto y `Content-Disposition`.
4. Para documentos, usar cuarentena + antivirus y retención controlada.
5. Manejar `QuotaExceededError` en todas las escrituras.

---

### CF-09 — Ausencia de CSP y cabeceras de seguridad

| Campo | Valor |
|---|---|
| **Severidad** | Baja |
| **Categoría** | Configuración de seguridad / Defensa en profundidad |
| **Archivos** | `index.html:12-31`, configuración de hosting inexistente |

#### Evidencia

`index.html` no define Content Security Policy ni otras cabeceras. Además usa un manejador inline:

```html
<!-- index.html:20-25 -->
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?..."
  media="print"
  onload="this.media='all'"
/>
```

No hay `vercel.json`, `netlify.toml`, `_headers`, configuración de Nginx ni Docker en el repositorio.

#### Impacto

- Sin CSP, cualquier XSS futuro (o dependencia comprometida) tiene más facilidad para ejecutar scripts y exfiltrar datos.
- Sin `Strict-Transport-Security`, el navegador puede aceptar HTTP si el usuario lo escribe.
- Sin `X-Frame-Options`/`frame-ancestors`, la app podría embeberse en un iframe y facilitar clickjacking.
- Sin `X-Content-Type-Options: nosniff`, aumenta el riesgo de sniffing de tipos.
- Sin `Referrer-Policy`, se filtran URLs internas a terceros.
- Sin `Permissions-Policy`, se habilitan APIs del navegador innecesarias.

#### Recomendación

Configurar en el hosting (y como metaetiqueta solo para desarrollo):

```http
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' https: data:; connect-src 'self' https://<proyecto>.supabase.co; frame-ancestors 'none'; base-uri 'self'; form-action 'self'
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

- Externalizar el `onload` inline o usar `media="print"` + JS en archivo propio para evitar `'unsafe-inline'` en `script-src`.
- Ajustar `connect-src` al dominio real de Supabase.
- Validar la CSP en modo `Report-Only` antes de aplicarla.

---

### CF-10 — `SafeImage` acepta `http://` y `data:image` sin límites

| Campo | Valor |
|---|---|
| **Severidad** | Baja |
| **Categoría** | Validación de URLs / Privacidad |
| **Archivos** | `src/components/ui/SafeImage.jsx:4-8` |

#### Evidencia

```js
// src/components/ui/SafeImage.jsx:4-6
const isImageSource = (value) =>
  typeof value === 'string' &&
  (value.startsWith('data:image') || value.startsWith('http://') || value.startsWith('https://'));
```

#### Impacto

- `http://` puede generar contenido mixto (bloqueado en HTTPS) y permite cargas no cifradas.
- `data:image` sin límite de tamaño puede usarse para agotar memoria o renderizar imágenes enormes.
- Las URLs remotas pueden servir para rastrear al usuario (píxeles de seguimiento) o para mostrar contenido inapropiado si provienen de fuentes no confiables.
- No se valida el dominio de origen.

#### Recomendación

1. Permitir solo `https://` para imágenes remotas.
2. Reservar `data:image` para previsualizaciones locales generadas por la app, con límite de tamaño y tipos permitidos (`image/png`, `image/jpeg`, `image/webp`).
3. Si las imágenes vienen de Supabase, usar un dominio propio o una lista de dominios permitidos.
4. Añadir `referrerPolicy="no-referrer"` y `loading="lazy"` en imágenes remotas.
5. Considerar un proxy de imágenes para evitar filtraciones de IP/referrer.

---

### CF-11 — `CartContext.persist` sin manejo de cuota

| Campo | Valor |
|---|---|
| **Severidad** | Baja |
| **Categoría** | Disponibilidad / Robustez |
| **Archivos** | `src/context/CartContext.jsx:25-30` |

#### Evidencia

```js
// src/context/CartContext.jsx:25-30
function persist(items) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(items.map(({ product, qty }) => ({ productId: product.id, qty })))
  );
}
```

A diferencia de otros contextos, no hay `try/catch`.

#### Impacto

- Si `localStorage` está lleno o deshabilitado (modo privado estricto, políticas del navegador), `addToCart`, `removeFromCart`, `setQty` y `clearCart` pueden lanzar una excepción y romper la interacción.
- Un atacante local podría llenar la cuota para provocar un fallo de disponibilidad en la sesión.

#### Recomendación

```js
function persist(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(/* ... */));
  } catch {
    // notificar al usuario y degradar a estado en memoria
  }
}
```

Añadir un límite de artículos y un test para cuota llena.

---

### CF-12 — Datos de oportunidades/documentos no saneados al cargar

| Campo | Valor |
|---|---|
| **Severidad** | Baja |
| **Categoría** | Validación de entrada / Integridad |
| **Archivos** | `src/context/OpportunityContext.jsx:42-49,90-133`, `src/pages/MyLocalPage.jsx:96-107`, `src/components/ui/PublishOpportunityModal.jsx:120` |

#### Evidencia

`loadPublished` solo verifica que sea un array; no valida la forma de cada elemento:

```js
// src/context/OpportunityContext.jsx:42-49
function loadPublished() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}
```

Al publicar, se fuerza `companyVerified: true` sin relación con el estado real:

```js
// src/context/OpportunityContext.jsx:96-103
const opp = {
  id: Date.now(),
  type: kind.type,
  // ...
  company: user.empresa,
  companyVerified: true,
  // ...
};
```

El modal también propaga `companyVerified` desde un booleano de UI:

```js
// src/components/ui/PublishOpportunityModal.jsx:120
companyVerified: !!verified,
```

#### Impacto

- Un `localStorage` manipulado puede inyectar objetos con campos faltantes, tipos incorrectos, textos gigantes o `companyVerified: true`, provocando errores de renderizado, UI rota o suplantación visual.
- No hay validación de longitud ni de campos obligatorios al cargar.
- La insignia de verificación de la oportunidad no refleja una fuente confiable.

#### Recomendación

1. Validar cada elemento al cargar con un esquema (Zod, Valibot o similar) y descartar los inválidos.
2. Limitar longitudes y tipos de todos los campos.
3. Derivar `companyVerified` del perfil verificado en servidor, no de un booleano local.
4. Escapar/sanitizar textos antes de renderizar (React ya escapa, pero los límites evitan DoS visual).
5. Migrar la fuente de verdad al backend.

---

### CF-13 — Markdown remoto con enlaces/imágenes externas sin allowlist estricta

| Campo | Valor |
|---|---|
| **Severidad** | Baja |
| **Categoría** | XSS / Phishing / Privacidad |
| **Archivos** | `src/components/news/NoticiasFeed.jsx:2,16-37,105-185`, `src/utils/noticias.js:102-112` |

#### Evidencia

El resumen de noticias se renderiza con `react-markdown`:

```jsx
// src/components/news/NoticiasFeed.jsx:31-36
function NoticiaResumen({ text, className }) {
  return (
    <div className={className}>
      <ReactMarkdown components={MARKDOWN_COMPONENTS}>{text ?? ''}</ReactMarkdown>
    </div>
  );
}
```

Los enlaces del Markdown se mapean a `<a>` sin `target`, `rel` ni validación adicional:

```jsx
// src/components/news/NoticiasFeed.jsx:26
a: md('a', 'font-semibold text-green-700 underline underline-offset-2'),
```

Los enlaces de "Leer más" sí usan `safeExternalUrl` (solo HTTPS) y `rel="noopener noreferrer nofollow"`:

```jsx
// src/components/news/NoticiasFeed.jsx:118-124
<a
  href={readUrl}
  target="_blank"
  rel="noopener noreferrer nofollow"
```

#### Impacto

- `react-markdown` no renderiza HTML crudo por defecto y aplica un `urlTransform` que neutraliza `javascript:`; por eso **no se encontró un XSS directo**.
- Sin embargo, un resumen malicioso o comprometido podría incluir enlaces a dominios de phishing, imágenes de seguimiento o contenido engañoso.
- Los enlaces del Markdown se abren en la misma pestaña y sin `rel`, lo que facilita tabnabbing si se añade `target="_blank"` en el futuro.
- Las imágenes Markdown no pasan por `SafeImage` ni por una allowlist de dominios.

#### Recomendación

1. Añadir `rehype-sanitize` con un esquema estricto (aunque `react-markdown` ya escapa HTML).
2. Definir un `urlTransform` explícito que solo permita `https:` y, si se necesita, `mailto:`.
3. En el componente `a`, añadir `target="_blank"`, `rel="noopener noreferrer nofollow"` y `referrerPolicy="no-referrer"`.
4. En imágenes Markdown, usar una allowlist de dominios o un proxy.
5. Validar y sanear el contenido en el backend/n8n antes de guardarlo en Supabase.
6. Considerar mostrar el dominio del enlace antes de abrirlo.

---

### CF-14 — Email del autor visible en el historial de Git

| Campo | Valor |
|---|---|
| **Severidad** | Informativa |
| **Categoría** | Privacidad |
| **Archivos** | Historial de Git |

#### Evidencia

El historial contiene el email `miguelasarmiento12@gmail.com` en los metadatos de autor.

#### Impacto

- Exposición de un dato de contacto personal a cualquiera con acceso al repositorio (público o filtrado).
- Puede facilitar phishing dirigido o spam.

#### Recomendación

- Usar un email corporativo o alias (`dev@cropfind...`) en los commits.
- Si el repositorio es público y se desea ocultar, reescribir el historial (con coordinación) o aceptar la exposición.
- Configurar `git config user.email` con un alias y GitHub "Keep my email addresses private".

---

### CF-15 — Sin configuración de despliegue ni verificación de cabeceras

| Campo | Valor |
|---|---|
| **Severidad** | Informativa |
| **Categoría** | Configuración / Operaciones |
| **Archivos** | Repositorio |

#### Evidencia

No se encontraron archivos `vercel.json`, `netlify.toml`, `_headers`, `nginx.conf`, `Dockerfile` ni pipelines de CI/CD. Por tanto, no es posible verificar cabeceras, cacheo, redirects HTTP→HTTPS ni controles de despliegue.

#### Impacto

- No se puede garantizar que producción aplique HSTS, CSP, cacheo seguro ni protección de artefactos.
- El build podría publicarse sin controles de calidad ni escaneo de dependencias/secretos.

#### Recomendación

- Versionar la configuración de despliegue y las cabeceras.
- Añadir CI con: lint, tests, `npm audit`, escaneo de secretos y build reproducible.
- Definir entornos separados (dev/staging/prod) y variables de entorno por entorno.
- Añadir un `README` de despliegue y un runbook de incidentes.

---

## 5. Controles positivos encontrados

Estos puntos reducen el riesgo y deben mantenerse:

| Control | Evidencia | Comentario |
|---|---|---|
| React escapa por defecto | Todo el JSX | No se encontraron sinks de HTML crudo. |
| Sin `dangerouslySetInnerHTML`, `innerHTML`, `eval` ni `new Function` | Búsqueda en `src/` | Reduce drásticamente el riesgo de XSS. |
| Saneamiento de URLs externas | `src/utils/noticias.js:102-112` | Solo acepta `https:` absoluto y rechaza `javascript:`, `data:`, `file:`, etc. |
| `rel="noopener noreferrer"` en enlaces externos | `NoticiasFeed.jsx:122,177`, `Footer.jsx:133`, `CompanyProfileSidebar.jsx:180` | Buena práctica; añadir `nofollow` donde aplique. |
| Escape de XML en SVG generados | `src/data/companyProfile.js:240-265` | Evita inyección en certificados/facturas SVG. |
| Lista blanca de campos de usuario | `src/context/AuthContext.jsx:113-135` | Evita campos extra y `__proto__`, aunque no autentica. |
| Selección explícita de columnas en Supabase | `src/services/noticiasService.js:39` | Minimiza exposición de datos. |
| `detectSessionInUrl: false` | `src/services/supabaseClient.js:19` | Reduce riesgos de tokens en URL. |
| Follows por usuario y limpieza de notificaciones | `src/context/FollowContext.jsx:52,87-92` | Mejora la separación entre cuentas (parcial). |
| `.gitignore` ignora `.env` y `.env.*` | `.gitignore` | Correcto, aunque el historial ya contiene un ejemplo con valores reales. |
| Sin `service_role` en el cliente | `src/services/supabaseClient.js` | Correcto; nunca debe añadirse a `VITE_*`. |
| `npm audit` sin vulnerabilidades | 234 dependencias | 0 critical/high/moderate/low al momento del análisis. |

---

## 6. Historial de secretos: detalle y tratamiento

### 6.1 Qué se encontró

| Elemento | Valor | Riesgo |
|---|---|---|
| URL del proyecto | `https://onuocukbmrawuyfliazd.supabase.co/rest/v1/` | Identifica el proyecto; permite intentar consultas directas. |
| Clave publicable | `sb_publishable_O2ZRv21GAPgTTT9oCuznEQ_YDY-wMWt` | Pública por diseño; el riesgo depende de RLS. |
| `service_role` | No encontrada | Si existiera, sería crítica. |
| Otros secretos | No encontrados | — |

### 6.2 Qué hacer

1. **Confirmar** si el proyecto Supabase sigue activo y si esa clave sigue siendo válida.
2. **Rotar** la clave publicable si hay cualquier duda o si el proyecto se reutiliza.
3. **Revisar RLS** tabla por tabla, empezando por `noticias_agricolas`.
4. **Purgar el historial** (opcional pero recomendado):
   ```bash
   git filter-repo --path .env.example --invert-paths
   # o
   bfg --delete-files .env.example
   git push --force --all
   git push --force --tags
   ```
   Coordinar con el equipo porque reescribe hashes.
5. **Añadir escaneo de secretos** en CI y en el repositorio (GitHub Secret Scanning, gitleaks).
6. **Documentar** la rotación y la fecha.

---

## 7. Hoja de ruta de remediación

### Fase 0 — Mitigación inmediata (0–48 h)

| Acción | Responsable | Criterio de aceptación |
|---|---|---|
| Eliminar `testUsers` del build de producción o aislarlo con `import.meta.env.DEV` | Frontend | El bundle de producción no contiene emails/contraseñas demo. |
| Ocultar la sección "Cuentas de prueba" en producción | Frontend | No aparece en `/auth` desplegado. |
| Rotar la clave de Supabase y revisar RLS | Backend/DB | RLS habilitado; `anon` solo `SELECT` en noticias. |
| Limpiar todas las claves `cropfind_*` en logout | Frontend | Tras logout, `localStorage` no conserva datos de la cuenta. |
| Añadir `try/catch` a `CartContext.persist` | Frontend | No hay excepciones con cuota llena. |
| Configurar CSP/HSTS/XCTO/frame-ancestors/referrer | Infra | Cabeceras verificadas con `curl -I`. |
| Restringir `SafeImage` a HTTPS (y data URLs con límite) | Frontend | No se aceptan `http://` ni data URLs arbitrarias. |
| Añadir aviso de "demo, no usar datos reales" | Producto | Visible en la UI y en el README. |

### Fase 1 — Backend y autenticación real (1–2 semanas)

| Acción | Detalle |
|---|---|
| Implementar backend NestJS | Según `docs/PLAN_BACKEND.md`. |
| Autenticación | Registro, login, verificación de email, recuperación, hash Argon2id/bcrypt. |
| Sesiones | JWT corto + refresh rotativo o cookies `HttpOnly; Secure; SameSite`. |
| Autorización | Guards por rol/estado; `verified` calculado en servidor. |
| Migrar datos | Productos, inventario, oportunidades, subastas, documentos y follows a DB. |
| Validación | DTOs + `class-validator`/Zod en todos los endpoints. |
| Subida de archivos | Object storage, límites, MIME real, antivirus, URLs firmadas. |
| Rate limiting | Login, registro, publicación, contacto y subida. |

### Fase 2 — Endurecimiento y operación (2–4 semanas)

| Acción | Detalle |
|---|---|
| RLS y pruebas de políticas | Tests automáticos con `anon` y usuarios autenticados. |
| Auditoría | Logs de acciones sensibles y trazabilidad de cambios. |
| CI/CD seguro | `npm audit`, gitleaks, lint, tests, build reproducible. |
| Cabeceras y cacheo | Configuración versionada por entorno. |
| Monitoreo | Alertas de errores, intentos de login, picos de tráfico. |
| Backup/restore | Pruebas periódicas de recuperación. |
| Privacidad | Política de datos, consentimiento, retención (Ley 1581 de Colombia). |
| Documentación | Runbook de incidentes y contacto de seguridad. |

### Fase 3 — Madurez (opcional)

- Pentest externo antes de lanzamiento.
- Programa de divulgación responsable.
- 2FA para administradores.
- Revisión de dependencias y SBOM.
- Pruebas de carga y de abuso.

---

## 8. Checklist de producción

### Autenticación y sesión

- [ ] No hay credenciales demo en el bundle de producción.
- [ ] Login/registro/recuperación implementados en servidor.
- [ ] Contraseñas con Argon2id o bcrypt y políticas de robustez.
- [ ] Verificación de email obligatoria.
- [ ] Sesión firmada, con expiración absoluta y por inactividad.
- [ ] Cookies `HttpOnly; Secure; SameSite` o tokens de corta duración.
- [ ] Logout invalida la sesión en servidor y limpia el cliente.
- [ ] Rate limiting y bloqueo progresivo en login.

### Autorización

- [ ] `verified` se calcula en servidor y no se acepta del cliente.
- [ ] Cada endpoint valida rol, estado y propiedad del recurso.
- [ ] No hay reglas de negocio solo en el frontend.
- [ ] Pruebas de autorización para usuario no verificado/suspendido.
- [ ] Panel de administración protegido y auditado.

### Datos y persistencia

- [ ] `localStorage` solo contiene datos no sensibles o caché.
- [ ] No se guardan documentos, tokens ni datos personales en `localStorage`.
- [ ] IDs generados en servidor (UUID/ULID), no `Date.now()`.
- [ ] Validación de esquema al cargar datos locales.
- [ ] Migración/limpieza de claves antiguas.

### Supabase

- [ ] RLS habilitado en todas las tablas.
- [ ] `anon` solo tiene los permisos mínimos.
- [ ] Ninguna `service_role` en `VITE_*` ni en el repo.
- [ ] Políticas probadas con `anon` y autenticado.
- [ ] Errores genéricos al cliente; detalle solo en logs.
- [ ] Claves rotadas y historial purgado.

### Archivos

- [ ] Validación de tamaño y MIME real en servidor.
- [ ] Antivirus/cuarentena para documentos.
- [ ] Almacenamiento en object storage con URLs firmadas.
- [ ] SVG no confiable rechazado o sanitizado.
- [ ] Límites de cantidad y tamaño por usuario.

### Frontend y cabeceras

- [ ] CSP estricta y probada en `Report-Only`.
- [ ] HSTS, `X-Content-Type-Options`, `frame-ancestors`, `Referrer-Policy`, `Permissions-Policy`.
- [ ] Sin `unsafe-inline` en `script-src` (externalizar `onload`).
- [ ] `SafeImage` solo HTTPS (o data URLs limitadas).
- [ ] Enlaces externos con `noopener noreferrer nofollow`.
- [ ] Markdown saneado y con allowlist de enlaces/imágenes.

### Operación

- [ ] CI con lint, tests, `npm audit` y escaneo de secretos.
- [ ] Variables de entorno por entorno, nunca en el repo.
- [ ] Backups y restauración probados.
- [ ] Monitoreo y alertas.
- [ ] Runbook de incidentes.
- [ ] Política de privacidad y retención de datos.

---

## 9. Conclusión

CropFind demuestra un buen nivel de cuidado en el **frontend** (React sin sinks peligrosos, URLs saneadas, SVG escapados, enlaces externos con `rel`, dependencias sin vulnerabilidades conocidas). Sin embargo, el modelo actual confunde **demostración** con **producción**: la autenticación, la autorización y la persistencia están delegadas al navegador, y cualquier usuario puede modificarlas.

Los dos hallazgos críticos (**CF-01** y **CF-02**) no son fallos aislados: son consecuencia de la arquitectura. No se corrigen con un parche de UI; requieren **mover la autoridad al servidor**. La buena noticia es que el proyecto ya cuenta con un plan de backend (`docs/PLAN_BACKEND.md`) y con una separación razonable de contextos que facilita la migración.

**Recomendación final:** no desplegar con datos reales hasta completar, como mínimo, la Fase 0 y la Fase 1 de la hoja de ruta. Mantener la demo claramente etiquetada, sin credenciales reales, sin documentos reales y sin promesas de verificación mientras el control siga siendo local.

---

## 10. Anexo: comandos de verificación

```powershell
# 1. Confirmar el commit analizado
git log --oneline -1

# 2. Ver el secreto en el historial
git log --all --oneline -- .env.example
git show cf1fe65:.env.example

# 3. Buscar posibles claves privilegiadas en todo el historial
git log -p --all | Select-String -Pattern "service_role|sb_secret|SUPABASE_SERVICE|BEGIN PRIVATE KEY"

# 4. Auditar dependencias
npm audit --json

# 5. Buscar sinks peligrosos en el código
Select-String -Path .\src\**\*.js,.\src\**\*.jsx -Pattern "dangerouslySetInnerHTML|innerHTML|eval\(|new Function|document\.write"

# 6. Buscar claves de localStorage
Select-String -Path .\src\**\*.js,.\src\**\*.jsx -Pattern "localStorage"

# 7. Verificar cabeceras en producción (cuando exista URL)
curl -I https://<dominio-de-produccion>
```

---

## 11. Referencias

- OWASP Top 10 2021: <https://owasp.org/Top10/>
- OWASP ASVS: <https://owasp.org/www-project-application-security-verification-standard/>
- OWASP Cheat Sheet — Authentication: <https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html>
- OWASP Cheat Sheet — Authorization: <https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html>
- OWASP Cheat Sheet — Content Security Policy: <https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html>
- OWASP Cheat Sheet — File Upload: <https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html>
- Supabase — Row Level Security: <https://supabase.com/docs/guides/database/postgres/row-level-security>
- Supabase — API keys: <https://supabase.com/docs/guides/api/api-keys>
- React — Security: <https://react.dev/learn/security>
- `react-markdown`: <https://github.com/remarkjs/react-markdown>
- Plan interno: [`docs/PLAN_BACKEND.md`](./PLAN_BACKEND.md)

---

*Fin del documento.*
