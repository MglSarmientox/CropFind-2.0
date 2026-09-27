import { useMemo, useState, useEffect, memo } from 'react';
import { createPortal } from 'react-dom';
import {
  Search, X, MapPin, ShieldCheck, Trophy, Star,
  ChevronRight, Store, Building2, ListOrdered,
  Crown, Medal, Award, Sparkles,
  Grid3X3, List,
  Package,
} from 'lucide-react';
import { companies } from '../data/mockData';
import VerificationBadge from '../components/ui/VerificationBadge';
import Reveal from '../components/ui/Reveal';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { buildMonthlyRanking } from '../utils/monthlyRanking';
import ProductMarketSection from '../components/market/ProductMarketSection';
import WeeklyDiscounts from '../components/market/WeeklyDiscounts';
import PriceTicker from '../components/home/PriceTicker';
import ProductDetailModal from '../components/ui/ProductDetailModal';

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
    ringClass: 'ring-4 ring-amber-400 ring-offset-2',
    badgeClass: 'bg-gradient-to-br from-amber-400 to-yellow-500 text-amber-950',
    cardClass: 'bg-gradient-to-b from-amber-50 to-white border-amber-200 shadow-amber-100/70',
    glowClass: 'shadow-2xl shadow-amber-200/60',
    order: 2, // centro en desktop
    lift: '-translate-y-4',
  },
  2: {
    label: '#2 Top Empresa',
    icon: Medal,
    ringClass: 'ring-4 ring-stone-400 ring-offset-2',
    badgeClass: 'bg-gradient-to-br from-stone-300 to-stone-400 text-stone-800',
    cardClass: 'bg-gradient-to-b from-stone-50 to-white border-stone-200 shadow-stone-100/70',
    glowClass: 'shadow-xl shadow-stone-200/50',
    order: 1,
    lift: '',
  },
  3: {
    label: '#3 Top Empresa',
    icon: Award,
    ringClass: 'ring-4 ring-orange-400 ring-offset-2',
    badgeClass: 'bg-gradient-to-br from-orange-700 to-amber-800 text-amber-100',
    cardClass: 'bg-gradient-to-b from-orange-50 to-white border-orange-200 shadow-orange-100/70',
    glowClass: 'shadow-xl shadow-orange-200/50',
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
      className={`relative flex flex-col items-center rounded-3xl border p-6 cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl ${cfg.cardClass} ${cfg.glowClass} ${cfg.lift}`}
      style={{ order: cfg.order }}
      onClick={() => navigate(`/empresa/${c.slug}`)}
    >
      {/* Insignia de posición */}
      <span className={`absolute -top-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold shadow-md ${cfg.badgeClass}`}>
        <Icon className="w-3.5 h-3.5" />
        {cfg.label}
      </span>

      {/* Avatar con cover de fondo */}
      <div className={`relative w-20 h-20 rounded-2xl flex items-center justify-center overflow-hidden bg-white mt-2 ${cfg.ringClass}`}
        style={{ border: `3px solid ${c.logoColor}` }}>
        {typeof c.logo === 'string' && (c.logo.startsWith('http://') || c.logo.startsWith('https://')) ? (
          <img src={c.logo} alt={c.name} className="w-full h-full object-cover" loading="lazy" decoding="async" />
        ) : (
          <span className="text-4xl">{c.logo}</span>
        )}
      </div>

      {/* Info */}
      <div className="text-center mt-4 flex-1">
        <h3 className="font-bold text-stone-800 text-sm leading-tight">{c.name}</h3>
        <div className="flex items-center justify-center gap-1 mt-1">
          <span className="text-xs px-2 py-0.5 rounded-full bg-stone-100 text-stone-500 font-medium">{c.sector}</span>
          {c.verified && <VerificationBadge status="verified" size="xs" />}
        </div>
        <div className="flex items-center justify-center gap-1 text-stone-400 text-xs mt-2">
          <MapPin className="w-3 h-3 flex-shrink-0" />
          <span className="truncate max-w-[160px]">{c.location}</span>
        </div>
        <p className="text-stone-500 text-xs leading-relaxed line-clamp-2 mt-2 max-w-[200px] mx-auto">
          {c.description}
        </p>

        {/* Rating + ventas */}
        <div className="flex items-center justify-center gap-3 mt-3 text-xs">
          <span className="flex items-center gap-0.5 text-amber-600 font-semibold">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {row.ratingAvg.toFixed(1)}
          </span>
          <span className="text-stone-300">·</span>
          <span className="text-green-700 font-semibold">{row.monthlySales} ventas/mes</span>
        </div>
      </div>

      {/* CTA */}
      <button
        onClick={(e) => { e.stopPropagation(); navigate(`/empresa/${c.slug}`); }}
        className="mt-5 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-green-700 hover:bg-green-600 active:scale-95 text-white text-xs font-bold transition-all shadow-md shadow-green-900/20"
      >
        <Store className="w-3.5 h-3.5" />
        Ver tienda
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
});

