import { useState, useRef } from 'react';
import { ArrowRight, Leaf, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useOpportunities } from '../context/OpportunityContext';
import HeroSection from '../components/home/HeroSection';
import Footer from '../components/layout/Footer';
import OpportunityCard from '../components/home/OpportunityCard';
import OpportunityDetailModal from '../components/ui/OpportunityDetailModal';

function CtaBanner() {
  const navigate = useNavigate();
  const { user, openAuth } = useAuth();
  if (user) return null;
  return (
    <section className="py-20 bg-green-950 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(34,197,94,0.1)_0%,transparent_70%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(245,158,11,0.05)_0%,transparent_50%)]" />
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center mb-6 shadow-xl shadow-green-900/50">
          <Leaf className="w-8 h-8 text-white" strokeWidth={2} />
        </div>
        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
          ¿Tu empresa aún no está en CropFind?
        </h2>
        <p className="text-green-300/70 text-lg mb-8 max-w-2xl mx-auto">
          Abre tu local digital, presenta tus productos y conecta con cientos de empresas del sector agroindustrial colombiano.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => openAuth('register')}
            className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-green-500 hover:bg-green-400 text-white font-bold text-sm transition-all duration-200 hover:scale-105 shadow-xl shadow-green-900/40 active:scale-95"
          >
            Crear mi Local Gratis
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => navigate('/empresas')}
            className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl border border-green-700 text-green-300 hover:bg-green-900/50 font-semibold text-sm transition-all"
          >
            Explorar Empresas
          </button>
        </div>
      </div>
    </section>
  );
}

function CropFindMarketCarousel() {
  const navigate = useNavigate();
  const { allOpportunities } = useOpportunities();
  const [selected, setSelected] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const trackRef = useRef(null);

  const allOpps = allOpportunities.filter((o) => o.scope === 'nacional' || o.scope === 'exportacion' || o.scope === 'importacion');

  const handleCardClick = (opp) => {
    const tab = opp.scope === 'nacional' ? 'nacional' : 'internacional';
    const intlFilter = opp.scope === 'importacion' ? 'importacion' : 'exportacion';
    const url = `/oportunidades?tab=${tab}${tab === 'internacional' ? `&filter=${intlFilter}` : ''}&opp=${opp.id}`;
    navigate(url);
  };

  const renderCards = () => {
    const cards = allOpps.map((opp) => (
      <div key={opp.id} className="flex-shrink-0 w-full sm:w-[calc(33.333%-3.33rem)] lg:w-[calc(33.333%-3.33rem)]">
        <OpportunityCard 
          opp={opp} 
          onSelect={handleCardClick}
          isHovered={hoveredId === opp.id}
          onMouseEnter={() => setHoveredId(opp.id)}
          onMouseLeave={() => setHoveredId(null)}
        />
      </div>
    ));
    return [...cards, ...cards, ...cards];
  };

  return (
    <section id="cropfind-market" className="py-20 bg-gradient-to-b from-green-50/50 via-stone-50 to-white dark:from-green-950/20 dark:via-stone-900 dark:to-stone-900 scroll-mt-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(34,197,94,0.08)_0%,transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_80%,rgba(245,158,11,0.05)_0%,transparent_60%)]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-semibold mb-3">
              <TrendingUp className="w-3.5 h-3.5" />
              CropFind Market
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-800 dark:text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Oportunidades Comerciales Recientes
            </h2>
            <p className="text-stone-500 dark:text-stone-400 text-sm mt-1">
              Nacionales e internacionales: oportunidades publicadas por empresas verificadas
            </p>
          </div>
          <button
            onClick={() => navigate('/oportunidades')}
            className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-amber-950 font-semibold text-sm px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-amber-500/30 flex-shrink-0 group"
          >
            Ver todas las oportunidades
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="relative" ref={trackRef}>
          <div 
            className="flex gap-5 will-change-transform"
            style={{
              animation: 'marquee 30s linear infinite'
            }}
          >
            {renderCards()}
          </div>
        </div>

        <style jsx global>{`
          @keyframes marquee {
            0% { transform: translateX(0); }
            100% { transform: translateX(-66.666%); }
          }
        `}</style>

        <div className="mt-10 text-center">
          <button
            onClick={() => navigate('/oportunidades')}
            className="inline-flex items-center gap-2 text-green-700 dark:text-green-400 font-semibold text-sm hover:text-green-600 dark:hover:text-green-300 transition-colors"
          >
            Explorar las {allOpportunities.length} oportunidades publicadas
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <OpportunityDetailModal opp={selected} onClose={() => setSelected(null)} />
    </section>
  );
}

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <CropFindMarketCarousel />
      <CtaBanner />
      <Footer />
    </main>
  );
}