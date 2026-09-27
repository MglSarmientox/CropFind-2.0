import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import HeroSection from '../components/home/HeroSection';
import PriceTicker from '../components/home/PriceTicker';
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
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(155,163,152,0.12)_0%,transparent_70%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_100%,rgba(198,157,108,0.08)_0%,transparent_60%)]" />
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.img
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ type: 'spring', stiffness: 140, damping: 18 }}
          src="/CropFind%20Logo.png"
          alt="CropFind"
          className="w-16 h-16 mx-auto rounded-2xl object-cover mb-6 shadow-xl shadow-black/30"
        />
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.55, ease: 'easeOut', delay: 0.05 }}
          className="text-3xl sm:text-4xl font-bold text-stone-50 mb-4"
          style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          ¿Tu empresa aún no está en CropFind?
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.55, ease: 'easeOut', delay: 0.1 }}
          className="text-stone-400 text-lg mb-8 max-w-2xl mx-auto"
        >
          Abre tu local digital, presenta tus productos y conecta con cientos de empresas del sector agroindustrial colombiano.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.55, ease: 'easeOut', delay: 0.15 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <motion.button
            onClick={() => openAuth('register')}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-green-600 hover:bg-green-500 text-stone-50 font-bold text-sm transition-colors duration-200"
          >
            Crear mi Local Gratis
            <ArrowRight className="w-4 h-4" />
          </motion.button>
          <motion.button
            onClick={() => navigate('/empresas')}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl border border-white/15 text-stone-300 hover:bg-white/[0.06] font-semibold text-sm transition-colors"
          >
            Explorar Empresas
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}

const cropfindUpdates = [
  { date: 'Hoy', title: 'Nueva empresa del sector café se registró en CropFind', text: 'CafeSur Colombia ya tiene tienda y productos disponibles para compradores.', icon: Coffee, color: 'bg-earth-100 text-earth-700', action: 'Ver empresa', path: '/empresa/cafesur-colombia' },
  { date: 'Ayer', title: 'Más proveedores verificados en frutas y hortalizas', text: 'Nuevas empresas se suman al directorio comercial agroindustrial.', icon: Bell, color: 'bg-green-100 text-green-700', action: 'Explorar frutas', path: '/empresas?sector=Frutas' },
  { date: 'Esta semana', title: 'Mejoramos la búsqueda del CropFind Market', text: 'Encuentra empresas por sector, ciudad y productos con mayor facilidad.', icon: TrendingUp, color: 'bg-blue-100 text-blue-700', action: 'Ir al Market', path: '/empresas' },
];

function CropFindUpdatesSection() {
  const navigate = useNavigate();
  return (
    <section className="bg-stone-50 py-16 sm:py-20" aria-labelledby="cropfind-updates-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="mb-8"
        >
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
            <Bell className="h-3.5 w-3.5" /> Dentro de CropFind
          </div>
          <h2 id="cropfind-updates-title" className="text-2xl font-bold text-stone-800 sm:text-3xl" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Últimas novedades</h2>
          <p className="mt-1 text-sm text-stone-500">Lo nuevo que está ocurriendo dentro de nuestra comunidad.</p>
        </motion.div>
        <div className="grid gap-4 md:grid-cols-3">
          {cropfindUpdates.map(({ date, title, text, icon: Icon, color, action, path }, i) => (
            <motion.article
              key={title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, ease: 'easeOut', delay: i * 0.08 }}
              className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition-colors hover:border-green-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}><Icon className="h-5 w-5" /></div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">{date}</span>
              </div>
              <h3 className="mt-4 font-bold leading-snug text-stone-800">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-500">{text}</p>
              <motion.button
                onClick={() => navigate(path)}
                whileHover={{ x: 3 }}
                className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-green-700"
              >
                {action}<ArrowRight className="h-3.5 w-3.5" />
              </motion.button>
            </motion.article>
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
      <PriceTicker />
      <AgroImageCarousel />
      <CompanyLogoCarousel />
      <CropFindUpdatesSection />
      <CtaBanner />
      <Footer />
    </main>
  );
}