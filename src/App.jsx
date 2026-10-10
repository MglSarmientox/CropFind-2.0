import { Suspense, lazy } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import Header from './components/layout/Header';
import AuthModal from './components/auth/AuthModal';

const HomePage = lazy(() => import('./pages/HomePage'));
const MarketplacePage = lazy(() => import('./pages/MarketplacePage'));
const MyLocalPage = lazy(() => import('./pages/MyLocalPage'));
const StorePage = lazy(() => import('./pages/StorePage'));
const OpportunitiesPage = lazy(() => import('./pages/OpportunitiesPage'));
const FollowingPage = lazy(() => import('./pages/FollowingPage'));
const NewsPage = lazy(() => import('./pages/NewsPage'));
const StoreManagementPage = lazy(() => import('./pages/StoreManagementPage'));

function App() {
  const navigate = useNavigate();

  const handleAuthenticated = (_user, isNew) => {
    if (isNew) navigate('/mi-local');
  };

  return (
    <div className='flex flex-col min-h-screen'>
      <Header />
      <div className='flex-1'>
        <Suspense fallback={<div className='min-h-screen flex items-center justify-center'><div className='animate-pulse text-stone-500'>Cargando...</div></div>}>
          <Routes>
            <Route path='/' element={<HomePage />} />
            <Route path='/empresas' element={<MarketplacePage />} />
            <Route path='/empresas/:slug' element={<StorePage />} />
            <Route path='/oportunidades' element={<OpportunitiesPage />} />
            <Route path='/noticias' element={<NewsPage />} />
            <Route path='/siguiendo' element={<FollowingPage />} />
            <Route path='/mi-local' element={<MyLocalPage />} />
            <Route path='/mi-local/tienda' element={<StoreManagementPage />} />
            <Route path='/empresa/:slug' element={<StorePage />} />
          </Routes>
        </Suspense>
      </div>
      <AuthModal onAuthenticated={handleAuthenticated} />
      <Toaster position='bottom-right' richColors closeButton />
    </div>
  );
}

export default App;
