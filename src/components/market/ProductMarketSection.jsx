import { useMemo, useState } from 'react';
import { Package, ArrowDownUp, ChevronDown, SearchX, SlidersHorizontal, X } from 'lucide-react';
import { products } from '../../data/mockData';
import { ProductCard } from '../home/FeaturedProducts';
import ProductDetailModal from '../ui/ProductDetailModal';
import MarketCategorySidebar from './MarketCategorySidebar';

const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const SORT_OPTIONS = [
  { value: 'recomendados', label: 'Recomendados' },
  { value: 'price-asc', label: 'Precio: menor a mayor' },
  { value: 'price-desc', label: 'Precio: mayor a menor' },
  { value: 'name', label: 'Nombre (A-Z)' },
];

export default function ProductMarketSection({ searchQuery, category, onCategoryChange, sort, onSortChange }) {
  const [selected, setSelected] = useState(null);
  const [tagFilter, setTagFilter] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const handleCategoryChange = (name) => {
    setTagFilter(null);
    onCategoryChange(name);
  };

  const handleCloseMobile = () => setMobileSidebarOpen(false);

  const activeFilterLabel =
    category !== 'Todos' && tagFilter ? `${category} · ${tagFilter}` : category !== 'Todos' ? category : tagFilter;

  const filtered = useMemo(() => {
    const q = normalize(searchQuery.trim());
    let list = products.filter((p) => {
      if (category !== 'Todos' && p.category !== category) return false;
      if (tagFilter && !(p.tags || []).some((t) => normalize(t) === normalize(tagFilter))) return false;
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
  }, [searchQuery, category, tagFilter, sort]);

  return (
    <section className="w-full pb-12 pt-8" aria-labelledby="productos-title">
      <div className="flex w-full items-stretch">
        {/* Menú lateral de categorías — pegado al borde izquierdo, estático */}
        <MarketCategorySidebar
          activeCategory={category}
          onSelectCategory={handleCategoryChange}
          activeTag={tagFilter}
          onSelectTag={setTagFilter}
          collapsed={sidebarCollapsed}
          onToggleCollapsed={() => setSidebarCollapsed((v) => !v)}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={handleCloseMobile}
        />

        {/* Columna de productos */}
        <div className="min-w-0 flex-1 px-4 pt-2 sm:px-6 lg:px-[2.5%]">
          <div className="mb-6">
            <span className="mb-2.5 inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
              <Package className="h-3.5 w-3.5" aria-hidden="true" />
              Catálogo agroindustrial
            </span>
            <h2 id="productos-title" className="text-2xl font-bold text-stone-800 sm:text-3xl" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Productos CropFind
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-500 sm:text-base">
              Explora productos agroindustriales de empresas y proveedores de Colombia. Filtra por categoría y encuentra lo que necesitas.
            </p>
          </div>

          {/* Toolbar: contador + filtro + organizador */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2 text-sm text-stone-600">
              {/* Botón de categorías (móvil) */}
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm font-semibold text-stone-700 shadow-sm transition-colors hover:border-green-300 hover:text-green-700 lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Categorías
              </button>
              <Package className="hidden h-4 w-4 text-green-600 lg:block" />
              <span>
                <b className="text-stone-800">{filtered.length}</b> producto{filtered.length !== 1 && 's'}
              </span>
              {activeFilterLabel && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 py-1 pl-2.5 pr-1.5 text-xs font-semibold text-green-700">
                  {activeFilterLabel}
                  <button
                    type="button"
                    onClick={() => { setTagFilter(null); onCategoryChange('Todos'); }}
                    aria-label="Quitar filtros"
                    className="flex h-4 w-4 items-center justify-center rounded-full text-green-700 transition-colors hover:bg-green-200"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
            </div>

            {/* Organizador */}
            <div className="relative">
              <ArrowDownUp className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
              <select
                value={sort}
                onChange={(e) => onSortChange(e.target.value)}
                aria-label="Organizar productos"
                className="appearance-none pl-9 pr-8 py-2.5 rounded-xl bg-white border border-stone-200 text-sm font-medium text-stone-700 focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/20 cursor-pointer shadow-sm"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
            </div>
          </div>

          {/* Grid de productos */}
          {filtered.length === 0 ? (
            <div className="py-24 text-center">
              <SearchX className="w-12 h-12 text-stone-300 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-stone-700">No encontramos productos</h3>
              <p className="text-sm text-stone-500 mt-1">Prueba con otro término o cambia los filtros.</p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} onSelect={setSelected} isFeatured={p.featured} />
              ))}
            </div>
          )}
        </div>
      </div>

      <ProductDetailModal product={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
