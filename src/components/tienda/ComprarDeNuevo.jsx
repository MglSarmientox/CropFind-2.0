import { useRef, useState, useCallback, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Package, Eye, Clock } from 'lucide-react';
import SafeImage from '../ui/SafeImage';

const formatPrice = (price) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(price);

const isImage = (v) => typeof v === 'string' && (v.startsWith('data:image') || v.startsWith('http://') || v.startsWith('https://'));

export default function ComprarDeNuevo({ companyName, products, onProductClick, onViewAll }) {
  const containerRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = useCallback(() => {
    if (containerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = containerRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
    }
  }, []);

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [checkScroll]);

  const scrollLeft = () => {
    containerRef.current?.scrollBy({ left: -300, behavior: 'smooth' });
  };

  const scrollRight = () => {
    containerRef.current?.scrollBy({ left: 300, behavior: 'smooth' });
  };

  if (!products || products.length === 0) {
    return (
      <section className="px-4 sm:px-6 lg:px-8 py-6">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-stone-800 dark:text-white text-lg" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Bienvenido de nuevo a {companyName}
            </h2>
          </div>
          <div className="bg-stone-50 dark:bg-stone-800/50 rounded-2xl border border-stone-200 dark:border-stone-700 p-8 text-center">
            <Package className="w-12 h-12 text-stone-300 dark:text-stone-600 mx-auto mb-3" />
            <p className="text-stone-500 dark:text-stone-400">No hay productos visitados recientemente.</p>
            <p className="text-[11px] text-stone-400 dark:text-stone-500 mt-1">Explora la tienda y tus productos visitados aparecerán aquí.</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="px-4 sm:px-6 lg:px-8 py-6" aria-labelledby="comprar-de-nuevo-title">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between mb-4">
          <h2 id="comprar-de-nuevo-title" className="font-bold text-stone-800 dark:text-white text-lg" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            Bienvenido de nuevo a {companyName}
          </h2>
          <div className="flex items-center gap-2">
            <span className="text-xs text-stone-500 dark:text-stone-400 hidden sm:block">
              Basado en tu historial reciente
            </span>
            {onViewAll && (
              <button
                onClick={onViewAll}
                className="flex items-center gap-1 text-green-700 dark:text-green-400 text-sm font-semibold hover:underline transition-colors"
              >
                Ver todo
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="relative">
          {canScrollLeft && (
            <button
              onClick={scrollLeft}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/95 dark:bg-stone-900/95 shadow-xl border border-stone-200 dark:border-stone-700 flex items-center justify-center text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-all -ml-3 sm:-ml-5"
              aria-label="Desplazarse a la izquierda"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          <div
            ref={containerRef}
            onScroll={checkScroll}
            className="flex gap-4 overflow-x-auto scrollbar-hide pb-4 -mx-4 px-4 sm:mx-0 sm:px-0"
            role="list"
            aria-label="Productos visitados recientemente"
          >
            {products.slice(0, 10).map((product) => (
              <article
                key={product.id}
                onClick={() => onProductClick?.(product)}
                role="listitem"
                className="flex-shrink-0 w-40 sm:w-44 group cursor-pointer"
              >
                <div className="relative aspect-square rounded-2xl overflow-hidden bg-stone-100 dark:bg-stone-800">
                  {isImage(product.cover || product.photos?.[0] || product.image) ? (
                    <SafeImage
                      src={product.cover || product.photos?.[0] || product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      fallback="Producto"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl" style={{ backgroundColor: product.imageBg || '#f5f5f4' }}>
                      {product.image || '📦'}
                    </div>
                  )}

                  {product.discount && product.discount > 0 && (
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold">
                      -{product.discount}%
                    </span>
                  )}

                  <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => { e.stopPropagation(); onProductClick?.(product); }}
                      className="p-2 rounded-full bg-white/95 dark:bg-stone-900/95 shadow-lg text-stone-600 dark:text-stone-300 hover:bg-green-50 dark:hover:bg-green-900/30 hover:text-green-700 dark:hover:text-green-300 transition-all"
                      aria-label={`Ver detalles de ${product.name}`}
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 min-w-0">
                  <h3 className="font-semibold text-stone-900 dark:text-white text-sm truncate group-hover:text-green-700 dark:group-hover:text-green-300 transition-colors">
                    {product.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="font-bold text-green-700 dark:text-green-400 text-sm" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                      {formatPrice(product.price)}
                    </span>
                    <span className="text-[10px] text-stone-400">/ {product.unit}</span>
                  </div>
                  <div className="flex items-center gap-1 mt-1 text-[10px] text-stone-400">
                    <Clock className="w-3 h-3" />
                    <span>Visto hace {((product.id * 7) % 5) + 1} días</span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {canScrollRight && (
            <button
              onClick={scrollRight}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/95 dark:bg-stone-900/95 shadow-xl border border-stone-200 dark:border-stone-700 flex items-center justify-center text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-all -mr-3 sm:-mr-5"
              aria-label="Desplazarse a la derecha"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}