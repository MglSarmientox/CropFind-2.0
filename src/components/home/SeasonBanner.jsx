import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import SafeImage from '../ui/SafeImage';

export default function SeasonBanner() {
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);

  const total = 3;
  const goTo = (next) => setIndex(((next % total) + total) % total);

  return (
    <section
      className="relative w-full overflow-hidden border-t border-green-900/10 bg-green-50/75 py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        {/* Encabezado de la sección */}
        <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-10">
          <div className="max-w-2xl">
            <h2
              id="season-title"
              className="bg-gradient-to-br from-green-950 via-green-900 to-green-700 bg-clip-text font-display text-[2.5rem] font-black leading-[1.02] tracking-[-0.03em] text-transparent sm:text-5xl lg:text-6xl"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Oportunidades
            </h2>
            <span className="mt-3 block h-1.5 w-16 rounded-full bg-gradient-to-r from-yellow-400 to-yellow-500 sm:w-20" />
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone-600 sm:text-base">
              Explora fincas verificadas, contacta directamente con los agricultores y asegura tus lotes de café, cacao y otros productos del campo colombiano.
            </p>
          </div>

          <button
            onClick={() => navigate('/fincas')}
            className="group inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-green-900/15 bg-white/70 px-4 py-2 text-sm font-bold text-green-800 shadow-sm backdrop-blur-sm transition-all hover:border-yellow-400/70 hover:bg-white hover:text-green-900"
          >
            Ver fincas
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        <div
          className="relative min-h-[480px] overflow-hidden rounded-[2rem] bg-green-950 shadow-2xl shadow-green-950/30 sm:min-h-[520px] lg:min-h-[560px]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
          role="group"
          aria-roledescription="carrusel"
          aria-label="Oportunidades del mes"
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
                src="https://images.unsplash.com/photo-1529626455594-4ff0802cf57e?auto=format&fit=crop&w=1600&q=80"
                fallbackSrc="https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=1600&q=80"
                alt="Oportunidad del mes"
                width={1600}
                height={900}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
                fallback="Oportunidad del mes"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-green-950 via-green-950/85 to-green-950/30 lg:via-green-950/60" />
              <div className="absolute inset-0 bg-gradient-to-t from-green-950 via-green-950/10 to-transparent" />

              <div className="relative max-w-xl">
                <h3 className="font-display text-4xl font-black leading-[1.05] tracking-[-0.02em] text-white sm:text-5xl lg:text-6xl">
                  Calidad garantizada
                </h3>
                <p className="mt-3 text-base font-bold text-yellow-300">Productos seleccionados</p>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-200">
                  Fincas verificadas con producción disponible y contacto directo por WhatsApp.
                </p>

                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate('/fincas')}
                  className="mt-7 inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-6 py-3 text-sm font-bold text-green-950 shadow-lg shadow-yellow-400/30 transition-colors hover:bg-yellow-300"
                >
                  Explorar fincas
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Controles: contador de puntos + flechas */}
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 sm:p-8 lg:px-14">
            <div className="flex items-center gap-2.5" role="tablist" aria-label="Seleccionar oportunidad">
              {[0, 1, 2].map((i) => (
                <button
                  key={i}
                  onClick={() => goTo(i)}
                  aria-label={`Oportunidad ${i + 1}`}
                  aria-selected={i === index}
                  role="tab"
                  className={`h-2 rounded-full transition-all duration-300 ${i === index ? 'w-8 bg-yellow-400' : 'w-2 bg-white/40 hover:bg-white/70'}`}
                />
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => goTo(index - 1)}
                aria-label="Oportunidad anterior"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.07] text-stone-200 backdrop-blur-md transition-colors hover:border-yellow-400/60 hover:bg-white/[0.15] hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => goTo(index + 1)}
                aria-label="Siguiente oportunidad"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/[0.07] text-stone-200 backdrop-blur-md transition-colors hover:border-yellow-400/60 hover:bg-white/[0.15] hover:text-white"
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