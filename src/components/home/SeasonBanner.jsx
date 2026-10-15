import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, Clock3, MapPin, TrendingUp } from 'lucide-react';
import SafeImage from '../ui/SafeImage';
import { useInViewport } from '../../hooks/useInViewport';

// Apariciones de "Cosecha del mes". Cuando el calendario se conecte a datos
// reales, este arreglo debe salir de la misma fuente que HARVEST_SEASONS.
const HARVEST_SEASONS = [
  {
    month: 'Octubre',
    crop: 'Café Especial',
    tagline: 'Cosecha principal en curso',
    description: 'Es el mejor momento para asegurar lotes de origen único antes de que se cierre la ventana de exportación.',
    regions: 'Huila · Nariño · Antioquia · Eje Cafetero',
    window: 'Octubre – Enero',
    volume: 'Alto volumen disponible',
    sector: 'Café',
    image: 'https://images.unsplash.com/photo-1524350876685-274059332603?auto=format&fit=crop&w=1600&q=80',
    fallbackImage: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1600&q=80',
  },
  {
    month: 'Noviembre',
    crop: 'Cacao Criollo Fino',
    tagline: 'Época pico de fermentación',
    description: 'Lotes certificados en secado, listos para chocolatería artesanal y compradores de exportación.',
    regions: 'Santander · Arauca · Huila',
    window: 'Noviembre – Febrero',
    volume: 'Lotes certificados en secado',
    sector: 'Cacao',
    image: 'https://images.unsplash.com/photo-1575377427642-087cf684f29d?auto=format&fit=crop&w=1600&q=80',
    fallbackImage: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=1600&q=80',
  },
  {
    month: 'Diciembre',
    crop: 'Aguacate Hass',
    tagline: 'Ventana exportadora abierta',
    description: 'Calibres 14 al 24 listos para despacho, con demanda firme en mercados internacionales.',
    regions: 'Antioquia · Caldas · Tolima',
    window: 'Septiembre – Diciembre',
    volume: 'Calibres 14 al 24 listos',
    sector: 'Frutas',
    image: 'https://images.unsplash.com/photo-1606312619070-d48b4c652a52?auto=format&fit=crop&w=1600&q=80',
    fallbackImage: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=1600&q=80',
  },
  {
    month: 'Enero',
    crop: 'Frutas Tropicales',
    tagline: 'Pico de producción y demanda',
    description: 'Volumen alto de gulupa, granadilla y maracuyá para cubrir contratos de temporada.',
    regions: 'Valle · Tolima · Huila',
    window: 'Diciembre – Marzo',
    volume: 'Alto volumen de exportación',
    sector: 'Frutas',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1600&q=80',
    fallbackImage: 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=1600&q=80',
  },
];

const AUTOPLAY_MS = 6500;

// Destino del botón "Ver cosecha": la pestaña Cosechas de Oportunidades.
const HARVEST_LINK = '/oportunidades?tab=cosechas';

