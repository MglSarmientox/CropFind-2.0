import { useEffect, useRef, useState } from 'react';
import { motion, useAnimate, useReducedMotion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BadgeCheck, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { companies } from '../../data/mockData';
import SafeImage from '../ui/SafeImage';
import { COPIES, useInfiniteCarousel } from '../../hooks/useInfiniteCarousel';
import { useInViewport } from '../../hooks/useInViewport';

const TOTAL = companies.length;

const loopItems = Array.from({ length: COPIES }, () => companies).flat();

// Mismo reparto que el carrusel de sectores ("Todo el campo, en un solo lugar"):
// las tarjetas de empresa van al mismo tamaño, no más grandes.
function perViewFor(width) {
  if (width >= 1280) return 6;
  if (width >= 1024) return 5;
  if (width >= 768) return 3;
  if (width >= 560) return 2;
  return 1;
}

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  show: (i) => ({
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 110, damping: 20, delay: i * 0.05 },
  }),
};

export default function CompanyLogoCarousel() {
  const [perView, setPerView] = useState(5);
  const navigate = useNavigate();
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
      id="empresas-carousel"
      ref={sectionRef}
      aria-labelledby="companies-carousel-title"
      className="relative w-full overflow-hidden border-t border-green-900/10 bg-green-50/80 py-16 sm:py-20"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_25%,rgba(155,163,152,0.06)_0%,transparent_58%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_80%,rgba(198,157,108,0.06)_0%,transparent_55%)]" />

      <div className="relative mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white/70 px-3.5 py-1 text-xs font-semibold text-green-800">
              Comunidad B2B
            </span>
            <h2
              id="companies-carousel-title"
              className="mt-3 font-display text-2xl font-bold tracking-tight text-green-950 sm:text-3xl lg:text-4xl"
            >
              Empresas que hacen parte de CropFind
            </h2>
            <p className="mt-1.5 max-w-lg text-sm text-stone-600">
              Productores, exportadores y proveedores que ya publican su catálogo con nosotros.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/empresas')}
              className="group inline-flex flex-shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-yellow-400 to-amber-400 px-6 py-2.5 text-xs sm:text-sm font-bold text-green-950 shadow-lg shadow-black/20 transition-all hover:from-yellow-300 hover:to-amber-300 active:scale-95"
            >
              <span>Ver todas las empresas</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" strokeWidth={2} />
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={prev}
                aria-label="Empresa anterior"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-green-900/15 bg-white/70 text-green-800 shadow-sm transition-all hover:bg-white hover:text-green-950 active:scale-95"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.75} />
              </button>
              <button
                onClick={next}
                aria-label="Empresa siguiente"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-green-900/15 bg-white/70 text-green-800 shadow-sm transition-all hover:bg-white hover:text-green-950 active:scale-95"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>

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
            {loopItems.map((company, i) => (
              <div
                key={`${company.id}-${i}`}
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
                  whileTap={{ scale: 0.985 }}
                  transition={{ y: { duration: 0.25, ease: 'easeOut' }, scale: { duration: 0.15 } }}
                  viewport={{ once: true, amount: 0.15 }}
                  onClick={() => navigate(`/empresa/${company.slug}`)}
                  className="group relative aspect-[2/3] w-full cursor-pointer overflow-hidden rounded-3xl bg-stone-900 shadow-xl shadow-black/40 border border-white/10"
                >
                  <SafeImage
                    src={company.logo}
                    alt={company.name}
                    width={600}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.08]"
                    fallback="Logo"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/45 to-transparent" />
                  <div className="absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/10" />

                  {/* Sector */}
                  <span className="absolute left-3.5 top-3.5 rounded-full bg-black/50 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white border border-white/15">
                    {company.sector}
                  </span>

                  {/* Ficha del póster */}
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h3 className="flex items-center gap-1.5 font-display text-base font-bold leading-tight text-white drop-shadow-sm sm:text-lg">
                      <span className="line-clamp-2">{company.name}</span>
                      {company.verified && (
                        <BadgeCheck className="h-4 w-4 flex-shrink-0 text-lime-300" strokeWidth={2} />
                      )}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs leading-snug text-stone-300">
                      <MapPin className="h-3.5 w-3.5 flex-shrink-0 text-stone-400" strokeWidth={1.75} />
                      <span className="truncate">{company.location}</span>
                    </p>
                    <span className="mt-3.5 inline-flex translate-y-1 items-center gap-1.5 text-xs font-semibold text-lime-300 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      Ver tienda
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
