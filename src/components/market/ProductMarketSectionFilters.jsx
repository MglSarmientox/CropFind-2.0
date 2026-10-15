import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, X, ShieldCheck, Filter, Check } from 'lucide-react';
import { products } from '../../data/mockData';
import { MARKET_CATEGORIES } from '../../data/marketCategories';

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

function ProductMarketSectionFilters({
  category,
  onCategoryChange,
}) {
  const [priceRange, setPriceRange] = useState('todos');
  const [availFilter, setAvailFilter] = useState('Todas');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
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

  const hasActiveFilters = category !== 'Todos' || priceRange !== 'todos' || availFilter !== 'Todas' || verifiedOnly;

  const handleCategoryChange = (name) => {
    onCategoryChange(name);
    // no cerramos el popover para permitir multi-selección; se cierra con botón o click fuera
  };

  const handleResetFilters = () => {
    onCategoryChange('Todos');
    setPriceRange('todos');
    setAvailFilter('Todas');
    setVerifiedOnly(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-stone-100/80 dark:border-white/10">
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
          <div className="space-y-0.5 pt-1 max-h-60 overflow-y-auto pr-1">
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

      <div className="pt-4 border-t border-stone-100/80 dark:border-white/10">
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

      <div className="pt-4 border-t border-stone-100/80 dark:border-white/10">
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

      <div className="pt-4 border-t border-stone-100/80 dark:border-white/10">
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
  );
}

export default ProductMarketSectionFilters;