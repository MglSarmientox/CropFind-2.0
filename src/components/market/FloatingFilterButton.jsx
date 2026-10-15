import { motion, AnimatePresence } from 'motion/react';
import { SlidersHorizontal, X } from 'lucide-react';

const FILTER_TABS = [
  { key: 'categorias', label: 'Categorías', icon: SlidersHorizontal },
  // se pueden añadir más pestañas si se necesitan
];

export default function FloatingFilterButton({
  isOpen,
  onToggle,
  hasActiveFilters,
  filterContent,
}) {
  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              key="filter-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onToggle}
              className="fixed inset-0 z-[118] bg-black/20"
            />
            <motion.div
              key="filter-panel"
              initial={{ opacity: 0, x: 48, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 48, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 340, damping: 28 }}
              className="fixed bottom-24 right-6 z-[121] w-full max-w-sm sm:max-w-md lg:max-w-lg overflow-hidden rounded-2xl border border-stone-200/80 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-stone-900/95"
            >
              <div className="flex items-center justify-between border-b border-stone-100/80 px-4 py-3 dark:border-white/10">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-stone-800 dark:text-stone-200">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#8D6E63]" strokeWidth={2} />
                  <span>Filtros</span>
                </div>
                <button onClick={onToggle} className="text-stone-400 transition hover:text-stone-600" aria-label="Cerrar filtros">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="p-4 max-h-[60vh] overflow-y-auto">
                {filterContent}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <motion.button
        key="filter-floating"
        initial={{ opacity: 0, y: 24, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.8 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        onClick={onToggle}
        aria-label={isOpen ? 'Cerrar filtros' : 'Abrir filtros'}
        aria-expanded={isOpen}
        className={`fixed bottom-6 right-6 z-[121] flex items-center gap-2 rounded-full px-4 py-3 text-white shadow-2xl transition-colors active:scale-95 ${
          isOpen
            ? 'bg-amber-500 hover:bg-amber-400 shadow-amber-500/40'
            : 'bg-[#5D4037] hover:bg-[#4E342E] shadow-[#3E2723]/40'
        }`}
      >
        <span className="relative flex items-center">
          <SlidersHorizontal size={22} />
          {hasActiveFilters && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-300 text-[#3E2723] text-[10px] font-bold flex items-center justify-center" />
          )}
        </span>
        <span className="text-sm font-bold hidden sm:inline">
          {isOpen ? 'Cerrar' : 'Filtros'}
        </span>
      </motion.button>
    </>
  );
}