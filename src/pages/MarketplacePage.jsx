import { useMemo, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Search, Grid3X3, List, Store, X, Building2, Package, MapPin, ShieldCheck, Trophy, Star, ChevronRight, ListOrdered } from 'lucide-react';
import { products, categories, companies } from '../data/mockData';
import { ProductCard } from '../components/home/FeaturedProducts';
import ProductDetailModal from '../components/ui/ProductDetailModal';
import VerificationBadge from '../components/ui/VerificationBadge';
import Reveal from '../components/ui/Reveal';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { buildMonthlyRanking, buildProductMonthlyRanking } from '../utils/monthlyRanking';
import { getCompanyCatalog, productMatches } from '../utils/productSellers';

const isRealImage = (v) => typeof v === 'string' && (v.startsWith('data:image') || v.startsWith('http://') || v.startsWith('https://'));

const sortOptions = [
  { value: 'featured', label: 'Destacados' },
  { value: 'price_asc', label: 'Menor precio' },
  { value: 'price_desc', label: 'Mayor precio' },
  { value: 'name', label: 'Nombre A-Z' },
];

const sectors = ['Todos', 'Café', 'Cacao', 'Frutas', 'Insumos', 'Maquinaria'];

const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function CompanyDirectoryCard({ company }) {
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
        <div className="w-16 h-16 -mt-8 rounded-xl border-4 shadow-lg flex items-center justify-center text-3xl bg-white relative z-10" style={{ borderColor: company.logoColor }}>
          {company.logo}
        </div>

        <div className="mt-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-bold text-stone-800 text-sm group-hover:text-green-700 transition-colors leading-tight">{company.name}</h3>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-xs px-2 py-0.5 rounded-full bg-stone-100 text-stone-500 font-medium">{company.sector}</span>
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

          {/* Certifications */}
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
              <Package className="w-3.5 h-3.5 text-green-500" />
              {company.stats.products} productos
            </div>
            <div className="flex items-center gap-1">
              <span className="text-amber-500">⭐</span>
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
}

