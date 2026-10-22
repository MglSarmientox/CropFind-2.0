import { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, Outlet, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import Header from './components/layout/Header';
import ErrorBoundary from './components/ui/ErrorBoundary';
import { useAuth } from './context/AuthContext';

const HomePage = lazy(() => import('./pages/HomePage'));
const GuestHomePage = lazy(() => import('./pages/GuestHomePage'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const MarketplacePage = lazy(() => import('./pages/MarketplacePage'));
const MyLocalPage = lazy(() => import('./pages/MyLocalPage'));
const StorePage = lazy(() => import('./pages/StorePage'));
const OpportunitiesPage = lazy(() => import('./pages/OpportunitiesPage'));
const FollowingPage = lazy(() => import('./pages/FollowingPage'));
const NewsPage = lazy(() => import('./pages/NewsPage'));
const StoreManagementPage = lazy(() => import('./pages/StoreManagementPage'));
const InventoryPage = lazy(() => import('./pages/InventoryPage'));

// Precarga diferida ("en reposo") de las rutas: cuando el usuario cambia de
// pestaña, el módulo ya está en caché y el cambio es instantáneo en vez de
// esperar a descargar y parsear el chunk (lo que en móvil se siente como cuelgue).
const ROUTE_PREFETCH = [
  () => import('./pages/HomePage'),
  () => import('./pages/GuestHomePage'),
  () => import('./pages/AuthPage'),
  () => import('./pages/MarketplacePage'),
  () => import('./pages/OpportunitiesPage'),
  () => import('./pages/FollowingPage'),
  () => import('./pages/NewsPage'),
  () => import('./pages/MyLocalPage'),
  () => import('./pages/StorePage'),
  () => import('./pages/InventoryPage'),
];

function App() {
  const { user } = useAuth();

  useEffect(() => {
    let cancelled = false;
    let handle = null;
    const isIdle = typeof window !== 'undefined' && 'requestIdleCallback' in window;
    const schedule = (cb) => (isIdle ? window.requestIdleCallback(cb, { timeout: 2500 }) : setTimeout(cb, 900));
    const cancel = (h) => {
      if (h === null) return;
      if (isIdle) window.cancelIdleCallback(h);
      else clearTimeout(h);
    };
    const run = (i = 0) => {
      if (cancelled || i >= ROUTE_PREFETCH.length) return;
      ROUTE_PREFETCH[i]().catch(() => {}).finally(() => {
        if (cancelled) return;
        handle = schedule(() => run(i + 1));
      });
    };
    handle = schedule(() => run(0));
    return () => {
      cancelled = true;
      cancel(handle);
    };
  }, []);

  return (
    <>
      <Suspense fallback={<div className='min-h-screen flex items-center justify-center bg-green-950'><div className='animate-pulse text-stone-400'>Cargando...</div></div>}>
        <RouteErrorBoundary>
          <Routes>
            {/* Pantalla de acceso a página completa, sin el header del sitio */}
            <Route path='/auth' element={<AuthPage />} />

            {/* Resto del sitio, bajo el layout con header */}
            <Route element={<SiteLayout />}>
              <Route path='/' element={user ? <HomePage /> : <GuestHomePage />} />
              <Route path='/empresas' element={<MarketplacePage />} />
              <Route path='/empresas/:slug' element={<StorePage />} />
              <Route path='/oportunidades' element={<OpportunitiesPage />} />
              <Route path='/noticias' element={<NewsPage />} />
              <Route path='/siguiendo' element={<FollowingPage />} />
              <Route path='/mi-local' element={<MyLocalPage />} />
              <Route path='/mi-local/tienda' element={<StoreManagementPage />} />
              <Route path='/mi-local/inventario' element={<InventoryPage />} />
              <Route path='/empresa/:slug' element={<StorePage />} />
            </Route>
          </Routes>
        </RouteErrorBoundary>
      </Suspense>
      <Toaster position='bottom-right' richColors closeButton />
    </>
  );
}

// Layout del sitio: header fijo arriba y las páginas con lazy + Suspense.
function SiteLayout() {
  return (
    <div className='flex flex-col min-h-screen'>
      <Header />
      <div className='flex-1'>
        <Outlet />
      </div>
    </div>
  );
}

// Barrera de errores ligada a la ruta actual: si una página falla, el aviso se
// limpia solo al navegar a otra sección.
function RouteErrorBoundary({ children }) {
  const location = useLocation();
  return <ErrorBoundary resetKey={location.pathname}>{children}</ErrorBoundary>;
}

export default App;
