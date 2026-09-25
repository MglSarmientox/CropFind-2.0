import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Building2, ArrowRight } from 'lucide-react';
import { companies } from '../../data/mockData';
import SafeImage from '../ui/SafeImage';

export default function CompanyLogoCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [transitionDisabled, setTransitionDisabled] = useState(false);
  const [itemsPerView, setItemsPerView] = useState(5);
  const navigate = useNavigate();

  const totalItems = companies.length;

  const updateItemsPerView = useCallback(() => {
    const newItemsPerView = window.innerWidth >= 1024 ? 5 : window.innerWidth >= 768 ? 3 : 2;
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

  const step = useCallback((dir) => {
    if (isAnimating) return;
    setIsAnimating(true);
    const wrapping = dir > 0 ? currentIndex >= maxStartIndex : currentIndex <= 0;
    const target = dir > 0
      ? (currentIndex >= maxStartIndex ? 0 : currentIndex + 1)
      : (currentIndex <= 0 ? maxStartIndex : currentIndex - 1);
    if (wrapping) {
      setTransitionDisabled(true);
      setCurrentIndex(target);
      setTimeout(() => {
        setTransitionDisabled(false);
        setIsAnimating(false);
      }, 50);
    } else {
      setCurrentIndex(target);
      setTimeout(() => setIsAnimating(false), 500);
    }
  }, [isAnimating, currentIndex, maxStartIndex]);

  useEffect(() => {
    const id = setInterval(() => step(1), 3500);
    return () => clearInterval(id);
  }, [step]);

  return (
    <section className="py-12 bg-white dark:bg-stone-900 relative overflow-hidden" aria-labelledby="companies-carousel-title">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-semibold mb-3">
              <Building2 className="w-3.5 h-3.5" />
              Empresas CropFind
            </div>
            <h2 id="companies-carousel-title" className="text-xl sm:text-2xl font-bold text-stone-800 dark:text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Empresas que hacen parte de CropFind
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/empresas')}
              className="group flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white font-semibold text-sm px-5 py-3 rounded-xl transition-all shadow-lg shadow-green-600/25 flex-shrink-0"
            >
              Ver todas las empresas
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => step(-1)}
              disabled={isAnimating}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 shadow-sm hover:bg-stone-50 dark:hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              aria-label="Anterior"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => step(1)}
              disabled={isAnimating}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 shadow-sm hover:bg-stone-50 dark:hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              aria-label="Siguiente"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="relative">
          <div
            className={`flex gap-4 transition-transform duration-500 ease-out ${transitionDisabled ? 'transition-none' : ''}`}
            style={{ transform: getTransform(currentIndex) }}
          >
            {companies.map((company, index) => (
              <div
                key={company.id}
                className={`flex-shrink-0 w-full sm:w-[calc(50%-8px)] md:w-[calc(33.333%-10.67px)] lg:w-[calc(20%-12.8px)] transition-all duration-500 ${
                  index >= currentIndex && index < currentIndex + itemsPerView ? 'opacity-100 scale-100' : 'opacity-50 scale-95'
                }`}
              >
                <article className="group h-full overflow-hidden rounded-2xl border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 shadow-sm hover:shadow-md transition-all duration-300">
                  <div className="aspect-square w-full overflow-hidden bg-stone-100 dark:bg-stone-700">
                    <SafeImage src={company.logo} alt={company.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" fallback="Logo" />
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}