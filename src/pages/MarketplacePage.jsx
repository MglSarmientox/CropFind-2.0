import { useMemo, useState, useEffect, useRef, memo } from 'react';
import { createPortal } from 'react-dom';
import {
  Search, X, MapPin, ShieldCheck, Trophy, Star,
  ChevronRight, Store, Building2, ListOrdered,
  Crown, Medal, Award, Sparkles, TrendingUp,
  ChevronLeft, SlidersHorizontal, Grid3X3, List,
} from 'lucide-react';
import { products, categories, companies } from '../data/mockData';
import VerificationBadge from '../components/ui/VerificationBadge';
import Reveal from '../components/ui/Reveal';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { buildMonthlyRanking } from '../utils/monthlyRanking';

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

/** Imágenes de productos representativos de un sector (hasta 4) */
const sectorProducts = (sectorLabel) => {
  const norm = normalize(sectorLabel);
  return products
    .filter((p) => normalize(p.category) === norm)
    .slice(0, 4);
};

/** ¿Es una URL de imagen real? */
const isRealImage = (v) =>
  typeof v === 'string' &&
  (v.startsWith('data:image') || v.startsWith('http://') || v.startsWith('https://'));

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
        {c.plan === 'Pro' && (
          <span className="absolute -bottom-2 -right-2 text-[9px] font-bold bg-amber-400 text-amber-950 px-1.5 py-0.5 rounded-full shadow">PRO</span>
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

// ─── CropFind Recomienda ──────────────────────────────────────────────────────

const RecommendedCard = memo(function RecommendedCard({ company }) {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => navigate(`/empresa/${company.slug}`)}
      className="flex-shrink-0 w-72 bg-white rounded-2xl border border-stone-100 shadow-sm hover:shadow-xl hover:border-green-200 transition-all duration-300 cursor-pointer group overflow-hidden card-hover"
    >
      {/* Cover */}
      <div className={`h-28 bg-gradient-to-br ${company.coverColor} relative`}>
        {company.plan === 'Pro' && (
          <span className="absolute top-3 right-3 text-[9px] font-bold bg-amber-400/90 text-amber-900 px-2 py-0.5 rounded-full">PRO</span>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
      </div>

      <div className="px-4 pb-4">
        {/* Logo con overlap */}
        <div
          className="w-14 h-14 -mt-7 rounded-xl border-[3px] border-white shadow-lg overflow-hidden flex items-center justify-center bg-white relative z-10"
          style={{ borderColor: company.logoColor }}
        >
          {typeof company.logo === 'string' && (company.logo.startsWith('http://') || company.logo.startsWith('https://')) ? (
            <img src={company.logo} alt={company.name} className="w-full h-full object-cover" loading="lazy" decoding="async" />
          ) : (
            <span className="text-2xl">{company.logo}</span>
          )}
        </div>

        <div className="mt-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-stone-800 text-sm leading-tight group-hover:text-green-700 transition-colors truncate">
              {company.name}
            </h3>
            <span className="flex items-center gap-0.5 text-xs text-amber-600 font-bold flex-shrink-0">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              {company.stats.rating}
            </span>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-500 font-medium mt-1 inline-block">
            {company.sector}
          </span>
          <div className="flex items-center gap-1 text-stone-400 text-xs mt-2">
            <MapPin className="w-3 h-3 flex-shrink-0" />
            <span className="truncate">{company.location}</span>
          </div>
          <p className="text-stone-400 text-xs line-clamp-2 mt-2 leading-relaxed">
            {company.description}
          </p>
        </div>

        <button
          onClick={(e) => { e.stopPropagation(); navigate(`/empresa/${company.slug}`); }}
          className="mt-3 w-full flex items-center justify-center gap-1.5 py-2 rounded-xl border border-green-200 text-green-700 text-xs font-semibold hover:bg-green-50 hover:border-green-400 transition-all"
        >
          <Store className="w-3.5 h-3.5" />
          Ver tienda
        </button>
      </div>
    </div>
  );
});

const RecommendedSection = memo(function RecommendedSection({ companies: list }) {
  const scrollRef = useRef(null);

  const scroll = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 296, behavior: 'smooth' });
  };

  return (
    <section className="py-12 bg-stone-50 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-7">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              CropFind Recomienda
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-stone-800" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Empresas recomendadas esta semana
            </h2>
          </div>
          {/* Botones de scroll */}
          <div className="hidden sm:flex items-center gap-2">
            <button
              onClick={() => scroll(-1)}
              className="w-9 h-9 rounded-full border border-stone-200 bg-white flex items-center justify-center text-stone-500 hover:border-green-300 hover:text-green-700 hover:bg-green-50 transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scroll(1)}
              className="w-9 h-9 rounded-full border border-stone-200 bg-white flex items-center justify-center text-stone-500 hover:border-green-300 hover:text-green-700 hover:bg-green-50 transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Carrusel scroll horizontal */}
        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto scrollbar-hide pb-2 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8"
          style={{ scrollSnapType: 'x mandatory' }}
        >
          {list.map((company, idx) => (
            <div key={company.id} style={{ scrollSnapAlign: 'start' }}>
              <Reveal delay={idx * 60}>
                <RecommendedCard company={company} />
              </Reveal>
            </div>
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
  const navigate = useNavigate();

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

// ─── Categorías de la Semana — Mosaico 2×2 ───────────────────────────────────

const CategoryMosaicCard = memo(function CategoryMosaicCard({ category, onSelect, isActive }) {
  const prods = useMemo(() => sectorProducts(category.label), [category.label]);

  // Padding para rellenar hasta 4 elementos
  const mosaic = [...prods, ...Array(4).fill(null)].slice(0, 4);

  return (
    <button
      onClick={() => onSelect(category)}
      className={`group relative text-left bg-white rounded-2xl border transition-all duration-300 overflow-hidden cursor-pointer hover:shadow-xl hover:-translate-y-1 ${
        isActive
          ? 'border-green-400 shadow-lg shadow-green-100/80 ring-2 ring-green-300'
          : 'border-stone-100 shadow-sm hover:border-green-200'
      }`}
    >
      {/* Mosaico 2×2 en la parte superior */}
      <div className="grid grid-cols-2 gap-0.5 h-36 bg-stone-100">
        {mosaic.map((product, i) => (
          <div
            key={i}
            className="overflow-hidden flex items-center justify-center"
            style={{ backgroundColor: product?.imageBg || '#f5f5f4' }}
          >
            {product ? (
              isRealImage(product.cover || product.photos?.[0] || product.image) ? (
                <img
                  src={product.cover || product.photos?.[0] || product.image}
                  alt={product.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                  decoding="async"
                  onError={(event) => {
                    event.currentTarget.style.display = 'none';
                    event.currentTarget.parentElement?.classList.add('image-fallback');
                  }}
                />
              ) : (
                <span className="text-3xl group-hover:scale-110 transition-transform duration-300">
                  {product.image}
                </span>
              )
            ) : (
              <span className="text-2xl opacity-20">{category.icon}</span>
            )}
          </div>
        ))}
      </div>

      {/* Overlay gradiente + info */}
      <div className="p-4 bg-white">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">{category.icon}</span>
            <div>
              <h3 className={`font-bold text-sm leading-tight transition-colors ${isActive ? 'text-green-700' : 'text-stone-800 group-hover:text-green-700'}`}>
                {category.label}
              </h3>
              <p className="text-[10px] text-stone-400 mt-0.5">
                {companies.filter(c => normalize(c.sector) === normalize(category.label)).length} empresas ·{' '}
                {category.count} productos
              </p>
            </div>
          </div>
          <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
            isActive ? 'bg-green-100 text-green-700' : 'bg-stone-100 text-stone-400 group-hover:bg-green-100 group-hover:text-green-600'
          }`}>
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Badge activo */}
      {isActive && (
        <div className="absolute top-3 right-3">
          <span className="text-[9px] font-bold bg-green-600 text-white px-2 py-0.5 rounded-full">
            Filtrando
          </span>
        </div>
      )}
    </button>
  );
});

const CategoriesSection = memo(function CategoriesSection({ activeSector, onSectorSelect }) {
  const displayCats = categories.filter((c) => c.id !== 'all');

  return (
    <section className="py-12 bg-stone-50 border-t border-stone-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-50 text-violet-600 text-xs font-bold mb-2">
              <TrendingUp className="w-3.5 h-3.5" />
              Esta semana
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-stone-800" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Categorías de la Semana
            </h2>
            <p className="text-stone-400 text-sm mt-0.5">
              Haz clic en una categoría para filtrar las empresas del sector
            </p>
          </div>
          {activeSector !== 'Todos' && (
            <button
              onClick={() => onSectorSelect('Todos')}
              className="flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-700 border border-stone-200 px-3 py-1.5 rounded-full hover:bg-white transition-all flex-shrink-0"
            >
              <X className="w-3 h-3" />
              Limpiar filtro
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {displayCats.map((cat, idx) => (
            <Reveal key={cat.id} delay={idx * 50}>
              <CategoryMosaicCard
                category={cat}
                onSelect={(c) => onSectorSelect(c.id === activeSector ? 'Todos' : c.label)}
                isActive={normalize(activeSector) === normalize(cat.label)}
              />
            </Reveal>
          ))}
        </div>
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
        {company.plan === 'Pro' && (
          <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-amber-400/90 text-amber-900 text-[10px] font-bold">PRO</span>
        )}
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
          {company.plan === 'Pro' && (
            <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 text-[9px] font-bold">PRO</span>
          )}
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

function CompanyDirectorySection({ searchQuery, activeSector }) {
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
              CropFind Market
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
                  : 'border-amber-300 bg-gradient-to-r from-amber-50 via-white to-green-50 text-stone-700 hover:border-green-400 hover:shadow-[inset_0_0_0_2px_rgba(22,163,74,0.15)]'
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
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all flex-shrink-0 ${
                  activeSector === s
                    ? 'bg-green-700 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                } cursor-default`}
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
                    {c.plan === 'Pro' && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 text-[9px] font-bold flex-shrink-0">PRO</span>
                    )}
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

  // Top 20 del ranking mensual (solo verificadas)
  const destacadas = useMemo(
    () => buildMonthlyRanking(companies.filter((c) => c.verified)).slice(0, 20),
    []
  );

  // Las 8 más recomendadas esta semana (mix de verificadas, ordenadas por rating)
  const recomendadas = useMemo(
    () =>
      [...companies]
        .filter((c) => c.verified)
        .sort((a, b) => b.stats.rating - a.stats.rating)
        .slice(0, 10),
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
          style={{ background: 'linear-gradient(120deg, #052e16 0%, #065f46 30%, #166534 55%, #0a4f26 80%, #052e16 100%)' }}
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
              Directorio Comercial Agroindustrial B2B
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-white mb-3" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              CropFind <span className="text-green-400">Market</span>
            </h1>
            <p className="text-green-300/70 text-sm sm:text-base max-w-xl mx-auto mb-8 leading-relaxed">
              Descubre empresas agroindustriales verificadas, visita sus tiendas y establece conexiones comerciales reales.
            </p>
          </div>

          {/* Barra de búsqueda */}
          <div className="relative max-w-2xl mx-auto animate-fade-in-up" style={{ animationDelay: '120ms' }}>
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-green-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar empresas, proveedores o categorías..."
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

          {/* Stats rápidas */}
          <div className="flex items-center justify-center gap-6 mt-8 animate-fade-in-up" style={{ animationDelay: '240ms' }}>
            {[
              { value: companies.length, label: 'Empresas' },
              { value: companies.filter(c => c.verified).length, label: 'Verificadas' },
              { value: `${new Set(companies.map(c => c.location.split(',')[0].trim())).size}+`, label: 'Ciudades' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-xl font-bold text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  {stat.value}
                </div>
                <div className="text-green-400/70 text-xs">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══ PODIO TOP 3 ═════════════════════════════════════════════════════ */}
      <PodiumSection rows={destacadas} onOpenRanking={() => setRankingOpen(true)} />

      {/* ══ CROPFIND RECOMIENDA ══════════════════════════════════════════════ */}
      <RecommendedSection companies={recomendadas} />

      {/* ══ TIENDAS DE TU CIUDAD ════════════════════════════════════════════ */}
      <LocalStoresSection selectedCity={selectedCity} onCityChange={setSelectedCity} />

      {/* ══ CATEGORÍAS DE LA SEMANA ═════════════════════════════════════════ */}
      <CategoriesSection activeSector={activeSector} onSectorSelect={handleSectorSelect} />

      {/* ══ DIRECTORIO COMPLETO ══════════════════════════════════════════════ */}
      <CompanyDirectorySection searchQuery={searchQuery} activeSector={activeSector} />

      {/* ══ RANKING MODAL ════════════════════════════════════════════════════ */}
      {rankingOpen && (
        <RankingModal
          rows={destacadas}
          onClose={() => setRankingOpen(false)}
          onSelect={(slug) => { setRankingOpen(false); navigate(`/empresa/${slug}`); }}
        />
      )}
    </main>
  );
}