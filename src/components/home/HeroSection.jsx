import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  ArrowLeftRight,
  ArrowRight,
  BadgeCheck,
  Boxes,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  ShieldCheck,
  Sparkles,
  Store,
  Tags,
  Truck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import HowItWorksModal from './HowItWorksModal';

const valueProps = [
  { icon: ArrowLeftRight, title: 'Compra y vende', tile: 'bg-green-100 text-green-700' },
  { icon: Tags, title: 'Precios en tiempo real', tile: 'bg-yellow-100 text-yellow-700' },
  { icon: Truck, title: 'Logística nacional', tile: 'bg-earth-100 text-earth-700' },
  { icon: ShieldCheck, title: 'Empresas verificadas', tile: 'bg-emerald-100 text-emerald-700' },
  { icon: Boxes, title: 'Catálogos actualizados', tile: 'bg-lime-100 text-lime-700' },
  { icon: BadgeCheck, title: 'Trazabilidad y acuerdos', tile: 'bg-orange-100 text-orange-700' },
];

const slides = [
  {
    id: 'hero',
    kind: 'hero',
    alt: 'Cultivo de café en el campo colombiano',
    image: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1920&q=80',
  },
  {
    id: 'mercado',
    alt: 'Campos de cultivo al atardecer',
    eyebrow: 'Mercado B2B',
    title: 'Compra y vende lotes agrícolas sin intermediarios',
    subtitle:
      'Conecta con productores, asociaciones y agroindustrias de todo el país en un solo lugar.',
    cta: 'Explorar el mercado',
    to: '/empresas',
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1920&q=80',
  },
  {
    id: 'verificadas',
    alt: 'Frutas y hortalizas frescas',
    eyebrow: 'Empresas verificadas',
    title: 'Negocia con proveedores certificados',
    subtitle: 'Calidades, fichas técnicas e inventario al día en cada perfil comercial del agro.',
    cta: 'Ver empresas',
    to: '/empresas',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1920&q=80',
  },
  {
    id: 'logistica',
    alt: 'Tecnología aplicada al agro',
    eyebrow: 'Logística nacional',
    title: 'Del cultivo hasta tu bodega, sin fricción',
    subtitle: 'Coordina transporte, trazabilidad y despachos para tus lotes con un solo clic.',
    cta: 'Conocer más',
    to: '/noticias',
    image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1920&q=80',
  },
];

const AUTOPLAY_MS = 5000;
const TOTAL = slides.length;