const PodiumSection = memo(function PodiumSection({ rows, onOpenRanking }) {
  const top3 = rows.slice(0, 3);
  return (
    <section className="py-14 bg-gradient-to-b from-white to-stone-50/70 relative overflow-hidden">
      {/* Decoración sutil */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-300/40 to-transparent" />
      <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-[700px] h-[300px] rounded-full bg-amber-50/60 blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header de sección */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-bold mb-3">
              <Trophy className="w-3.5 h-3.5" />
              Ranking CropFind · {new Date().toLocaleDateString('es-CO', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase())}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-800" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Empresas Destacadas del Mes
            </h2>
            <p className="text-stone-400 text-sm mt-1 max-w-lg">
              Evaluamos cada mes las empresas verificadas según sus ventas y calificaciones de los compradores.
            </p>
          </div>
          <button
            onClick={onOpenRanking}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold hover:bg-amber-100 hover:scale-105 active:scale-95 transition-all flex-shrink-0"
          >
            <ListOrdered className="w-3.5 h-3.5" />
            Ver ranking completo
          </button>
        </div>

        {/* Podio — en mobile se apilan, en sm+ van en fila con el nº1 en el centro */}
        <div className="flex flex-col sm:flex-row items-stretch gap-4 sm:gap-5 lg:gap-6">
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
      className="bg-white rounded-2xl border border-stone-100 shadow-sm hover:shadow-lg hover:border-green-200 transition-all duration-300 cursor-pointer group p-5 flex items-start gap-4 card-hover"
    >
      {/* Logo */}
      <div
        className="w-14 h-14 rounded-xl overflow-hidden flex items-center justify-center bg-white shadow-sm flex-shrink-0"
        style={{ border: `2px solid ${company.logoColor}` }}
      >
        {typeof company.logo === 'string' && (company.logo.startsWith('http://') || company.logo.startsWith('https://')) ? (
          <img src={company.logo} alt={company.name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-2xl">{company.logo}</span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <h3 className="font-bold text-stone-800 text-sm group-hover:text-green-700 transition-colors leading-tight">
            {company.name}
          </h3>
          {company.verified && <VerificationBadge status="verified" size="xs" />}
        </div>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-500 font-medium mt-1 inline-block">
          {company.sector}
        </span>
        <div className="flex items-center gap-1 text-stone-400 text-xs mt-2">
          <MapPin className="w-3 h-3 text-green-500 flex-shrink-0" />
          <span className="truncate">{company.location}</span>
        </div>
        {/* Certs */}
        {company.certifications.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {company.certifications.slice(0, 2).map((cert) => (
              <span key={cert} className="text-[9px] px-1.5 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-100 font-medium">
                {cert}
              </span>
            ))}
            {company.certifications.length > 2 && (
              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-stone-50 text-stone-400">
                +{company.certifications.length - 2}
              </span>
            )}
          </div>
        )}
      </div>

      <ChevronRight className="w-4 h-4 text-stone-300 group-hover:text-green-500 flex-shrink-0 mt-1 transition-colors" />
    </div>
  );
});

const LocalStoresSection = memo(function LocalStoresSection({ selectedCity, onCityChange }) {
  const local = useMemo(() => companiesByCity(selectedCity), [selectedCity]);

  return (
    <section className="py-12 bg-white border-t border-stone-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-bold mb-2">
              <MapPin className="w-3.5 h-3.5" />
              Directorio Local
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-stone-800" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Tiendas de tu ciudad
            </h2>
            <p className="text-stone-400 text-sm mt-0.5">
              Empresas agroindustriales cerca de ti
            </p>
          </div>

          {/* Selector de ciudad */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <MapPin className="w-4 h-4 text-green-600" />
            <select
              value={selectedCity}
              onChange={(e) => onCityChange(e.target.value)}
              className="text-sm px-3 py-2 rounded-lg border border-stone-200 bg-white text-stone-700 focus:outline-none focus:border-green-500 cursor-pointer hover:border-green-300 transition-colors font-medium"
            >
              {COLOMBIAN_CITIES.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Grid de tiendas */}
        {local.length === 0 ? (
          <div className="text-center py-16 bg-stone-50 rounded-2xl border border-stone-100">
            <span className="text-5xl block mb-3">📍</span>
            <p className="text-stone-500 text-sm font-medium">
              Aún no hay empresas registradas en {selectedCity}
            </p>
            <p className="text-stone-400 text-xs mt-1">
              ¡Las mejores agrotiendas de Colombia ya están llegando!
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {local.slice(0, 6).map((company, idx) => (
                <Reveal key={company.id} delay={idx * 60}>
                  <LocalStoreCard company={company} />
                </Reveal>
              ))}
            </div>
            {local.length > 6 && (
              <div className="text-center mt-6">
                <button
                  onClick={() => {}}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-stone-200 text-stone-600 text-sm font-semibold hover:border-green-300 hover:text-green-700 hover:bg-green-50 transition-all"
                >
                  Ver todas en {selectedCity} ({local.length})
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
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
      className="bg-white rounded-2xl border border-stone-100 shadow-sm hover:shadow-xl hover:border-green-200 transition-all duration-300 cursor-pointer card-hover group"
    >
      {/* Cover */}
      <div className={`h-24 bg-gradient-to-r ${company.coverColor} relative rounded-t-2xl overflow-hidden`}>
        <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-black/30 to-transparent" />
      </div>

      <div className="px-5 pb-5">
        {/* Avatar */}
        <div
          className="w-16 h-16 -mt-8 rounded-xl border-4 shadow-lg overflow-hidden flex items-center justify-center bg-white relative z-10"
          style={{ borderColor: company.logoColor }}
        >
          {typeof company.logo === 'string' && (company.logo.startsWith('http://') || company.logo.startsWith('https://')) ? (
            <img src={company.logo} alt={company.name} className="w-full h-full object-cover" loading="lazy" decoding="async" />
          ) : (
            <span className="text-3xl">{company.logo}</span>
          )}
        </div>

        <div className="mt-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-bold text-stone-800 text-sm group-hover:text-green-700 transition-colors leading-tight">
                {company.name}
              </h3>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-xs px-2 py-0.5 rounded-full bg-stone-100 text-stone-500 font-medium">
                  {company.sector}
                </span>
              </div>
            </div>
            <VerificationBadge status={company.verified ? 'verified' : 'unverified'} size="xs" />
          </div>

          <div className="flex items-center gap-1.5 text-stone-400 text-xs mt-2 mb-3">
            <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{company.location}</span>
          </div>

          <p className="text-stone-500 text-xs leading-relaxed line-clamp-2 mb-4">
            {company.description}
          </p>

          {/* Certs */}
          {company.certifications.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-4">
              {company.certifications.slice(0, 2).map((cert) => (
                <span key={cert} className="px-2 py-0.5 rounded-full bg-green-50 text-green-700 text-[10px] font-medium border border-green-100">
                  {cert}
                </span>
              ))}
              {company.certifications.length > 2 && (
                <span className="px-2 py-0.5 rounded-full bg-stone-50 text-stone-400 text-[10px]">
                  +{company.certifications.length - 2}
                </span>
              )}
            </div>
          )}

          {/* Stats */}
          <div className="flex items-center justify-between pt-3 border-t border-stone-50 text-xs text-stone-500">
            <div className="flex items-center gap-1">
              <Building2 className="w-3.5 h-3.5 text-green-500" />
              {company.stats.products} productos
            </div>
            <div className="flex items-center gap-0.5 text-amber-600 font-semibold">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {company.stats.rating}
            </div>
            <div className="text-green-600 font-semibold">
              {company.stats.sales} ventas
            </div>
          </div>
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
      className="bg-white rounded-xl border border-stone-100 shadow-sm hover:shadow-md hover:border-green-200 hover:-translate-y-0.5 transition-all duration-200 p-4 flex items-center gap-4 group cursor-pointer"
    >
      <div
        className="w-14 h-14 rounded-xl overflow-hidden flex items-center justify-center text-2xl flex-shrink-0 bg-white shadow-sm"
        style={{ border: `2px solid ${company.logoColor}` }}
      >
        {typeof company.logo === 'string' && (company.logo.startsWith('http://') || company.logo.startsWith('https://')) ? (
          <img src={company.logo} alt={company.name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-2xl">{company.logo}</span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <h3 className="font-semibold text-stone-800 text-sm group-hover:text-green-700 transition-colors leading-tight">
            {company.name}
          </h3>
          <VerificationBadge status={company.verified ? 'verified' : 'unverified'} size="xs" />
        </div>
        <div className="flex items-center gap-2 text-xs text-stone-400 mt-0.5 min-w-0">
          <span className="font-medium px-2 py-0.5 rounded-full bg-stone-100 text-stone-500 flex-shrink-0">{company.sector}</span>
          <span className="flex items-center gap-1 min-w-0">
            <MapPin className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{company.location}</span>
          </span>
        </div>
        <p className="text-stone-400 text-xs truncate mt-1">{company.description}</p>
      </div>
      <div className="text-right flex-shrink-0 hidden sm:block">
        <div className="flex items-center gap-0.5 justify-end text-xs text-amber-600 font-semibold">
          <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
          {company.stats.rating}
        </div>
        <div className="text-green-600 font-semibold text-xs">{company.stats.sales} ventas</div>
        <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border border-green-200 bg-green-50 text-green-700">
          {company.stats.products} productos
        </span>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); navigate(`/empresa/${company.slug}`); }}
        className="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-lg border border-green-200 text-green-700 text-xs font-semibold hover:bg-green-50 hover:scale-105 active:scale-95 transition-all flex-shrink-0"
      >
        <Store className="w-3.5 h-3.5" />
        Ver Local
        <ChevronRight className="w-3 h-3" />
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
    <section id="directorio" className="py-12 bg-white border-t border-stone-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border-[2px] border-dashed border-amber-300 bg-gradient-to-r from-amber-50 via-white to-green-50 text-amber-800 text-xs font-black uppercase tracking-[0.12em] mb-3 shadow-[inset_0_0_0_2px_rgba(255,255,255,0.8)]">
              <Building2 className="w-3.5 h-3.5" />
              Mercado
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-stone-800" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Red de proveedores y empresas del agro
            </h2>
            {activeSector !== 'Todos' && (
              <p className="text-green-700 text-sm font-semibold mt-0.5">
                Filtrando: {activeSector}
              </p>
            )}
          </div>

          {/* Controles */}
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={() => setVerifiedOnly(!verifiedOnly)}
              className={`group relative flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold uppercase tracking-[0.08em] border-[3px] border-dashed transition-all shadow-sm ${
                verifiedOnly
                  ? 'border-green-500 bg-gradient-to-r from-green-50 to-emerald-50 text-green-700 shadow-[inset_0_0_0_2px_rgba(255,255,255,0.9)]'
                  : 'border-amber-300 bg-gradient-to-r from-amber-50 via-white to-green-50 text-stone-700 hover:border-green-400 hover:shadow-[inset_0_0_0_2px_rgba(120,133,122,0.15)]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Solo verificadas
            </button>
            <div className="flex items-center border-2 border-stone-200 rounded-xl overflow-hidden bg-white shadow-sm">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2.5 transition-all ${viewMode === 'grid' ? 'bg-gradient-to-br from-green-700 to-emerald-600 text-white' : 'bg-white text-stone-500 hover:bg-stone-50'}`}
                title="Vista cuadrícula"
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2.5 transition-all ${viewMode === 'list' ? 'bg-gradient-to-br from-green-700 to-emerald-600 text-white' : 'bg-white text-stone-500 hover:bg-stone-50'}`}
                title="Vista lista"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Count + filtros de sector */}
        <div className="flex items-center gap-2 flex-wrap mb-6">
          <p className="text-stone-500 text-sm mr-1">
            <span className="font-bold text-stone-700">{filtered.length}</span> empresas
          </p>
          <span className="h-4 w-px bg-stone-200" />
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide flex-1 min-w-0">
            {sectors.map((s) => (
              <button
                key={s}
                onClick={() => onSectorChange?.(s)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all flex-shrink-0 cursor-pointer ${
                  activeSector === s
                    ? 'bg-green-700 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Results */}
        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <span className="text-5xl mb-4 block">🏢</span>
            <h3 className="text-stone-700 font-semibold text-lg mb-2">No encontramos empresas</h3>
            <p className="text-stone-400 text-sm">Intenta ajustar tu búsqueda o categoría</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((company, idx) => (
              <Reveal key={company.id} delay={(idx % 3) * 80} className="h-full">
                <CompanyDirectoryCard company={company} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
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
        className="relative w-full max-w-3xl my-4 rounded-2xl bg-white shadow-2xl overflow-hidden animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-400 to-orange-500 p-5 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-15" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.4) 1px, transparent 1px)', backgroundSize: '18px 18px' }} />
          <div className="relative flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0 shadow-md">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base leading-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  Las {rows.length} mejores empresas del mes
                </h3>
                <p className="text-amber-100 text-xs mt-0.5">
                  Ranking CropFind · ventas del mes + calificación de compradores
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-white/15 hover:bg-white/25 text-white transition-colors flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Listado */}
        <div className="max-h-[68vh] overflow-y-auto divide-y divide-stone-50">
          {rows.map((row) => {
            const c = row.company;
            return (
              <div key={c.id} className="flex items-center gap-3 p-4 hover:bg-amber-50/30 transition-colors">
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-stone-900 text-amber-400 text-xs font-bold flex-shrink-0">
                  {row.rank}
                </span>
                <span
                  className="w-11 h-11 rounded-xl overflow-hidden flex items-center justify-center bg-white shadow-sm flex-shrink-0"
                  style={{ border: `2px solid ${c.logoColor}` }}
                >
                  {typeof c.logo === 'string' && (c.logo.startsWith('http://') || c.logo.startsWith('https://')) ? (
                    <img src={c.logo} alt={c.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xl">{c.logo}</span>
                  )}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-stone-800 text-sm truncate">{c.name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-stone-400 mt-0.5">
                    <span className="font-medium px-2 py-0.5 rounded-full bg-stone-100 text-stone-500">{c.sector}</span>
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

export default function MarketplacePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') ?? '');
  const [activeSector, setActiveSector] = useState(() => searchParams.get('sector') ?? 'Todos');
  const [selectedCity, setSelectedCity] = useState('Bogotá');
  const [rankingOpen, setRankingOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(() => (searchParams.get('sector') || searchParams.get('search') ? 'empresas' : 'productos'));
  const [productCategory, setProductCategory] = useState('Todos');
  const [sortBy, setSortBy] = useState('recomendados');
  const [discountProduct, setDiscountProduct] = useState(null);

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
    setSearchParams(params, { replace: true });
  }, [searchQuery, activeSector]);

  const handleSectorSelect = (sector) => {
    setActiveSector(sector);
    // Scroll suave al directorio
    setTimeout(() => {
      document.getElementById('directorio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  return (
    <main className="pt-16 min-h-screen bg-stone-50">

      {/* ══ HEADER ══════════════════════════════════════════════════════════ */}
      <div className="relative bg-green-950 pt-10 pb-14 overflow-hidden">
        {/* Fondo animado */}
        <div
          className="absolute inset-0 opacity-60 animate-gradient"
          style={{ background: 'linear-gradient(120deg, #2f3630 0%, #374438 30%, #3a423c 55%, #3a423c 80%, #2f3630 100%)' }}
        />
        <div className="absolute -top-16 -left-16 w-72 h-72 rounded-full bg-green-500/20 blur-3xl animate-blob" />
        <div className="absolute top-6 right-0 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl animate-blob" style={{ animationDelay: '-6s' }} />
        <div className="absolute -bottom-24 left-1/3 w-64 h-64 rounded-full bg-emerald-400/15 blur-3xl animate-blob" style={{ animationDelay: '-11s' }} />
        {/* Patrón de puntos */}
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.6) 1px, transparent 1px)', backgroundSize: '28px 28px' }} />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Identidad */}
          <div className="animate-fade-in-up">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-green-200 text-xs font-semibold mb-5 backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Mercado Agroindustrial B2B
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-white mb-3" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              CropFind <span className="text-green-400">Mercado</span>
            </h1>
            <p className="text-green-300/70 text-sm sm:text-base max-w-xl mx-auto mb-8 leading-relaxed">
              Explora productos agroindustriales, compara precios y encuentra proveedores del sector.
            </p>
          </div>

          {/* Barra de búsqueda */}
          <div className="relative max-w-2xl mx-auto animate-fade-in-up" style={{ animationDelay: '120ms' }}>
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-green-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={activeTab === 'productos' ? 'Buscar productos...' : 'Buscar empresas, proveedores o categorías...'}
              className="w-full pl-14 pr-12 py-4 rounded-2xl bg-white/10 border border-white/20 text-white placeholder-green-300/50 text-sm backdrop-blur-md focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/30 transition-all hover:bg-white/15 shadow-xl"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-green-300 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Pestañas: Productos / Empresas */}
          <div className="flex items-center justify-center gap-3 mt-8 animate-fade-in-up" style={{ animationDelay: '240ms' }}>
            <button
              onClick={() => setActiveTab('productos')}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold transition-all shadow-lg ${
                activeTab === 'productos'
                  ? 'bg-green-500 text-white shadow-green-500/30 scale-105'
                  : 'bg-white/10 border border-white/20 text-green-200 hover:bg-white/20'
              }`}
            >
              <Package className="w-4 h-4" />
              Productos
            </button>
            <button
              onClick={() => setActiveTab('empresas')}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold transition-all shadow-lg ${
                activeTab === 'empresas'
                  ? 'bg-green-500 text-white shadow-green-500/30 scale-105'
                  : 'bg-white/10 border border-white/20 text-green-200 hover:bg-white/20'
              }`}
            >
              <Building2 className="w-4 h-4" />
              Empresas
            </button>
          </div>
        </div>
      </div>

      {/* ══ TABLERO DE PRECIOS (inicio y abajo, como en la home) ══════════════ */}
      <PriceTicker />

      {/* ══ MERCADO: PRODUCTOS ═══════════════════════════════════════════════ */}
      {activeTab === 'productos' ? (
        <>
          <ProductMarketSection
            searchQuery={searchQuery}
            category={productCategory}
            onCategoryChange={setProductCategory}
            sort={sortBy}
            onSortChange={setSortBy}
          />

          {/* ══ DESCUENTOS DE LA SEMANA (abajo de los productos) ═════════════ */}
          <WeeklyDiscounts onSelect={setDiscountProduct} />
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