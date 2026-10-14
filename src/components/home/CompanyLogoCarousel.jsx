import { useEffect, useRef, useState } from 'react';
import { motion, useAnimate, useReducedMotion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { companies } from '../../data/mockData';
import SafeImage from '../ui/SafeImage';
import { COPIES, useInfiniteCarousel } from '../../hooks/useInfiniteCarousel';

const TOTAL = companies.length;

const loopItems = Array.from({ length: COPIES }, () => companies).flat();

// Pósters apaisados verticales: menos columnas que el carrusel de sectores porque
// cada tarjeta lleva logo, nombre, ubicación y metadatos.
function perViewFor(width) {
  if (width >= 1280) return 4;
  if (width >= 1024) return 3;
  if (width >= 640) return 2;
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
  const [perView, setPerView] = useState(3);
  const navigate = useNavigate();
  const { index, snap, width, next, prev, trackProps } =
    useInfiniteCarousel({ total: TOTAL, perView, autoplay: true, autoplayMs: 3200, autoplayDirection: 1 });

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
      aria-labelledby="companies-carousel-title"
      className="relative overflow-hidden bg-gradient-to-b from-yellow-50 via-amber-50 to-orange-100/60 py-12 sm:py-16"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_25%,rgba(155,163,152,0.10)_0%,transparent_58%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_80%,rgba(198,157,108,0.10)_0%,transparent_55%)]" />

      <div className="relative mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-5 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="companies-carousel-title"
              className="font-display text-2xl font-bold tracking-[-0.02em] text-agro-950 sm:text-3xl"
            >
              Empresas que hacen parte de CropFind
            </h2>
            <p className="mt-1.5 max-w-lg text-sm text-agro-600">
              Productores, exportadores y proveedores que ya publican su catálogo con nosotros.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/empresas')}
              className="group inline-flex flex-shrink-0 items-center gap-2 rounded-xl bg-agro-800 px-5 py-3 text-sm font-semibold text-agro-50 transition-colors hover:bg-agro-700"
            >
              Ver todas las empresas
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={prev}
                aria-label="Empresa anterior"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-agro-200 bg-white text-agro-500 transition-all hover:border-agro-800 hover:bg-agro-800 hover:text-agro-50 active:scale-95"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={next}
                aria-label="Empresa siguiente"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-agro-200 bg-white text-agro-500 transition-all hover:border-agro-800 hover:bg-agro-800 hover:text-agro-50 active:scale-95"
              >
                <ChevronRight className="h-5 w-5" />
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
                  className="group relative aspect-[2/3] w-full cursor-pointer overflow-hidden rounded-2xl bg-stone-900 shadow-lg shadow-stone-900/25 ring-1 ring-black/5"
                >
                  <SafeImage
                    src={company.logo}
                    alt={company.name}
                    width={600}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.07]"
                    fallback="Logo"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-black/10" />
                  <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10" />

                  {/* Sector */}
                  <span className="absolute left-2.5 top-2.5 rounded-md bg-black/55 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white ring-1 ring-white/20 backdrop-blur-sm">
                    {company.sector}
                  </span>

                  {/* Logo */}
                  <div className="absolute right-2.5 top-2.5 flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg border border-white/30 bg-white/90 p-1 shadow-md shadow-black/20">
                    <SafeImage
                      src={company.logo}
                      alt={`Logo ${company.name}`}
                      width={48}
                      height={48}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain"
                      fallback="Logo"
                    />
                  </div>

                  {/* Ficha del póster */}
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <h3 className="font-display text-base font-bold leading-tight text-white drop-shadow-sm sm:text-lg">
                      {company.name}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-[11px] text-white/75">
                      <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                      <span className="truncate">{company.location}</span>
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {company.verified && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/50 bg-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                          Verificada
                        </span>
                      )}
                      <span className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-2 py-0.5 text-[10px] font-semibold text-white/90 backdrop-blur-md">
                        {company.stats?.products ?? 0} productos
                      </span>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); navigate(`/empresa/${company.slug}`); }}
                      className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-lime-500 px-3 py-2 text-[11px] font-bold text-white shadow-lg shadow-emerald-500/30 transition-all duration-300 hover:from-emerald-400 hover:to-lime-400 active:scale-[0.99]"
                    >
                      Ver tienda
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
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
