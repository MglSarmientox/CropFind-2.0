import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import HeroSection from '../components/home/HeroSection';
import AgroImageCarousel from '../components/home/AgroImageCarousel';
import CompanyLogoCarousel from '../components/home/CompanyLogoCarousel';
import Footer from '../components/layout/Footer';
import { ArrowRight, Bell, Coffee, TrendingUp } from 'lucide-react';

function CtaBanner() {
  const navigate = useNavigate();
  const { user, openAuth } = useAuth();
  if (user) return null;
  return (
    <section className="py-20 bg-green-950 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(34,197,94,0.1)_0%,transparent_70%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(245,158,11,0.05)_0%,transparent_50%)]" />
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <img
          src="/CropFind%20Logo.png"
          alt="CropFind"
          className="w-16 h-16 mx-auto rounded-2xl object-cover mb-6 shadow-xl shadow-green-900/50"
        />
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

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <AgroImageCarousel />
      <CompanyLogoCarousel />
      <CropFindUpdatesSection />
      <CtaBanner />
      <Footer />
    </main>
  );
}