import { useState, useEffect, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
  MapPin, Package, ShieldCheck, Phone, Search, Mail, Star, Users,
  Globe, Calendar, Building2, Tag, Heart, Eye,
  X, Clock, Trophy,
  ArrowRight, Truck, CheckCircle2, TrendingUp, Sprout, Handshake, FlaskConical,
} from 'lucide-react';
import { useFollow } from '../context/FollowContext';
import { useAuth } from '../context/AuthContext';
import { useInventory } from '../context/InventoryContext';
import { companies, products } from '../data/mockData';
import VerificationBadge from '../components/ui/VerificationBadge';
import FeaturedBadge from '../components/ui/FeaturedBadge';
import RecognitionsGrid from '../components/ui/RecognitionsGrid';
import OperationalCapacity from '../components/store/OperationalCapacity';
import CertificationsPanel from '../components/store/CertificationsPanel';
import PriceTransparencyPanel from '../components/store/PriceTransparencyPanel';
import ReputationPanel from '../components/store/ReputationPanel';
import LogisticsPanel from '../components/store/LogisticsPanel';
import SampleRequestModal from '../components/store/SampleRequestModal';
import SampleRequestsPanel from '../components/store/SampleRequestsPanel';
import { buildRecognitions, getShowRecognitions } from '../utils/recognitions';
import { buildMonthlyRanking, buildProductMonthlyRanking } from '../utils/monthlyRanking';
import { buildCompanyProfile, buildSeedSampleRequests, SAMPLE_STATUS_FLOW } from '../data/companyProfile';
import ProductDetailModal from '../components/ui/ProductDetailModal';
import SafeImage from '../components/ui/SafeImage';

const isRealImage = (v) => typeof v === 'string' && (v.startsWith('data:image') || v.startsWith('http://') || v.startsWith('https://'));
const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const availabilityLabel = (product) => {
  if (!product) return '';
  if (product.inventoryStatus !== 'out') return product.availability;
  return product.availability === 'Agotado' ? 'Agotado' : 'Sin stock';
};

const tabs = [
  { id: 'catalog', label: 'Productos' },
  { id: 'about', label: 'Nosotros' },
  { id: 'certifications', label: 'Certificaciones' },
  { id: 'transparency', label: 'Transparencia' },
  { id: 'samples', label: 'Muestras' },
  { id: 'reputation', label: 'Reputación' },
  { id: 'logistics', label: 'Logística' },
  { id: 'recognitions', label: 'Reconocimientos' },
];

const BADGE_STYLES = {
  green: 'bg-green-50 text-green-700 border-green-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
};
const BADGE_ICONS = { shield: ShieldCheck, trending: TrendingUp, sprout: Sprout, globe: Globe };

function ProfileStatusBadge({ badge }) {
  const Icon = BADGE_ICONS[badge.icon] || ShieldCheck;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${BADGE_STYLES[badge.tone] || BADGE_STYLES.green}`}>
      <Icon className="h-3.5 w-3.5" />
      {badge.label}
    </span>
  );
}

function SectionTitle({ icon: Icon, title, subtitle }) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-700">
        <Icon className="h-4.5 w-4.5" />
      </div>
      <div>
        <h3 className="text-base font-bold text-stone-800">{title}</h3>
        {subtitle && <p className="text-xs text-stone-400">{subtitle}</p>}
      </div>
    </div>
  );
}

// ── ABOUT TAB ──────────────────────────────────────────────
function AboutTab({ company, profile }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main description */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-stone-100 p-6 shadow-sm">
            <SectionTitle icon={Building2} title="Sobre Nosotros" subtitle="Historia y quiénes somos." />
            <p className="text-stone-600 text-sm leading-relaxed">{company.about}</p>
            <p className="mt-3 text-stone-500 text-sm leading-relaxed">{company.description}</p>
          </div>

          {/* Key info grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[
              { icon: Handshake, label: 'Representante legal', value: profile.representative },
              { icon: Calendar, label: 'Fundada en', value: company.founded },
              { icon: Trophy, label: 'Antigüedad', value: `${profile.yearsActive} años` },
              { icon: MapPin, label: 'Ubicación', value: `${profile.city}${profile.department ? `, ${profile.department}` : ''}` },
              { icon: Users, label: 'Empleados', value: company.employees },
              { icon: Tag, label: 'Sector', value: company.sector },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="bg-white rounded-xl border border-stone-100 p-4 shadow-sm flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4.5 h-4.5 text-green-600" />
                </div>
                <div className="min-w-0">
                  <div className="text-stone-400 text-[10px] uppercase tracking-wide font-medium">{label}</div>
                  <div className="text-stone-800 font-semibold text-sm truncate">{value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Stats sidebar */}
        <div className="space-y-4">
          <div className="bg-gradient-to-br from-green-700 to-green-900 rounded-2xl p-5 text-white shadow-lg">
            <h4 className="font-semibold text-green-100 text-sm mb-4">Estadísticas del Local</h4>
            <div className="space-y-4">
              <div>
                <div className="text-3xl font-bold" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{company.stats.rating}</div>
                <div className="flex items-center gap-1 mt-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-3.5 h-3.5 ${i < Math.floor(company.stats.rating) ? 'text-amber-300 fill-amber-300' : 'text-green-600'}`} />
                  ))}
                  <span className="text-green-300 text-xs ml-1">Calificación</span>
                </div>
              </div>
              <div className="border-t border-green-600/40 pt-4 grid grid-cols-2 gap-4">
                <div>
                  <div className="text-2xl font-bold">{company.stats.products}</div>
                  <div className="text-green-300 text-xs">Productos</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">{company.stats.sales}</div>
                  <div className="text-green-300 text-xs">Ventas</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Módulo 1: Capacidad Operativa */}
      <OperationalCapacity metrics={profile.capacity} />
    </div>
  );
}

