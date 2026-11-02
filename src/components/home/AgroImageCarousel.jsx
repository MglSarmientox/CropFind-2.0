import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useAnimate, useReducedMotion } from 'motion/react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { COPIES, useInfiniteCarousel } from '../../hooks/useInfiniteCarousel';
import { useInViewport } from '../../hooks/useInViewport';

const agroImages = [
  {
    id: 1,
    title: 'Café de Especialidad',
    subtitle: 'Granos seleccionados de origen único',
    image: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=500&q=75',
    sector: 'Café',
    category: 'Café',
  },
  {
    id: 2,
    title: 'Frutas de Exportación',
    subtitle: 'Mango, aguacate, uchuva y más',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=500&q=75',
    sector: 'Frutas',
    category: 'Frutas',
  },
  {
    id: 3,
    title: 'Insumos y Fertilizantes',
    subtitle: 'Soluciones para máxima productividad',
    image: 'https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?auto=format&fit=crop&w=500&q=75',
    sector: 'Insumos',
    category: 'Insumos',
  },
  {
    id: 4,
    title: 'Maquinaria Agrícola',
    subtitle: 'Tecnología para modernizar el campo',
    image: 'https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&w=500&q=75',
    sector: 'Maquinaria',
    category: 'Maquinaria',
  },
  {
    id: 5,
    title: 'Granos y Cereales',
    subtitle: 'Maíz, trigo, arroz, sorgo',
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=500&q=75',
    sector: 'Granos',
    category: 'Granos',
  },
  {
    id: 6,
    title: 'Agrotecnología',
    subtitle: 'IoT, drones, sensores y datos',
    image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=500&q=75',
    sector: 'Agrotecnología',
    category: 'Maquinaria',
  },
  {
    id: 7,
    title: 'Ganadería Sostenible',
    subtitle: 'Alimentos balanceados y genética',
    image: 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=500&q=75',
    sector: 'Ganadería',
    category: 'Lácteos',
  },
  {
    id: 8,
    title: 'Flores y Ornamentales',
    subtitle: 'Rosas, crisantemos, follajes',
    image: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=500&q=75',
    sector: 'Flores',
    category: 'Hortalizas',
  },
];

const TOTAL = agroImages.length;

// Copias consecutivas de la lista. El bucle continuo vive en `useInfiniteCarousel`;
// aquí solo se dibuja la pista repetida.
const loopItems = Array.from({ length: COPIES }, () => agroImages).flat();

// Cuántos pósters caben por pantalla. Más columnas = fila tipo streaming, menos aire.
function perViewFor(width) {
  if (width >= 1280) return 6;
  if (width >= 1024) return 5;
  if (width >= 768) return 3;
  if (width >= 560) return 2;
  return 1;
}

const cardVariants = {
  hidden: { opacity: 0, y: 28 },
  show: (i) => ({
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 110, damping: 20, delay: i * 0.05 },
  }),
};

export default function AgroImageCarousel() {
  const navigate = useNavigate();
  const [perView, setPerView] = useState(5);
  const [sectionRef, inView] = useInViewport({ rootMargin: '150px' });
  const { index, snap, width, next, prev, trackProps } =
    useInfiniteCarousel({ total: TOTAL, perView, autoplay: inView, autoplayMs: 3200, autoplayDirection: 1 });

  useEffect(() => {
    const measure = () => setPerView(perViewFor(window.innerWidth));
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Anima las tarjetas cada vez que la pista se mueve (autoplay o manual),
  // salvo en los reapuntes invisibles del bucle (`snap`).
  const prefersReducedMotion = useReducedMotion();
  const [scope, animate] = useAnimate();
  const lastIndex = useRef(index);

  useEffect(() => {
    if (lastIndex.current === index) return;
    lastIndex.current = index;
    if (snap || prefersReducedMotion) return;
    const controls = animate(
      '[data-carousel-card]',
      { scale: [0.96, 1], y: [12, 0], opacity: [0.7, 1] },
      { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
    );
    return () => controls?.stop?.();
  }, [index, snap, prefersReducedMotion, animate]);

  return (
    <section
      id="agro-carousel"
      ref={sectionRef}
      aria-labelledby="agro-carousel-title"
      className="relative w-full overflow-hidden border-t border-green-900/10 bg-green-50/80 py-16 sm:py-20"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_20%,rgba(155,163,152,0.08)_0%,transparent_60%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_80%,rgba(198,157,108,0.08)_0%,transparent_60%)]" />

      <div className="relative mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        {/* Encabezado */}
        <div className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white/70 px-3.5 py-1 text-xs font-semibold text-green-800">
              <Sparkles className="h-3.5 w-3.5" />
              Sectores Estratégicos
            </span>
            <h2
              id="agro-carousel-title"
              className="mt-3 font-display text-2xl font-bold tracking-tight text-green-950 sm:text-3xl lg:text-4xl"
            >
              Todo el campo, en un solo lugar
            </h2>
            <p className="mt-1.5 max-w-lg text-sm text-stone-600">
              Ocho sectores que mueven la agroindustria colombiana, de la finca a la exportación.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={prev}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-green-900/15 bg-white/70 text-green-800 shadow-sm transition-all hover:bg-white hover:text-green-950 active:scale-95"
              aria-label="Sector anterior"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
            </button>
            <button
              onClick={next}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-green-900/15 bg-white/70 text-green-800 shadow-sm transition-all hover:bg-white hover:text-green-950 active:scale-95"
              aria-label="Sector siguiente"
            >
              <ChevronRight className="w-5 h-5" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Pista */}
        <div ref={scope} className="relative touch-pan-y select-none" {...trackProps}>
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
                data-carousel-card
                className="shrink-0 pr-4"
                style={{ width: `${width}%` }}
              >
                <motion.article
                  custom={i % TOTAL}
                  variants={cardVariants}
                  initial="hidden"
                  whileInView="show"
                  whileHover={{ y: -6 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ y: { duration: 0.25, ease: 'easeOut' }, scale: { duration: 0.15 } }}
                  viewport={{ once: true, amount: 0.15 }}
                  onClick={() => navigate(`/empresas?categoria=${encodeURIComponent(item.category)}`)}
                  className="group relative aspect-[2/3] w-full cursor-pointer overflow-hidden rounded-3xl bg-stone-900 shadow-xl shadow-black/40 border border-white/10"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    width={600}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    draggable="false"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.08]"
                  />
                  {/* Degradado tipo póster */}
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/45 to-transparent" />
                  <div className="absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/10" />

                  {/* Etiqueta de sector en píldora de cristal */}
                  <span className="absolute left-3.5 top-3.5 rounded-full bg-black/50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white border border-white/15">
                    {item.sector}
                  </span>

                  {/* Ficha del póster */}
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h3 className="font-display text-base font-bold leading-tight text-white drop-shadow-sm sm:text-lg">
                      {item.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-snug text-stone-300">
                      {item.subtitle}
                    </p>
                    <span className="mt-3.5 inline-flex translate-y-1 items-center gap-1.5 text-xs font-semibold text-lime-300 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      Ver productos
                      <ArrowUpRight className="w-4 h-4" strokeWidth={2} />
                    </span>
                  </div>
                </motion.article>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
