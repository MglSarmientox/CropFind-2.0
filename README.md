🌾 CropFind
El centro comercial digital de la agroindustria colombiana. 🇨🇴✨

CropFind conecta empresas del sector agro para que muestren su trabajo, ofrezcan sus productos, descubran nuevos proveedores y cierren relaciones comerciales B2B. Cada empresa cuenta con su propio "local" dentro de la plataforma, respaldado por un espacio de comercio compartido para descubrir productos, empresas, publicaciones en pre-cosecha y subastas en tiempo real.

⚡ Características Principales
• 🏠 Inicio (Home): Hero interactivo en carrusel, ticker de precios del mercado agrícola en vivo, explorador rápido de sectores, prueba social, carrusel de cosecha del mes y calculadora logística.

• 🛒 Mercado (/empresas): Catálogo unificado de productos con búsqueda global, filtros por sector agropecuario, tema oscuro, carrito flotante y ficha de producto detallada con opción de contacto directo.

• 🏪 Locales de Empresa (/empresa/:slug): Perfil público institucional con catálogo, información operativa, certificaciones (ICA, BPA, Orgánico), reconocimientos y canales directos de negociación.

• 🎯 Oportunidades (/oportunidades): Tablero dinámico B2B con pestañas para Cosechas Futuras (Pre-Cosecha) y Subastas en Vivo, con publicación de solicitudes/ofertas, gestión de intenciones de compra y pujas en tiempo real.

• 💼 Mi Local (/mi-local): Panel privado de la empresa autenticada con gestión de perfil, configuración de envíos y cobertura, documentación de verificación y administración del catálogo/tienda.

• 📰 Noticias (/noticias): Feed de noticias del sector agroindustrial procesadas e integradas mediante automatizaciones (n8n + Supabase) o dataset local.

• 🔔 Siguiendo (/siguiendo): Módulo de seguimiento de empresas aliadas y notificaciones internas.

🛠️ Tech Stack
UI Framework: React 19 ⚛️

Build Tool: Vite 8 (@vitejs/plugin-react) ⚡

Ruteo: React Router 7 🧭

Estilos: Tailwind CSS 4 (variables CSS de marca) 🎨

Animación: motion (motion/react) 🎬

Iconografía: lucide-react 🔣

Notificaciones: sonner 🔔

Backend / BaaS: Supabase (PostgreSQL, Realtime & Auth opcional) ⚡

Linter: oxlint 🔍

📋 Requisitos Previos
🟢 Node.js: 20+ (Recomendado Node.js 22)

📦 Gestor de paquetes: npm (v10+)

🏁 Puesta en Marcha
Clonar el repositorio e instalar dependencias:

git clone https://github.com/tu-usuario/cropfind.git
cd cropfind
npm install

Configuración de Variables de Entorno (Opcional - .env.local):

VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key-aqui

Iniciar Servidor de Desarrollo:

npm run dev

Accede a la aplicación desde tu navegador en http://localhost:5173 🚀

📜 Scripts Disponibles
• npm run dev: Inicia el servidor de desarrollo en http://127.0.0.1:5173 💻
• npm run build: Compila y genera el build optimizado para producción en dist/ 📦
• npm run preview: Sirve localmente la compilación de producción para pruebas 🔍
• npm run lint: Ejecuta el análisis estático de código mediante oxlint 🧹

📁 Estructura del Proyecto
src/
├── components/
│   ├── auctions/    # Tarjetas, temporizadores y modales de subasta 🔨
│   ├── auth/        # Modal de inicio de sesión y registro (usuarios demo) 🔐
│   ├── cart/        # Carrito flotante de cotización/compra 🛒
│   ├── home/        # Secciones y componentes de la portada 🏠
│   ├── layout/      # Header flotante, hero de página, footer 📐
│   ├── market/      # Componentes del catálogo y tarjetas de productos 🏷️
│   ├── news/        # Tarjetas y componentes del feed de noticias 📰
│   ├── search/      # Buscador global con filtros 🔍
│   └── ui/          # Modales, botones y piezas de UI reutilizables 🎨
├── context/         # Estado global (Auth, Cart, Follow, Opportunity, Application) 🧠
├── data/            # Datasets de prueba (mockData) y catálogos locales 📊
├── hooks/           # Custom hooks (carrusel, noticias, timeouts) 🪝
├── pages/           # Vistas asociadas a cada ruta 🌐
├── services/        # Cliente de Supabase y servicios de consulta ⚡
├── types/           # Definiciones de tipos y documentación JSDoc 📝
└── utils/           # Utilidades (cálculos de subastas, ranking, badges) 🛠️

🗺️ Mapa de Rutas
• / -> Inicio (Portada) 🏠
• /empresas -> Mercado Agropecuario 🛒
• /empresa/:slug -> Perfil del Local / Empresa 🏪
• /oportunidades -> Tablero de Pre-Cosecha y Subastas 🎯
• /noticias -> Feed de Noticias e Información Agro 📰
• /siguiendo -> Directorio de Empresas Seguidas 👥
• /mi-local -> Panel de Control de la Empresa 💼
• /mi-local/tienda -> Gestión de Catálogo e Inventario 📦

🏗️ Consideraciones de Arquitectura
• 🧠 Estado Global: Gestionado mediante Context API (AuthProvider, CartProvider, FollowProvider, OpportunityProvider, ApplicationProvider) con persistencia automática en localStorage.

• 🔀 Estrategia de Datos: Arquitectura híbrida. La aplicación opera sin conexión a backend mediante mock dataset en src/data/mockData.js, permitiendo conectar Supabase dinámicamente mediante variables de entorno para servicios como noticias o autenticación.

• 🎨 Estilos de Marca: Configurado sobre Tailwind CSS 4 (src/index.css). La paleta de colores de la identidad vive en variables CSS (--color-agro-, --color-earth-), permitiendo cambios dinámicos de tema.

• 📏 Layout Adaptativo: La cabecera expone su altura dinámica en la variable --header-h, permitiendo que las vistas calculen de forma exacta el padding superior evitando solapamientos.

🔒 Licencia
Proyecto privado. Todos los derechos reservados.
