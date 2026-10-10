import { useEffect, useRef, useState } from 'react';
import { motion, useAnimate, useReducedMotion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { companies } from '../../data/mockData';
import SafeImage from '../ui/SafeImage';
import { COPIES, useInfiniteCarousel } from '../../hooks/useInfiniteCarousel';

const TOTAL = companies.length;

const loopItems = Array.from({ length: COPIES }, () => companies).flat();

/** Menos tarjetas por pantalla que el carrusel de sectores: aquí la card lleva
 * logo, nombre, sector y ubicación, así que necesita más aire. */
function perViewFor(width) {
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
  const { index, snap, width, next, prev, goTo, trackProps } =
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
      className="relative overflow-hidden bg-gradient-to-b from-yellow-50 via-amber-50 to-orange-100/60 py-20 sm:py-24"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_25%,rgba(155,163,152,0.10)_0%,transparent_58%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_80%,rgba(198,157,108,0.10)_0%,transparent_55%)]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-earth-100 px-3 py-1 text-xs font-semibold text-earth-700">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              Empresas CropFind
            </span>
            <h2
              id="companies-carousel-title"
              className="font-display text-3xl font-bold tracking-[-0.02em] text-agro-950 sm:text-4xl"
            >
              Empresas que hacen parte de CropFind
            </h2>
            <p className="mt-2 max-w-lg text-sm text-agro-600 sm:text-base">
              Productores, exportadores y proveedores que ya publican su catálogo
              con nosotros.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/empresas')}
              className="group flex flex-shrink-0 items-center gap-2 rounded-xl bg-agro-800 px-5 py-3 text-sm font-semibold text-agro-50 transition-colors hover:bg-agro-700"
            >
              Ver todas las empresas
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={prev}
                aria-label="Empresa anterior"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-agro-200 bg-white text-agro-500 transition-all hover:border-agro-800 hover:bg-agro-800 hover:text-agro-50 active:scale-95"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={next}
                aria-label="Empresa siguiente"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-agro-200 bg-white text-agro-500 transition-all hover:border-agro-800 hover:bg-agro-800 hover:text-agro-50 active:scale-95"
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
                  whileTap={{ scale: 0.995 }}
                  transition={{ y: { duration: 0.25, ease: "easeOut" }, scale: { duration: 0.15 } }}
                  viewport={{ once: true, amount: 0.2 }}
                  onClick={() => navigate(`/empresa/${company.slug}`)}
                  className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-white/10 bg-white shadow-lg will-change-transform"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden">
                    <SafeImage
                      src={company.logo}
                      alt={company.name}
                      width={400}
                      height={300}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 ease-[cubic-bezier(0.25,0.1,0.25,1)] group-hover:scale-110"
                      fallback="Logo"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/20 to-transparent" />
                    <span className="absolute left-3 top-3 rounded-full border border-white/30 bg-white/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm backdrop-blur-md">
                      {company.sector}
                    </span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 translate-y-full transform-gpu p-4 transition-transform duration-500 ease-out group-hover:translate-y-0 group-focus-within:translate-y-0 sm:p-5">
                    <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-4 shadow-[0_8px_32px_rgba(0,0,0,0.3)] backdrop-blur-xl before:absolute before:inset-0 before:bg-gradient-to-br before:from-white/20 before:via-white/5 before:to-transparent before:opacity-0 before:transition-opacity before:duration-500 group-hover:before:opacity-100 after:absolute after:-inset-px after:rounded-2xl after:bg-gradient-to-r after:from-emerald-400/30 after:via-transparent after:to-lime-400/30 after:opacity-0 after:blur-sm after:transition-opacity after:duration-500 group-hover:after:opacity-100 sm:p-5">
                      <div className="relative z-10 flex items-start gap-3">
                        <div className="min-w-0 flex-1">
                          <h3 className="line-clamp-1 font-display text-base font-bold text-white drop-shadow-sm sm:text-lg">
                            {company.name}
                          </h3>
                          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-white/80">
                            <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                            <span className="truncate">{company.location}</span>
                          </p>
                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            {company.verified && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/50 bg-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                                Verificada
                              </span>
                            )}
                            <span className="inline-flex items-center rounded-full border border-white/30 bg-white/20 px-2 py-0.5 text-[10px] font-semibold text-white/90 backdrop-blur-md">
                              {company.stats?.products ?? 0} productos
                            </span>
                          </div>
                        </div>
                        <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/30 bg-white/90 p-1.5 shadow-lg shadow-black/20">
                          <SafeImage
                            src={company.logo}
                            alt={`Logo ${company.name}`}
                            width={56}
                            height={56}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-contain"
                            fallback="Logo"
                          />
                        </div>
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); navigate(`/empresa/${company.slug}`); }}
                        className="relative z-10 mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500/90 to-lime-500/90 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-emerald-500/30 backdrop-blur-sm transition-all duration-300 hover:from-emerald-400 hover:to-lime-400 hover:shadow-emerald-400/40 active:scale-[0.995]"
                      >
                        Ver tienda
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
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
