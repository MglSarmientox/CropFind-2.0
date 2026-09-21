import { useState, useRef } from 'react';
import { ArrowRight, Leaf, TrendingUp, Newspaper, Bell, Coffee, Apple, FlaskConical, Tractor, Clock3, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useOpportunities } from '../context/OpportunityContext';
import HeroSection from '../components/home/HeroSection';
import OpportunitiesSection from '../components/home/OpportunitiesSection';
import Footer from '../components/layout/Footer';
import OpportunityCard from '../components/home/OpportunityCard';
import OpportunityDetailModal from '../components/ui/OpportunityDetailModal';
import { agroNews } from '../data/agroNews';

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

function AgroNewsSection() {
  const navigate = useNavigate();
  return (
    <section className="bg-white py-16 sm:py-20" aria-labelledby="agro-news-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
              <Newspaper className="h-3.5 w-3.5" /> Noticias del agro
            </div>
            <h2 id="agro-news-title" className="text-2xl font-bold text-stone-800 sm:text-3xl" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Lo que está pasando en el campo
            </h2>
            <p className="mt-1 text-sm text-stone-500">Precios, abastecimiento, comercio y tendencias para tomar mejores decisiones.</p>
          </div>
          <button onClick={() => navigate('/noticias')} className="flex items-center gap-1 text-sm font-bold text-emerald-700 transition hover:text-emerald-500">
            Ver todas las noticias <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {agroNews.map((news, index) => (
            <article key={news.title} className={`group overflow-hidden rounded-3xl border border-stone-200 bg-stone-50 shadow-sm transition hover:-translate-y-1 hover:shadow-xl ${index === 0 ? 'md:col-span-2 md:grid md:grid-cols-2' : ''}`}>
              <div className={`${index === 0 ? 'h-56 md:h-full' : 'h-48'} overflow-hidden`}>
                <img src={news.image} alt={news.title} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              </div>
              <div className="flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">{news.category}</span>
                    <span className="flex items-center gap-1 text-[10px] text-stone-400"><Clock3 className="h-3 w-3" />{news.date}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold leading-snug text-stone-800">{news.title}</h3>
                </div>
                <button onClick={() => navigate(`/noticias?news=${news.id}`)} className="mt-6 flex items-center gap-1 text-xs font-bold text-emerald-700">Leer noticia <ArrowRight className="h-3.5 w-3.5" /></button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const cropfindUpdates = [
  { date: 'Hoy', title: 'Nueva empresa del sector café se registró en CropFind', text: 'CafeSur Colombia ya tiene tienda y productos disponibles para compradores.', icon: Coffee, color: 'bg-amber-100 text-amber-700', action: 'Ver empresa', path: '/empresa/cafesur-colombia' },
  { date: 'Ayer', title: 'Más proveedores verificados en frutas y hortalizas', text: 'Nuevas empresas se suman al directorio comercial agroindustrial.', icon: Bell, color: 'bg-emerald-100 text-emerald-700', action: 'Explorar frutas', path: '/empresas?sector=Frutas' },
  { date: 'Esta semana', title: 'Mejoramos la búsqueda del CropFind Market', text: 'Encuentra empresas por sector, ciudad y productos con mayor facilidad.', icon: TrendingUp, color: 'bg-blue-100 text-blue-700', action: 'Ir al Market', path: '/empresas' },
];

function CropFindUpdatesSection() {
  const navigate = useNavigate();
  return (
    <section className="bg-stone-50 py-16 sm:py-20" aria-labelledby="cropfind-updates-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-700"><Bell className="h-3.5 w-3.5" /> Dentro de CropFind</div>
          <h2 id="cropfind-updates-title" className="text-2xl font-bold text-stone-800 sm:text-3xl" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Últimas novedades</h2>
          <p className="mt-1 text-sm text-stone-500">Lo nuevo que está ocurriendo dentro de nuestra comunidad.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {cropfindUpdates.map(({ date, title, text, icon: Icon, color, action, path }) => (
            <article key={title} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-emerald-200 hover:shadow-md">
              <div className="flex items-start justify-between gap-3"><div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}><Icon className="h-5 w-5" /></div><span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">{date}</span></div>
              <h3 className="mt-4 font-bold leading-snug text-stone-800">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-500">{text}</p>
              <button onClick={() => navigate(path)} className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-emerald-700">{action}<ArrowRight className="h-3.5 w-3.5" /></button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const sectorDiscovery = [
  { label: 'Granos y Café', filter: 'Café', description: 'Café especial, cacao y granos', icon: Coffee, accent: 'from-amber-700 to-orange-500' },
  { label: 'Frutas y Hortalizas de Exportación', filter: 'Frutas', description: 'Productos frescos para nuevos mercados', icon: Apple, accent: 'from-lime-700 to-emerald-500' },
  { label: 'Insumos y Fertilizantes', filter: 'Insumos', description: 'Soluciones para producir mejor', icon: FlaskConical, accent: 'from-cyan-700 to-teal-500' },
  { label: 'Maquinaria e Infraestructura', filter: 'Maquinaria', description: 'Equipos para modernizar el campo', icon: Tractor, accent: 'from-slate-700 to-sky-500' },
];

function SectorDiscoverySection() {
  const navigate = useNavigate();
  return (
    <section className="bg-white py-16 sm:py-20" aria-labelledby="sector-discovery-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700"><TrendingUp className="h-3.5 w-3.5" /> Explora por categoría</div>
          <h2 id="sector-discovery-title" className="text-2xl font-bold text-stone-800 sm:text-3xl" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Descubrimiento por Sectores Agroindustriales</h2>
          <p className="mt-1 text-sm text-stone-500">Bloques de acceso rápido a las categorías principales para quienes entran a explorar.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {sectorDiscovery.map(({ label, filter, description, icon: Icon, accent }) => (
            <button key={label} onClick={() => navigate(`/empresas?sector=${encodeURIComponent(filter)}`)} className="group relative min-h-48 overflow-hidden rounded-3xl bg-gradient-to-br p-5 text-left text-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2" style={{ backgroundImage: `linear-gradient(135deg, var(--tw-gradient-stops))` }}>
              <div className={`absolute inset-0 bg-gradient-to-br ${accent}`} />
              <div className="relative z-10 flex h-full flex-col justify-between"><Icon className="h-8 w-8 opacity-90" /><div><h3 className="text-lg font-black leading-tight">{label}</h3><p className="mt-2 text-xs text-white/80">{description}</p><span className="mt-4 inline-flex items-center gap-1 text-xs font-bold">Explorar empresas <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" /></span></div></div>
            </button>
          ))}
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
      <AgroNewsSection />
      <OpportunitiesSection />
      <CropFindUpdatesSection />
      <SectorDiscoverySection />
      <CtaBanner />
      <Footer />
    </main>
  );
}