export default function SeasonBanner() {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [sectionRef, inView] = useInViewport({ rootMargin: '200px' });

  const total = HARVEST_SEASONS.length;
  const season = HARVEST_SEASONS[index];

  // Avance automático; se detiene al pasar el cursor o enfocar el carrusel, y
  // solo corre mientras la sección está en pantalla.
  useEffect(() => {
    if (paused || !inView) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % total), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, inView, total]);

  const goTo = (next) => setIndex(((next % total) + total) % total);

  return (
    <section
      ref={sectionRef}
      aria-labelledby="season-title"
      className="relative w-full overflow-hidden border-t border-green-900/10 bg-green-50/75 py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        {/* Encabezado de la sección */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-green-50 px-3.5 py-1 text-xs font-bold text-green-800">
              <Calendar className="h-3.5 w-3.5 text-green-600" />
              Calendario agrícola nacional
            </span>
            <h2
              id="season-title"
              className="mt-3 font-display text-2xl font-bold text-green-950 sm:text-3xl"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Cosechas
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-stone-500 sm:text-sm">
              Descubre qué se está cosechando ahora mismo y asegura lotes de origen único antes de que cierre la ventana de compra.
            </p>
          </div>

          <button
            onClick={() => navigate(HARVEST_LINK)}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-green-700 transition-colors hover:text-green-800"
          >
            Ver todas las cosechas <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div
          className="relative min-h-[460px] overflow-hidden rounded-[2rem] bg-green-950 shadow-xl shadow-green-950/20 sm:min-h-[500px] lg:min-h-[540px]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
          role="group"
          aria-roledescription="carrusel"
          aria-label="Cosecha del mes"
        >
          {/* Aparición activa: imagen + contenido */}
          <AnimatePresence initial={false}>
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              className="absolute inset-0"
              aria-live="polite"
            >
              <SafeImage
                src={season.image}
                fallbackSrc={season.fallbackImage}
                alt={`Cosecha de ${season.crop}`}
                width={1600}
                height={900}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
                fallback="Cosecha del mes"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-green-950 via-green-950/85 to-green-950/20 lg:via-green-950/60" />
              <div className="absolute inset-0 bg-gradient-to-t from-green-950 via-green-950/10 to-transparent" />

              <div className="relative flex h-full flex-col justify-center p-7 pb-28 sm:p-10 sm:pb-32 lg:p-14 lg:pb-36">
                <div className="pointer-events-none absolute -left-16 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-lime-400/15 blur-3xl" />
                <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full bg-amber-300/15 blur-3xl" />

                <div className="relative max-w-xl">
                  <span className="inline-flex items-center gap-2 rounded-full border border-lime-300/30 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-lime-200">
                    <Calendar className="h-3.5 w-3.5" />
                    Cosecha del mes · {season.month}
                  </span>

                  <h3
                    className="mt-4 font-display text-3xl font-extrabold tracking-[-0.02em] text-white sm:text-4xl lg:text-5xl"
                  >
                    {season.crop}
                  </h3>
                  <p className="mt-2 text-sm font-semibold text-lime-200">{season.tagline}</p>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-300">{season.description}</p>

                  <div className="mt-6 flex flex-wrap gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-xs font-semibold text-stone-200">
                      <Clock3 className="h-3.5 w-3.5 text-lime-300" />
                      {season.window}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-xs font-semibold text-stone-200">
                      <TrendingUp className="h-3.5 w-3.5 text-lime-300" />
                      {season.volume}
                    </span>
                    <span className="hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-xs font-semibold text-stone-200 backdrop-blur-md sm:inline-flex">
                      <MapPin className="h-3.5 w-3.5 text-lime-300" />
                      {season.regions}
                    </span>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => navigate(HARVEST_LINK)}
                    className="mt-7 inline-flex items-center gap-2 rounded-xl bg-lime-400 px-6 py-3 text-sm font-bold text-green-950 shadow-lg shadow-lime-400/25 transition-colors hover:bg-lime-300"
                  >
                    Ver cosecha
                    <ArrowRight className="h-4 w-4" />
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Controles: contador de puntos + flechas */}
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 sm:p-8 lg:px-14">
            <div className="flex items-center gap-2.5" role="tablist" aria-label="Seleccionar cosecha">
              {HARVEST_SEASONS.map((item, i) => (
                <button
                  key={item.crop}
                  onClick={() => goTo(i)}
                  aria-label={`Ver ${item.crop}`}
                  aria-selected={i === index}
                  role="tab"
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === index ? 'w-8 bg-lime-300' : 'w-2 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => goTo(index - 1)}
                aria-label="Cosecha anterior"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.07] text-stone-200 transition-colors hover:bg-white/[0.15] hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => goTo(index + 1)}
                aria-label="Siguiente cosecha"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.07] text-stone-200 transition-colors hover:bg-white/[0.15] hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
