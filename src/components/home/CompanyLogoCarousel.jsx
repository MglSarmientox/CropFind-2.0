import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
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
  const { index, snap, logical, width, next, prev, goTo, trackProps, sectionProps } =
    useInfiniteCarousel({ total: TOTAL, perView, autoplayMs: 4500 });

  useEffect(() => {
    const measure = () => setPerView(perViewFor(window.innerWidth));
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  return (
    <section
      id="empresas-carousel"
      aria-labelledby="companies-carousel-title"
      className="relative overflow-hidden bg-white py-20 sm:py-24"
      {...sectionProps}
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
            <span className="hidden text-sm font-semibold tabular-nums text-agro-400 sm:inline">
              <span className="text-agro-800">
                {String(logical + 1).padStart(2, '0')}
              </span>
              {' / '}
              {String(TOTAL).padStart(2, '0')}
            </span>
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
            {loopItems.map((company, i) => (
              <div
                key={`${company.id}-${i}`}
                className="shrink-0 pr-4"
                style={{ width: `${width}%` }}
              >
                <motion.article
                  custom={i % TOTAL}
                  variants={cardVariants}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, amount: 0.2 }}
                  onClick={() => goTo(i)}
                  className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl border border-agro-200 bg-white transition-all duration-500 hover:-translate-y-1 hover:border-agro-300 hover:shadow-xl hover:shadow-agro-900/10"
                >
                  {/* Logo */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-agro-50">
                    <SafeImage
                      src={company.logo}
                      alt={company.name}
                      className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
                      fallback="Logo"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-agro-700 backdrop-blur-md">
                      {company.sector}
                    </span>
                  </div>

                  {/* Datos */}
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-lg font-bold leading-snug text-agro-900">
                      {company.name}
                    </h3>
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-agro-500">
                      <MapPin className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
                      <span className="truncate">{company.location}</span>
                    </p>

                    <div className="mt-4 flex items-center gap-3 border-t border-agro-100 pt-4">
                      {company.verified && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-agro-100 px-2 py-1 text-[10px] font-semibold text-agro-700">
                          Verificada
                        </span>
                      )}
                      <span className="text-[11px] text-agro-500">
                        {company.stats?.products ?? 0} productos
                      </span>
                    </div>

                    <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-semibold text-agro-700 transition-colors group-hover:text-agro-900">
                      Ver tienda
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </motion.article>
              </div>
            ))}
          </motion.div>
        </div>

        <div className="mt-8 flex items-center gap-2">
          {companies.map((company, i) => (
            <button
              key={company.id}
              onClick={() => goTo(i)}
              aria-label={`Ir a ${company.name}`}
              className="group flex-1 py-2"
            >
              <span
                className={`block h-[3px] rounded-full transition-all duration-500 ${
                  i === logical ? 'bg-agro-800' : 'bg-agro-200 group-hover:bg-agro-300'
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
