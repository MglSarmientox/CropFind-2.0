import { useState, useRef, useEffect } from 'react';
import { Search, ChevronLeft, ChevronRight, X } from 'lucide-react';

const MAX_VISIBLE_CATEGORIES = 5;

export default function CategoriaBar({
  companyName,
  categories,
  activeCategory,
  onCategoryChange,
  onSearchChange,
  searchValue,
  scrollRef,
}) {
  const [showAllCategories, setShowAllCategories] = useState(false);
  const scrollContainerRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const categoriesToShow = showAllCategories ? categories : categories.slice(0, MAX_VISIBLE_CATEGORIES);

  const checkScroll = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [categoriesToShow]);

  const scrollLeft = () => {
    scrollContainerRef.current?.scrollBy({ left: -200, behavior: 'smooth' });
  };

  const scrollRight = () => {
    scrollContainerRef.current?.scrollBy({ left: 200, behavior: 'smooth' });
  };

  const handleCategoryClick = (cat) => {
    onCategoryChange(cat);
    if (scrollRef) scrollRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="sticky top-16 z-40 bg-white/95 dark:bg-stone-900/95 backdrop-blur-sm border-b border-stone-200 dark:border-stone-800 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl py-4 space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
          <input
            type="search"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={`Buscar en ${companyName}...`}
            className="w-full pl-12 pr-4 py-3 rounded-2xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-stone-900 dark:text-white placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all"
            autoComplete="off"
          />
          {searchValue && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors"
              aria-label="Limpiar búsqueda"
            >
              <X className="w-4 h-4 text-stone-400" />
            </button>
          )}
        </div>

        <div className="relative">
          {canScrollLeft && (
            <button
              onClick={scrollLeft}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white/90 dark:bg-stone-900/90 shadow-lg border border-stone-200 dark:border-stone-700 flex items-center justify-center text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-all"
              aria-label="Desplazarse a la izquierda"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}

          <div
            ref={scrollContainerRef}
            className="flex gap-2 overflow-x-auto scrollbar-hide pb-2 -mx-4 px-4 sm:mx-0 sm:px-0"
            role="tablist"
            aria-label="Categorías de productos"
          >
            {categoriesToShow.map((cat) => (
              <button
                key={cat}
                onClick={() => handleCategoryClick(cat)}
                role="tab"
                aria-selected={activeCategory === cat}
                className={`flex-shrink-0 px-5 py-2.5 rounded-2xl font-semibold text-sm transition-all whitespace-nowrap ${
                  activeCategory === cat
                    ? 'bg-green-700 text-white shadow-lg shadow-green-700/30'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-green-50 dark:hover:bg-green-900/30 hover:text-green-700 dark:hover:text-green-300 border border-stone-200 dark:border-stone-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {canScrollRight && (
            <button
              onClick={scrollRight}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-white/90 dark:bg-stone-900/90 shadow-lg border border-stone-200 dark:border-stone-700 flex items-center justify-center text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-all"
              aria-label="Desplazarse a la derecha"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {categories.length > MAX_VISIBLE_CATEGORIES && (
          <button
            onClick={() => setShowAllCategories(!showAllCategories)}
            className="w-full sm:w-auto px-4 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-sm font-semibold hover:bg-stone-200 dark:hover:bg-stone-700 transition-all flex items-center justify-center gap-2"
          >
            {showAllCategories ? 'Mostrar menos categorías' : `Ver todas las ${categories.length} categorías`}
            <ChevronRight className={`w-4 h-4 transition-transform ${showAllCategories ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>
    </div>
  );
}