import { ScrollReveal } from '../components/ui/animations/ScrollAnimations';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import HeroSection from '../components/home/HeroSection';
import AgroBackdrop from '../components/home/AgroBackdrop';
import PriceTicker from '../components/home/PriceTicker';
import QuickDiscover from '../components/home/QuickDiscover';
import SocialProof from '../components/home/SocialProof';
import SeasonBanner from '../components/home/SeasonBanner';
import AuctionSpotlight from '../components/home/AuctionSpotlight';
import AgroImageCarousel from '../components/home/AgroImageCarousel';
import CompanyLogoCarousel from '../components/home/CompanyLogoCarousel';
import CtaBanner from '../components/home/CtaBanner';
import Footer from '../components/layout/Footer';
import {
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Truck,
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
    <section className="relative w-full overflow-hidden border-t border-green-900/10 bg-gradient-to-br from-earth-50/85 via-stone-50/80 to-green-50/85 py-20">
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

// ── CTA BANNER ───────────────────────────────────────────────
// Vive en components/home/CtaBanner.jsx y se adapta a la sesión del usuario.

export default function HomePage() {
  return (
    <main className="relative">
      <AgroBackdrop />
      <HeroSection />
      <ScrollReveal direction="up"><PriceTicker /></ScrollReveal>
      <QuickDiscover />
      <ScrollReveal direction="left" delay={2}><AgroImageCarousel /></ScrollReveal>
      <ScrollReveal direction="right" delay={3}><CompanyLogoCarousel /></ScrollReveal>
      <SocialProof />
      <SeasonBanner />
      <ScrollReveal direction="up" delay={3}><AuctionSpotlight /></ScrollReveal>
      <ScrollReveal direction="up" delay={4}><LogisticsCalculatorSection /></ScrollReveal>
      <CtaBanner />
      <ScrollReveal direction="up" delay={12}><Footer /></ScrollReveal>
    </main>
  );
}



