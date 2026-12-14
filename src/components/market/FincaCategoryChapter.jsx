import { ArrowUpRight, MapPin, Sparkles, Sprout } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import SafeImage from '../ui/SafeImage';
import FincaCard from './FincaCard';

const FALLBACK_AGRO_IMG =
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&q=80';

const numberFormatter = new Intl.NumberFormat('es-CO');

const isImageUrl = (value) =>
  typeof value === 'string' &&
  (value.startsWith('https://') || value.startsWith('http://') || value.startsWith('data:image'));

/**
 * Panel complementario para categorías con una sola finca: evita huecos en la
 * grilla y muestra su relato campesino junto con fotografías reales de sus cultivos.
 */
function FarmHarvestGallery({ finca, showcase, navigate }) {
  const harvestItems = finca.production.slice(0, 4);

  return (
    <div
      className={`flex h-full flex-col justify-between rounded-2xl border bg-white/95 p-5 shadow-sm dark:border-white/10 dark:bg-stone-900/90 sm:p-6 ${showcase.theme.softLight}`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200/70 pb-3.5 dark:border-white/10">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#8D6E63] dark:text-amber-300/80">
              Bitácora de la Finca · {finca.farmer}
            </p>
            <h4
              className="mt-1 text-base font-extrabold text-stone-900 dark:text-white sm:text-lg"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Lo que hoy se cosecha en {finca.name}
            </h4>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/fincas/${finca.slug}/detail`)}
            className="inline-flex items-center gap-1.5 rounded-full bg-green-900 px-3.5 py-2 text-[11px] font-bold text-white shadow-sm transition hover:bg-green-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
          >
            <span>Explorar finca</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <p className="mt-3.5 text-xs leading-relaxed text-stone-600 dark:text-stone-300 sm:text-sm">
          “{finca.story}”
        </p>
      </div>

      {/* Grilla 2x2 de cultivos con foto real */}
      <div className="mt-5 grid grid-cols-2 gap-3">
        {harvestItems.map((cultivo) => (
          <button
            key={cultivo.id}
            type="button"
            onClick={() => navigate(`/fincas/${finca.slug}/detail/productos/${cultivo.id}`)}
            className="group/item flex items-center gap-3 rounded-xl border border-stone-200/80 bg-white p-2.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-green-500/50 hover:shadow-md dark:border-white/10 dark:bg-stone-800/80"
          >
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-stone-100 dark:bg-stone-700 sm:h-16 sm:w-16">
              {isImageUrl(cultivo.image) ? (
                <SafeImage
                  src={cultivo.image}
                  fallbackSrc={FALLBACK_AGRO_IMG}
                  alt={cultivo.name}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover/item:scale-110"
                />
              ) : (
                <span className="flex h-full items-center justify-center text-2xl" aria-hidden="true">
                  🌱
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-xs font-bold leading-snug text-stone-900 group-hover/item:text-green-800 dark:text-stone-100 dark:group-hover/item:text-lime-300">
                {cultivo.name}
              </p>
              <p className="mt-1 text-[11px] font-extrabold tabular-nums text-green-700 dark:text-emerald-400">
                {numberFormatter.format(cultivo.quantity)} {cultivo.unit}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Capítulo sensorial de una categoría en el Mercado de Fincas:
 * combina narrativa de origen, collage de 3 fotos reales y tarjetas de fincas.
 */
export default function FincaCategoryChapter({
  showcase,
  fincasList,
  highlightSlug,
  onSelectFinca,
  onSelectCategory,
  isFilteredView = false,
  navigate,
}) {
  const prefersReducedMotion = useReducedMotion();
  if (!fincasList || fincasList.length === 0) return null;

  const [mainPhoto, topRightPhoto, bottomRightPhoto] = showcase.photos;

  return (
    <motion.section
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: prefersReducedMotion ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}
      aria-labelledby={`cat-heading-${showcase.id}`}
      className="space-y-5"
    >
      {/* ── CABECERA SENSORIAL CON COLLAGE FOTOGRÁFICO DE 3 IMÁGENES ── */}
      <div
        className={`relative overflow-hidden rounded-[2rem] border bg-gradient-to-br text-white shadow-xl ${showcase.theme.panel} ${showcase.theme.border}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/[0.04] blur-3xl"
        />

        <div className="relative grid grid-cols-1 gap-6 p-6 sm:p-8 lg:grid-cols-12 lg:items-center lg:gap-8">
          {/* Columna narrativa */}
          <div className="lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-wider backdrop-blur-md ${showcase.theme.pill}`}
              >
                <Sparkles className="h-3 w-3" strokeWidth={2} />
                {showcase.badge}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-stone-200">
                <MapPin className="h-3 w-3" strokeWidth={1.75} />
                {showcase.origin}
              </span>
            </div>

            <h3
              id={`cat-heading-${showcase.id}`}
              className="mt-4 font-display text-2xl font-black tracking-tight text-white sm:text-3xl lg:text-[2.15rem]"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              {showcase.title}
              <span className={`block text-base font-bold sm:text-lg ${showcase.theme.accentText}`}>
                {showcase.headline}
              </span>
            </h3>

            <p className="mt-3.5 text-sm leading-relaxed text-stone-200/90 sm:text-[15px]">
              {showcase.story}
            </p>

            {/* Notas de origen y aroma */}
            <div className="mt-5 flex flex-wrap gap-2">
              {showcase.notes.map((note) => (
                <span
                  key={note}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold backdrop-blur-sm ${showcase.theme.notePill}`}
                >
                  <Sprout className="h-3 w-3 opacity-80" strokeWidth={2} />
                  {note}
                </span>
              ))}
            </div>

            {/* Acción contextual */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {isFilteredView ? (
                <button
                  type="button"
                  onClick={() => onSelectCategory('Todos')}
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/20"
                >
                  Ver todas las categorías
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onSelectCategory(showcase.id)}
                  className="group/btn inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-stone-900 shadow-md transition hover:bg-amber-200"
                >
                  <span>
                    Enfocar {showcase.title} ({fincasList.length})
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
                </button>
              )}
              <span className="text-xs font-semibold text-stone-300">
                {fincasList.length} finca{fincasList.length !== 1 ? 's' : ''} en esta ruta
              </span>
            </div>
          </div>

          {/* Collage fotográfico asimétrico (1 alta + 2 apiladas, sin huecos) */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 grid-rows-2 gap-3 sm:h-[310px]">
              <figure className="group/pic relative col-span-1 row-span-2 overflow-hidden rounded-2xl border border-white/15 bg-black/30">
                <SafeImage
                  src={mainPhoto.src}
                  fallbackSrc={FALLBACK_AGRO_IMG}
                  alt={mainPhoto.alt}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover/pic:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent p-3">
                  <span className="text-[11px] font-semibold text-white/95">{mainPhoto.caption}</span>
                </div>
              </figure>

              <figure className="group/pic relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/15 bg-black/30 sm:aspect-auto">
                <SafeImage
                  src={topRightPhoto.src}
                  fallbackSrc={FALLBACK_AGRO_IMG}
                  alt={topRightPhoto.alt}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover/pic:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-transparent to-transparent p-2.5">
                  <span className="text-[10px] font-semibold text-white/95">{topRightPhoto.caption}</span>
                </div>
              </figure>

              <figure className="group/pic relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/15 bg-black/30 sm:aspect-auto">
                <SafeImage
                  src={bottomRightPhoto.src}
                  fallbackSrc={FALLBACK_AGRO_IMG}
                  alt={bottomRightPhoto.alt}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover/pic:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-transparent to-transparent p-2.5">
                  <span className="text-[10px] font-semibold text-white/95">{bottomRightPhoto.caption}</span>
                </div>
              </figure>
            </div>
          </div>
        </div>
      </div>

      {/* ── TARJETAS DE FINCAS SIN HUECOS EN GRILLA ── */}
      {fincasList.length === 1 ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <FincaCard
              finca={fincasList[0]}
              highlight={highlightSlug === fincasList[0].slug || highlightSlug === String(fincasList[0].id)}
              onSelect={onSelectFinca}
              navigate={navigate}
            />
          </div>
          <div className="lg:col-span-7">
            <FarmHarvestGallery finca={fincasList[0]} showcase={showcase} navigate={navigate} />
          </div>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-5 ${
            fincasList.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'
          }`}
        >
          {fincasList.map((finca) => (
            <FincaCard
              key={finca.id}
              finca={finca}
              highlight={highlightSlug === finca.slug || highlightSlug === String(finca.id)}
              onSelect={onSelectFinca}
              navigate={navigate}
            />
          ))}
        </div>
      )}
    </motion.section>
  );
}
