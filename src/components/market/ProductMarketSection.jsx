import { useMemo, useState } from 'react';
import {
  ChevronDown, SearchX, X,
} from 'lucide-react';
import { products } from '../../data/mockData';
import { useInventory } from '../../context/InventoryContext';
import MarketProductCard from './MarketProductCard';
import ProductDetailModal from '../ui/ProductDetailModal';

const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// Se renderizan por tandas: montar las ~80 tarjetas a la vez bloquea el hilo
// principal y dispara decenas de peticiones de imagen. Con "Ver más" el primer
// pintado es inmediato y el resto llega bajo demanda.
const PAGE_SIZE = 24;

const SORT_OPTIONS = [
  { value: 'recomendados', label: 'Destacados' },
  { value: 'price-asc', label: 'Precio: menor a mayor' },
  { value: 'price-desc', label: 'Precio: mayor a menor' },
  { value: 'name', label: 'Nombre (A-Z)' },
];

export default function ProductMarketSection({
  searchQuery,
  category,
  onCategoryChange,
  sort,
  onSortChange,
}) {
  const { resolveProduct } = useInventory();
  const [selected, setSelected] = useState(null);
  const [visible, setVisible] = useState(PAGE_SIZE);

  // Al cambiar búsqueda, categoría u orden volvemos a la primera tanda. Se hace
  // durante el render (patrón recomendado por React) para no encadenar un efecto.
  const [prevFilters, setPrevFilters] = useState([searchQuery, category, sort]);
  if (prevFilters[0] !== searchQuery || prevFilters[1] !== category || prevFilters[2] !== sort) {
    setPrevFilters([searchQuery, category, sort]);
    setVisible(PAGE_SIZE);
  }

  const filtered = useMemo(() => {
    const q = normalize(searchQuery.trim());
    let list = products.map(resolveProduct).filter((p) => {
      if (category !== 'Todos' && p.category !== category) return false;
      if (q) return normalize(`${p.name} ${p.companyName} ${p.category} ${(p.tags || []).join(' ')}`).includes(q);
      return true;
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
  }, [searchQuery, category, sort, resolveProduct]);

  const shown = useMemo(() => filtered.slice(0, visible), [filtered, visible]);
  const hasMore = filtered.length > visible;

  return (
    <section className="w-full pb-20 pt-6" aria-labelledby="productos-title">
      <h2 id="productos-title" className="sr-only">Productos CropFind</h2>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 rounded-2xl sm:rounded-full border border-stone-200/80 bg-white/80 p-3 sm:px-6 sm:py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:bg-stone-900/80">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs sm:text-sm font-semibold text-stone-600 dark:text-stone-300">
              <b className="text-stone-900 dark:text-white font-extrabold">{filtered.length}</b> productos disponibles
            </span>

            {category !== 'Todos' && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5D4037]/10 px-3 py-1 text-xs font-semibold text-[#5D4037] dark:bg-amber-400/15 dark:text-amber-300">
                <span>{category}</span>
                <button
                  type="button"
                  onClick={() => onCategoryChange('Todos')}
                  aria-label="Quitar categoría"
                  className="rounded-full p-0.5 hover:bg-[#5D4037]/20 transition-colors"
                >
                  <X className="h-3 w-3" strokeWidth={2} />
                </button>
              </span>
            )}
          </div>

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

        {filtered.length === 0 ? (
          <div className="rounded-[2rem] border border-stone-200/80 bg-white/70 dark:border-white/10 dark:bg-stone-900/70 py-24 text-center">
            <SearchX className="mx-auto mb-4 h-12 w-12 text-stone-300 dark:text-stone-600" strokeWidth={1.5} />
            <h3 className="text-lg font-bold text-stone-800 dark:text-stone-200">No encontramos productos</h3>
            <p className="mt-1 text-xs sm:text-sm text-stone-500 dark:text-stone-400">
              Prueba ajustando tus filtros o selecciona otra categoría.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {shown.map((p) => (
              <MarketProductCard key={p.id} product={p} onSelect={setSelected} isFeatured={p.featured} />
            ))}
          </div>
        )}

        {hasMore && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setVisible((v) => v + PAGE_SIZE)}
              className="rounded-full border border-stone-200/80 bg-white px-6 py-3 text-xs font-bold text-stone-700 shadow-sm transition-all hover:border-green-400 hover:text-green-700 active:scale-95 dark:border-white/10 dark:bg-stone-900 dark:text-stone-200"
            >
              Ver más productos ({filtered.length - visible})
            </button>
          </div>
        )}

        <ProductDetailModal product={selected} onClose={() => setSelected(null)} />
      </div>
    </section>
  );
}