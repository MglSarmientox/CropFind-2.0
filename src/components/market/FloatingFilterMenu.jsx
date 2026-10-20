import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, ChevronUp, X, ShieldCheck, Filter, Check } from 'lucide-react';
import { products } from '../../data/mockData';
import { MARKET_CATEGORIES } from '../../data/marketCategories';

const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const PRICE_RANGES = [
  { value: 'todos', label: 'Todos los precios' },
  { value: 'under-50k', label: 'Menor a $50.000 COP' },
  { value: '50k-150k', label: '$50.000 - $150.000 COP' },
  { value: 'above-150k', label: 'Mayor a $150.000 COP' },
];

// `products` es estático: los conteos por categoría se calculan UNA vez a nivel
// de módulo en lugar de en cada render (incluso con el menú cerrado).
const CATEGORY_COUNTS = {
  Todos: products.length,
  ...products.reduce((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {}),
};

function FloatingFilterMenu({
  isOpen,
  onClose,
  category,
  onCategoryChange,
  hasActiveFilters,
}) {
  const [priceRange, setPriceRange] = useState('todos');
  const [availFilter, setAvailFilter] = useState('Todas');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [catOpen, setCatOpen] = useState(true);
  const [priceOpen, setPriceOpen] = useState(true);
  const [availOpen, setAvailOpen] = useState(false);

  const handleCategoryChange = (name) => {
    onCategoryChange(name);
    // no cerramos el menú para permitir multi-selección
  };

  const handleResetFilters = () => {
    onCategoryChange('Todos');
    setPriceRange('todos');
    setAvailFilter('Todas');
    setVerifiedOnly(false);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        key="filter-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[115] bg-black/20"
      />
      <motion.aside
        key="filter-menu"
        initial={{ opacity: 0, x: -48, scale: 0.96 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: -48, scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 340, damping: 28 }}
        className="fixed inset-y-0 left-0 z-[116] w-full max-w-[320px] bg-white/95 dark:bg-stone-900/95 shadow-2xl backdrop-blur-xl border-r border-stone-200/80 dark:border-white/10"
      >
        <div className="flex flex-col h-full">
          {/* Header del panel */}
          <div className="flex items-center justify-between border-b border-stone-200/80 px-4 py-3 dark:border-white/10">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200">
              <Filter className="w-3.5 h-3.5 text-[#8D6E63]" strokeWidth={2} />
              <span>Filtros</span>
            </div>
            <button onClick={onClose} className="text-stone-400 transition hover:text-stone-600" aria-label="Cerrar filtros">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-6">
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
                    const count = CATEGORY_COUNTS[cat.name] || 0;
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

          {hasActiveFilters && (
            <div className="p-4 border-t border-stone-100/80 dark:border-white/10">
              <button
                type="button"
                onClick={handleResetFilters}
                className="w-full text-xs font-semibold text-[#8D6E63] hover:underline"
              >
                Restablecer todos los filtros
              </button>
            </div>
          )}
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}

function FloatingFilterTrigger({
  isOpen,
  onToggle,
  hasActiveFilters,
}) {
  return (
    <motion.button
      initial={{ opacity: 0, y: 24, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 24, scale: 0.8 }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      onClick={onToggle}
      aria-label={isOpen ? 'Cerrar filtros' : 'Abrir filtros'}
      aria-expanded={isOpen}
      className={`fixed bottom-6 left-6 z-[116] flex items-center gap-2 rounded-full px-4 py-3 text-white shadow-2xl transition-colors active:scale-95 ${
        isOpen
          ? 'bg-amber-500 hover:bg-amber-400 shadow-amber-500/40'
          : 'bg-[#5D4037] hover:bg-[#4E342E] shadow-[#3E2723]/40'
      }`}
    >
      <span className="relative flex items-center">
        <Filter className="w-5 h-5" strokeWidth={2} />
        {hasActiveFilters && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-300 text-[#3E2723] text-[10px] font-bold flex items-center justify-center" />
        )}
      </span>
      <span className="text-sm font-bold hidden sm:inline">
        {isOpen ? 'Cerrar' : 'Filtros'}
      </span>
    </motion.button>
  );
}

export default function FloatingFilterMenuWrapper({
  isOpen,
  onToggle,
  category,
  onCategoryChange,
  sort,
  onSortChange,
  hasActiveFilters,
}) {
  return (
    <>
      <FloatingFilterTrigger
        isOpen={isOpen}
        onToggle={onToggle}
        hasActiveFilters={hasActiveFilters}
      />
      <FloatingFilterMenu
        isOpen={isOpen}
        onClose={onToggle}
        category={category}
        onCategoryChange={onCategoryChange}
        sort={sort}
        onSortChange={onSortChange}
        hasActiveFilters={hasActiveFilters}
      />
    </>
  );
}