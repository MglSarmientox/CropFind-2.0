import { useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Toaster } from 'sonner';
import Header from './components/layout/Header';
import HomePage from './pages/HomePage';
import MarketplacePage from './pages/MarketplacePage';
import StorePage from './pages/StorePage';
import StoreView from './pages/StoreView';
import OpportunitiesPage from './pages/OpportunitiesPage';
import FollowingPage from './pages/FollowingPage';
import NewsPage from './pages/NewsPage';
import StoreManagementPage from './pages/StoreManagementPage';
import AuthModal from './components/auth/AuthModal';
import WelcomeSplash from './components/auth/WelcomeSplash';

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [welcome, setWelcome] = useState(null);

  const isStoreView = location.pathname.startsWith('/empresas/') && location.pathname !== '/empresas';

  const handleAuthenticated = (u, isNew) => {
    setWelcome({ user: u, isNew });
  };

  const handleWelcomeContinue = () => {
    setWelcome(null);
    if (welcome?.isNew) navigate('/mi-local');
  };

  return (
    <div className="flex flex-col min-h-screen">
      {!isStoreView && <Header />}
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/empresas" element={<MarketplacePage />} />
          <Route path="/empresas/:slug" element={<StoreView />} />
          <Route path="/oportunidades" element={<OpportunitiesPage />} />
          <Route path="/noticias" element={<NewsPage />} />
          <Route path="/siguiendo" element={<FollowingPage />} />
          <Route path="/mi-local" element={<StorePage />} />
          <Route path="/mi-local/tienda" element={<StoreManagementPage />} />
          <Route path="/empresa/:slug" element={<StorePage />} />
        </Routes>
      </div>
      <AuthModal onAuthenticated={handleAuthenticated} />
      {welcome && (
        <WelcomeSplash user={welcome.user} isNew={welcome.isNew} onContinue={handleWelcomeContinue} />
      )}
      <Toaster position="bottom-right" richColors closeButton />
    </div>
  );
}

export default App;