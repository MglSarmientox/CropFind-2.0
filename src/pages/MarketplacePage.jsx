import { useMemo, useState, useEffect, memo } from 'react';
import { createPortal } from 'react-dom';
import {
  X, MapPin, ShieldCheck, Trophy, Star,
  ChevronRight, ChevronDown, ChevronUp, Store, Building2, ListOrdered,
  Crown, Medal, Award, Tag,
  Grid3X3, List,
  Package, Search, Sparkles, CheckCircle2,
} from 'lucide-react';
import { companies, products } from '../data/mockData';
import VerificationBadge from '../components/ui/VerificationBadge';
import Reveal from '../components/ui/Reveal';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { buildMonthlyRanking } from '../utils/monthlyRanking';
import ProductMarketSection from '../components/market/ProductMarketSection';
import WeeklyDiscounts from '../components/market/WeeklyDiscounts';
import ProductSection from '../components/market/ProductSection';
import FloatingCartButton from '../components/cart/FloatingCartButton';
import FloatingFilterMenuWrapper from '../components/market/FloatingFilterMenu';
import PriceTicker from '../components/home/PriceTicker';
import ProductDetailModal from '../components/ui/ProductDetailModal';
import { useAuth } from '../context/AuthContext';
import SellSection from '../components/market/SellSection';
import { AnimatePresence, motion } from 'motion/react';
import ThemeToggle from '../components/ui/ThemeToggle';

// ─── Helpers ────────────────────────────────────────────────────────────────

const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const COLOMBIAN_CITIES = [
  'Bogotá', 'Medellín', 'Cali', 'Barranquilla', 'Cartagena',
  'Bucaramanga', 'Manizales', 'Pereira', 'Cúcuta', 'Ibagué',
  'Villavicencio', 'Pasto', 'Neiva', 'Armenia', 'Sincelejo',
  'Popayán', 'Valledupar', 'Montería', 'Tunja', 'Riohacha',
];

/** Devuelve las empresas cuya location contiene la ciudad buscada */
const companiesByCity = (city) =>
  companies.filter((c) => normalize(c.location).includes(normalize(city)));

// ─── Podio ───────────────────────────────────────────────────────────────────

const PODIUM_CONFIG = {
  1: {
    label: '#1 Top Empresa',
    icon: Crown,
    badgeClass: 'bg-amber-400 text-amber-950 shadow-md shadow-amber-500/20',
    cardClass: 'ring-2 ring-amber-400/50 shadow-2xl shadow-amber-500/10 scale-[1.02] sm:scale-105',
    order: 2, // centro en desktop
    lift: 'sm:-translate-y-4',
  },
  2: {
    label: '#2 Top Empresa',
    icon: Medal,
    badgeClass: 'bg-stone-200 text-stone-800 shadow-sm',
    cardClass: 'border-stone-200/80 dark:border-white/10',
    order: 1,
    lift: '',
  },
  3: {
    label: '#3 Top Empresa',
    icon: Award,
    badgeClass: 'bg-orange-300 text-orange-950 shadow-sm',
    cardClass: 'border-stone-200/80 dark:border-white/10',
    order: 3,
    lift: '',
  },
};

const PodiumCard = memo(function PodiumCard({ row }) {
  const navigate = useNavigate();
  const cfg = PODIUM_CONFIG[row.rank];
  if (!cfg) return null;
  const Icon = cfg.icon;
  const c = row.company;

  return (
    <div
      className={`group relative flex h-full cursor-pointer flex-col items-center rounded-[2rem] border bg-white/80 dark:bg-stone-900/80 backdrop-blur-xl p-6 sm:p-7 pt-9 shadow-lg transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl ${cfg.cardClass} ${cfg.lift}`}
      style={{ order: cfg.order }}
      onClick={() => navigate(`/empresa/${c.slug}`)}
    >
      {/* Insignia de posición en píldora */}
      <span className={`absolute -top-3.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full px-4 py-1 text-xs font-black tracking-wide ${cfg.badgeClass}`}>
        <Icon className="w-3.5 h-3.5" strokeWidth={2} />
        {cfg.label}
      </span>

      {/* Avatar con anillo de marca */}
      <div
        className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-md transition-transform duration-300 group-hover:scale-105"
        style={{ border: `3px solid ${c.logoColor}` }}
      >
        {typeof c.logo === 'string' && (c.logo.startsWith('http://') || c.logo.startsWith('https://')) ? (
          <img src={c.logo} alt={c.name} width={80} height={80} className="w-full h-full object-cover" loading="lazy" decoding="async" />
        ) : (
          <span className="text-4xl">{c.logo}</span>
        )}
      </div>

      {/* Info */}
      <div className="mt-4 flex flex-1 flex-col text-center w-full">
        <h3
          className="text-base font-bold leading-tight text-stone-900 dark:text-stone-100 group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors"
          style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          {c.name}
        </h3>
        <div className="mt-1.5 flex items-center justify-center gap-1.5">
          <span className="rounded-full bg-stone-100 dark:bg-stone-800 px-2.5 py-0.5 text-xs font-semibold text-stone-600 dark:text-stone-300">
            {c.sector}
          </span>
          {c.verified && <VerificationBadge status="verified" size="xs" />}
        </div>
        <div className="mt-2 flex items-center justify-center gap-1 text-xs text-stone-400">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-stone-400" />
          <span className="truncate max-w-[180px]">{c.location}</span>
        </div>

        {/* Rating + ventas */}
        <div className="mt-4 flex items-center justify-center gap-3 text-xs border-t border-stone-100 dark:border-white/5 pt-3">
          <span className="flex items-center gap-1 font-bold text-amber-600 dark:text-amber-400">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {row.ratingAvg.toFixed(1)}
          </span>
          <span className="text-stone-300 dark:text-stone-700">·</span>
          <span className="font-bold text-green-700 dark:text-green-400">{row.monthlySales} ventas/mes</span>
        </div>
      </div>

      {/* CTA Píldora */}
      <button
        onClick={(e) => { e.stopPropagation(); navigate(`/empresa/${c.slug}`); }}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-green-800 to-emerald-700 hover:from-green-700 hover:to-emerald-600 py-2.5 text-xs font-bold text-white shadow-md shadow-green-950/20 transition-all active:scale-95"
      >
        <Store className="w-3.5 h-3.5" strokeWidth={1.75} />
        <span>Ver tienda</span>
        <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
      </button>
    </div>
  );
});

