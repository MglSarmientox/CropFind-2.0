import { useState, useEffect, useCallback, useRef } from 'react';
import { ChevronLeft, ChevronRight, Leaf, Coffee, Apple, Tractor, Wheat, Sun, Droplet, Sprout } from 'lucide-react';

const agroImages = [
  {
    id: 1,
    title: 'Café de Especialidad',
    subtitle: 'Granos seleccionados de origen único',
    icon: Coffee,
    image: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=800&q=80',
    gradient: 'from-amber-800 via-amber-600 to-orange-500',
    accent: 'text-amber-300',
  },
  {
    id: 2,
    title: 'Frutas de Exportación',
    subtitle: 'Mango, aguacate, uchuva y más',
    icon: Apple,
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
    gradient: 'from-emerald-800 via-emerald-600 to-lime-500',
    accent: 'text-emerald-300',
  },
  {
    id: 3,
    title: 'Insumos y Fertilizantes',
    subtitle: 'Soluciones para máxima productividad',
    icon: Droplet,
    image: 'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=800&q=80',
    gradient: 'from-cyan-800 via-cyan-600 to-teal-500',
    accent: 'text-cyan-300',
  },
  {
    id: 4,
    title: 'Maquinaria Agrícola',
    subtitle: 'Tecnología para modernizar el campo',
    icon: Tractor,
    image: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=800&q=80',
    gradient: 'from-slate-800 via-slate-600 to-sky-500',
    accent: 'text-sky-300',
  },
  {
    id: 5,
    title: 'Granos y Cereales',
    subtitle: 'Maíz, trigo, arroz, sorgo',
    icon: Wheat,
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80',
    gradient: 'from-yellow-700 via-amber-600 to-orange-400',
    accent: 'text-amber-200',
  },
  {
    id: 6,
    title: 'Agrotecnología',
    subtitle: 'IoT, drones, sensores y datos',
    icon: Sun,
    image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=800&q=80',
    gradient: 'from-orange-700 via-red-600 to-pink-500',
    accent: 'text-orange-300',
  },
  {
    id: 7,
    title: 'Ganadería Sostenible',
    subtitle: 'Alimentos balanceados y genética',
    icon: Sprout,
    image: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80',
    gradient: 'from-green-800 via-green-600 to-emerald-400',
    accent: 'text-green-300',
  },
  {
    id: 8,
    title: 'Flores y Ornamentales',
    subtitle: 'Rosas, crisantemos, follajes',
    icon: Leaf,
    image: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=800&q=80',
    gradient: 'from-pink-700 via-rose-600 to-fuchsia-500',
    accent: 'text-pink-300',
  },
];

