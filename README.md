<div align="center">

# 🌱 CropFind

### El centro comercial digital de la agroindustria colombiana 🇨🇴

CropFind conecta empresas del sector agro para que **muestren su trabajo**, **ofrezcan sus
productos**, **descubran proveedores** y **cierren relaciones comerciales B2B**.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-opcional-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com)

</div>

---

## 📑 Índice

- [✨ Características](#-características)
- [🧰 Stack](#-stack)
- [📦 Requisitos](#-requisitos)
- [🚀 Puesta en marcha](#-puesta-en-marcha)
- [🗂️ Estructura del proyecto](#️-estructura-del-proyecto)
- [🧭 Rutas](#-rutas)
- [🏗️ Arquitectura](#️-arquitectura)
- [📜 Licencia](#-licencia)

---

## ✨ Características

| Módulo | Ruta | Descripción |
| ------ | ---- | ----------- |
| 🏠 **Inicio** | `/` | Hero, ticker de precios, explorador de sectores, prueba social, carrusel de cosecha del mes, calculadora logística y novedades. |
| 🛒 **Mercado** | `/empresas` | Catálogo de productos con búsqueda global, filtros por sector, tema oscuro, carrito flotante y ficha detallada. |
| 🏪 **Locales** | `/empresa/:slug` | Perfil público de cada empresa: catálogo, información, certificaciones, reconocimientos y contacto. |
| 🤝 **Oportunidades** | `/oportunidades` | Pestañas **Cosechas** y **Subastas**: publicación de solicitudes/ofertas y pujas demo en lotes de cosecha futura. |
| 🏬 **Mi Local** | `/mi-local` | Panel de la empresa autenticada: perfil, configuración, documentación y gestión de tienda. |
| 📦 **Inventario y agente** | `/mi-local/inventario` | Stock por producto, alertas de umbral, reposición guiada con **AgroStock AI** y WhatsApp demo. Ver [documentación](docs/INVENTARIO_AGENTE_IA_DEMO.md). |
| 📰 **Noticias** | `/noticias` | Contenido agro con servicio de datos opcional (Supabase). |
| ⭐ **Siguiendo** | `/siguiendo` | Empresas seguidas y notificaciones internas. |

---

## 🧰 Stack

| Área | Tecnología |
| ---- | ---------- |
| ⚛️ **UI** | React 19 |
| ⚡ **Build** | Vite 8 (`@vitejs/plugin-react`) |
| 🧭 **Ruteo** | React Router 7 |
| 🎨 **Estilos** | Tailwind CSS 4 · CSS-first, sin `tailwind.config` |
| 🎞️ **Animación** | `motion` (`motion/react`) |
| 🖼️ **Iconos** | `lucide-react` |
| 🔔 **Notificaciones** | `sonner` |
| 🗄️ **Backend** | Supabase (cliente opcional) |
| 🧹 **Lint** | oxlint |

---

## 📦 Requisitos

- 🟢 **Node.js** 20+ (recomendado 22)
- 📥 **npm**

---

## 🚀 Puesta en marcha

**1️⃣ Instala las dependencias**

```bash
npm install
```

**2️⃣ Configura el entorno** _(opcional)_

Crea un `.env.local` en la raíz. Sin este archivo, la app funciona en **modo demo** con
datos de ejemplo y Supabase queda deshabilitado.

```dotenv
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key
VITE_USERWAY_ACCOUNT=tu-id-de-cuenta-userway
```

Para activar el botón de accesibilidad de UserWay, configura `VITE_USERWAY_ACCOUNT` con el
identificador `data-account` de tu widget, tanto en `.env.local` como en las variables de entorno
de Vercel para los entornos que quieras publicar. Si se deja vacío, el widget no se carga.

**3️⃣ Levanta el entorno de desarrollo**

```bash
npm run dev
```

### 🧾 Scripts disponibles

| Comando | Descripción |
| ------- | ----------- |
| `npm run dev` | 🟢 Servidor de desarrollo en `http://127.0.0.1:5173` |
| `npm run build` | 🏗️ Build de producción en `dist/` |
| `npm run preview` | 👀 Sirve localmente el build de producción |
| `npm run lint` | 🧹 Analiza el código con oxlint |

---

## 🗂️ Estructura del proyecto

```text
src/
├── components/
│   ├── auctions/    🧾 Tarjetas y modal de subasta
│   ├── auth/        🔐 Modal de login y registro (usuarios demo)
│   ├── cart/        🛒 Carrito flotante
│   ├── home/        🏠 Secciones de la portada
│   ├── inventory/   📦 Agente, movimientos y WhatsApp demo
│   ├── layout/      🧱 Header flotante, hero de página, footer
│   ├── market/      🛍️ Secciones y tarjetas del mercado
│   ├── news/        📰 Tarjetas de noticias
│   ├── search/      🔍 Buscador global
│   └── ui/          🧩 Modales y piezas reutilizables
├── context/         🧠 Estado global (Auth, Cart, Follow, Inventory, Opportunity, Application)
├── data/            📚 Datos de ejemplo (mock) y catálogos
├── hooks/           🪝 Hooks propios (carrusel, noticias, timeouts)
├── pages/           📄 Vistas asociadas a cada ruta
├── services/        🔌 Cliente de Supabase y servicios de datos
├── types/           🏷️ Definiciones de tipos (JSDoc)
└── utils/           🧮 Utilidades (subastas, ranking, reconocimientos)
```

---

## 🧭 Rutas

| Ruta | Página |
| ---- | ------ |
| `/` | 🏠 Inicio |
| `/empresas` | 🛒 Mercado |
| `/empresa/:slug` | 🏪 Local de empresa |
| `/oportunidades` | 🤝 Oportunidades |
| `/noticias` | 📰 Noticias |
| `/siguiendo` | ⭐ Empresas seguidas |
| `/mi-local` | 🏬 Panel de la empresa |
| `/mi-local/tienda` | 🧾 Gestión de tienda |
| `/mi-local/inventario` | 📦 Inventario y agente AgroStock AI |

> 💤 Las páginas se cargan de forma diferida con `React.lazy` + `Suspense`.

---

## 🏗️ Arquitectura

- 🧠 **Estado global con Context API** — `AuthProvider` (sesión y datos de empresa),
  `CartProvider` (carrito), `FollowProvider` (empresas seguidas y notificaciones),
  `InventoryProvider` (stock, alertas y agente) y `OpportunityProvider`
  (oportunidades publicadas). El estado persistente se guarda en `localStorage`.
- 📦 **Inventario** — Cada empresa tiene su propio stock en
  `cropfind_inventory_v1_<userId>`. El agente **AgroStock AI** es determinista,
  sin LLM ni API keys, y el WhatsApp funciona como demo mediante `wa.me`. Ver
  `docs/INVENTARIO_AGENTE_IA_DEMO.md`.
- 📚 **Datos** — La app funciona con datos de ejemplo en `src/data/mockData.js`. El
  catálogo de noticias puede alimentarse desde Supabase vía
  `src/services/noticiasService.js`; sin configuración, usa el dataset local.
- 🎨 **Estilos** — Tailwind CSS 4 configurado en `src/index.css` (`@theme`,
  `@custom-variant`). La paleta de marca vive en variables CSS (`--color-agro-*`,
  `--color-earth-*`). El tema oscuro del Mercado se activa con la clase `.mercado-dark`.
- 🧱 **Header flotante** — La altura de la cabecera se expone en `--header-h` para que
  cada página reserve su espacio (`pt-[calc(var(--header-h)_+_1rem)]`).
- ♿ **Accesibilidad** — Modales con bloqueo de scroll y cierre con `Escape`, timers con
  limpieza vía `useTimeout`, y etiquetas `aria-*` en controles interactivos.

---

## 📜 Licencia

🔒 Proyecto privado. Todos los derechos reservados.

<div align="center">

Hecho con 💚 para el campo colombiano 🚜

</div>