// ── AUTOPLAY CAROUSEL EXCLUSIVO DE LA EMPRESA ────────────────
function CompanyExclusiveCarousel({ products = [], onSelect }) {
  const items = Array.isArray(products) ? products.slice(0, 8) : [];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (items.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % items.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [items.length, isPaused]);

  if (!items.length) return null;

  const safeIndex = currentIndex < items.length ? currentIndex : 0;
  const current = items[safeIndex] || items[0];
  if (!current) return null;

  const getImage = (product) => product?.cover || product?.photos?.[0] || product?.image;

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-stone-900 via-stone-900 to-emerald-950 p-6 text-white shadow-xl sm:p-8"
    >
      {/* Luces volumétricas */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 left-10 h-64 w-64 rounded-full bg-green-500/10 blur-3xl" />

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="max-w-xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id || safeIndex}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35 }}
              className="mt-4"
            >
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                {current.category || 'Agro'}
              </span>
              <h3 className="mt-1 font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                {current.name || 'Producto Agroindustrial'}
              </h3>
              <p className="mt-2 text-sm text-stone-300 line-clamp-2 leading-relaxed">
                {current.description || 'Lote de alta pureza seleccionado directamente en origen, listo para despacho mayorista.'}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-4">
                <div>
                  <span className="text-xs text-stone-400 block">Precio Mayorista</span>
                  <span className="text-2xl font-black text-emerald-300">
                    ${new Intl.NumberFormat('es-CO').format(current.price || 0)}{' '}
                    <span className="text-xs font-normal text-stone-300">/ {current.unit || 'kg'}</span>
                  </span>
                </div>
                {current.availableQty != null && (
                  <div className="border-l border-stone-700 pl-4">
                    <span className="text-xs text-stone-400 block">Disponibilidad</span>
                    <span className="text-sm font-bold text-white">{current.availableQty} {current.unit || 'kg'}</span>
                  </div>
                )}
              </div>

              <div className="mt-6 flex items-center gap-3">
                <button
                  onClick={() => onSelect && onSelect(current)}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg transition hover:from-emerald-500 hover:to-green-500"
                >
                  <Eye className="h-4 w-4" /> Ver Ficha Técnica
                </button>
                <span className="text-[11px] text-stone-400 italic">
                  *Auto-rotando ({safeIndex + 1} de {items.length})
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Preview Visual */}
        <div className="w-full md:w-72 shrink-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id || safeIndex}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.35 }}
              className="relative aspect-square overflow-hidden rounded-2xl border border-stone-700 bg-stone-800 shadow-2xl group cursor-pointer"
              onClick={() => onSelect && onSelect(current)}
            >
              {getImage(current) ? (
                <img
                  src={getImage(current)}
                  alt={current.name || 'Producto'}
                  width={800}
                  height={800}
                  decoding="async"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-5xl bg-stone-800">
                  📦
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-white">
                <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold backdrop-blur-sm ${current.inventoryStatus === 'out' ? 'bg-rose-600/90' : 'bg-emerald-600/90'}`}>
                  {availabilityLabel(current) || 'Lote Disponible'}
                </span>
                <span className="font-bold">{current.category || 'Agro'}</span>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Indicadores de carrusel */}
          <div className="mt-3 flex items-center justify-center gap-1.5">
            {items.map((it, idx) => (
              <button
                key={it.id || idx}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Ir al producto ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === safeIndex ? 'w-6 bg-emerald-400' : 'w-1.5 bg-stone-700 hover:bg-stone-500'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── DESCUENTOS Y OFERTAS DE LA SEMANA ────────────────────────
function WeeklyDiscountsSection({ products = [], onSelect }) {
  const discounted = useMemo(() => {
    if (!Array.isArray(products) || !products.length) return [];
    const list = products.filter((p) => p && p.discount && p.discount > 0);
    return list.length > 0 ? list : products.slice(0, 3).map((p, i) => ({ ...p, discount: [10, 15, 20][i % 3] }));
  }, [products]);

  if (!discounted.length) return null;

  const getImage = (product) => product?.cover || product?.photos?.[0] || product?.image;

  return (
    <section className="rounded-3xl border border-amber-200/80 bg-gradient-to-br from-amber-50/70 via-orange-50/40 to-stone-50 p-6 shadow-sm sm:p-7">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h3 className="font-display text-xl font-bold text-stone-900 sm:text-2xl">
            Precios Especiales por Lote y Cosecha
          </h3>
          <p className="mt-0.5 text-xs text-stone-600">
            Oportunidades de compra directa con precios reducidos por volumen.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl bg-white border border-amber-200 px-3.5 py-2 text-xs font-semibold text-amber-900 shadow-sm shrink-0">
          <Clock className="h-4 w-4 text-amber-600 animate-pulse" />
          <span>Ofertas activas esta semana</span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {discounted.slice(0, 3).map((product, idx) => {
          if (!product) return null;
          const discountPct = product.discount || 15;
          const priceNum = typeof product.price === 'number' ? product.price : parseFloat(product.price) || 10000;
          const originalPrice = Math.round(priceNum * (1 + discountPct / 100));

          return (
            <motion.div
              key={product.id || idx}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.08 }}
              whileHover={{ y: -4 }}
              onClick={() => onSelect && onSelect(product)}
              className="group relative cursor-pointer overflow-hidden rounded-2xl border border-amber-200/90 bg-white p-4 shadow-sm transition hover:border-amber-400 hover:shadow-lg"
            >
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-stone-100">
                {getImage(product) ? (
                  <img
                    src={getImage(product)}
                    alt={product.name || 'Producto'}
                    width={800}
                    height={500}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-4xl">📦</div>
                )}
                <span className="absolute top-2 left-2 rounded-full bg-red-600 px-2.5 py-1 text-[10px] font-black text-white shadow-md">
                  -{discountPct}% OFF
                </span>
              </div>

              <div className="mt-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                  {product.category || 'Agro'}
                </span>
                <h4 className="font-bold text-sm text-stone-900 truncate group-hover:text-emerald-800 transition-colors">
                  {product.name || 'Lote disponible'}
                </h4>

                <div className="mt-2.5 flex items-baseline gap-2">
                  <span className="text-base font-black text-emerald-800">
                    ${new Intl.NumberFormat('es-CO').format(priceNum)}
                  </span>
                  <span className="text-xs text-stone-400 line-through">
                    ${new Intl.NumberFormat('es-CO').format(originalPrice)}
                  </span>
                  <span className="text-[10px] text-stone-500">/ {product.unit || 'kg'}</span>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5 text-xs">
                  <span className="text-[11px] text-stone-500">
                    Stock: <b>{product.availableQty ?? '500 kg'}</b>
                  </span>
                  <span className="font-bold text-emerald-700 group-hover:underline inline-flex items-center gap-0.5">
                    Cotizar <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

// ── CATALOG TAB PRINCIPAL ──────────────────────────────────
function CatalogTab({ companyProducts }) {
  const [selected, setSelected] = useState(null);
  const [activeCategory, setActiveCategory] = useState('Todo');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('relevant');

  const categories = ['Todo', ...Array.from(new Set(companyProducts.map((product) => product.category)))];

  const filteredProducts = useMemo(() => {
    let list = companyProducts.filter((product) => {
      const matchesCategory = activeCategory === 'Todo' || product.category === activeCategory;
      const term = normalize(search);
      const matchesSearch = !term || normalize(product.name).includes(term) || normalize(product.category).includes(term);
      return matchesCategory && matchesSearch;
    });

    if (sortBy === 'price-low') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [companyProducts, activeCategory, search, sortBy]);

  const getImage = (product) => product.cover || product.photos?.[0] || product.image;

  return (
    <div className="space-y-8">
      {/* 1. Carrusel Exclusivo de la Empresa */}
      <CompanyExclusiveCarousel products={companyProducts} onSelect={setSelected} />

      {/* 2. Descuentos de la Semana */}
      <WeeklyDiscountsSection products={companyProducts} onSelect={setSelected} />

      {/* 3. Garantías y Condiciones B2B */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: Truck, title: 'Despacho Nacional', text: 'Rutas terrestres y marítimas' },
          { icon: ShieldCheck, title: 'Calidad Certificada', text: 'Trazabilidad fitosanitaria' },
          { icon: Package, title: 'Venta por Lotes', text: 'Precios escalonados B2B' },
          { icon: CheckCircle2, title: 'Facturación DIAN', text: 'Documentos formales' },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3.5 shadow-sm">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Icon className="h-4.5 w-4.5" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-stone-900 truncate">{title}</h4>
              <p className="text-[10px] text-stone-500 truncate">{text}</p>
            </div>
          </div>
        ))}
      </div>

      {/* 4. Buscador, Filtros y Catálogo Principal */}
      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-stone-100 pb-6">
          <div>
            <h3 className="font-display text-2xl font-bold text-stone-900">
              Catálogo de Productos
            </h3>
            <p className="mt-1 text-xs text-stone-500">
              Explora todos los lotes disponibles para compra directa o cotización mayorista.
            </p>
          </div>

          {/* Ordenar */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-stone-500">Ordenar por:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-bold text-stone-700 outline-none focus:border-emerald-600"
            >
              <option value="relevant">Más relevantes</option>
              <option value="price-low">Menor precio</option>
              <option value="price-high">Mayor precio</option>
            </select>
          </div>
        </div>

        {/* Barra de búsqueda y categorías */}
        <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar en el catálogo de esta empresa..."
              className="w-full rounded-xl border border-stone-200 bg-stone-50 pl-10 pr-4 py-2.5 text-xs text-stone-900 placeholder:text-stone-400 outline-none transition focus:border-emerald-600 focus:bg-white"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-600">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  activeCategory === cat
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid de Productos */}
        <div className="mt-8">
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-200 p-12 text-center">
              <Package className="mx-auto h-10 w-10 text-stone-300" />
              <p className="mt-3 text-sm font-bold text-stone-700">No se encontraron productos</p>
              <p className="mt-1 text-xs text-stone-400">Intenta con otra búsqueda o categoría.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => {
                const image = getImage(product);
                return (
                  <motion.article
                    key={product.id}
                    whileHover={{ y: -4 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    onClick={() => setSelected(product)}
                    className="group flex flex-col cursor-pointer overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:border-emerald-300 hover:shadow-xl"
                  >
                    <div className="relative aspect-[16/11] overflow-hidden bg-stone-100">
                      {isRealImage(image) ? (
                        <img
                          src={image}
                          alt={product.name}
                          width={800}
                          height={550}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-4xl bg-stone-100">
                          {image || '📦'}
                        </div>
                      )}
                      <span className="absolute top-2.5 left-2.5 rounded-full bg-stone-900/80 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-md">
                        {product.category}
                      </span>
                      {product.discount > 0 && (
                        <span className="absolute top-2.5 right-2.5 rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-black text-white">
                          -{product.discount}%
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <div className={`flex items-center justify-between text-[11px] font-semibold ${product.inventoryStatus === 'out' ? 'text-rose-600' : 'text-emerald-700'}`}>
                        <span>{availabilityLabel(product) || 'Lote Disponible'}</span>
                        {product.availableQty != null && <span className="text-stone-400">{product.availableQty} {product.unit}</span>}
                      </div>

                      <h4 className="mt-1.5 font-bold text-stone-900 group-hover:text-emerald-800 transition-colors line-clamp-2">
                        {product.name}
                      </h4>
                      <p className="mt-1 text-xs text-stone-500 line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>

                      <div className="mt-auto pt-4 flex items-end justify-between border-t border-stone-100">
                        <div>
                          <span className="text-[10px] text-stone-400 block">Precio</span>
                          <span className="font-display text-lg font-black text-stone-900">
                            ${new Intl.NumberFormat('es-CO').format(product.price)}{' '}
                            <span className="text-[10px] font-normal text-stone-500">/ {product.unit}</span>
                          </span>
                        </div>

                        <button className="rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-600">
                          Ver Ficha
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ProductDetailModal product={selected} onClose={() => setSelected(null)} storeView />
    </div>
  );
}

// ── CERTIFICATIONS TAB ─────────────────────────────────────
function CertificationsTab({ company, profile }) {
  return (
    <div className="space-y-6">
      {/* Módulo 2: Certificaciones e Inocuidad */}
      <CertificationsPanel companyName={company.name} certifications={profile.certifications} />

      {/* Contact info */}
      <div className="bg-white rounded-2xl border border-stone-100 p-6 shadow-sm">
        <SectionTitle icon={Phone} title="Información de Contacto" subtitle="Canales comerciales de la empresa." />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 transition-colors cursor-pointer">
            <div className="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center">
              <Mail className="w-4.5 h-4.5 text-green-700" />
            </div>
            <div>
              <div className="text-stone-400 text-[10px] uppercase tracking-wide">Email comercial</div>
              <div className="text-stone-700 text-sm font-medium">{company.contactEmail}</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 transition-colors cursor-pointer">
            <div className="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center">
              <Phone className="w-4.5 h-4.5 text-green-700" />
            </div>
            <div>
              <div className="text-stone-400 text-[10px] uppercase tracking-wide">WhatsApp empresarial</div>
              <div className="text-stone-700 text-sm font-medium">{company.whatsapp}</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 transition-colors cursor-pointer">
            <div className="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center">
              <Globe className="w-4.5 h-4.5 text-green-700" />
            </div>
            <div>
              <div className="text-stone-400 text-[10px] uppercase tracking-wide">Sitio web</div>
              <div className="text-stone-700 text-sm font-medium">{company.website}</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 transition-colors cursor-pointer">
            <div className="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center">
              <MapPin className="w-4.5 h-4.5 text-green-700" />
            </div>
            <div>
              <div className="text-stone-400 text-[10px] uppercase tracking-wide">Ubicación</div>
              <div className="text-stone-700 text-sm font-medium">{company.location}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── RECOGNITIONS TAB ───────────────────────────────────────
function RecognitionsTab({ company }) {
  const topIds = useMemo(() => new Set(buildMonthlyRanking(companies).slice(0, 6).map((r) => r.company.id)), []);
  const items = useMemo(() => buildRecognitions(company, topIds), [company, topIds]);
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
          <Trophy className="w-4.5 h-4.5 text-amber-600" />
        </div>
        <div>
          <h3 className="font-bold text-stone-800 text-base">Reconocimientos</h3>
          <p className="text-stone-400 text-xs">Trofeos y logros ganados dentro de CropFind.</p>
        </div>
        <span className="ml-auto px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold">
          {items.length} logros
        </span>
      </div>
      <RecognitionsGrid items={items} />
    </div>
  );
}

// ── STORE PAGE ─────────────────────────────────────────────
export default function StorePage() {
  const { slug } = useParams();
  const { isFollowing, toggleFollow } = useFollow();
  const { user, openAuth } = useAuth();
  const { resolveProduct } = useInventory();

  const company = useMemo(() => companies.find((c) => c.slug === slug || String(c.id) === slug), [slug]);
  const companyProducts = useMemo(
    () => (company ? products.filter((p) => p.companyId === company.id).map(resolveProduct) : []),
    [company, resolveProduct],
  );
  const profile = useMemo(() => buildCompanyProfile(company, companyProducts), [company, companyProducts]);

  const [activeTab, setActiveTab] = useState('catalog');
  const [sampleOpen, setSampleOpen] = useState(false);
  const [sampleView, setSampleView] = useState('comprador');
  const [sampleRequests, setSampleRequests] = useState(() => (company ? buildSeedSampleRequests(company, companyProducts) : []));

  // Empresas entre las mejores del mes → insignia "Destacada del mes".
  const topIds = useMemo(() => new Set(buildMonthlyRanking(companies).slice(0, 6).map((r) => r.company.id)), []);

  // Ranking mensual de productos: todas las empresas compiten cada mes.
  const productRanking = useMemo(() => buildProductMonthlyRanking(products, new Date(), companies), []);

  // Productos de esta empresa que ganaron el ranking mensual → "destacados del mes".
  const featuredCompanyProducts = useMemo(
    () => (company ? productRanking.filter((r) => r.product.companyId === company.id).map((r) => r.product) : []),
    [productRanking, company],
  );
  const featuredProductIds = useMemo(() => new Set(featuredCompanyProducts.map((p) => p.id)), [featuredCompanyProducts]);
  const hasFeaturedProducts = featuredProductIds.size > 0;

  // localStorage se lee una sola vez por slug; sin memo se re-leía en cada render.
  const showRecognitions = useMemo(
    () => (company ? getShowRecognitions(company.slug) : false),
    [company],
  );
  const visibleTabs = useMemo(
    () => (showRecognitions ? tabs : tabs.filter((t) => t.id !== 'recognitions')),
    [showRecognitions],
  );

  const handleSampleSubmit = (req) => {
    setSampleRequests((prev) => [{ id: `req-${Date.now()}`, status: 'pendiente', date: 'Ahora', ...req }, ...prev]);
    setSampleView('comprador');
    setActiveTab('samples');
  };

  const advanceSample = (id) => {
    setSampleRequests((prev) => prev.map((r) => {
      if (r.id !== id) return r;
      const idx = SAMPLE_STATUS_FLOW.findIndex((s) => s.id === r.status);
      const next = SAMPLE_STATUS_FLOW[Math.min(idx + 1, SAMPLE_STATUS_FLOW.length - 1)];
      return { ...r, status: next.id };
    }));
  };

  const openSample = () => {
    if (!user) { openAuth('login'); return; }
    setSampleOpen(true);
  };

  if (!company) {
    return (
      <main className="pt-[calc(var(--header-h)_+_3rem)] text-center text-stone-500 min-h-screen bg-stone-50 flex flex-col items-center justify-center p-4">
        <Package className="w-12 h-12 text-stone-300 mb-3" />
        <h2 className="text-xl font-bold text-stone-800">Empresa no encontrada</h2>
        <p className="text-stone-500 text-sm mt-1 max-w-sm">No pudimos encontrar el perfil solicitado. Es posible que la empresa no exista o haya cambiado su dirección.</p>
      </main>
    );
  }

  const isFeatured = topIds.has(company.id);

  return (
    <main className="pt-[calc(var(--header-h)_+_1rem)] min-h-screen bg-stone-50">
      {/* ── BANNER ── */}
      <div className={`relative h-52 sm:h-64 lg:h-72 bg-gradient-to-r ${company.coverColor} overflow-hidden`}>
        {/* Pattern overlay */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.3) 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

        {/* Removed Gestión Empresarial since this is a public view */}
      </div>

      {/* ── IDENTITY CARD ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="-mt-16 relative z-10 mb-6">
          <div className="bg-white rounded-2xl shadow-xl border border-stone-100 p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-start gap-5">
              {/* Logo */}
              <div
                className="w-24 h-24 -mt-12 sm:-mt-14 rounded-2xl border-4 shadow-xl overflow-hidden flex items-center justify-center flex-shrink-0 bg-white relative z-10"
                style={{ borderColor: company.logoColor }}
              >
                {typeof company.logo === 'string' && (company.logo.startsWith('http://') || company.logo.startsWith('https://')) ? (
                    <SafeImage src={company.logo} alt={company.name} width={400} height={400} loading="lazy" decoding="async" className="w-full h-full object-cover" fallback="Empresa" />
                ) : (
                  <span className="text-5xl">{company.logo}</span>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-3 mb-1.5">
                  <h1 className="text-xl sm:text-2xl font-bold text-stone-900" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    {company.name}
                  </h1>
                  <VerificationBadge status={company.verified ? 'verified' : 'unverified'} size="md" />
                  {isFeatured && <FeaturedBadge />}
                  {hasFeaturedProducts && (
                    <span
                      className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-100 text-orange-700 text-[10px] font-bold border border-orange-200"
                      title="Esta empresa tiene producto(s) destacado(s) del mes"
                    >
                      <Star className="w-3 h-3 fill-current" />
                      Producto del mes
                    </span>
                  )}
                </div>

                {/* Badges de estatus */}
                <div className="flex flex-wrap gap-2 mb-3">
                  {profile.statusBadges.map((badge) => (
                    <ProfileStatusBadge key={badge.id} badge={badge} />
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-sm text-stone-500 mb-1">
                  <span className="flex items-center gap-1.5">
                    <Tag className="w-4 h-4 text-green-500" />
                    {company.sector}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-amber-500" />
                    {profile.city}{profile.department ? `, ${profile.department}` : ''}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Trophy className="w-4 h-4 text-yellow-500" />
                    {profile.yearsActive} años de trayectoria
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Package className="w-4 h-4 text-blue-500" />
                    {company.stats.products} productos
                  </span>
                </div>
                <p className="text-xs text-stone-400 mb-4">
                  Representante legal: <b className="font-semibold text-stone-600">{profile.representative}</b>
                  {' · '}Razón social: <b className="font-semibold text-stone-600">{profile.legalName}</b>
                </p>

                <p className="text-stone-500 text-sm leading-relaxed line-clamp-2 mb-4 max-w-2xl">
                  {company.description}
                </p>

                {/* ── ACTION BUTTONS ── */}
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => toggleFollow(company.name, company.slug)}
                    aria-pressed={isFollowing(company.slug)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm transition-all border-2 ${
                      isFollowing(company.slug)
                        ? 'border-green-100 bg-green-50 text-green-700 hover:bg-green-100'
                        : 'border-green-600 bg-white text-green-700 hover:bg-green-50'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFollowing(company.slug) ? 'fill-current' : ''}`} />
                    {isFollowing(company.slug) ? 'Siguiendo' : 'Seguir Tienda'}
                  </button>

                  <button
                    onClick={() => { if (!user) { openAuth('login'); return; } }}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-700 hover:bg-green-600 text-white font-semibold text-sm transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg shadow-green-900/20"
                  >
                    <Handshake className="w-4 h-4" />
                    Contactar / Cotizar
                  </button>

                  <button
                    onClick={openSample}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-white font-semibold text-sm transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg shadow-amber-900/20"
                  >
                    <FlaskConical className="w-4 h-4" />
                    Solicitar Muestra
                  </button>

                  {company.whatsapp && (
                    <a
                      href={`https://wa.me/${company.whatsapp.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20B555] text-white font-semibold text-sm transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg shadow-green-900/20"
                    >
                      <Phone className="w-4 h-4" />
                      WhatsApp
                    </a>
                  )}

                  <a
                    href={`mailto:${company.contactEmail}`}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 hover:border-green-300 text-stone-700 font-semibold text-sm transition-all duration-200 hover:scale-105"
                  >
                    <Mail className="w-4 h-4" />
                    Correo
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── TABS ── */}
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden mb-6">
          <div className="flex border-b border-stone-100 overflow-x-auto">
            {visibleTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-5 py-4 text-sm font-semibold whitespace-nowrap transition-all relative flex-shrink-0 ${
                  activeTab === tab.id
                    ? 'text-green-700 border-b-2 border-green-600 -mb-px bg-green-50/50'
                    : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="p-5 sm:p-6">
            {activeTab === 'about' && <AboutTab company={company} profile={profile} />}
            {activeTab === 'catalog' && <CatalogTab companyProducts={companyProducts} />}
            {activeTab === 'certifications' && <CertificationsTab company={company} profile={profile} />}
            {activeTab === 'transparency' && <PriceTransparencyPanel transparency={profile.transparency} />}
            {activeTab === 'samples' && (
              <SampleRequestsPanel
                requests={sampleRequests}
                view={sampleView}
                onViewChange={setSampleView}
                onAdvance={advanceSample}
                onRequest={openSample}
                canRequest
              />
            )}
            {activeTab === 'reputation' && <ReputationPanel reputation={profile.reputation} />}
            {activeTab === 'logistics' && <LogisticsPanel logistics={profile.logistics} />}
            {activeTab === 'recognitions' && showRecognitions && <RecognitionsTab company={company} />}
          </div>
        </div>
      </div>

      {sampleOpen && (
        <SampleRequestModal
          company={company}
          products={companyProducts}
          samples={profile.samples}
          onSubmit={handleSampleSubmit}
          onClose={() => setSampleOpen(false)}
        />
      )}
    </main>
  );
}
