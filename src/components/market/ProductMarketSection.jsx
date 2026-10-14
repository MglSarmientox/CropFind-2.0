import { useMemo, useState } from 'react';
import {
  ChevronDown, ChevronUp, SearchX, SlidersHorizontal, X,
  ShieldCheck, Filter, Check,
} from 'lucide-react';
import { products } from '../../data/mockData';
import { MARKET_CATEGORIES } from '../../data/marketCategories';
import MarketProductCard from './MarketProductCard';
import ProductDetailModal from '../ui/ProductDetailModal';

const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const SORT_OPTIONS = [
  { value: 'recomendados', label: 'Destacados' },
  { value: 'price-asc', label: 'Precio: menor a mayor' },
  { value: 'price-desc', label: 'Precio: mayor a menor' },
  { value: 'name', label: 'Nombre (A-Z)' },
];

const PRICE_RANGES = [
  { value: 'todos', label: 'Todos los precios' },
  { value: 'under-50k', label: 'Menor a $50.000 COP' },
  { value: '50k-150k', label: '$50.000 - $150.000 COP' },
  { value: 'above-150k', label: 'Mayor a $150.000 COP' },
];

export default function ProductMarketSection({ searchQuery, category, onCategoryChange, sort, onSortChange }) {
  const [selected, setSelected] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [priceRange, setPriceRange] = useState('todos');
  const [availFilter, setAvailFilter] = useState('Todas');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [tagFilter, setTagFilter] = useState(null);

  // Estados de acordeón (Categorías, Precio, Disponibilidad como en la Imagen 2)
  const [catOpen, setCatOpen] = useState(true);
  const [priceOpen, setPriceOpen] = useState(true);
  const [availOpen, setAvailOpen] = useState(false);

  const categoryCounts = useMemo(() => {
    const counts = { Todos: products.length };
    products.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, []);

  const handleCategoryChange = (name) => {
    setTagFilter(null);
    onCategoryChange(name);
  };

  const handleResetFilters = () => {
    onCategoryChange('Todos');
    setPriceRange('todos');
    setAvailFilter('Todas');
    setVerifiedOnly(false);
    setTagFilter(null);
  };

  const hasActiveFilters = category !== 'Todos' || priceRange !== 'todos' || availFilter !== 'Todas' || verifiedOnly || tagFilter;

  const filtered = useMemo(() => {
    const q = normalize(searchQuery.trim());
    let list = products.filter((p) => {
      if (category !== 'Todos' && p.category !== category) return false;
      if (tagFilter && !(p.tags || []).some((t) => normalize(t) === normalize(tagFilter))) return false;
      if (verifiedOnly && !p.companyVerified) return false;
      if (availFilter !== 'Todas' && p.availability !== availFilter) return false;
      if (priceRange === 'under-50k' && p.price >= 50000) return false;
      if (priceRange === '50k-150k' && (p.price < 50000 || p.price > 150000)) return false;
      if (priceRange === 'above-150k' && p.price <= 150000) return false;
      if (!q) return true;
      return normalize(`${p.name} ${p.companyName} ${p.category} ${(p.tags || []).join(' ')}`).includes(q);
    });

    switch (sort) {
      case 'price-asc':
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case 'name':
        list = [...list].sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        list = [...list].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || a.id - b.id);
    }
    return list;
  }, [searchQuery, category, tagFilter, sort, priceRange, availFilter, verifiedOnly]);

  return (
    <section className="w-full pb-20 pt-6" aria-labelledby="productos-title">
      <h2 id="productos-title" className="sr-only">Productos CropFind</h2>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ── BARRA SUPERIOR DE CONTROL: Contador (80 productos), Botón Filtros & Ordenar ── */}
        <div className="mb-6 flex flex-col gap-4 rounded-2xl sm:rounded-full border border-stone-200/80 bg-white/80 p-3 sm:px-6 sm:py-3 shadow-sm backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-stone-900/80">
          <div className="flex flex-wrap items-center gap-3">
            {/* Botón para Desplegar / Ocultar el Menú Flotante de Categorías */}
            <button
              type="button"
              onClick={() => setSidebarOpen((prev) => !prev)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all active:scale-95 shadow-sm ${
                sidebarOpen
                  ? 'bg-[#5D4037] text-white shadow-[#3E2723]/20'
                  : 'border border-stone-200/90 bg-white text-stone-700 hover:border-[#8D6E63] hover:text-[#5D4037] dark:border-white/15 dark:bg-stone-800 dark:text-stone-200'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={2} />
              <span>{sidebarOpen ? 'Ocultar Filtros' : 'Filtros y Categorías'}</span>
              {hasActiveFilters && (
                <span className="h-2 w-2 rounded-full bg-amber-400" />
              )}
            </button>

            {/* Contador limpio estilo imagen de referencia: "80 productos" */}
            <span className="text-xs sm:text-sm font-semibold text-stone-600 dark:text-stone-300">
              <b className="text-stone-900 dark:text-white font-extrabold">{filtered.length}</b> productos disponibles
            </span>

            {/* Chips de filtros activos */}
            {category !== 'Todos' && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5D4037]/10 px-3 py-1 text-xs font-semibold text-[#5D4037] dark:bg-amber-400/15 dark:text-amber-300">
                <span>{category}</span>
                <button
                  type="button"
                  onClick={() => handleCategoryChange('Todos')}
                  aria-label="Quitar categoría"
                  className="rounded-full p-0.5 hover:bg-[#5D4037]/20 transition-colors"
                >
                  <X className="h-3 w-3" strokeWidth={2} />
                </button>
              </span>
            )}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-semibold text-[#8D6E63] hover:underline"
              >
                Limpiar todo
              </button>
            )}
          </div>

          {/* Selector de ordenamiento: "Ordenar por: Destacados" como en la Imagen 2 */}
          <div className="relative flex-shrink-0 self-end sm:self-auto">
            <span className="hidden sm:inline text-xs text-stone-400 mr-2 font-medium">Ordenar por:</span>
            <div className="inline-block relative">
              <select
                value={sort}
                onChange={(e) => onSortChange(e.target.value)}
                aria-label="Ordenar por"
                className="appearance-none cursor-pointer rounded-full border border-stone-200/80 bg-white/95 py-1.5 pl-4 pr-8 text-xs font-semibold text-stone-700 outline-none transition-colors hover:border-[#8D6E63] focus:ring-2 focus:ring-[#8D6E63]/20 dark:border-white/15 dark:bg-stone-800 dark:text-stone-200"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" strokeWidth={1.75} />
            </div>
          </div>
        </div>

        {/* ── CONTENEDOR FLEXIBLE: SIDEBAR FLOTANTE + PRODUCTOS QUE SE ACOMODAN SIN AMONTONARSE ── */}
        <div className="flex items-start gap-7 transition-all duration-300">
          {/* Menú de Categorías y Filtros (Flotante / Sticky con el scroll) */}
          {sidebarOpen && (
            <aside className="w-64 lg:w-72 flex-shrink-0 sticky top-[calc(var(--header-h)_+_1.25rem)] self-start z-20 animate-fade-in transition-all duration-300">
              <div className="rounded-[1.75rem] border border-stone-200/80 bg-white/90 p-5 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-stone-900/90 space-y-6">
                {/* Header del sidebar */}
                <div className="flex items-center justify-between pb-3 border-b border-stone-100 dark:border-white/10">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200">
                    <Filter className="w-3.5 h-3.5 text-[#8D6E63]" strokeWidth={2} />
                    <span>Filtros</span>
                  </div>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="text-[11px] font-semibold text-[#8D6E63] hover:underline"
                    >
                      Restablecer
                    </button>
                  )}
                </div>

                {/* Acordeón 1: Categorías (Abierto, con chevrons como en la Imagen 2) */}
                <div>
                  <button
                    type="button"
                    onClick={() => setCatOpen((prev) => !prev)}
                    className="flex w-full items-center justify-between text-xs font-bold text-stone-900 dark:text-white uppercase tracking-wider mb-2"
                  >
                    <span>Categorías</span>
                    <ChevronUp className={`w-3.5 h-3.5 text-stone-400 transition-transform ${catOpen ? '' : 'rotate-180'}`} strokeWidth={2} />
                  </button>

                  {catOpen && (
                    <div className="space-y-0.5 pt-1">
                      {MARKET_CATEGORIES.map((cat) => {
                        const Icon = cat.icon;
                        const isSelected = category === cat.name;
                        const count = categoryCounts[cat.name] || 0;
                        return (
                          <button
                            key={cat.name}
                            type="button"
                            onClick={() => handleCategoryChange(cat.name)}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all ${
                              isSelected
                                ? 'bg-[#5D4037] text-white font-bold shadow-md shadow-[#3E2723]/20'
                                : 'text-stone-600 dark:text-stone-300 hover:bg-[#F6F4EF] dark:hover:bg-stone-800 hover:text-[#5D4037]'
                            }`}
                          >
                            <span className="flex items-center gap-2.5 truncate">
                              <Icon className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={1.75} />
                              <span className="truncate">{cat.name}</span>
                            </span>
                            <span className={`text-[10px] tabular-nums px-1.5 py-0.5 rounded-full ${isSelected ? 'bg-white/20 text-white font-bold' : 'text-stone-400 bg-stone-100 dark:bg-stone-800'}`}>
                              {count}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Acordeón 2: Precio (Como en la Imagen 2) */}
                <div className="pt-4 border-t border-stone-100 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setPriceOpen((prev) => !prev)}
                    className="flex w-full items-center justify-between text-xs font-bold text-stone-900 dark:text-white uppercase tracking-wider mb-2"
                  >
                    <span>Precio</span>
                    <ChevronUp className={`w-3.5 h-3.5 text-stone-400 transition-transform ${priceOpen ? '' : 'rotate-180'}`} strokeWidth={2} />
                  </button>

                  {priceOpen && (
                    <div className="space-y-1 pt-1">
                      {PRICE_RANGES.map((r) => {
                        const isSelected = priceRange === r.value;
                        return (
                          <button
                            key={r.value}
                            type="button"
                            onClick={() => setPriceRange(r.value)}
                            className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs transition-all ${
                              isSelected
                                ? 'bg-[#5D4037]/10 text-[#5D4037] dark:bg-amber-400/15 dark:text-amber-300 font-bold'
                                : 'text-stone-600 dark:text-stone-400 hover:bg-[#F6F4EF] dark:hover:bg-stone-800'
                            }`}
                          >
                            <span>{r.label}</span>
                            {isSelected && <Check className="w-3 h-3 text-[#5D4037] dark:text-amber-400" strokeWidth={2.5} />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Acordeón 3: Disponibilidad */}
                <div className="pt-4 border-t border-stone-100 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setAvailOpen((prev) => !prev)}
                    className="flex w-full items-center justify-between text-xs font-bold text-stone-900 dark:text-white uppercase tracking-wider mb-2"
                  >
                    <span>Disponibilidad</span>
                    <ChevronUp className={`w-3.5 h-3.5 text-stone-400 transition-transform ${availOpen ? '' : 'rotate-180'}`} strokeWidth={2} />
                  </button>

                  {availOpen && (
                    <div className="space-y-1 pt-1">
                      {['Todas', 'Disponible', 'Bajo Pedido', 'Temporada'].map((status) => {
                        const isSelected = availFilter === status;
                        return (
                          <button
                            key={status}
                            type="button"
                            onClick={() => setAvailFilter(status)}
                            className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs transition-all ${
                              isSelected
                                ? 'bg-[#5D4037]/10 text-[#5D4037] dark:bg-amber-400/15 dark:text-amber-300 font-bold'
                                : 'text-stone-600 dark:text-stone-400 hover:bg-[#F6F4EF] dark:hover:bg-stone-800'
                            }`}
                          >
                            <span>{status}</span>
                            {isSelected && <Check className="w-3 h-3 text-[#5D4037] dark:text-amber-400" strokeWidth={2.5} />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Filtro: Solo Verificadas */}
                <div className="pt-4 border-t border-stone-100 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setVerifiedOnly((prev) => !prev)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      verifiedOnly
                        ? 'bg-agro-700 text-white shadow-sm'
                        : 'border border-stone-200/70 text-stone-700 hover:border-agro-600 dark:border-white/10 dark:text-stone-300'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-agro-600 dark:text-agro-400" strokeWidth={2} />
                      <span>Solo verificadas</span>
                    </span>
                    {verifiedOnly && <Check className="w-3 h-3 text-white" strokeWidth={2.5} />}
                  </button>
                </div>
              </div>
            </aside>
          )}

          {/* ── CUADRÍCULA DE PRODUCTOS QUE SE ACOMODA DE FORMA RESPONSIVA ── */}
          <div className="flex-1 min-w-0 transition-all duration-300">
            {filtered.length === 0 ? (
              <div className="rounded-[2rem] border border-stone-200/80 bg-white/70 dark:border-white/10 dark:bg-stone-900/70 backdrop-blur-xl py-24 text-center">
                <SearchX className="mx-auto mb-4 h-12 w-12 text-stone-300 dark:text-stone-600" strokeWidth={1.5} />
                <h3 className="text-lg font-bold text-stone-800 dark:text-stone-200">No encontramos productos</h3>
                <p className="mt-1 text-xs sm:text-sm text-stone-500 dark:text-stone-400">
                  Prueba ajustando tus filtros o selecciona otra categoría.
                </p>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-5 rounded-full bg-[#5D4037] px-5 py-2 text-xs font-bold text-white shadow-md hover:bg-[#4E342E] transition-all"
                >
                  Restablecer todos los filtros
                </button>
              </div>
            ) : (
              <div
                className={`grid gap-5 sm:gap-6 sm:grid-cols-2 ${
                  sidebarOpen ? 'lg:grid-cols-2 xl:grid-cols-3' : 'lg:grid-cols-3 xl:grid-cols-4'
                } transition-all duration-300`}
              >
                {filtered.map((p) => (
                  <MarketProductCard key={p.id} product={p} onSelect={setSelected} isFeatured={p.featured} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <ProductDetailModal product={selected} onClose={() => setSelected(null)} />
    </section>
  );
}