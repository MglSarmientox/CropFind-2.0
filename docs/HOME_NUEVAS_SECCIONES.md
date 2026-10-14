# Nuevas secciones del Home

Resumen de lo que se añadió al inicio de la plataforma y qué hace cada pieza.
Todas las secciones nuevas viven en `src/components/home/` y se montan en
`src/pages/HomePage.jsx`.

## Orden final del Home

| # | Sección | Archivo |
|---|---------|---------|
| 1 | Hero | `HeroSection.jsx` (existente) |
| 2 | Cinta de precios | `PriceTicker.jsx` (existente) |
| 3 | **Explorador rápido** | `QuickDiscover.jsx` (nuevo) |
| 4 | Carrusel de sectores | `AgroImageCarousel.jsx` (existente) |
| 5 | Carrusel de empresas | `CompanyLogoCarousel.jsx` (existente) |
| 6 | **Prueba social** | `SocialProof.jsx` (nuevo) |
| 7 | **Cosecha del mes** | `SeasonBanner.jsx` (nuevo) |
| 8 | Radar de cosechas | `AgroHarvestCalendarSection` (existente, en HomePage) |
| 9 | Calculadora de fletes | `LogisticsCalculatorSection` (existente) |
| 10 | Últimas novedades | `CropFindUpdatesSection` (existente) |
| 11 | **CTA de cierre** | `CtaBanner.jsx` (nuevo) |
| 12 | Footer | `Footer.jsx` (existente) |

---

## 1. Explorador rápido — `QuickDiscover.jsx`

**Qué es:** el punto de entrada de descubrimiento, justo debajo de la cinta de
precios. Queda pegado a los dos carruseles para que, tras buscar, el siguiente
golpe visual sea el catálogo por sectores y empresas.

**Qué muestra/hace:**
- Campo de búsqueda: al enviar lleva a `/empresas?search=<término>`.
- Chips de **búsquedas populares** (café especial, cacao fino, aguacate Hass…):
  lanzan la misma búsqueda con un clic.
- Grilla de **sectores** (Café, Cacao, Frutas, Hortalizas, Lácteos, Insumos,
  Maquinaria): cada tarjeta lleva a `/empresas?sector=<sector>`.

**Notas técnicas:** usa `categories` de `data/mockData`; los valores de `sector`
coinciden exactamente con los que filtra `MarketplacePage.jsx`, y el parámetro de
texto es `search` (no `q`). No hay lógica de estado más allá del término escrito.

---

## 2. Prueba social — `SocialProof.jsx`

**Qué es:** banda de credibilidad con cifras y certificaciones, ubicada después
de los carruseles.

**Qué muestra/hace:**
- Cuatro métricas tomadas de `stats` en `data/mockData` (empresas, departamentos,
  productos, negociaciones) para no duplicar números.
- Testimonio corto de una empresa.
- Fila de **certificaciones** (Global G.A.P., Rainforest Alliance, Fair Trade,
  USDA Organic, BPA, ICA, Invima, ISO 22000) como sellos de confianza.

**Notas técnicas:** las cifras se formatean con `Intl.NumberFormat('es-CO')`; al
actualizar `stats` la sección se actualiza sola.

---

## 3. Cosecha del mes — `SeasonBanner.jsx`

**Qué es:** banner destacado del producto protagonista del mes (hoy: **Café
Especial**, cosecha octubre–enero).

**Qué muestra/hace:**
- Badge "Cosecha del mes · Octubre", nombre del producto, ventana de cosecha,
  volumen y regiones.
- CTA "Ver lotes de café" → `/empresas?sector=Café`.
- Nota de la siguiente ventana (Cacao Criollo, nov–feb).

**Notas técnicas:** el objeto `SEASON` duplica hoy el contenido de
`HARVEST_SEASONS` (en HomePage). Cuando ese calendario se conecte a datos reales,
este banner debe leer de la misma fuente. La imagen usa `SafeImage` con
`fallbackSrc`, así que si la principal falla cae a una de respaldo.

---

## 4. CTA de cierre — `CtaBanner.jsx` (la pieza clave)

**Qué es:** el bloque de conversión al final del home. Es el último empujón para
que el visitante haga algo antes de irse, y por eso se adapta a quién lo está
viendo. Antes esta sección existía en `HomePage.jsx` pero devolvía `null`
(no se mostraba nada); ahora es una sección real.

**Cómo funciona (dos caras):**

- **Visitante sin sesión:**
  - Titular: "Todo el agro colombiano, en una sola plataforma".
  - Botón principal **"Crear cuenta gratis"** → abre el modal de registro
    (`openAuth('register')`).
  - Botón secundario "Explorar el mercado primero" → `/empresas`.
  - Enlace "¿Ya tienes cuenta? Inicia sesión" → `openAuth('login')`.
- **Usuario con sesión:**
  - Titular personalizado: "Tu próximo acuerdo empieza hoy" (usa `user.empresa`).
  - Botón principal **"Publicar un lote"** → `/mi-local/tienda`.
  - Botón secundario "Administrar mi tienda" → `/mi-local`.

**Por qué está hecho así:**
- Cierra el embudo: el home presenta, explica y al final pide la acción.
- No manda al mismo sitio a todos: el visitante convierte en registro, el usuario
  con sesión convierte en uso (publicar/administrar), que es lo que retiene.
- Refuerza con beneficios concretos (registro en 2 minutos, empresas verificadas,
  logística integrada) en vez de un "regístrate" vacío.

**Notas técnicas:** usa `useAuth()` (`user`, `openAuth`); el contenido de
beneficios cambia con `GUEST_BENEFITS` / `USER_BENEFITS`. Si mañana quieres
medir conversión, este es el punto natural para instrumentar analítica.

---

## Secciones retiradas

- **Lotes destacados del día** (`FeaturedLots.jsx`): se eliminó del home. La
  vitrina de lotes se moverá al área de Oportunidades como **lotes de subasta de
  cosechas futuras** (ver propuesta aparte).
- **Accesos rápidos de sesión** (`LoggedInAccess.jsx`): se eliminó el saludo
  "Hola, {empresa}" y sus tarjetas de acceso rápido.
- El soporte de `?tab=` en `MyLocalPage.jsx` se conserva: sirve para enlazar
  directamente a pestañas como Cotizaciones B2B.

---

## Verificación

`npm run lint` y `npm run build` pasan sin errores nuevos. Los warnings que
aparecen son preexistentes en otros archivos (contextos, hooks, páginas).