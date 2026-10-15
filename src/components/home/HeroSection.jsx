import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { useInViewport } from '../../hooks/useInViewport';
import {
  ArrowLeftRight,
  ArrowUpRight,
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
    eyebrow: 'Ecosistema Digital B2B',
    title: 'Conectamos el campo con grandes oportunidades B2B',
    subtitle:
      'Descubre productores certificados, negocia lotes por volumen y asegura la logística directa para tu empresa en el mayor centro comercial digital del agro.',
    image: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1920&q=80',
    tag: 'Café & Cacao Especial',
  },
  {
    id: 'mercado',
    alt: 'Campos de cultivo al atardecer',
    eyebrow: 'Mercado B2B Directo',
    title: 'Compra y vende lotes agrícolas sin intermediarios',
    subtitle:
      'Conecta con productores, asociaciones y agroindustrias de todo el país en un solo lugar con cotizaciones transparentes.',
    cta: 'Explorar el mercado',
    to: '/empresas',
    image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1920&q=80',
    tag: 'Granos & Cereales',
  },
  {
    id: 'verificadas',
    alt: 'Frutas y hortalizas frescas',
    eyebrow: 'Proveedores Certificados',
    title: 'Negocia con proveedores certificados y verificados',
    subtitle:
      'Calidades garantizadas, fichas técnicas y disponibilidad de inventario al día en cada perfil comercial del agro.',
    cta: 'Ver empresas',
    to: '/empresas',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1920&q=80',
    tag: 'Frutas & Perecederos',
  },
  {
    id: 'logistica',
    alt: 'Tecnología aplicada al agro',
    eyebrow: 'Red Logística Nacional',
    title: 'Del cultivo hasta tu bodega, con seguimiento en ruta',
    subtitle:
      'Coordina transporte de carga seca y refrigerada, trazabilidad y despachos para tus lotes con un solo clic.',
    cta: 'Conocer más',
    to: '/noticias',
    image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1920&q=80',
    tag: 'Transporte & Despacho',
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
  const [sectionRef, inView] = useInViewport({ rootMargin: '0px' });

  const logical = ((active % TOTAL) + TOTAL) % TOTAL;
  const nextLogical = (logical + 1) % TOTAL;
  const nextSlide = slides[nextLogical];

  useEffect(() => {
    if (paused || prefersReducedMotion || !inView) return;
    const id = setInterval(() => setActive((a) => a + 1), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [paused, prefersReducedMotion, inView]);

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
    if (Math.abs(diff) < 50) return;
    if (diff > 0) next();
    else prev();
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-[92vh] lg:min-h-screen flex flex-col justify-between overflow-hidden bg-stone-950 pt-[calc(var(--header-h)_+_2rem)] sm:pt-[calc(var(--header-h)_+_2.5rem)] pb-10"
      aria-roledescription="carrusel"
      aria-label="Presentación CropFind"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => { pointerStart.current = null; }}
    >
      {/* ── CAPA 0: FONDO FOTOGRÁFICO INMERSIVO FULL-BLEED ── */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        {slides.map((slide, i) => {
          const isActive = logical === i;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                isActive ? 'opacity-100 z-0' : 'opacity-0 -z-10'
              }`}
            >
              <img
                src={slide.image}
                alt={slide.alt}
                loading={i === 0 ? 'eager' : 'lazy'}
                decoding="async"
                draggable="false"
                className={`h-full w-full object-cover transition-transform ease-out ${
                  prefersReducedMotion ? 'duration-0' : 'duration-[7000ms]'
                } ${isActive ? 'scale-105' : 'scale-100'}`}
              />
              {/* Degradados cinematográficos para contraste y lectura perfecta */}
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/70 to-stone-950/40" />
              <div className="absolute inset-0 bg-gradient-to-r from-stone-950/90 via-stone-950/50 to-stone-950/80" />
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_30%,transparent_0%,rgba(10,25,12,0.6)_100%)]" />
            </div>
          );
        })}

        {/* Resplandores ambientales con paleta de marca */}
        <div className="absolute -top-32 -right-16 h-[500px] w-[500px] rounded-full bg-emerald-500/15 blur-[150px]" />
        <div className="absolute bottom-10 left-10 h-[420px] w-[420px] rounded-full bg-yellow-400/10 blur-[140px]" />
      </div>

      {/* ── CAPA 1: TIPOGRAFÍA MONUMENTAL EN SEGUNDO PLANO (LAYERING / PROFUNDIDAD) ── */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden z-[5]"
        aria-hidden="true"
      >
        <span
          className="text-[15vw] sm:text-[14vw] font-black uppercase tracking-tighter text-white/[0.03] select-none leading-none text-center"
          style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          {slides[logical].kind === 'hero' ? 'CROPFIND' : 'AGRO B2B'}
        </span>
      </div>

      {/* ── CAPA 2 & 3: CONTENIDO PRINCIPAL Y WIDGET FLOTANTE DE CRISTAL ── */}
      <div className="relative z-10 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 my-auto py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* COLUMNA IZQUIERDA: Textos editoriales y CTAs tipo píldora */}
          <div className="lg:col-span-7 xl:col-span-8">
            {/* Eyebrow badge en glassmorphism */}
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold text-green-50 shadow-sm backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 animate-pulse text-yellow-300" strokeWidth={1.75} />
              <span>
                {slides[logical].kind === 'hero' ? (
                  <>
                    Plataforma Digital de la{' '}
                    <span className="font-bold text-yellow-300">Agroindustria</span> Colombiana
                  </>
                ) : (
                  slides[logical].eyebrow
                )}
              </span>
            </div>

            {/* Título Principal */}
            {slides[logical].kind === 'hero' ? (
              <h1
                className="mt-5 text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08]"
                style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
              >
                Conectamos el campo con{' '}
                <span className="bg-gradient-to-r from-lime-300 via-yellow-200 to-amber-300 bg-clip-text text-transparent">
                  grandes oportunidades B2B
                </span>
              </h1>
            ) : (
              <h1
                className="mt-5 text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1]"
                style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
              >
                {slides[logical].title}
              </h1>
            )}

            {/* Párrafo / Bajada */}
            <p className="mt-4 max-w-2xl text-stone-200/85 text-sm sm:text-base lg:text-lg leading-relaxed font-normal">
              {slides[logical].subtitle}
            </p>

            {/* CTAs TIPO PÍLDORA (ROUNDED-FULL) CON ALTO CONTRASTE Y FLECHA ↗ */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => navigate(slides[logical].to || '/empresas')}
                className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-400 px-7 py-3.5 text-xs sm:text-sm font-bold text-green-950 shadow-xl shadow-yellow-500/20 transition-all duration-300 hover:shadow-yellow-400/35 hover:scale-[1.02] active:scale-[0.98]"
              >
                <Store className="h-4 w-4" strokeWidth={1.75} />
                <span>{slides[logical].kind === 'hero' ? 'Explorar mercado' : slides[logical].cta}</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" strokeWidth={2} />
              </button>

              {slides[logical].kind === 'hero' && (
                <button
                  type="button"
                  onClick={() => setHowOpen(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-xs sm:text-sm font-semibold text-white transition-all hover:bg-white/20 hover:border-white/30 active:scale-[0.98]"
                >
                  <HelpCircle className="h-4 w-4 text-stone-300" strokeWidth={1.75} />
                  <span>Cómo funciona CropFind</span>
                </button>
              )}
            </div>
          </div>

          {/* COLUMNA DERECHA: WIDGET FLOTANTE DE CRISTAL (CARRUSEL 1 - PREVISUALIZACIÓN RÁPIDA) */}
          <div className="lg:col-span-5 xl:col-span-4">
            <div className="relative rounded-3xl border border-white/15 bg-white/10 backdrop-blur-md p-5 sm:p-6 shadow-2xl shadow-black/60 text-white">
              {/* Barra superior del widget: Contador e indicador */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-400" />
                  </span>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-300">
                    Destacado B2B
                  </span>
                </div>

                {/* CONTADOR TIPO 01 / 04 */}
                <div className="flex items-baseline gap-1 font-mono text-xs">
                  <span className="font-extrabold text-base text-yellow-300">
                    {String(logical + 1).padStart(2, '0')}
                  </span>
                  <span className="text-stone-400">/</span>
                  <span className="text-stone-400 font-medium">
                    {String(TOTAL).padStart(2, '0')}
                  </span>
                </div>
              </div>

              {/* BARRA DE PROGRESO SUTIL */}
              <div className="mt-3.5 h-1 w-full rounded-full bg-white/15 overflow-hidden">
                <div
                  key={logical}
                  className="h-full bg-gradient-to-r from-yellow-300 to-amber-400 rounded-full transition-all"
                  style={{
                    animation: prefersReducedMotion ? 'none' : `progressAnim ${AUTOPLAY_MS}ms linear infinite`,
                    animationPlayState: paused ? 'paused' : 'running',
                  }}
                />
              </div>

              {/* MINI VISTA PREVIA DEL SIGUIENTE SLIDE */}
              <div
                onClick={next}
                className="group/preview mt-4 flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.06] p-2.5 transition-all duration-200 hover:border-white/20 hover:bg-white/[0.12] cursor-pointer"
                title="Ver siguiente diapositiva"
              >
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/15">
                  <img
                    src={nextSlide.image}
                    alt={nextSlide.alt}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover/preview:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/25" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-yellow-300">
                    <span>Siguiente</span>
                    <ArrowUpRight className="h-3 w-3" strokeWidth={2} />
                  </div>
                  <p className="mt-0.5 truncate text-xs font-semibold text-stone-100 group-hover/preview:text-white">
                    {nextSlide.kind === 'hero' ? 'Mercado Agroindustrial' : nextSlide.title}
                  </p>
                  <span className="text-[10px] text-stone-400 block truncate">
                    {nextSlide.tag}
                  </span>
                </div>
              </div>

              {/* CONTROLES MINIMALISTAS DE NAVEGACIÓN ← → Y PUNTOS DE ACCESO */}
              <div className="mt-5 flex items-center justify-between pt-1">
                {/* Selector rápido por puntos */}
                <div className="flex items-center gap-1.5">
                  {slides.map((s, i) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => goTo(i)}
                      aria-label={`Ir a diapositiva ${i + 1}`}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        logical === i ? 'w-6 bg-yellow-300' : 'w-2 bg-white/30 hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>

                {/* Flechas ← → tipo píldora / circulares de cristal */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={prev}
                    aria-label="Diapositiva anterior"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-stone-200 transition-all hover:bg-white/25 hover:text-white active:scale-95"
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={2} />
                  </button>
                  <button
                    type="button"
                    onClick={next}
                    aria-label="Diapositiva siguiente"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-stone-200 transition-all hover:bg-white/25 hover:text-white active:scale-95"
                  >
                    <ChevronRight className="h-4 w-4" strokeWidth={2} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── CAPA 4: DOCK FLOTANTE DE PROPUESTAS DE VALOR (6 PILARES EN GLASSMORPHISM) ── */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-2">
        <div className="rounded-2xl sm:rounded-full border border-white/10 bg-white/10 p-2 sm:p-2.5 shadow-2xl shadow-black/40">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
            {valueProps.map(({ icon: Icon, title, tile }) => (
              <div
                key={title}
                className="group flex items-center gap-2.5 rounded-xl sm:rounded-full px-3 py-2 transition-all duration-200 hover:bg-white/[0.09]"
              >
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:rounded-full ${tile} shadow-sm`}>
                  <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <span
                  className="text-[11px] sm:text-xs font-semibold leading-tight text-stone-200 group-hover:text-white"
                  style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                >
                  {title}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* MODAL CÓMO FUNCIONA CROPFIND (INTEGRIDAD PRESERVADA) */}
      <HowItWorksModal open={howOpen} onClose={() => setHowOpen(false)} />

      {/* Animación CSS para la barra de progreso del carrusel */}
      <style>{`
        @keyframes progressAnim {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </section>
  );
}

