import { useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import Header from './components/layout/Header';
import HomePage from './pages/HomePage';
import MarketplacePage from './pages/MarketplacePage';
import StorePage from './pages/StorePage';
import OpportunitiesPage from './pages/OpportunitiesPage';
import FollowingPage from './pages/FollowingPage';
import AuthModal from './components/auth/AuthModal';
import WelcomeSplash from './components/auth/WelcomeSplash';

function App() {
  const navigate = useNavigate();
  const [welcome, setWelcome] = useState(null);

  const handleAuthenticated = (u, isNew) => {
    setWelcome({ user: u, isNew });
  };

  const handleWelcomeContinue = () => {
    setWelcome(null);
    if (welcome?.isNew) navigate('/mi-local');
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/marketplace" element={<MarketplacePage />} />
          <Route path="/oportunidades" element={<OpportunitiesPage />} />
          <Route path="/siguiendo" element={<FollowingPage />} />
          <Route path="/mi-local" element={<StorePage />} />
          <Route path="/empresa/:slug" element={<StorePage />} />
        </Routes>
      </div>
      <AuthModal onAuthenticated={handleAuthenticated} />
      {welcome && (
        <WelcomeSplash user={welcome.user} isNew={welcome.isNew} onContinue={handleWelcomeContinue} />
      )}
    </div>
  );
}

export default App;