export default function HeroSection() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [howOpen, setHowOpen] = useState(false);
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const pointerStart = useRef(null);

  const logical = ((active % TOTAL) + TOTAL) % TOTAL;

  useEffect(() => {
    if (paused || prefersReducedMotion) return;
    const id = setInterval(() => setActive((a) => a + 1), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [paused, prefersReducedMotion]);

  const goTo = (i) => setActive(i);
  const next = () => setActive((a) => a + 1);
  const prev = () => setActive((a) => a - 1);

  const handlePointerDown = (e) => {
    if (e.target.closest('input, button, a, form, select, textarea')) {
      pointerStart.current = null;
      return;
    }
    pointerStart.current = e.clientX;
  };

  const handlePointerUp = (e) => {
    if (pointerStart.current === null) return;
    const diff = pointerStart.current - e.clientX;
    pointerStart.current = null;
    if (Math.abs(diff) < 55) return;
    if (diff > 0) next();
    else prev();
  };

  return (
    <section
      className="relative w-full overflow-hidden bg-gradient-to-br from-green-950 via-emerald-950 to-earth-900"
      aria-roledescription="carrusel"
      aria-label="Presentación CropFind"
    >
      {/* Fondo cálido con la paleta de la marca */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-[repeating-linear-gradient(115deg,rgba(255,255,255,0.035)_0px,rgba(255,255,255,0.035)_1px,transparent_1px,transparent_28px)]" />
        <div className="absolute inset-0 bg-[radial-gradient(#bbf7d0_0.7px,transparent_0.7px)] [background-size:26px_26px] opacity-[0.07]" />
        <div className="absolute -top-32 -right-16 h-[440px] w-[440px] rounded-full bg-yellow-400/20 blur-[140px]" />
        <div className="absolute -bottom-28 -left-16 h-96 w-96 rounded-full bg-earth-500/30 blur-[140px]" />
        <div className="absolute top-1/3 left-1/3 h-80 w-80 rounded-full bg-lime-400/10 blur-[130px]" />
        <div className="absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-emerald-400/20 blur-[120px]" />
      </div>

      <div className="relative mx-auto max-w-[1600px] px-2 pt-20 pb-8 sm:px-4 lg:px-6 lg:pt-24">
        {/* Marco degradado con la paleta */}
        <div className="rounded-[2rem] bg-gradient-to-br from-agro-200/30 via-earth-400/20 to-green-400/25 p-[3px] shadow-2xl shadow-black/40 sm:p-1">
          <div
            className="relative h-[70vh] min-h-[560px] max-h-[780px] touch-pan-y overflow-hidden rounded-[1.8rem] sm:h-[62vh] lg:h-[62vh] lg:min-h-[640px]"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={() => setPaused(false)}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={() => { pointerStart.current = null; }}
          >
            {slides.map((slide, i) => {
              const isActive = logical === i;
              return (
                <article
                  key={slide.id}
                  aria-hidden={!isActive}
                  className={`absolute inset-0 overflow-hidden transition-opacity duration-700 ease-out ${
                    isActive ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
                  }`}
                >
                  <img
                    src={slide.image}
                    alt={slide.alt}
                    loading={i === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                    draggable="false"
                    className={`absolute inset-0 h-full w-full object-cover transition-transform ease-out ${
                      prefersReducedMotion ? 'duration-0' : 'duration-[6000ms]'
                    } ${isActive ? 'scale-100' : 'scale-110'}`}
                  />
                  {/* Degradado oscuro que cubre el 100% de la base de la imagen */}
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/70 to-stone-950/25" />
                  <div className="absolute inset-x-0 bottom-0 h-[75%] bg-gradient-to-t from-black via-black/55 to-transparent" />

                  <div className="relative z-10 flex h-full flex-col items-center justify-center">
                    <div className="w-full px-6 pb-16 pt-12 sm:px-10">
                      {slide.kind === 'hero' ? (
                        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
                          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-green-50 shadow-sm backdrop-blur-md">
                            <Sparkles className="h-3.5 w-3.5 animate-pulse text-yellow-300" />
                            <span>
                              Plataforma Digital de la{' '}
                              <span className="font-bold text-yellow-300">Agroindustria</span>{' '}
                              Colombiana
                            </span>
                          </div>

                          <h1
                            className="mt-5 text-3xl font-extrabold tracking-tight text-white leading-[1.08] sm:text-4xl lg:text-5xl xl:text-6xl"
                            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                          >
                            Conectamos el campo con{' '}
                            <span className="bg-gradient-to-r from-lime-300 via-yellow-200 to-amber-300 bg-clip-text text-transparent">
                              grandes oportunidades B2B
                            </span>
                          </h1>

                          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-green-100/85 sm:text-base lg:text-lg">
                            Descubre productores certificados, negocia lotes por volumen y asegura la
                            logística directa para tu empresa en el mayor centro comercial digital
                            del agro.
                          </p>

                          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
                            <button
                              type="button"
                              onClick={() => navigate('/empresas')}
                              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-400 px-6 py-3 text-sm font-bold text-green-950 shadow-lg shadow-black/20 transition-all hover:from-yellow-300 hover:to-amber-300"
                            >
                              <Store className="h-4 w-4" aria-hidden="true" />
                              Explorar mercado
                            </button>
                            <button
                              type="button"
                              onClick={() => setHowOpen(true)}
                              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur-md transition-colors hover:bg-white/20"
                            >
                              <HelpCircle className="h-4 w-4" aria-hidden="true" />
                              Cómo funciona CropFind
                            </button>
                          </div>

                          {/* Propuestas de valor centradas */}
                          <div className="mx-auto mt-8 hidden w-full max-w-5xl grid-cols-6 gap-2.5 lg:grid">
                            {valueProps.map(({ icon: Icon, title, tile }) => (
                              <div
                                key={title}
                                className="group flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.08] px-3 py-3.5 text-center backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-lime-300/40 hover:bg-white/[0.14]"
                              >
                                <div className={`flex h-9 w-9 items-center justify-center rounded-xl border border-black/5 ${tile}`}>
                                  <Icon className="h-4 w-4" aria-hidden="true" />
                                </div>
                                <span
                                  className="text-[11px] font-bold leading-tight text-white"
                                  style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                                >
                                  {title}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
                          <span className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-green-50 backdrop-blur-md">
                            {slide.eyebrow}
                          </span>
                          <h2
                            className="mt-4 text-3xl font-extrabold tracking-tight text-white leading-[1.1] sm:text-4xl lg:text-5xl"
                            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                          >
                            {slide.title}
                          </h2>
                          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-green-100/85 sm:text-base">
                            {slide.subtitle}
                          </p>
                          <button
                            type="button"
                            onClick={() => navigate(slide.to)}
                            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-400 px-6 py-3 text-sm font-bold text-green-950 shadow-lg shadow-black/20 transition-all hover:from-yellow-300 hover:to-amber-300"
                          >
                            {slide.cta}
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}

            {/* Flechas de navegación */}
            <button
              type="button"
              onClick={prev}
              aria-label="Diapositiva anterior"
              className="absolute left-3 top-1/2 z-20 hidden -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/40 p-2.5 text-white backdrop-blur-md transition hover:bg-black/60 md:flex"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Diapositiva siguiente"
              className="absolute right-3 top-1/2 z-20 hidden -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/40 p-2.5 text-white backdrop-blur-md transition hover:bg-black/60 md:flex"
            >
            <ChevronRight className="h-5 w-5" />
          </button>
          </div>
        </div>

        {/* Indicadores de diapositiva — entre el hero y el carrusel de precios */}
        <div className="mt-5 flex items-center justify-center">
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-2 backdrop-blur-md">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Ir a la diapositiva ${i + 1}`}
                aria-current={logical === i}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  logical === i ? 'w-7 bg-yellow-300' : 'w-2.5 bg-white/35 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      <HowItWorksModal open={howOpen} onClose={() => setHowOpen(false)} />
    </section>
  );
}