export default function AgroImageCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [transitionDisabled, setTransitionDisabled] = useState(false);
  const [touchStart, setTouchStart] = useState(null);
  const [itemsPerView, setItemsPerView] = useState(4);
  const trackRef = useRef(null);

  const totalItems = agroImages.length;

  const updateItemsPerView = useCallback(() => {
    const newItemsPerView = window.innerWidth >= 1024 ? 4 : window.innerWidth >= 768 ? 2 : 1;
    setItemsPerView(newItemsPerView);
    setCurrentIndex((prev) => Math.min(prev, Math.max(0, totalItems - newItemsPerView)));
  }, [totalItems]);

  useEffect(() => {
    updateItemsPerView();
    window.addEventListener('resize', updateItemsPerView);
    return () => window.removeEventListener('resize', updateItemsPerView);
  }, [updateItemsPerView]);

  const maxStartIndex = Math.max(0, totalItems - itemsPerView);

  const getTransform = useCallback((index) => {
    const itemWidth = 100 / itemsPerView;
    return `translateX(-${index * itemWidth}%)`;
  }, [itemsPerView]);

  const resetTo = useCallback((index) => {
    setIsAnimating(true);
    setTransitionDisabled(true);
    setCurrentIndex(index);
    setTimeout(() => {
      setTransitionDisabled(false);
      setIsAnimating(false);
    }, 50);
  }, []);

  const next = useCallback(() => {
    if (isAnimating) return;
    if (currentIndex >= maxStartIndex) {
      resetTo(0);
      return;
    }
    setIsAnimating(true);
    setCurrentIndex(currentIndex + 1);
    setTimeout(() => setIsAnimating(false), 500);
  }, [isAnimating, currentIndex, maxStartIndex, resetTo]);

  const prev = useCallback(() => {
    if (isAnimating) return;
    if (currentIndex <= 0) {
      resetTo(maxStartIndex);
      return;
    }
    setIsAnimating(true);
    setCurrentIndex(currentIndex - 1);
    setTimeout(() => setIsAnimating(false), 500);
  }, [isAnimating, currentIndex, maxStartIndex, resetTo]);

  const handleTouchStart = (e) => setTouchStart(e.touches[0].clientX);
  const handleTouchEnd = (e) => {
    if (touchStart === null) return;
    const diff = touchStart - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      diff > 0 ? next() : prev();
    }
    setTouchStart(null);
  };

  useEffect(() => {
    const id = setInterval(() => next(), 3500);
    return () => clearInterval(id);
  }, [next]);

  return (
    <section id="agro-carousel" className="py-20 bg-gradient-to-b from-green-50/30 via-white to-green-50/30 dark:from-green-950/20 dark:via-stone-900 dark:to-green-950/20 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_20%,rgba(34,197,94,0.08)_0%,transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_80%,rgba(245,158,11,0.05)_0%,transparent_60%)]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-xs font-semibold mb-3">
              <Leaf className="w-3.5 h-3.5" />
              CropFind
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-800 dark:text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Universo CropFind
            </h2>
            <p className="text-stone-500 dark:text-stone-400 text-sm mt-1">
              Explora los sectores que impulsan el campo colombiano
            </p>
          </div>
        </div>

        <div className="relative">
          <div 
            ref={trackRef}
            className={`flex gap-6 transition-transform duration-500 ease-out ${transitionDisabled ? 'transition-none' : ''}`}
            style={{
              transform: getTransform(currentIndex),
            }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {agroImages.map((item, index) => (
              <div 
                key={item.id}
                className={`flex-shrink-0 w-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)] transition-all duration-500 ${
                  index >= currentIndex && index < currentIndex + itemsPerView ? 'opacity-100 scale-100' : 'opacity-40 scale-95 pointer-events-none'
                }`}
              >
                <article className="group h-full relative rounded-3xl overflow-hidden bg-stone-900 shadow-xl hover:shadow-2xl transition-all duration-500 border border-stone-100 dark:border-stone-700">
                  <img src={item.image} alt={item.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-900/50 to-stone-900/20" />
                  <div className="relative z-10 p-6 h-full flex flex-col">
                    <div className="mb-4">
                      <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 text-white ${item.accent}`}>
                        <item.icon className="w-7 h-7" strokeWidth={1.5} />
                      </div>
                    </div>
                    
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-white mb-2 drop-shadow-lg">{item.title}</h3>
                      <p className="text-white/80 text-sm leading-relaxed">{item.subtitle}</p>
                    </div>
                    
                    <div className="mt-6 pt-4 border-t border-white/20">
                      <button className="flex items-center gap-2 text-white/90 hover:text-white font-medium text-sm transition-colors group">
                        Explorar sector
                        <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </button>
                    </div>
                  </div>

                  <div className="absolute bottom-0 right-0 w-32 h-32 bg-white/5 rounded-bl-3xl group-hover:w-40 group-hover:h-40 transition-all duration-500" />
                </article>
              </div>
            ))}
          </div>

          <button
            onClick={prev}
            disabled={isAnimating}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 sm:-translate-x-8 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white/90 dark:bg-stone-800/90 backdrop-blur-sm border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-white dark:hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
            aria-label="Anterior"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            onClick={next}
            disabled={isAnimating}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 sm:translate-x-8 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white/90 dark:bg-stone-800/90 backdrop-blur-sm border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-white dark:hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
            aria-label="Siguiente"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
}