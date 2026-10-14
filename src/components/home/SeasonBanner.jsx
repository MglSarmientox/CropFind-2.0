import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, ChevronRight, Clock3, MapPin, TrendingUp } from 'lucide-react';
import SafeImage from '../ui/SafeImage';

// Producto protagonista del mes. Es un espejo de HARVEST_SEASONS (HomePage):
// cuando ese calendario se conecte a datos reales, este banner debe leer de la
// misma fuente en lugar de duplicar el texto.
const SEASON = {
  month: 'Octubre',
  crop: 'Café Especial',
  tagline: 'Cosecha principal en curso',
  regions: 'Huila · Nariño · Antioquia · Eje Cafetero',
  window: 'Octubre – Enero',
  volume: 'Alto volumen disponible',
  sector: 'Café',
  image: 'https://images.unsplash.com/photo-1524350876685-274059332603?auto=format&fit=crop&w=1200&q=80',
  fallbackImage: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1200&q=80',
};

export default function SeasonBanner() {
  const navigate = useNavigate();

  return (
    <section aria-labelledby="season-title" className="relative bg-white pb-12 pt-4 sm:pb-16 sm:pt-6">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-green-950 via-emerald-900 to-green-800 shadow-xl shadow-green-950/20"
        >
          {/* Luces de ambientación */}
          <div className="pointer-events-none absolute -left-16 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-lime-400/15 blur-3xl" />
          <div className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full bg-amber-300/15 blur-3xl" />

          <div className="relative grid lg:grid-cols-2">
            {/* Contenido */}
            <div className="p-7 sm:p-10 lg:p-12">
              <span className="inline-flex items-center gap-2 rounded-full border border-lime-300/30 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-lime-200 backdrop-blur-md">
                <Calendar className="h-3.5 w-3.5" />
                Cosecha del mes · {SEASON.month}
              </span>

              <h2
                id="season-title"
                className="mt-4 font-display text-3xl font-extrabold tracking-[-0.02em] text-white sm:text-4xl"
              >
                {SEASON.crop}
              </h2>
              <p className="mt-2 text-sm font-semibold text-lime-200">{SEASON.tagline}</p>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-300">
                Es el mejor momento para asegurar lotes de origen único antes de que se
                cierre la ventana de exportación.
              </p>

              {/* Fichas de temporada */}
              <div className="mt-6 flex flex-wrap gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-xs font-semibold text-stone-200 backdrop-blur-md">
                  <Clock3 className="h-3.5 w-3.5 text-lime-300" />
                  {SEASON.window}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-xs font-semibold text-stone-200 backdrop-blur-md">
                  <TrendingUp className="h-3.5 w-3.5 text-lime-300" />
                  {SEASON.volume}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-xs font-semibold text-stone-200 backdrop-blur-md">
                  <MapPin className="h-3.5 w-3.5 text-lime-300" />
                  {SEASON.regions}
                </span>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate(`/empresas?sector=${encodeURIComponent(SEASON.sector)}`)}
                  className="inline-flex items-center gap-2 rounded-xl bg-lime-400 px-6 py-3 text-sm font-bold text-green-950 shadow-lg shadow-lime-400/25 transition-colors hover:bg-lime-300"
                >
                  Ver lotes de {SEASON.crop.split(' ')[0].toLowerCase()}
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
                <button
                  onClick={() => navigate('/empresas')}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-stone-300 transition-colors hover:text-white"
                >
                  Ver todos los sectores
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Imagen */}
            <div className="relative min-h-[220px] lg:min-h-full">
              <SafeImage
                src={SEASON.image}
                fallbackSrc={SEASON.fallbackImage}
                alt={`Cosecha de ${SEASON.crop}`}
                width={1200}
                height={900}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
                fallback="Cosecha del mes"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-green-950 via-green-950/40 to-transparent lg:bg-gradient-to-r" />
              <div className="absolute bottom-4 left-4 right-4 lg:bottom-6 lg:left-6 lg:right-auto">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-lime-300" />
                  Próxima ventana: Cacao Criollo · Nov – Feb
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}