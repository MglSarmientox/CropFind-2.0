import { ScrollReveal } from '../components/ui/animations/ScrollAnimations';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import HeroSection from '../components/home/HeroSection';
import PriceTicker from '../components/home/PriceTicker';
import QuickDiscover from '../components/home/QuickDiscover';
import SocialProof from '../components/home/SocialProof';
import SeasonBanner from '../components/home/SeasonBanner';
import AgroImageCarousel from '../components/home/AgroImageCarousel';
import CompanyLogoCarousel from '../components/home/CompanyLogoCarousel';
import CtaBanner from '../components/home/CtaBanner';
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
    <section className="relative overflow-hidden bg-gradient-to-br from-earth-50 via-stone-50 to-green-50 py-20">
      {/* Fondo cálido con texturas */}
      <div className="absolute inset-0 bg-[radial-gradient(#d0a271_0.75px,transparent_0.75px)] [background-size:24px_24px] opacity-20" />
      <div className="absolute -top-32 right-0 h-96 w-96 rounded-full bg-yellow-300/40 blur-[120px]" />
      <div className="absolute bottom-0 -left-20 h-80 w-80 rounded-full bg-green-300/40 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Info Izquierda */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white/80 px-3.5 py-1 text-xs font-semibold text-green-800 shadow-sm backdrop-blur-md">
              <Truck className="h-3.5 w-3.5 text-green-600" />
              <span>Red Logística Nacional</span>
            </div>

            <h2
              className="mt-4 text-3xl sm:text-4xl font-extrabold text-green-950 leading-tight"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Calcula y coordina el despacho de tus lotes agrícolas
            </h2>

            <p className="mt-3 text-stone-600 text-sm sm:text-base leading-relaxed">
              Conecta directamente con transportadores certificados en rutas de carga seca, refrigerada y a granel 
              con seguimiento documentado desde la finca hasta la central de abastos o puerto.
            </p>

            <div className="mt-6 space-y-3">
              {[
                'Flota certificada con póliza de transporte de mercancías.',
                'Monitoreo de temperatura en tiempo real para frutas y perecederos.',
                'Trazabilidad de origen y manifiesto de carga electrónico.',
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 text-xs sm:text-sm text-stone-600">
                  <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Calculadora Derecha */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-xl shadow-stone-900/5">
              <h3 className="font-bold text-lg text-green-950 mb-5 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-yellow-500" />
                Estimador de Flete Agroindustrial
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-stone-600 block mb-1.5">Origen (Finca / Centro)</label>
                  <select
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-800 outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/20"
                  >
                    <option value="Huila">Huila (Pitalito / Neiva)</option>
                    <option value="Antioquia">Antioquia (Suroeste / Rionegro)</option>
                    <option value="Santander">Santander (Lebrija / Bucaramanga)</option>
                    <option value="Valle del Cauca">Valle del Cauca (Buga / Tuluá)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-600 block mb-1.5">Destino (Bodega / Puerto)</label>
                  <select
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-800 outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/20"
                  >
                    <option value="Bogotá D.C.">Bogotá D.C. (Corabastos)</option>
                    <option value="Medellín">Medellín (Central Mayorista)</option>
                    <option value="Cali">Cali (Cavasa)</option>
                    <option value="Barranquilla">Barranquilla (Puerto)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-600 block mb-1.5">Tipo de Carga</label>
                  <select
                    value={cargoType}
                    onChange={(e) => setCargoType(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-800 outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/20"
                  >
                    <option value="Granos secos (Café / Cacao)">Granos secos en sacos</option>
                    <option value="Perecedero Refrigerado">Perecedero Refrigerado</option>
                    <option value="Frutas a Granel">Frutas en canastillas</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-600 block mb-1.5">
                    Volumen estimado: <b className="text-green-700">{weight} Ton</b>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="30"
                    value={weight}
                    onChange={(e) => setWeight(Number(e.target.value))}
                    className="w-full accent-green-600 mt-2"
                  />
                </div>
              </div>

              {/* Resultado de Estimación */}
              <div className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold text-green-700 uppercase tracking-wider block">
                    Tarifa Estimada de Flete
                  </span>
                  <span className="text-2xl sm:text-3xl font-black text-green-950">
                    ${new Intl.NumberFormat('es-CO').format(finalCost)} COP
                  </span>
                  <span className="text-[11px] text-stone-500 block mt-0.5">
                    Tránsito: <b>{routeInfo.days}</b> ({routeInfo.distance})
                  </span>
                </div>

                <button
                  onClick={() => navigate('/empresas')}
                  className="w-full sm:w-auto shrink-0 rounded-xl bg-green-700 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-green-900/20 transition hover:bg-green-600 inline-flex items-center justify-center gap-1.5"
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
    badgeColor: 'bg-green-100 text-green-800',
    tile: 'bg-green-100 text-green-700',
    icon: Coffee,
  },
  {
    crop: 'Cacao Criollo Fino',
    region: 'Santander, Arauca, Huila',
    status: 'Época pico de fermentación',
    months: 'Noviembre - Febrero',
    volume: 'Lotes certificados en secado',
    badgeColor: 'bg-earth-100 text-earth-700',
    tile: 'bg-earth-100 text-earth-700',
    icon: Wheat,
  },
  {
    crop: 'Aguacate Hass',
    region: 'Antioquia, Caldas, Tolima',
    status: 'Ventana exportadora abierta',
    months: 'Septiembre - Diciembre',
    volume: 'Calibres 14 al 24 listos',
    badgeColor: 'bg-yellow-100 text-yellow-800',
    tile: 'bg-yellow-100 text-yellow-700',
    icon: Package,
  },
];

function AgroHarvestCalendarSection() {
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-green-50 via-lime-50 to-emerald-100/70 py-20 border-t border-green-100/60" aria-labelledby="harvest-title">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(#86ce96_0.7px,transparent_0.7px)] [background-size:26px_26px] opacity-[0.15]" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3.5 py-1 text-xs font-bold text-green-800">
              <Calendar className="h-3.5 w-3.5 text-green-600" />
              <span>Calendario Agrícola Nacional</span>
            </div>
            <h2 id="harvest-title" className="mt-3 font-display text-2xl sm:text-3xl font-bold text-green-950">
              Radar de Cosechas & Disponibilidad de Lotes
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-stone-500">
              Anticípate a los ciclos de producción y asegura contratos a término con productores del país.
            </p>
          </div>

          <button
            onClick={() => navigate('/empresas')}
            className="inline-flex items-center gap-1 text-xs font-bold text-green-700 hover:text-green-800"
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
                className="rounded-2xl border border-green-100 bg-white/75 p-6 transition-all hover:border-green-300 hover:bg-white hover:shadow-lg"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.tile}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${item.badgeColor}`}>
                    {item.months}
                  </span>
                </div>

                <h3 className="mt-4 font-bold text-lg text-green-950">{item.crop}</h3>
                <p className="mt-1 text-xs text-stone-600 font-semibold">{item.status}</p>

                <div className="mt-4 space-y-2 border-t border-stone-200/80 pt-3 text-xs text-stone-500">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-stone-400 shrink-0" />
                    <span className="truncate">{item.region}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-green-600 shrink-0" />
                    <span className="text-stone-700 font-medium">{item.volume}</span>
                  </div>
                </div>

                <button
                  onClick={() => navigate('/empresas')}
                  className="mt-5 w-full rounded-xl bg-white border border-stone-200 py-2.5 text-center text-xs font-bold text-green-900 transition hover:bg-green-50 hover:text-green-800 hover:border-green-200"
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
// Vive en components/home/CtaBanner.jsx y se adapta a la sesión del usuario.

const cropfindUpdates = [
  { date: 'Hoy', title: 'Nueva empresa del sector café se registró en CropFind', text: 'CafeSur Colombia ya tiene tienda y productos disponibles para compradores.', icon: Coffee, color: 'bg-earth-100 text-earth-700', action: 'Ver empresa', path: '/empresa/cafesur-colombia' },
  { date: 'Ayer', title: 'Más proveedores verificados en frutas y hortalizas', text: 'Nuevas empresas se suman al directorio comercial agroindustrial.', icon: Bell, color: 'bg-green-100 text-green-700', action: 'Explorar frutas', path: '/empresas?sector=Frutas' },
  { date: 'Esta semana', title: 'Mejoramos la búsqueda del CropFind Market', text: 'Encuentra empresas por sector, ciudad y productos con mayor facilidad.', icon: TrendingUp, color: 'bg-yellow-100 text-yellow-700', action: 'Ir al Market', path: '/empresas' },
];

function CropFindUpdatesSection() {
  const navigate = useNavigate();
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-amber-50 via-orange-50 to-earth-100/70 py-16 sm:py-20" aria-labelledby="cropfind-updates-title">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(#d9b180_0.7px,transparent_0.7px)] [background-size:26px_26px] opacity-20" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="mb-8"
        >
          <h2 id="cropfind-updates-title" className="text-2xl font-bold text-green-950 sm:text-3xl" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Últimas novedades</h2>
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
              <h3 className="mt-4 font-bold leading-snug text-green-950">{title}</h3>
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
      <QuickDiscover />
      <ScrollReveal direction="left" delay={2}><AgroImageCarousel /></ScrollReveal>
      <ScrollReveal direction="right" delay={3}><CompanyLogoCarousel /></ScrollReveal>
      <SocialProof />
      <SeasonBanner />
      <AgroHarvestCalendarSection />
      <ScrollReveal direction="up" delay={4}><LogisticsCalculatorSection /></ScrollReveal>
      <CropFindUpdatesSection />
      <CtaBanner />
      <ScrollReveal direction="up" delay={12}><Footer /></ScrollReveal>
    </main>
  );
}



