import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Leaf, ArrowUpRight } from 'lucide-react';
import { COPIES, useInfiniteCarousel } from '../../hooks/useInfiniteCarousel';

const agroImages = [
  {
    id: 1,
    title: 'Café de Especialidad',
    subtitle: 'Granos seleccionados de origen único',
    image: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=800&q=80',
    sector: 'Café',
  },
  {
    id: 2,
    title: 'Frutas de Exportación',
    subtitle: 'Mango, aguacate, uchuva y más',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80',
    sector: 'Frutas',
  },
  {
    id: 3,
    title: 'Insumos y Fertilizantes',
    subtitle: 'Soluciones para máxima productividad',
    image: 'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=800&q=80',
    sector: 'Insumos',
  },
  {
    id: 4,
    title: 'Maquinaria Agrícola',
    subtitle: 'Tecnología para modernizar el campo',
    image: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=800&q=80',
    sector: 'Maquinaria',
  },
  {
    id: 5,
    title: 'Granos y Cereales',
    subtitle: 'Maíz, trigo, arroz, sorgo',
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80',
    sector: 'Granos',
  },
  {
    id: 6,
    title: 'Agrotecnología',
    subtitle: 'IoT, drones, sensores y datos',
    image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=800&q=80',
    sector: 'Agrotecnología',
  },
  {
    id: 7,
    title: 'Ganadería Sostenible',
    subtitle: 'Alimentos balanceados y genética',
    image: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80',
    sector: 'Ganadería',
  },
  {
    id: 8,
    title: 'Flores y Ornamentales',
    subtitle: 'Rosas, crisantemos, follajes',
    image: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=800&q=80',
    sector: 'Flores',
  },
];

const TOTAL = agroImages.length;

// Copias consecutivas de la lista. El bucle continuo vive en `useInfiniteCarousel`;
// aquí solo se dibuja la pista repetida.
const loopItems = Array.from({ length: COPIES }, () => agroImages).flat();

const cardVariants = {
  hidden: { opacity: 0, y: 28 },
  show: (i) => ({
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 110, damping: 20, delay: i * 0.05 },
  }),
};

export default function AgroImageCarousel() {
  const [perView, setPerView] = useState(4);
  const { index, snap, logical, width, next, prev, goTo, trackProps, sectionProps } =
    useInfiniteCarousel({ total: TOTAL, perView });

  useEffect(() => {
    const measure = () => setPerView(window.innerWidth >= 1024 ? 4 : window.innerWidth >= 768 ? 2 : 1);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  return (
    <section
      id="agro-carousel"
      className="py-20 sm:py-24 bg-stone-50 relative overflow-hidden"
      {...sectionProps}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_20%,rgba(155,163,152,0.12)_0%,transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_80%,rgba(198,157,108,0.08)_0%,transparent_60%)]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Encabezado */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold mb-4">
              <Leaf className="w-3.5 h-3.5" />
              Universo CropFind
            </div>
            <h2
              className="text-3xl sm:text-4xl font-bold text-stone-800 tracking-[-0.02em]"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Todo el campo, en un solo lugar
            </h2>
            <p className="text-stone-500 text-sm sm:text-base mt-2 max-w-lg">
              Ocho sectores que mueven la agroindustria colombiana, de la finca a la
              exportación.
            </p>
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            <span className="text-sm font-semibold text-stone-400 tabular-nums">
              <span className="text-stone-800">
                {String(logical + 1).padStart(2, '0')}
              </span>
              {' / '}
              {String(TOTAL).padStart(2, '0')}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={prev}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white border border-stone-200 text-stone-500 shadow-sm transition-all hover:bg-stone-900 hover:text-stone-50 hover:border-stone-900 active:scale-95"
                aria-label="Sector anterior"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={next}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white border border-stone-200 text-stone-500 shadow-sm transition-all hover:bg-stone-900 hover:text-stone-50 hover:border-stone-900 active:scale-95"
                aria-label="Sector siguiente"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Pista */}
        <div className="relative touch-pan-y select-none" {...trackProps}>
          <motion.div
            className="flex"
            animate={{ x: `${-index * width}%` }}
            transition={
              snap
                ? { duration: 0 }
                : { type: 'spring', stiffness: 210, damping: 32, mass: 0.9 }
            }
          >
            {loopItems.map((item, i) => (
              <div
                key={`${item.id}-${i}`}
                className="shrink-0 pr-3"
                style={{ width: `${width}%` }}
              >
                <motion.article
                  custom={i % TOTAL}
                  variants={cardVariants}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, amount: 0.2 }}
                  onClick={() => goTo(i)}
                  className="group relative h-full w-full overflow-hidden rounded-3xl bg-stone-200 border border-stone-200 shadow-sm hover:shadow-xl hover:border-stone-300 transition-shadow duration-500 cursor-pointer"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      draggable="false"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/25 to-stone-950/5" />

                    <span className="absolute top-4 left-4 text-[11px] font-semibold tabular-nums text-white/70">
                      {String(agroImages.findIndex((s) => s.id === item.id) + 1).padStart(2, '0')}
                    </span>

                    <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                      <span className="inline-block px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[10px] font-semibold uppercase tracking-wider text-white/90 mb-3">
                        {item.sector}
                      </span>
                      <h3
                        className="text-lg sm:text-xl font-bold text-white leading-snug"
                        style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                      >
                        {item.title}
                      </h3>
                      <p className="text-white/70 text-xs sm:text-sm mt-1.5 leading-relaxed">
                        {item.subtitle}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-white/90">
                        Explorar sector
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </div>
                </motion.article>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Progreso */}
        <div className="mt-8 flex items-center gap-2">
          {agroImages.map((item, i) => (
            <button
              key={item.id}
              onClick={() => goTo(i)}
              aria-label={`Ir a ${item.sector}`}
              className="group py-2 flex-1"
            >
              <span
                className={`block h-[3px] rounded-full transition-all duration-500 ${
                  i === logical
                    ? 'bg-stone-800'
                    : 'bg-stone-200 group-hover:bg-stone-300'
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
