import { ScrollReveal, Parallax } from '../components/ui/animations/ScrollAnimations';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import HeroSection from '../components/home/HeroSection';
import PriceTicker from '../components/home/PriceTicker';
import AgroImageCarousel from '../components/home/AgroImageCarousel';
import CompanyLogoCarousel from '../components/home/CompanyLogoCarousel';
import Footer from '../components/layout/Footer';
import {
  ArrowRight,
  Bell,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Coffee,
  MapPin,
  Package,
  Sparkles,
  TrendingUp,
  Truck,
  Wheat,
} from 'lucide-react';

// ── CALCULADORA DE LOGÍSTICA Y FLETES B2B ─────────────────────
function LogisticsCalculatorSection() {
  const [origin, setOrigin] = useState('Huila');
  const [destination, setDestination] = useState('Bogotá D.C.');
  const [cargoType, setCargoType] = useState('Granos secos (Café / Cacao)');
  const [weight, setWeight] = useState(5);
  const navigate = useNavigate();

  const rates = {
    'Huila-Bogotá D.C.': { days: '1 a 2 días', pricePerTon: 220000, distance: '340 km' },
    'Huila-Medellín': { days: '2 a 3 días', pricePerTon: 310000, distance: '560 km' },
    'Huila-Cali': { days: '1 a 2 días', pricePerTon: 240000, distance: '280 km' },
    'Huila-Barranquilla': { days: '3 a 4 días', pricePerTon: 480000, distance: '1.050 km' },
    'Antioquia-Bogotá D.C.': { days: '1 a 2 días', pricePerTon: 260000, distance: '420 km' },
    'Antioquia-Medellín': { days: 'Mismo día', pricePerTon: 110000, distance: '80 km' },
    'Antioquia-Cali': { days: '2 días', pricePerTon: 290000, distance: '430 km' },
    'Antioquia-Barranquilla': { days: '2 a 3 días', pricePerTon: 390000, distance: '710 km' },
    'Santander-Bogotá D.C.': { days: '1 a 2 días', pricePerTon: 230000, distance: '390 km' },
    'Santander-Medellín': { days: '2 días', pricePerTon: 280000, distance: '400 km' },
    'Santander-Cali': { days: '2 a 3 días', pricePerTon: 340000, distance: '650 km' },
    'Santander-Barranquilla': { days: '2 días', pricePerTon: 320000, distance: '580 km' },
  };

  const key = `${origin}-${destination}`;
  const routeInfo = rates[key] || { days: '2 a 3 días', pricePerTon: 290000, distance: '450 km' };
  const baseCost = routeInfo.pricePerTon * weight;
  const isRefrigerated = cargoType.includes('Refrigerado');
  const finalCost = isRefrigerated ? Math.round(baseCost * 1.25) : baseCost;

  return (
    <section className="bg-stone-900 text-white py-20 relative overflow-hidden">
      {/* Fondo con luces sutiles */}
      <div className="absolute inset-0 bg-[radial-gradient(#10b981_0.75px,transparent_0.75px)] [background-size:24px_24px] opacity-10" />
      <div className="absolute -top-32 right-0 h-96 w-96 rounded-full bg-emerald-500/15 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Info Izquierda */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-950/60 px-3.5 py-1 text-xs font-semibold text-emerald-300 backdrop-blur-md">
              <Truck className="h-3.5 w-3.5 text-emerald-400" />
              <span>Red Logística Nacional</span>
            </div>

            <h2
              className="mt-4 text-3xl sm:text-4xl font-extrabold text-white leading-tight"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Calcula y coordina el despacho de tus lotes agrícolas
            </h2>

            <p className="mt-3 text-stone-300 text-sm sm:text-base leading-relaxed">
              Conecta directamente con transportadores certificados en rutas de carga seca, refrigerada y a granel 
              con seguimiento documentado desde la finca hasta la central de abastos o puerto.
            </p>

            <div className="mt-6 space-y-3">
              {[
                'Flota certificada con póliza de transporte de mercancías.',
                'Monitoreo de temperatura en tiempo real para frutas y perecederos.',
                'Trazabilidad de origen y manifiesto de carga electrónico.',
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 text-xs sm:text-sm text-stone-300">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Calculadora Derecha */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-stone-700 bg-stone-800/80 p-6 sm:p-8 backdrop-blur-xl shadow-2xl shadow-black/40">
              <h3 className="font-bold text-lg text-white mb-5 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-400" />
                Estimador de Flete Agroindustrial
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-stone-300 block mb-1.5">Origen (Finca / Centro)</label>
                  <select
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    className="w-full rounded-xl border border-stone-700 bg-stone-900 px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
                  >
                    <option value="Huila">Huila (Pitalito / Neiva)</option>
                    <option value="Antioquia">Antioquia (Suroeste / Rionegro)</option>
                    <option value="Santander">Santander (Lebrija / Bucaramanga)</option>
                    <option value="Valle del Cauca">Valle del Cauca (Buga / Tuluá)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-300 block mb-1.5">Destino (Bodega / Puerto)</label>
                  <select
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full rounded-xl border border-stone-700 bg-stone-900 px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
                  >
                    <option value="Bogotá D.C.">Bogotá D.C. (Corabastos)</option>
                    <option value="Medellín">Medellín (Central Mayorista)</option>
                    <option value="Cali">Cali (Cavasa)</option>
                    <option value="Barranquilla">Barranquilla (Puerto)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-300 block mb-1.5">Tipo de Carga</label>
                  <select
                    value={cargoType}
                    onChange={(e) => setCargoType(e.target.value)}
                    className="w-full rounded-xl border border-stone-700 bg-stone-900 px-3.5 py-2.5 text-xs text-white outline-none focus:border-emerald-500"
                  >
                    <option value="Granos secos (Café / Cacao)">Granos secos en sacos</option>
                    <option value="Perecedero Refrigerado">Perecedero Refrigerado</option>
                    <option value="Frutas a Granel">Frutas en canastillas</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-300 block mb-1.5">
                    Volumen estimado: <b className="text-emerald-400">{weight} Ton</b>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="30"
                    value={weight}
                    onChange={(e) => setWeight(Number(e.target.value))}
                    className="w-full accent-emerald-500 mt-2"
                  />
                </div>
              </div>

              {/* Resultado de Estimación */}
              <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-950/40 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider block">
                    Tarifa Estimada de Flete
                  </span>
                  <span className="text-2xl sm:text-3xl font-black text-white">
                    ${new Intl.NumberFormat('es-CO').format(finalCost)} COP
                  </span>
                  <span className="text-[11px] text-stone-400 block mt-0.5">
                    Tránsito: <b>{routeInfo.days}</b> ({routeInfo.distance})
                  </span>
                </div>

                <button
                  onClick={() => navigate('/empresas')}
                  className="w-full sm:w-auto shrink-0 rounded-xl bg-emerald-600 px-5 py-3 text-xs font-bold text-white shadow-lg transition hover:bg-emerald-500 inline-flex items-center justify-center gap-1.5"
                >
                  Contactar Transporte <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── CALENDARIO & RADAR DE COSECHAS COLOMBIANAS ────────────────
const HARVEST_SEASONS = [
  {
    crop: 'Café Especial',
    region: 'Huila, Nariño, Antioquia, Eje Cafetero',
    status: 'Cosecha Principal en curso',
    months: 'Octubre - Enero',
    volume: 'Alto volumen disponible',
    badgeColor: 'bg-emerald-100 text-emerald-800',
    icon: Coffee,
  },
  {
    crop: 'Cacao Criollo Fino',
    region: 'Santander, Arauca, Huila',
    status: 'Época pico de fermentación',
    months: 'Noviembre - Febrero',
    volume: 'Lotes certificados en secado',
    badgeColor: 'bg-amber-100 text-amber-800',
    icon: Wheat,
  },
  {
    crop: 'Aguacate Hass',
    region: 'Antioquia, Caldas, Tolima',
    status: 'Ventana exportadora abierta',
    months: 'Septiembre - Diciembre',
    volume: 'Calibres 14 al 24 listos',
    badgeColor: 'bg-green-100 text-green-800',
    icon: Package,
  },
];

function AgroHarvestCalendarSection() {
  const navigate = useNavigate();

  return (
    <section className="bg-white py-20 border-t border-stone-100" aria-labelledby="harvest-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3.5 py-1 text-xs font-bold text-emerald-800">
              <Calendar className="h-3.5 w-3.5 text-emerald-600" />
              <span>Calendario Agrícola Nacional</span>
            </div>
            <h2 id="harvest-title" className="mt-3 font-display text-2xl sm:text-3xl font-bold text-stone-900">
              Radar de Cosechas & Disponibilidad de Lotes
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-stone-500">
              Anticípate a los ciclos de producción y asegura contratos a término con productores del país.
            </p>
          </div>

          <button
            onClick={() => navigate('/empresas')}
            className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800"
          >
            Ver catálogo por sectores <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {HARVEST_SEASONS.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.crop}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                className="rounded-2xl border border-stone-200 bg-stone-50/70 p-6 transition-all hover:border-emerald-300 hover:bg-white hover:shadow-lg"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${item.badgeColor}`}>
                    {item.months}
                  </span>
                </div>

                <h3 className="mt-4 font-bold text-lg text-stone-900">{item.crop}</h3>
                <p className="mt-1 text-xs text-stone-600 font-semibold">{item.status}</p>

                <div className="mt-4 space-y-2 border-t border-stone-200/80 pt-3 text-xs text-stone-500">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                    <span className="truncate">{item.region}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    <span className="text-stone-700 font-medium">{item.volume}</span>
                  </div>
                </div>

                <button
                  onClick={() => navigate('/empresas')}
                  className="mt-5 w-full rounded-xl bg-white border border-stone-200 py-2.5 text-center text-xs font-bold text-stone-800 transition hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-200"
                >
                  Explorar Lotes Disponibles
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ── CTA BANNER ───────────────────────────────────────────────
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
          width={421}
          height={530}
          loading="lazy"
          decoding="async"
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
      <ScrollReveal direction="up"><PriceTicker /></ScrollReveal>
      <ScrollReveal direction="left" delay={2}><AgroImageCarousel /></ScrollReveal>
      <ScrollReveal direction="right" delay={3}><CompanyLogoCarousel /></ScrollReveal>
      <AgroHarvestCalendarSection />
      <ScrollReveal direction="up" delay={4}><LogisticsCalculatorSection /></ScrollReveal>
      <CropFindUpdatesSection />
      <CtaBanner />
      <ScrollReveal direction="up" delay={12}><Footer /></ScrollReveal>
    </main>
  );
}