const PodiumSection = memo(function PodiumSection({ rows, onOpenRanking }) {
  const top3 = rows.slice(0, 3);
  return (
    <section className="py-16 border-t border-stone-200/60 dark:border-white/5">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header de sección */}
        <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/40 bg-amber-500/10 px-3.5 py-1 text-xs font-bold text-amber-800 dark:text-amber-300 backdrop-blur-md">
              <Trophy className="h-3.5 w-3.5" />
              Líderes de Calidad y Cumplimiento
            </span>
            <h2
              className="mt-3 font-display text-2xl font-extrabold text-stone-900 dark:text-white sm:text-3xl"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Empresas destacadas del mes
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-stone-500 dark:text-stone-400">
              Ranking mensual según volumen de ventas certificadas y calificación de compradores.
            </p>
          </div>
          <button
            onClick={onOpenRanking}
            className="inline-flex items-center gap-2 rounded-full border border-stone-200/80 bg-white/80 dark:border-white/10 dark:bg-stone-900/80 px-4 py-2 text-xs font-bold text-stone-700 dark:text-stone-200 backdrop-blur-md transition-all hover:border-green-400 hover:text-green-700"
          >
            <ListOrdered className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Ver ranking completo</span>
          </button>
        </div>

        {/* Podio — en mobile se apilan, en sm+ van en fila con el nº1 en el centro */}
        <div className="flex flex-col items-stretch gap-6 pt-4 sm:flex-row sm:gap-6">
          {top3.map((row) => (
            <Reveal key={row.company.id} delay={row.rank * 80} className="flex-1">
              <PodiumCard row={row} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
});

// ─── Tiendas de tu ciudad ────────────────────────────────────────────────────

const LocalStoreCard = memo(function LocalStoreCard({ company }) {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => navigate(`/empresa/${company.slug}`)}
      className="group relative flex cursor-pointer items-start gap-4 rounded-2xl border border-stone-200/70 bg-white/80 p-5 shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-green-300/60 hover:shadow-lg dark:border-white/10 dark:bg-stone-900/80"
    >
      {/* Logo */}
      <div
        className="w-14 h-14 rounded-2xl overflow-hidden flex items-center justify-center bg-white shadow-sm flex-shrink-0"
        style={{ border: `2px solid ${company.logoColor}` }}
      >
        {typeof company.logo === 'string' && (company.logo.startsWith('http://') || company.logo.startsWith('https://')) ? (
          <img src={company.logo} alt={company.name} width={56} height={56} loading="lazy" decoding="async" className="w-full h-full object-cover" />
        ) : (
          <span className="text-2xl">{company.logo}</span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <h3
            className="font-bold text-stone-800 text-sm group-hover:text-green-700 dark:text-stone-100 dark:group-hover:text-green-400 transition-colors leading-tight"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            {company.name}
          </h3>
          {company.verified && <VerificationBadge status="verified" size="xs" />}
        </div>
        <span className="mt-1 inline-block rounded-full bg-stone-100 dark:bg-stone-800 px-2 py-0.5 text-[10px] font-semibold text-stone-500 dark:text-stone-400">
          {company.sector}
        </span>
        <div className="mt-1.5 flex items-center gap-1 text-xs text-stone-400">
          <MapPin className="w-3 h-3 text-green-600 flex-shrink-0" />
          <span className="truncate">{company.location}</span>
        </div>
        {/* Certs */}
        {company.certifications.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1">
            {company.certifications.slice(0, 2).map((cert) => (
              <span key={cert} className="rounded-full bg-green-50 dark:bg-green-950/40 border border-green-200/60 dark:border-green-800/40 px-2 py-0.5 text-[9px] font-semibold text-green-800 dark:text-green-300">
                {cert}
              </span>
            ))}
          </div>
        )}
      </div>

      <ChevronRight className="w-4 h-4 text-stone-300 group-hover:text-green-600 flex-shrink-0 mt-1 transition-colors" strokeWidth={2} />
    </div>
  );
});

const LocalStoresSection = memo(function LocalStoresSection({ selectedCity, onCityChange }) {
  const local = useMemo(() => companiesByCity(selectedCity), [selectedCity]);

  return (
    <section className="py-16 border-t border-stone-200/60 dark:border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              className="font-display text-xl font-extrabold text-stone-900 dark:text-white sm:text-2xl"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Tiendas de tu ciudad
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-stone-500 dark:text-stone-400">
              Descubre empresas agroindustriales locales con rutas de despacho cercanas.
            </p>
          </div>

          {/* Selector de ciudad en píldora */}
          <div className="relative flex flex-shrink-0 items-center">
            <MapPin className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-green-600" strokeWidth={2} />
            <select
              value={selectedCity}
              onChange={(e) => onCityChange(e.target.value)}
              aria-label="Elegir ciudad"
              className="cursor-pointer appearance-none rounded-full border border-stone-200/80 bg-white/90 dark:border-white/15 dark:bg-stone-900/90 py-2 pl-9 pr-9 text-xs font-bold text-stone-700 dark:text-stone-200 outline-none transition-colors hover:border-green-400 focus:ring-2 focus:ring-green-500/20 shadow-sm"
            >
              {COLOMBIAN_CITIES.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
            <ChevronRight className="pointer-events-none absolute right-3 h-3.5 w-3.5 rotate-90 text-stone-400" strokeWidth={2} />
          </div>
        </div>

        {/* Grid de tiendas */}
        {local.length === 0 ? (
          <div className="rounded-3xl border border-stone-200/80 bg-white/60 dark:border-white/10 dark:bg-stone-900/60 py-16 text-center backdrop-blur-xl">
            <span className="mb-3 block text-4xl">📍</span>
            <p className="text-sm font-semibold text-stone-600 dark:text-stone-300">
              Aún no hay empresas registradas en {selectedCity}
            </p>
            <p className="mt-1 text-xs text-stone-400">
              Nuevos productores y comercializadores se suman cada semana.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {local.slice(0, 6).map((company, idx) => (
              <Reveal key={company.id} delay={idx * 60}>
                <LocalStoreCard company={company} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
});

// ─── Directorio de Empresas ───────────────────────────────────────────────────

const CompanyDirectoryCard = memo(function CompanyDirectoryCard({ company }) {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => navigate(`/empresa/${company.slug}`)}
      className="group relative cursor-pointer overflow-hidden rounded-[2rem] border border-stone-200/80 bg-white/80 dark:border-white/10 dark:bg-stone-900/80 shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:border-green-300/60 hover:shadow-2xl"
    >
      {/* Cover con degradado atmosférico */}
      <div className={`h-28 bg-gradient-to-r ${company.coverColor} relative rounded-t-[2rem] overflow-hidden`}>
        <div className="absolute inset-0 bg-black/10" />
        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/40 to-transparent" />
        
        {/* Sector en píldora flotante */}
        <span className="absolute right-3.5 top-3.5 rounded-full border border-white/20 bg-black/40 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
          {company.sector}
        </span>
      </div>

      <div className="px-6 pb-6 pt-1">
        {/* Avatar */}
        <div
          className="w-16 h-16 -mt-9 rounded-2xl border-4 border-white dark:border-stone-900 shadow-xl overflow-hidden flex items-center justify-center bg-white relative z-10 transition-transform duration-300 group-hover:scale-105"
          style={{ borderColor: company.logoColor }}
        >
          {typeof company.logo === 'string' && (company.logo.startsWith('http://') || company.logo.startsWith('https://')) ? (
            <img src={company.logo} alt={company.name} width={64} height={64} className="w-full h-full object-cover" loading="lazy" decoding="async" />
          ) : (
            <span className="text-3xl">{company.logo}</span>
          )}
        </div>

        <div className="mt-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3
                className="font-bold text-stone-900 dark:text-stone-100 text-base group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors leading-tight"
                style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
              >
                {company.name}
              </h3>
            </div>
            <VerificationBadge status={company.verified ? 'verified' : 'unverified'} size="xs" />
          </div>

          <div className="flex items-center gap-1.5 text-stone-400 text-xs mt-1.5 mb-2.5">
            <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-stone-400" />
            <span className="truncate">{company.location}</span>
          </div>

          <p className="text-stone-500 dark:text-stone-400 text-xs leading-relaxed line-clamp-2 mb-4 font-normal">
            {company.description}
          </p>

          {/* Certificaciones en píldoras */}
          {company.certifications.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-1">
              {company.certifications.slice(0, 2).map((cert) => (
                <span key={cert} className="rounded-full bg-green-50 dark:bg-green-950/40 border border-green-200/60 dark:border-green-800/40 px-2.5 py-0.5 text-[9px] font-bold text-green-800 dark:text-green-300">
                  {cert}
                </span>
              ))}
              {company.certifications.length > 2 && (
                <span className="rounded-full bg-stone-100 dark:bg-stone-800 px-2 py-0.5 text-[9px] font-semibold text-stone-500">
                  +{company.certifications.length - 2}
                </span>
              )}
            </div>
          )}

          {/* Estadísticas */}
          <div className="flex items-center justify-between border-t border-stone-100 dark:border-white/5 pt-3.5 text-xs text-stone-500 dark:text-stone-400">
            <div className="flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-green-600 dark:text-green-400" />
              <span>{company.stats.products} productos</span>
            </div>
            <div className="flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-bold">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span>{company.stats.rating}</span>
            </div>
            <div className="text-green-700 dark:text-green-400 font-bold">
              {company.stats.sales} ventas
            </div>
          </div>

          {/* Botón Píldora */}
          <button
            onClick={(e) => { e.stopPropagation(); navigate(`/empresa/${company.slug}`); }}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-stone-200/80 bg-stone-50/80 dark:border-white/10 dark:bg-stone-800/80 py-2.5 text-xs font-bold text-stone-800 dark:text-stone-200 transition-all hover:bg-green-800 hover:border-green-800 hover:text-white active:scale-95"
          >
            <Store className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Explorar local</span>
            <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
});

const CompanyListRow = memo(function CompanyListRow({ company }) {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => navigate(`/empresa/${company.slug}`)}
      className="group flex cursor-pointer items-center gap-5 rounded-2xl border border-stone-200/70 bg-white/80 p-5 shadow-sm backdrop-blur-xl transition-all duration-300 hover:border-green-300/60 hover:shadow-lg dark:border-white/10 dark:bg-stone-900/80"
    >
      <div
        className="w-14 h-14 rounded-2xl overflow-hidden flex items-center justify-center text-2xl flex-shrink-0 bg-white shadow-sm"
        style={{ border: `2px solid ${company.logoColor}` }}
      >
        {typeof company.logo === 'string' && (company.logo.startsWith('http://') || company.logo.startsWith('https://')) ? (
          <img src={company.logo} alt={company.name} width={56} height={56} loading="lazy" decoding="async" className="w-full h-full object-cover" />
        ) : (
          <span className="text-2xl">{company.logo}</span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3
            className="font-bold text-stone-900 dark:text-stone-100 text-sm group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors leading-tight"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            {company.name}
          </h3>
          <VerificationBadge status={company.verified ? 'verified' : 'unverified'} size="xs" />
        </div>
        <div className="flex items-center gap-2 text-xs text-stone-400 mt-1 min-w-0">
          <span className="rounded-full bg-stone-100 dark:bg-stone-800 px-2 py-0.5 font-semibold text-stone-600 dark:text-stone-300">{company.sector}</span>
          <span className="flex items-center gap-1 min-w-0">
            <MapPin className="w-3 h-3 flex-shrink-0 text-stone-400" />
            <span className="truncate">{company.location}</span>
          </span>
        </div>
        <p className="text-stone-500 dark:text-stone-400 text-xs truncate mt-1.5">{company.description}</p>
      </div>
      <div className="text-right flex-shrink-0 hidden sm:block">
        <div className="flex items-center gap-1 justify-end text-xs text-amber-600 dark:text-amber-400 font-bold">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          {company.stats.rating}
        </div>
        <div className="text-green-700 dark:text-green-400 font-bold text-xs mt-0.5">{company.stats.sales} ventas</div>
        <span className="mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
          {company.stats.products} productos
        </span>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); navigate(`/empresa/${company.slug}`); }}
        className="hidden flex-shrink-0 items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-4 py-2 text-xs font-bold text-stone-700 transition-all hover:bg-green-800 hover:text-white active:scale-95 lg:inline-flex dark:border-white/10 dark:bg-stone-800 dark:text-stone-200"
      >
        <Store className="w-3.5 h-3.5" strokeWidth={1.75} />
        <span>Ver local</span>
        <ChevronRight className="w-3 h-3" strokeWidth={2} />
      </button>
    </div>
  );
});

const sectors = ['Todos', 'Café', 'Cacao', 'Frutas', 'Hortalizas', 'Lácteos', 'Insumos', 'Maquinaria'];

function CompanyDirectorySection({ searchQuery, activeSector, onSectorChange }) {
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [viewMode, setViewMode] = useState('grid');

  const filtered = useMemo(() =>
    companies
      .filter((c) => {
        const matchSearch =
          !searchQuery ||
          normalize(c.name).includes(normalize(searchQuery)) ||
          normalize(c.location).includes(normalize(searchQuery)) ||
          normalize(c.sector).includes(normalize(searchQuery)) ||
          normalize(c.description).includes(normalize(searchQuery));
        const matchSector = activeSector === 'Todos' || normalize(c.sector) === normalize(activeSector);
        const matchVerified = !verifiedOnly || c.verified;
        return matchSearch && matchSector && matchVerified;
      })
      .sort((a, b) => searchQuery ? b.stats.rating - a.stats.rating : a.id - b.id),
    [searchQuery, activeSector, verifiedOnly]
  );

  return (
    <section id="directorio" className="scroll-mt-[calc(var(--header-h)_+_1.25rem)] py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Barra de control en cristal refinado */}
        <div className="glass-panel mb-8 rounded-[2rem] p-6 sm:p-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-stone-200/80 bg-white/70 px-3 py-1 text-[11px] font-semibold text-stone-600 dark:border-white/10 dark:bg-stone-900/60 dark:text-stone-300">
                <Building2 className="w-3.5 h-3.5 text-agro-600 dark:text-agro-400" strokeWidth={1.75} />
                <span>Directorio Empresarial</span>
              </div>
              <h2 className="mt-2.5 font-display text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl dark:text-white">
                Red de Productores y Proveedores del Agro
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-stone-500 dark:text-stone-400">
                <span className="font-semibold text-agro-700 dark:text-agro-400">{filtered.length} empresas</span> encontradas
                {activeSector !== 'Todos' ? ` · Filtrando por "${activeSector}"` : ' · Todos los sectores agroindustriales'}
              </p>
            </div>

            {/* Controles */}
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => setVerifiedOnly(!verifiedOnly)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all active:scale-95 ${
                  verifiedOnly
                    ? 'bg-agro-700 text-white shadow-lg shadow-agro-900/20'
                    : 'border border-stone-200/80 bg-white/70 text-stone-700 hover:border-agro-600 hover:text-agro-700 dark:border-white/10 dark:bg-stone-800/80 dark:text-stone-300'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Solo verificadas</span>
              </button>
              <div className="flex items-center gap-1 rounded-full border border-stone-200/80 bg-white/70 p-1 dark:border-white/10 dark:bg-stone-800/80">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`rounded-full p-2 transition-all ${viewMode === 'grid' ? 'bg-agro-700 text-white shadow-sm' : 'text-stone-500 hover:text-agro-700 dark:text-stone-400'}`}
                  title="Vista cuadrícula"
                  aria-label="Vista cuadrícula"
                >
                  <Grid3X3 className="w-4 h-4" strokeWidth={1.75} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`rounded-full p-2 transition-all ${viewMode === 'list' ? 'bg-agro-700 text-white shadow-sm' : 'text-stone-500 hover:text-agro-700 dark:text-stone-400'}`}
                  title="Vista lista"
                  aria-label="Vista lista"
                >
                  <List className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </div>
            </div>
          </div>

          {/* Filtros de sector en pills modernos */}
          <div className="mt-6 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {sectors.map((s) => (
              <button
                key={s}
                onClick={() => onSectorChange?.(s)}
                className={`flex-shrink-0 cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all active:scale-95 ${
                  activeSector === s
                    ? 'bg-agro-700 text-white shadow-md shadow-agro-900/25 ring-2 ring-agro-600/30'
                    : 'border border-stone-200/80 bg-white/60 text-stone-600 hover:border-agro-600 hover:text-agro-700 dark:border-white/10 dark:bg-stone-800/60 dark:text-stone-300 dark:hover:bg-stone-700/60'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="glass-panel rounded-3xl py-20 text-center">
            <span className="mb-4 block text-5xl">🏢</span>
            <h3 className="mb-2 text-lg font-semibold text-stone-700">No encontramos empresas</h3>
            <p className="text-sm text-stone-400">Intenta ajustar tu búsqueda o categoría</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {filtered.map((company, idx) => (
              <Reveal key={company.id} delay={(idx % 3) * 80} className="h-full">
                <CompanyDirectoryCard company={company} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="space-y-3.5">
            {filtered.map((company, idx) => (
              <Reveal key={company.id} delay={idx * 50}>
                <CompanyListRow company={company} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

// ─── Ranking Modal ────────────────────────────────────────────────────────────

function RankingModal({ rows, onClose, onSelect }) {
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[300] flex items-start justify-center p-4 sm:p-6 overflow-y-auto bg-black/50 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="glass-panel relative my-4 w-full max-w-3xl overflow-hidden rounded-3xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-green-950 via-green-900 to-emerald-900 p-6 text-white">
          <div className="absolute inset-0 opacity-15" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.4) 1px, transparent 1px)', backgroundSize: '18px 18px' }} />
          <div className="relative flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-white/15 shadow-md">
                <Trophy className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h3 className="text-base font-bold leading-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  Las {rows.length} mejores empresas del mes
                </h3>
                <p className="mt-0.5 text-xs text-green-100/70">
                  Ranking CropFind · ventas del mes + calificación de compradores
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="flex-shrink-0 rounded-lg bg-white/15 p-2 text-white transition-colors hover:bg-white/25"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Listado */}
        <div className="max-h-[68vh] divide-y divide-stone-200/60 overflow-y-auto">
          {rows.map((row) => {
            const c = row.company;
            return (
              <div key={c.id} className="glass-row flex items-center gap-4 p-5">
                <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-stone-900 text-xs font-bold text-amber-400">
                  {row.rank}
                </span>
                <span
                  className="w-11 h-11 rounded-xl overflow-hidden flex items-center justify-center bg-white shadow-sm flex-shrink-0"
                  style={{ border: `2px solid ${c.logoColor}` }}
                >
                  {typeof c.logo === 'string' && (c.logo.startsWith('http://') || c.logo.startsWith('https://')) ? (
                    <img src={c.logo} alt={c.name} width={44} height={44} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xl">{c.logo}</span>
                  )}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-stone-800 text-sm truncate">{c.name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-stone-400 mt-0.5">
                    <span className="chip-muted rounded-full px-2 py-0.5 font-medium text-stone-500">{c.sector}</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{c.location}</span>
                    </span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0 hidden sm:block">
                  <div className="flex items-center gap-0.5 justify-end text-xs text-amber-600 font-semibold">
                    {row.ratingAvg.toFixed(1)} <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  </div>
                  <div className="text-xs font-bold text-green-700 mt-0.5">
                    {row.monthlySales} ventas<br />
                    <span className="text-[9px] text-stone-400 font-medium">este mes</span>
                  </div>
                </div>
                <button
                  onClick={() => onSelect(c.slug)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green-700 hover:bg-green-600 text-white text-xs font-semibold transition-all hover:scale-105 active:scale-95 flex-shrink-0 shadow-md shadow-green-900/20"
                >
                  Ver empresa
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>,
    document.body
  );
}

// ─── Página Principal ─────────────────────────────────────────────────────────

function MarketHeroHeader({
  currentTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  onClearSearch,
  user,
  openAuth,
  dark,
  onToggleDark,
  productsCount = 36,
  companiesCount = 24,
}) {
  const [heroCollapsed, setHeroCollapsed] = useState(false);
  const [searchPanelOpen, setSearchPanelOpen] = useState(false);
  const popularKeywords = ['Café Especial', 'Aguacate Hass', 'Cacao Fino', 'Fertilizantes', 'Frutas', 'Lácteos'];

  // Cierra el panel de búsqueda al hacer click fuera o al cambiar de tab
  const closeSearchPanel = () => setSearchPanelOpen(false);

  return (
    <section className={`relative overflow-hidden bg-gradient-to-b from-[#07170E] via-[#0B2114] to-[#08170D] transition-all duration-300 text-white border-b border-white/5 ${
      heroCollapsed
        ? 'pt-[calc(var(--header-h)_+_1.25rem)] pb-4 sm:pt-[calc(var(--header-h)_+_1.5rem)] sm:pb-5'
        : 'pt-[calc(var(--header-h)_+_1.75rem)] pb-7 sm:pt-[calc(var(--header-h)_+_2.25rem)] sm:pb-9'
    }`}>
      {/* Luces y auras atmosféricas de fondo */}
      <div className="pointer-events-none absolute inset-0 -z-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-36 left-1/2 -translate-x-1/2 h-[34rem] w-[46rem] rounded-full bg-gradient-to-b from-green-500/20 via-emerald-600/10 to-transparent blur-[120px]" />
        <div className="absolute top-1/4 -right-36 h-[24rem] w-[24rem] rounded-full bg-amber-400/10 blur-[100px]" />
        <div className="absolute bottom-0 -left-20 h-[26rem] w-[26rem] rounded-full bg-lime-400/10 blur-[110px]" />
        <div className="absolute inset-0 opacity-[0.04] bg-[radial-gradient(circle,rgba(255,255,255,0.8)_1px,transparent_1px)] [background-size:24px_24px]" />
      </div>

      {/* Tipografía monumental fantasma de fondo (solo en vista expandida) */}
      {!heroCollapsed && (
        <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex items-center justify-center select-none overflow-hidden opacity-[0.03] dark:opacity-[0.05]" aria-hidden="true">
          <span className="text-[12vw] font-black tracking-tight whitespace-nowrap text-white font-display">
            MERCADO AGRO
          </span>
        </div>
      )}

      {/* Panel de búsqueda deslizable desde la izquierda (visible solo cuando heroCollapsed) */}
      {heroCollapsed && (
        <AnimatePresence>
          {searchPanelOpen && (
            <>
              <motion.div
                key="search-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={closeSearchPanel}
                className="fixed inset-0 z-[90] bg-black/40 backdrop-blur-sm"
              />
              <motion.aside
                key="search-panel"
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', stiffness: 340, damping: 28 }}
                className="fixed inset-y-0 left-0 z-[100] w-full max-w-[360px] sm:max-w-[420px] bg-gradient-to-b from-[#07170E] via-[#0B2114] to-[#08170D] border-r border-white/5 shadow-2xl shadow-black/50"
              >
                <div className="flex flex-col h-full">
                  {/* Header del panel */}
                  <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-4">
                    <h3 className="font-display text-xl font-bold text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                      Buscar
                    </h3>
                    <button
                      onClick={closeSearchPanel}
                      className="flex-shrink-0 rounded-lg p-2 text-stone-400 transition-colors hover:text-white hover:bg-white/10"
                      aria-label="Cerrar búsqueda"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Buscador */}
                  <div className="flex-1 overflow-y-auto px-4 py-4">
                    <div className="relative group">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-lime-300 pointer-events-none" strokeWidth={1.75} />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder={
                          currentTab === 'productos'
                            ? 'Buscar café especial, aguacate hass, cacao, fertilizantes...'
                            : 'Buscar empresas, cooperativas, ubicación o especialidad...'
                        }
                        className="w-full rounded-full border border-white/20 bg-white/10 py-3.5 pl-12 pr-11 text-sm text-white placeholder-stone-400 outline-none backdrop-blur-xl shadow-xl transition-all hover:bg-white/15 focus:border-lime-400 focus:bg-stone-900/80 focus:ring-4 focus:ring-lime-400/20"
                        autoFocus
                      />
                      {searchQuery && (
                        <button
                          onClick={onClearSearch}
                          className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full p-1 text-stone-400 hover:text-white hover:bg-white/20 transition-colors"
                          aria-label="Limpiar búsqueda"
                        >
                          <X className="h-5 w-5" strokeWidth={2} />
                        </button>
                      )}
                    </div>

                    {/* Sugerencias rápidas */}
                    <div className="mt-6">
                      <span className="block text-[11px] font-medium text-stone-400 mb-3">Populares:</span>
                      <div className="flex flex-wrap gap-2">
                        {popularKeywords.map((kw) => (
                          <button
                            key={kw}
                            onClick={() => {
                              onSearchChange(kw);
                              if (currentTab !== 'productos') onTabChange('productos');
                              closeSearchPanel();
                            }}
                            className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-stone-300 transition-all hover:border-lime-400/40 hover:bg-white/10 hover:text-white active:scale-95"
                          >
                            {kw}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Historial / sugerencias contextuales */}
                    <div className="mt-8 pt-6 border-t border-white/10">
                      <p className="text-xs text-stone-400 mb-3">También puedes buscar por:</p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {[
                          { label: 'Categoría', keywords: ['Café', 'Cacao', 'Frutas', 'Hortalizas', 'Lácteos', 'Insumos', 'Maquinaria'] },
                          { label: 'Región', keywords: ['Huila', 'Antioquia', 'Valle', 'Boyacá', 'Cundinamarca', 'Tolima'] },
                          { label: 'Certificación', keywords: ['Orgánico', 'Rainforest', 'GlobalG.A.P.', 'Fair Trade', 'ICA'] },
                        ].map((group) => (
                          <div key={group.label} className="bg-white/5 rounded-xl p-3">
                            <p className="text-[11px] font-semibold text-stone-300/80 mb-2">{group.label}</p>
                            <div className="flex flex-wrap gap-1.5">
                              {group.keywords.map((kw) => (
                                <button
                                  key={kw}
                                  onClick={() => { onSearchChange(kw); closeSearchPanel(); }}
                                  className="text-xs text-stone-300 hover:text-lime-300 transition-colors px-2 py-1 rounded bg-white/5 hover:bg-white/10"
                                >
                                  {kw}
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      )}

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Barra superior de micro-utilidades y botón de ocultar portada */}
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-lime-300 backdrop-blur-md shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" strokeWidth={1.75} />
            <span className="hidden sm:inline">Mercado Digital Mayorista</span>
            <span className="sm:hidden">Mercado B2B</span>
            <span className="h-1.5 w-1.5 rounded-full bg-lime-400 animate-pulse" />
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle dark={dark} onToggle={onToggleDark} />
            
            {/* Botón de búsqueda (visible solo cuando heroCollapsed) */}
            {heroCollapsed && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ type: 'spring', stiffness: 340, damping: 28 }}
                onClick={() => setSearchPanelOpen(true)}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-stone-300 backdrop-blur-md transition-all hover:bg-white/20 hover:text-white"
                aria-label="Abrir búsqueda"
              >
                <Search className="h-5 w-5" strokeWidth={1.75} />
              </motion.button>
            )}
          </div>
        </div>

        {/* Título principal (solo cuando no está colapsado) */}
        {!heroCollapsed && (
          <div className="text-center max-w-3xl mx-auto animate-fade-in">
            <h1
              className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Mercado Digital{' '}
              <span className="bg-gradient-to-r from-lime-300 via-emerald-200 to-amber-300 bg-clip-text text-transparent">
                Agroindustrial
              </span>
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-stone-300/80 max-w-xl mx-auto font-normal leading-relaxed">
              Abastecimiento directo y transparente del campo a tu empresa. Cotiza cosechas frescas y conecta con productores verificados.
            </p>
          </div>
        )}

        {/* Segmented Pill Tabs Dock (SOLO cuando NO está colapsado) */}
        {!heroCollapsed && (
          <div className="flex justify-center mt-5">
            <div className="inline-flex items-center p-1 rounded-full bg-white/10 backdrop-blur-xl border border-white/15 shadow-2xl shadow-black/30">
              <button
                onClick={() => onTabChange('productos')}
                className={`flex items-center gap-1.5 sm:gap-2 rounded-full px-4 sm:px-5 py-2 text-xs sm:text-sm font-bold transition-all active:scale-95 ${
                  currentTab === 'productos'
                    ? 'bg-agro-700 text-white shadow-lg shadow-agro-900/40 ring-1 ring-lime-400/30'
                    : 'text-stone-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <Package className="w-3.5 sm:w-4 h-3.5 sm:h-4" strokeWidth={1.75} />
                <span>Productos</span>
                <span className={`text-[10px] sm:text-[11px] px-1.5 py-0.2 rounded-full ${currentTab === 'productos' ? 'bg-white/20 text-white' : 'bg-white/10 text-stone-400'}`}>
                  {productsCount}
                </span>
              </button>

              <button
                onClick={() => onTabChange('empresas')}
                className={`flex items-center gap-1.5 sm:gap-2 rounded-full px-4 sm:px-5 py-2 text-xs sm:text-sm font-bold transition-all active:scale-95 ${
                  currentTab === 'empresas'
                    ? 'bg-agro-700 text-white shadow-lg shadow-agro-900/40 ring-1 ring-lime-400/30'
                    : 'text-stone-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <Building2 className="w-3.5 sm:w-4 h-3.5 sm:h-4" strokeWidth={1.75} />
                <span>Directorio</span>
                <span className={`text-[10px] sm:text-[11px] px-1.5 py-0.2 rounded-full ${currentTab === 'empresas' ? 'bg-white/20 text-white' : 'bg-white/10 text-stone-400'}`}>
                  {companiesCount}
                </span>
              </button>

              <button
                onClick={() => {
                  if (user) {
                    onTabChange('vender');
                  } else {
                    openAuth?.('login');
                  }
                }}
                className={`flex items-center gap-1.5 sm:gap-2 rounded-full px-4 sm:px-5 py-2 text-xs sm:text-sm font-bold transition-all active:scale-95 ${
                  currentTab === 'vender'
                    ? 'bg-agro-700 text-white shadow-lg shadow-agro-900/40 ring-1 ring-lime-400/30'
                    : 'text-amber-300 hover:text-amber-200 hover:bg-white/10'
                }`}
              >
                <Tag className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-amber-300" strokeWidth={1.75} />
                <span>Vender</span>
                {!user && (
                  <span className="text-[9px] sm:text-[10px] px-1.5 py-0.2 rounded-full bg-amber-400/20 text-amber-200 border border-amber-400/30">
                    Pro
                  </span>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Buscador flotante en cápsula (SOLO cuando NO está colapsado) */}
        {!heroCollapsed && currentTab !== 'vender' && (
          <div className="max-w-2xl mx-auto mt-5">
            <div className="relative group">
              <Search className="absolute left-4 sm:left-5 top-1/2 -translate-y-1/2 h-4 sm:h-5 w-4 sm:w-5 text-lime-300 pointer-events-none transition-colors group-focus-within:text-lime-400" strokeWidth={1.75} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={
                  currentTab === 'productos'
                    ? 'Buscar café especial, aguacate hass, cacao, fertilizantes...'
                    : 'Buscar empresas, cooperativas, ubicación o especialidad...'
                }
                className="w-full rounded-full border border-white/20 bg-white/10 py-3 sm:py-3.5 pl-11 sm:pl-13 pr-11 text-xs sm:text-sm text-white placeholder-stone-400 outline-none backdrop-blur-xl shadow-2xl transition-all hover:bg-white/15 focus:border-lime-400 focus:bg-stone-900/80 focus:ring-4 focus:ring-lime-400/20"
              />
              {searchQuery && (
                <button
                  onClick={onClearSearch}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-stone-400 hover:text-white hover:bg-white/20 transition-colors"
                  aria-label="Limpiar búsqueda"
                >
                  <X className="h-4 w-4" strokeWidth={2} />
                </button>
              )}
            </div>

            {/* Sugerencias rápidas (solo en vista expandida) */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-xs text-stone-300/70">
              <span className="text-[11px] font-medium text-stone-400 mr-1">Populares:</span>
              {popularKeywords.map((kw) => (
                <button
                  key={kw}
                  onClick={() => {
                    onSearchChange(kw);
                    if (currentTab !== 'productos') onTabChange('productos');
                  }}
                  className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-stone-300 transition-all hover:border-lime-400/40 hover:bg-white/10 hover:text-white active:scale-95"
                >
                  {kw}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Flecha de colapso — siempre visible */}
        <div className="flex justify-center mt-5">
          <button
            type="button"
            onClick={() => setHeroCollapsed((prev) => !prev)}
            className="group flex flex-col items-center gap-1 text-stone-400 hover:text-white transition-colors"
            title={heroCollapsed ? 'Expandir portada' : 'Ocultar portada'}
            aria-label={heroCollapsed ? 'Expandir portada' : 'Ocultar portada'}
          >
            <span className="text-[10px] font-medium tracking-wide uppercase opacity-60 group-hover:opacity-100 transition-opacity">
              {heroCollapsed ? 'Expandir' : 'Ocultar portada'}
            </span>
            <div className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-white/8 group-hover:bg-white/20 group-hover:border-white/30 transition-all shadow-sm backdrop-blur-md">
              {heroCollapsed
                ? <ChevronDown className="w-4 h-4 text-lime-300" strokeWidth={2} />
                : <ChevronUp className="w-4 h-4 text-stone-300 group-hover:text-white" strokeWidth={2} />
              }
            </div>
          </button>
        </div>

        {/* Micro-puntos de valor (solo en vista expandida) */}
        {!heroCollapsed && (
          <div className="mt-7 pt-5 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
            <div className="flex items-center gap-2 text-stone-300 text-xs">
              <CheckCircle2 className="w-4 h-4 text-lime-400 flex-shrink-0" strokeWidth={1.75} />
              <span>Productores Verificados</span>
            </div>
            <div className="flex items-center gap-2 text-stone-300 text-xs">
              <CheckCircle2 className="w-4 h-4 text-lime-400 flex-shrink-0" strokeWidth={1.75} />
              <span>Cotización Directa</span>
            </div>
            <div className="flex items-center gap-2 text-stone-300 text-xs">
              <CheckCircle2 className="w-4 h-4 text-lime-400 flex-shrink-0" strokeWidth={1.75} />
              <span>Precios Mayoristas</span>
            </div>
            <div className="flex items-center gap-2 text-stone-300 text-xs">
              <CheckCircle2 className="w-4 h-4 text-lime-400 flex-shrink-0" strokeWidth={1.75} />
              <span>Cobertura Nacional</span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default function MarketplacePage() {
  const navigate = useNavigate();
  const { user, openAuth } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') ?? '');
  const [activeSector, setActiveSector] = useState(() => searchParams.get('sector') ?? 'Todos');
  const [selectedCity, setSelectedCity] = useState('Bogotá');
  const [rankingOpen, setRankingOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(() => (searchParams.get('sector') || searchParams.get('search') ? 'empresas' : 'productos'));
  const [productCategory, setProductCategory] = useState('Todos');
  const [sortBy, setSortBy] = useState('recomendados');
  const [discountProduct, setDiscountProduct] = useState(null);
  const [dark, setDark] = useState(false);
  const [cartScrolled, setCartScrolled] = useState(false);
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const currentTab = activeTab === 'vender' && !user ? 'empresas' : activeTab;

  // Top 20 del ranking mensual (solo verificadas)
  const destacadas = useMemo(
    () => buildMonthlyRanking(companies.filter((c) => c.verified)).slice(0, 20),
    []
  );

  // Sync search params → URL
  useEffect(() => {
    const params = new URLSearchParams(searchParams);
    if (searchQuery) params.set('search', searchQuery);
    else params.delete('search');
    if (activeSector !== 'Todos') params.set('sector', activeSector);
    else params.delete('sector');
    params.delete('product');
    setSearchParams(params, { replace: true });
  }, [searchQuery, activeSector]);

  // Deep link de la búsqueda global: /empresas?product=ID abre el detalle.
  useEffect(() => {
    const pid = Number(searchParams.get('product'));
    if (!pid) return;
    const found = products.find((p) => p.id === pid);
    if (found) {
      setActiveTab('productos');
      setDiscountProduct(found);
    }
  }, [searchParams]);

  useEffect(() => {
    const onScroll = () => {
      setCartScrolled(window.scrollY > 240);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSectorSelect = (sector) => {
    setActiveSector(sector);
    // Scroll suave al directorio
    setTimeout(() => {
      document.getElementById('directorio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  return (
<main className={`relative min-h-screen transition-colors duration-300 ${dark ? 'mercado-dark' : ''}`}>
      {/* Fondo ambiente (capa fija tras el contenido) */}
      <div className="market-bg pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="market-blob absolute -left-40 -top-48 h-[34rem] w-[34rem] rounded-full bg-green-200/50 blur-3xl" />
        <div className="market-blob absolute -right-48 top-1/4 h-[38rem] w-[38rem] rounded-full bg-amber-100/70 blur-3xl" />
        <div className="market-blob absolute -bottom-56 left-1/4 h-[32rem] w-[32rem] rounded-full bg-emerald-100/60 blur-3xl" />
      </div>

      <MarketHeroHeader
        currentTab={currentTab}
        onTabChange={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onClearSearch={() => setSearchQuery('')}
        user={user}
        openAuth={openAuth}
        cartScrolled={cartScrolled}
        dark={dark}
        onToggleDark={() => setDark((v) => !v)}
        productsCount={45}
        companiesCount={companies.length}
      />

      {/* Botón flotante carrito (derecha) y menú filtros (izquierda) */}
      <FloatingCartButton />
      <FloatingFilterMenuWrapper
        isOpen={filterMenuOpen}
        onToggle={() => setFilterMenuOpen((v) => !v)}
        category={productCategory}
        onCategoryChange={setProductCategory}
        sort={sortBy}
        onSortChange={setSortBy}
        hasActiveFilters={
          productCategory !== 'Todos' ||
          sortBy !== 'recomendados'
        }
      />

      {/* Tablero de precios */}
      <PriceTicker />

      {/* ══ MERCADO: PRODUCTOS ═══════════════════════════════════════════════ */}
      {currentTab === 'vender' ? (
        <SellSection user={user} />
      ) : currentTab === 'productos' ? (
        <>
          <ProductMarketSection
            searchQuery={searchQuery}
            category={productCategory}
            onCategoryChange={setProductCategory}
            sort={sortBy}
            onSortChange={setSortBy}
          />

          {/* ══ DESCUENTOS DE LA SEMANA ══════════════════════════════════════════ */}
          <WeeklyDiscounts onSelect={setDiscountProduct} />

          {/* ══ NUEVOS PRODUCTOS ═══════════════════════════════════════════════════ */}
          <ProductSection
            title="Nuevos productos"
            subtitle="Lo último en llegar al catálogo"
            filterFn={(p) => p.id >= 23}
            linkHref="/empresas?tab=productos&sort=newest"
            linkText="Ver novedades"
          />

          {/* ══ TENDENCIAS Y MÁS VENDIDOS ════════════════════════════════════════════ */}
          <ProductSection
            title="Tendencias y más vendidos"
            subtitle="Productos con mayor rotación este mes"
            filterFn={(p) => p.featured}
            linkHref="/empresas?tab=productos&sort=popular"
            linkText="Ver ranking"
          />

          {/* ══ LISTOS PARA EXPORTAR ═════════════════════════════════════════════════════ */}
          <ProductSection
            title="Listos para exportar"
            subtitle="Con certificación y logística internacional"
            filterFn={(p) => (p.tags || []).some((t) => t.toLowerCase().includes('export'))}
            linkHref="/empresas?tab=productos&tag=exportacion"
            linkText="Ver catálogo exportación"
          />

          {/* ══ ORGÁNICOS Y SOSTENIBLES ════════════════════════════════════════════════════ */}
          <ProductSection
            title="Orgánicos y sostenibles"
            subtitle="Certificados orgánicos, biodinámicos y ecológicos"
            filterFn={(p) => (p.tags || []).some((t) => ['orgánico', 'orgánica', 'sostenible', 'ecológico'].includes(t.toLowerCase()))}
            linkHref="/empresas?tab=productos&tag=organico"
            linkText="Ver productos eco"
          />
        </>
      ) : (
        <>
          {/* ══ RED DE PROVEEDORES Y EMPRESAS DEL AGRO (INICIO) ═════════════== */}
          <CompanyDirectorySection
            searchQuery={searchQuery}
            activeSector={activeSector}
            onSectorChange={handleSectorSelect}
          />

          {/* ══ EMPRESAS DESTACADAS DEL MES (PENÚLTIMO) ══════════════════════ */}
          <PodiumSection rows={destacadas} onOpenRanking={() => setRankingOpen(true)} />

          {/* ══ TIENDAS DE TU CIUDAD (ÚLTIMO) ════════════════════════════════ */}
          <LocalStoresSection selectedCity={selectedCity} onCityChange={setSelectedCity} />

          {/* ══ RANKING MODAL ════════════════════════════════════════════════ */}
          {rankingOpen && (
            <RankingModal
              rows={destacadas}
              onClose={() => setRankingOpen(false)}
              onSelect={(slug) => { setRankingOpen(false); navigate(`/empresa/${slug}`); }}
            />
          )}
        </>
      )}

      {/* ══ DETALLE DEL PRODUCTO EN DESCUENTO ════════════════════════════════ */}
      <ProductDetailModal
        product={discountProduct}
        onClose={() => setDiscountProduct(null)}
      />
    </main>
  );
}