function CompanyListRow({ company }) {
  const navigate = useNavigate();
  return (
    <div
      onClick={() => navigate(`/empresa/${company.slug}`)}
      className="bg-white rounded-xl border border-stone-100 shadow-sm hover:shadow-md hover:border-green-200 hover:-translate-y-0.5 transition-all duration-200 p-4 flex items-center gap-4 group cursor-pointer"
    >
      <div
        className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 bg-white shadow-sm"
        style={{ border: `2px solid ${company.logoColor}` }}
      >
        {company.logo}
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
        <div className="flex items-center gap-1 justify-end text-sm text-amber-500">⭐ {company.stats.rating}</div>
        <div className="text-green-600 font-semibold text-sm">{company.stats.sales} ventas</div>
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
}

function DestacadasCarousel({ rows, onSelect }) {
  const doubled = [...rows, ...rows];
  return (
    <div className="relative">
      {/* Desvanecido en los bordes */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-white to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white to-transparent z-10" />
      <div className="overflow-hidden">
        <div className="flex w-max animate-marquee">
          {doubled.map((row, i) => (
            <button
              key={`${row.company.id}-${i}`}
              onClick={() => onSelect(row.company.slug)}
              className="group flex items-center gap-2.5 flex-shrink-0 mr-2 rounded-xl border border-stone-100 bg-white hover:border-amber-300 hover:bg-amber-50/40 hover:shadow-md transition-all px-3 py-2 text-left"
              title={row.company.name}
            >
              <span className="flex items-center justify-center w-6 h-6 rounded-full text-[10px] font-bold flex-shrink-0 bg-stone-900 text-amber-400">
                {row.rank}
              </span>
              <span
                className="w-8 h-8 rounded-lg flex items-center justify-center text-lg bg-white shadow-sm flex-shrink-0"
                style={{ border: `2px solid ${row.company.logoColor}` }}
              >
                {row.company.logo}
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-bold text-stone-700 truncate max-w-[130px] group-hover:text-stone-900">
                  {row.company.name}
                </span>
                <span className="flex items-center gap-1 text-[10px] text-stone-400">
                  <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                  {row.ratingAvg.toFixed(1)}
                  <span className="text-stone-300">·</span>
                  {row.monthlySales} ventas
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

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
                <Trophy className="w-5.5 h-5.5" />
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
              aria-label="Cerrar listado"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Listado */}
        <div className="max-h-[68vh] overflow-y-auto">
          {rows.map((row) => {
            const c = row.company;
            return (
              <div
                key={c.id}
                className="flex items-center gap-3 p-4 border-b border-stone-50 hover:bg-amber-50/30 transition-colors"
              >
                <span className="flex items-center justify-center w-8 h-8 rounded-full bg-stone-900 text-amber-400 text-xs font-bold flex-shrink-0">
                  {row.rank}
                </span>
                <span
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-xl bg-white shadow-sm flex-shrink-0"
                  style={{ border: `2px solid ${c.logoColor}` }}
                >
                  {c.logo}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-stone-800 text-sm truncate">{c.name}</span>
                    {c.plan === 'Pro' && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 text-[9px] font-bold flex-shrink-0">PRO</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-stone-400 mt-0.5 min-w-0">
                    <span className="font-medium px-2 py-0.5 rounded-full bg-stone-100 text-stone-500 flex-shrink-0">{c.sector}</span>
                    <span className="flex items-center gap-1 min-w-0">
                      <MapPin className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{c.location}</span>
                    </span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0 hidden sm:block">
                  <div className="flex items-center gap-1 justify-end text-xs text-amber-500">{row.ratingAvg.toFixed(1)} <Star className="w-3 h-3 fill-amber-400 text-amber-400" /></div>
                  <div className="text-xs font-bold text-green-700 mt-0.5">{row.monthlySales} ventas<br /><span className="text-[9px] text-stone-400 font-medium">este mes</span></div>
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

function TabSwitch({ tab, onSwitch }) {
  return (
    <div className="flex items-center rounded-full border border-stone-200 bg-white overflow-hidden flex-shrink-0 shadow-sm">
      <button
        onClick={() => onSwitch('productos')}
        className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold transition-all ${
          tab === 'productos' ? 'bg-green-700 text-white' : 'bg-white text-stone-500 hover:bg-stone-50'
        }`}
      >
        <Package className="w-3.5 h-3.5" />
        Productos
      </button>
      <button
        onClick={() => onSwitch('empresas')}
        className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold transition-all ${
          tab === 'empresas' ? 'bg-green-700 text-white' : 'bg-white text-stone-500 hover:bg-stone-50'
        }`}
      >
        <Building2 className="w-3.5 h-3.5" />
        Empresas
      </button>
    </div>
  );
}

export default function MarketplacePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState(() => (searchParams.get('tab') === 'empresas' ? 'empresas' : 'productos'));
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeSector, setActiveSector] = useState('Todos');
  const [verifiedOnly, setVerifiedOnly] = useState(() => searchParams.get('verified') === '1');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') ?? '');
  const [sortBy, setSortBy] = useState('featured');
  const [viewMode, setViewMode] = useState('grid');
  const [companyView, setCompanyView] = useState('grid');
  const [rankingOpen, setRankingOpen] = useState(false);

  // Las 20 mejores empresas del mes (Ranking CropFind).
  const destacadas = useMemo(
    () => buildMonthlyRanking(companies.filter((c) => c.verified)).slice(0, 20),
    []
  );

  const switchTab = (next) => {
    setTab(next);
    const params = new URLSearchParams(searchParams);
    if (next === 'empresas') params.set('tab', 'empresas');
    else params.delete('tab');
    setSearchParams(params, { replace: true });
  };

  const productParam = Number(searchParams.get('product'));
  const selectedProduct = productParam ? products.find((p) => p.id === productParam) ?? null : null;

  const openProduct = (p) => {
    const next = new URLSearchParams(searchParams);
    next.set('product', String(p.id));
    setSearchParams(next);
  };

  const closeProductModal = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('product');
    setSearchParams(next, { replace: true });
  };

  // Ranking mensual de productos: todas las empresas compiten cada mes.
  const productRanking = useMemo(() => buildProductMonthlyRanking(products, new Date(), companies), []);
  const topFeaturedIds = useMemo(() => new Set(productRanking.slice(0, 12).map((r) => r.product.id)), [productRanking]);

  const filtered = useMemo(() => products
    .filter((p) => {
      const matchCategory = activeCategory === 'all' || normalize(p.category) === activeCategory;
      const matchSearch =
        !searchQuery ||
        normalize(p.name).includes(normalize(searchQuery)) ||
        normalize(p.category).includes(normalize(searchQuery)) ||
        normalize(p.companyName).includes(normalize(searchQuery)) ||
        normalize(p.description).includes(normalize(searchQuery));
      return matchCategory && matchSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      const posA = productRanking.findIndex((r) => r.product.id === a.id);
      const posB = productRanking.findIndex((r) => r.product.id === b.id);
      return (posA === -1 ? Infinity : posA) - (posB === -1 ? Infinity : posB);
    }), [activeCategory, searchQuery, sortBy, productRanking]);

  const filteredCompanies = useMemo(() => companies.filter((c) => {
    const matchSearch = !searchQuery ||
      normalize(c.name).includes(normalize(searchQuery)) ||
      normalize(c.location).includes(normalize(searchQuery)) ||
      normalize(c.sector).includes(normalize(searchQuery)) ||
      normalize(c.description).includes(normalize(searchQuery)) ||
      getCompanyCatalog(c, products).some((p) => productMatches(p, searchQuery));
    const matchSector = activeSector === 'Todos' || c.sector === activeSector;
    const matchVerified = !verifiedOnly || c.verified;
    return matchSearch && matchSector && matchVerified;
  })
    // Con búsqueda activa: reputación (rating) de mayor a menor.
    .sort((a, b) => (searchQuery ? (b.stats.rating - a.stats.rating) : (a.id - b.id))), [searchQuery, activeSector, verifiedOnly]);

  const formatPrice = (price) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(price);

  const availabilityColor = {
    'Disponible': 'text-green-700 bg-green-50 border-green-200',
    'Bajo Pedido': 'text-amber-700 bg-amber-50 border-amber-200',
    'Temporada': 'text-blue-700 bg-blue-50 border-blue-200',
  };

  return (
    <main className="pt-16 min-h-screen bg-stone-50">
      {/* ── PAGE HEADER ── */}
      <div className="relative bg-green-950 pt-10 pb-8 overflow-hidden">
        <div
          className="absolute inset-0 opacity-60 animate-gradient"
          style={{ background: 'linear-gradient(120deg, #052e16 0%, #065f46 30%, #166534 55%, #0a4f26 80%, #052e16 100%)' }}
        />
        <div className="absolute -top-16 -left-16 w-72 h-72 rounded-full bg-green-500/20 blur-3xl animate-blob" />
        <div className="absolute top-6 right-0 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl animate-blob" style={{ animationDelay: '-6s' }} />
        <div className="absolute -bottom-24 left-1/3 w-64 h-64 rounded-full bg-emerald-400/15 blur-3xl animate-blob" style={{ animationDelay: '-11s' }} />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6 animate-fade-in-up">
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Marketplace Crop<span className="text-green-400">Find</span>
            </h1>
            <p className="text-green-300/60 text-sm">
              {tab === 'productos'
                ? `${products.length} productos de empresas verificadas del sector agroindustrial`
                : `${companies.length} empresas verificadas del sector agroindustrial`}
            </p>
          </div>

          {/* Search bar */}
          <div className="relative max-w-2xl animate-fade-in-up" style={{ animationDelay: '120ms' }}>
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tab === 'productos' ? 'Buscar productos o empresas...' : 'Buscar empresa o ubicación...'}
              className="w-full pl-12 pr-10 py-3.5 rounded-xl bg-white/10 border border-white/20 text-white placeholder-green-300/60 text-sm backdrop-blur-md focus:outline-none focus:border-green-400 focus:ring-1 focus:ring-green-400/40 transition-all hover:bg-white/15"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-green-300 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── BARRA SUPERIOR ── */}
      <div className="bg-white border-b border-stone-200 sticky top-16 z-30 shadow-sm shadow-stone-200/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {tab === 'productos' ? (
            /* Filtro de categoría */
            <div className="flex items-center gap-2 py-3">
              <div className="flex items-center gap-2 flex-1 max-w-xs">
                <Search className="w-4 h-4 text-stone-400 flex-shrink-0" />
                <select
                  value={activeCategory}
                  onChange={(e) => setActiveCategory(e.target.value)}
                  className="w-full text-sm px-3 py-2 rounded-lg border border-stone-200 bg-white text-stone-600 focus:outline-none focus:border-green-500 cursor-pointer transition-colors hover:border-green-300"
                >
                  <option value="all">Todas las categorías</option>
                  {categories.filter((c) => c.id !== 'all').map((c) => (
                    <option key={c.id} value={c.id}>{c.icon} {c.label}</option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            /* Empresas destacadas del mes — menú horizontal */
            <div className="py-3">
              <div className="flex items-center gap-2 mb-3">
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-amber-600 flex-shrink-0">
                  <Trophy className="w-3.5 h-3.5" />
                  Empresas destacadas del mes
                </div>
                <span className="h-px flex-1 bg-stone-100" />
                <button
                  onClick={() => setRankingOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-bold hover:bg-amber-100 hover:scale-105 active:scale-95 transition-all flex-shrink-0"
                >
                  <ListOrdered className="w-3.5 h-3.5" />
                  Ver las {destacadas.length}
                </button>
              </div>
              <DestacadasCarousel rows={destacadas} onSelect={(slug) => navigate(`/empresa/${slug}`)} />
            </div>
          )}
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {tab === 'productos' ? (
          <>
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 animate-fade-in-up">
              <div className="flex items-center gap-3 flex-wrap">
                <TabSwitch tab={tab} onSwitch={switchTab} />
                <p className="text-stone-500 text-sm">
                  <span key={filtered.length} className="inline-block font-semibold text-stone-700 animate-scale-in">{filtered.length}</span> resultados
                  {activeCategory !== 'all' && (
                    <span key={activeCategory} className="animate-fade-in"> en <span className="text-green-700 font-semibold">{categories.find(c => c.id === activeCategory)?.label}</span></span>
                  )}
                </p>
              </div>
              <div className="flex items-center gap-3">
                {/* Sort */}
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="text-sm px-3 py-2 rounded-lg border border-stone-200 bg-white text-stone-600 focus:outline-none focus:border-green-500 cursor-pointer transition-colors hover:border-green-300"
                >
                  {sortOptions.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
                {/* View toggle */}
                <div className="flex items-center border border-stone-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 transition-all duration-200 active:scale-90 ${viewMode === 'grid' ? 'bg-green-700 text-white' : 'bg-white text-stone-500 hover:bg-stone-50'}`}
                  >
                    <Grid3X3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 transition-all duration-200 active:scale-90 ${viewMode === 'list' ? 'bg-green-700 text-white' : 'bg-white text-stone-500 hover:bg-stone-50'}`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Product Grid */}
            {filtered.length === 0 ? (
              <div className="text-center py-24 animate-fade-in-up">
                <span className="text-6xl mb-4 block animate-float">🌾</span>
                <h3 className="text-stone-700 font-semibold text-lg mb-2">No encontramos resultados</h3>
                <p className="text-stone-400 text-sm">Intenta con otra categoría o término de búsqueda</p>
                <button onClick={() => { setActiveCategory('all'); setSearchQuery(''); }} className="mt-4 text-green-700 font-semibold text-sm hover:underline">
                  Limpiar filtros
                </button>
              </div>
            ) : viewMode === 'grid' ? (
              <div key={`${activeCategory}-${searchQuery}`} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filtered.map((product, idx) => (
                  <Reveal key={product.id} delay={(idx % 4) * 90} className="h-full">
                    <ProductCard product={product} onSelect={openProduct} isFeatured={topFeaturedIds.has(product.id)} />
                  </Reveal>
                ))}
              </div>
            ) : (
              /* LIST VIEW */
              <div key={`${activeCategory}-${searchQuery}`} className="space-y-3">
                {filtered.map((product, idx) => (
                  <Reveal key={product.id} delay={idx * 60}>
                    <div
                      onClick={() => openProduct(product)}
                      className="bg-white rounded-xl border border-stone-100 shadow-sm hover:shadow-md hover:border-green-200 hover:-translate-y-0.5 transition-all duration-200 p-4 flex items-center gap-4 group cursor-pointer"
                    >
                      <div
                        className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl flex-shrink-0 overflow-hidden transition-transform duration-300 group-hover:scale-110"
                        style={{ backgroundColor: product.imageBg }}
                      >
                        {isRealImage(product.cover) || isRealImage(product.photos?.[0]) ? (
                          <img src={product.cover || product.photos[0]} alt={product.name} className="w-full h-full object-cover" />
                        ) : (
                          product.image
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] font-semibold text-green-600 uppercase tracking-wider">{product.category}</span>
                        {topFeaturedIds.has(product.id) && (
                          <span className="ml-2 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-400/15 text-amber-700 text-[9px] font-bold">
                            <Star className="w-2.5 h-2.5 fill-current" /> Destacado
                          </span>
                        )}
                        <h3 className="font-semibold text-stone-800 text-sm group-hover:text-green-700 transition-colors truncate">{product.name}</h3>
                        <p className="text-stone-400 text-xs truncate mt-0.5">{product.description}</p>
                        <div className="flex items-center gap-2 mt-1">
                          {product.companyVerified && <ShieldCheck className="w-3.5 h-3.5 text-green-500" />}
                          <span className="text-xs text-stone-400">{product.companyName}</span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <div className="font-bold text-stone-900 text-sm">{formatPrice(product.price)}<span className="text-stone-400 font-normal text-xs">/{product.unit}</span></div>
                        <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${availabilityColor[product.availability]}`}>
                          {product.availability}
                        </span>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); navigate(`/empresa/${companies.find(c => c.id === product.companyId)?.slug || ''}`); }}
                        className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg border border-green-200 text-green-700 text-xs font-semibold hover:bg-green-50 hover:scale-105 active:scale-95 transition-all flex-shrink-0"
                      >
                        <Store className="w-3.5 h-3.5" />
                        Ver Local
                      </button>
                    </div>
                  </Reveal>
                ))}
              </div>
            )}
          </>
        ) : (
          /* EMPRESAS */
          <>
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 animate-fade-in-up">
              <div className="flex items-center gap-3 flex-wrap">
                <TabSwitch tab={tab} onSwitch={switchTab} />
                <p className="text-stone-500 text-sm">
                  <span className="inline-block font-semibold text-stone-700">{filteredCompanies.length}</span> empresas
                  {activeSector !== 'Todos' && (
                    <span className="animate-fade-in"> en <span className="text-green-700 font-semibold">{activeSector}</span></span>
                  )}
                </p>
              </div>
              {/* Vista grid | lista */}
              <div className="flex items-center border border-stone-200 rounded-lg overflow-hidden flex-shrink-0 self-start sm:self-auto">
                <button
                  onClick={() => setCompanyView('grid')}
                  className={`p-2 transition-all duration-200 active:scale-90 ${companyView === 'grid' ? 'bg-green-700 text-white' : 'bg-white text-stone-500 hover:bg-stone-50'}`}
                  title="Vista cuadrícula"
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCompanyView('list')}
                  className={`p-2 transition-all duration-200 active:scale-90 ${companyView === 'list' ? 'bg-green-700 text-white' : 'bg-white text-stone-500 hover:bg-stone-50'}`}
                  title="Vista lista"
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Filtros de empresas */}
            <div className="flex items-center gap-2 flex-wrap mb-6 animate-fade-in-up">
              <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide flex-1 min-w-0">
                {sectors.map((sector) => (
                  <button
                    key={sector}
                    onClick={() => setActiveSector(sector)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all flex-shrink-0 ${
                      activeSector === sector
                        ? 'bg-green-700 text-white'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {sector}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setVerifiedOnly(!verifiedOnly)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all flex-shrink-0 ${
                  verifiedOnly
                    ? 'border-green-400 bg-green-50 text-green-700'
                    : 'border-stone-200 bg-white text-stone-500 hover:border-green-300'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Solo verificadas
              </button>
            </div>

            {filteredCompanies.length === 0 ? (
              <div className="text-center py-24 animate-fade-in-up">
                <span className="text-6xl mb-4 block animate-float">🏢</span>
                <h3 className="text-stone-700 font-semibold text-lg mb-2">No encontramos empresas</h3>
                <p className="text-stone-400 text-sm">Intenta ajustar tus filtros</p>
                <button onClick={() => { setSearchQuery(''); setActiveSector('Todos'); setVerifiedOnly(false); }} className="mt-4 text-green-700 font-semibold text-sm hover:underline">
                  Limpiar filtros
                </button>
              </div>
            ) : companyView === 'grid' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredCompanies.map((company, idx) => (
                  <Reveal key={company.id} delay={(idx % 3) * 90} className="h-full">
                    <CompanyDirectoryCard company={company} />
                  </Reveal>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredCompanies.map((company, idx) => (
                  <Reveal key={company.id} delay={idx * 60}>
                    <CompanyListRow company={company} />
                  </Reveal>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <ProductDetailModal product={selectedProduct} onClose={closeProductModal} />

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