import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  ChevronRight,
  HelpCircle,
  Leaf,
  LogIn,
  Megaphone,
  PackageSearch,
  ShieldCheck,
  ShoppingBasket,
  Store,
  TrendingUp,
  Truck,
  UserPlus,
  Users,
} from 'lucide-react';
import FallingProduce from '../components/home/FallingProduce';
import GuestTrustStrip from '../components/home/GuestTrustStrip';
import GuestStatsBand from '../components/home/GuestStatsBand';
import SafeImage from '../components/ui/SafeImage';
import ScrollTruckProgress from '../components/layout/ScrollTruckProgress';
import HowItWorksModal from '../components/home/HowItWorksModal';
import Footer from '../components/layout/Footer';
import { ScrollReveal } from '../components/ui/animations/ScrollAnimations';
import { useAuth } from '../context/AuthContext';

// ── SECCIÓN 1 · MARKETPLACE ──────────────────────────────────
const MARKET_FEATURES = [
  { icon: PackageSearch, title: 'Catálogo de todo el país', text: 'Explora lotes, cosechas e insumos de cientos de empresas agroindustriales organizados por sector, región y disponibilidad de venta.' },
  { icon: TrendingUp, title: 'Precios transparentes', text: 'Consulta disponibilidad, presentación, unidad de venta y condiciones reales antes de contactar a la empresa.' },
  { icon: ShieldCheck, title: 'Proveedores verificados', text: 'Negocia con empresas que ya pasaron por el proceso de verificación documental de CropFind.' },
];

// ── SECCIÓN 2 · OPORTUNIDADES ────────────────────────────────
const OPP_FEATURES = [
  { icon: Megaphone, title: 'Solicitudes de compra', text: 'Descubre qué están buscando los compradores —producto, volumen y región— y oferta tus productos a intención real.' },
  { icon: Users, title: 'Ofertas y subastas', text: 'Participa en lotes publicados, compite en precio y asegura el volumen que tu operación necesita.' },
  { icon: Truck, title: 'Acuerdos con logística', text: 'Coordina condiciones, fechas de entrega y despachos con la contraparte directamente, sin terceros.' },
];

// Pasos de uso del tablero de oportunidades.
const OPP_STEPS = [
  { title: 'Explora el tablero', text: 'Revisa solicitudes de compra, ofertas y subastas activas publicadas por empresas reales.' },
  { title: 'Contacta a la contraparte', text: 'Ábrete a la negociación por WhatsApp o correo con la empresa que publicó la oportunidad.' },
  { title: 'Cierra el acuerdo', text: 'Define precio, volumen, entrega y logística directamente, con condiciones claras para ambas partes.' },
];

// ── SECCIÓN 3 · QUÉ PUEDES HACER (interactiva) ───────────────
const WHAT_YOU_CAN_DO = [
  {
    id: 'perfil',
    icon: Building2,
    label: 'Mi perfil',
    title: 'Construye tu local digital',
    text: 'Crea el perfil de tu empresa o productor: identidad, ubicación, capacidades y catálogo. Tu espacio propio dentro del centro comercial digital del agro.',
    bullets: ['Perfil público de tu negocio', 'Insignia de verificación', 'Catálogo y presentación'],
  },
  {
    id: 'comprar',
    icon: ShoppingBasket,
    label: 'Comprar',
    title: 'Compra directo, sin intermediarios',
    text: 'Encuentra productos, compara condiciones y arma tus pedidos en un solo lugar con proveedores verificados.',
    bullets: ['Carrito y pedidos', 'Contacto directo con el vendedor', 'Historial de compras'],
  },
  {
    id: 'vender',
    icon: Store,
    label: 'Vender',
    title: 'Publica y vende tu producción',
    text: 'Administra tu tienda, publica lotes y recibe solicitudes de compradores de todo el país.',
    bullets: ['Gestión de productos', 'Publicar lotes y cosechas', 'Consultas de compradores'],
  },
  {
    id: 'registros',
    icon: BadgeCheck,
    label: 'Registros',
    title: 'Verifica tu empresa y gana confianza',
    text: 'Completa tu registro y tu proceso de verificación documental para operar con total respaldo dentro de CropFind.',
    bullets: ['Registro en minutos', 'Verificación documental', 'Acceso completo a la plataforma'],
  },
];

export default function GuestHomePage() {
  const navigate = useNavigate();
  const { openAuth } = useAuth();
  const [howOpen, setHowOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(WHAT_YOU_CAN_DO[0].id);
  const activeItem = WHAT_YOU_CAN_DO.find((i) => i.id === activeTab) || WHAT_YOU_CAN_DO[0];

  return (
    <main className="relative">
      <ScrollTruckProgress />
      <FallingProduce />

      {/* ── HERO CENTRADO ────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-[calc(var(--header-h)_+_3rem)] pb-20 sm:pt-[calc(var(--header-h)_+_4rem)] sm:pb-28">
        <SafeImage
          src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1600&q=70"
          alt="Campos de cultivo al amanecer"
          loading="eager"
          decoding="async"
          className="absolute inset-0 -z-30 h-full w-full object-cover"
          fallback="Campo colombiano"
        />
        {/* Oscurecido para mantener la legibilidad del texto sobre la foto.
            Va por encima de la imagen pero por debajo de las hojas que caen. */}
        <div className="absolute inset-0 -z-20 bg-gradient-to-b from-green-950/90 via-green-950/75 to-emerald-950/90" />
        <div className="absolute inset-0 -z-20 bg-gradient-to-t from-earth-950/80 to-transparent" />

        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h1
            className="text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl"
            style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
          >
            Conectamos el campo con{' '}
            <span className="bg-gradient-to-r from-lime-300 via-yellow-200 to-amber-300 bg-clip-text text-transparent">
              grandes oportunidades B2B
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-stone-200/85 sm:text-base lg:text-lg">
            El centro comercial digital donde empresas y productores del agro compran, venden y cierran acuerdos sin intermediarios.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => navigate('/empresas')}
              className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-400 px-7 py-3.5 text-xs font-bold text-green-950 shadow-xl shadow-yellow-500/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-yellow-400/35 active:scale-[0.98] sm:text-sm"
            >
              <Store className="h-4 w-4" strokeWidth={1.75} />
              <span>Explorar el mercado</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={() => setHowOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-xs font-semibold text-white transition-all hover:border-white/30 hover:bg-white/20 active:scale-[0.98] sm:text-sm"
            >
              <HelpCircle className="h-4 w-4 text-stone-300" strokeWidth={1.75} />
              <span>Cómo funciona CropFind</span>
            </button>
          </div>
        </div>
      </section>

      {/* ── EMPRESAS QUE YA CONFÍAN ──────────────────────────── */}
      <GuestTrustStrip />

      {/* ── SECCIÓN 1 · MARKETPLACE ──────────────────────────── */}
      <ScrollReveal direction="up">
        <section className="relative border-t border-white/5 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              title="Todo el agro colombiano, en un solo catálogo"
              text="El Marketplace de CropFind reúne productos, cosechas e insumos de empresas de todo el país. Encuentras café, cacao, frutas, granos, hortalizas, flores, ganadería, insumos y agrotecnología, organizados por sector, región y disponibilidad. Explora el catálogo sin cuenta y crea la tuya para comprar y negociar."
            />

            <div className="mt-14 grid gap-5 sm:grid-cols-3">
              {MARKET_FEATURES.map(({ icon: Icon, title, text }) => (
                <article key={title} className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-sm transition-colors hover:bg-white/[0.1]">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lime-400/15 text-lime-300">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-white">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-300">{text}</p>
                </article>
              ))}
            </div>

            <div className="mt-10 flex justify-center">
              <PrimaryButton onClick={() => navigate('/empresas')} icon={Store}>
                Explorar marketplace
              </PrimaryButton>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* ── BANDA DE NÚMEROS ─────────────────────────────────── */}
      <GuestStatsBand />

      {/* ── SECCIÓN 2 · OPORTUNIDADES ────────────────────────── */}
      <ScrollReveal direction="up">
        <section className="relative border-t border-white/5 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              title="Encuentra y publica oportunidades comerciales"
              text="Un tablero vivo de solicitudes de compra, ofertas y subastas publicado por compradores y vendedores reales. Descubre quién necesita qué, con qué volumen, en qué región y bajo qué condiciones, y conecta con intención real de negocio en vez de perder tiempo en contactos en frío."
            />

            <div className="mt-14 grid gap-5 sm:grid-cols-3">
              {OPP_FEATURES.map(({ icon: Icon, title, text }) => (
                <article key={title} className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 backdrop-blur-sm transition-colors hover:bg-white/[0.1]">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-white">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-300">{text}</p>
                </article>
              ))}
            </div>

            <div className="mt-10 flex justify-center">
              <PrimaryButton onClick={() => navigate('/oportunidades')} icon={Megaphone}>
                Ver oportunidades
              </PrimaryButton>
            </div>

            {/* Cómo funciona el tablero de oportunidades */}
            <div className="mt-14 grid gap-4 sm:grid-cols-3">
              {OPP_STEPS.map((step, i) => (
                <div key={step.title} className="flex items-start gap-4 rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm">
                  <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-amber-400/15 font-display text-sm font-extrabold text-amber-300">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-base font-bold text-white">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-stone-300">{step.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* ── SECCIÓN 3 · QUÉ PUEDES HACER (interactiva) ───────── */}
      <ScrollReveal direction="up">
        <section className="relative border-t border-white/5 py-20 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              title="Lo que puedes hacer en CropFind"
              text="Tu cuenta abre cuatro grandes frentes de trabajo: un perfil público para dar a conocer tu empresa, la compra directa con proveedores verificados, la venta de tu producción con tu propia tienda, y el proceso de verificación que respalda cada operación. Explora cada objetivo y descubre todo lo que la plataforma pone a tu alcance."
            />

            <div className="mt-14 grid gap-6 lg:grid-cols-12 lg:items-start">
              {/* Tabs de objetivos */}
              <div className="lg:col-span-4">
                <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                  {WHAT_YOU_CAN_DO.map(({ id, icon: Icon, label }) => {
                    const isActive = activeTab === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setActiveTab(id)}
                        aria-pressed={isActive}
                        className={`flex flex-shrink-0 items-center gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm font-semibold transition-all lg:w-full ${
                          isActive
                            ? 'border-lime-300/40 bg-lime-400/15 text-white'
                            : 'border-white/10 bg-white/[0.05] text-stone-300 hover:bg-white/[0.09] hover:text-white'
                        }`}
                      >
                        <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${isActive ? 'bg-lime-400/25 text-lime-200' : 'bg-white/10 text-stone-300'}`}>
                          <Icon className="h-4 w-4" strokeWidth={1.75} />
                        </span>
                        <span className="whitespace-nowrap lg:whitespace-normal">{label}</span>
                        <ChevronRight className={`ml-auto hidden h-4 w-4 transition-transform lg:block ${isActive ? 'translate-x-0.5 text-lime-300' : 'text-stone-500'}`} />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Panel de detalle */}
              <div className="lg:col-span-8">
                <article className="rounded-3xl border border-white/10 bg-white/[0.06] p-7 backdrop-blur-sm sm:p-9">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lime-400/15 text-lime-300">
                    <activeItem.icon className="h-6 w-6" strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{activeItem.title}</h3>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-300 sm:text-base">{activeItem.text}</p>

                  <ul className="mt-6 grid gap-3 border-t border-white/10 pt-6 sm:grid-cols-3">
                    {activeItem.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2.5 text-xs text-stone-200">
                        <BadgeCheck className="mt-0.5 h-4 w-4 flex-shrink-0 text-lime-300" />
                        <span className="leading-snug">{b}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-7">
                    <PrimaryButton onClick={() => openAuth('register')} icon={UserPlus}>
                      Crear mi cuenta
                    </PrimaryButton>
                  </div>
                </article>
              </div>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* ── SECCIÓN 4 · QUIÉNES SOMOS ────────────────────────── */}
      <ScrollReveal direction="up">
        <section className="relative border-t border-white/5 py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <SectionHeading
              title="Somos CropFind, el centro comercial digital del agro"
              text="Nacimos para conectar al campo con el mercado: productores, asociaciones y agroindustrias en una sola plataforma, con confianza y sin intermediarios. Trabajamos para que cada operación sea directa, trazable y con condiciones claras para ambas partes."
            />

            <div className="mt-14 grid gap-5 sm:grid-cols-3">
              {[
                { icon: Leaf, title: 'Del campo al mercado', text: 'Acercamos la producción agrícola a los compradores que la necesitan, en todo el país y en cada región productiva.' },
                { icon: ShieldCheck, title: 'Confianza y verificación', text: 'Un proceso de verificación documental que da respaldo a cada empresa y a cada operación dentro de la plataforma.' },
                { icon: ArrowUpRight, title: 'Sin intermediarios', text: 'Negociación directa entre productor y comprador, con condiciones claras, trazables y sin costos ocultos.' },
              ].map(({ icon: Icon, title, text }) => (
                <article key={title} className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 text-center backdrop-blur-sm">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-lime-400/15 text-lime-300">
                    <Icon className="h-6 w-6" strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-bold text-white">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-stone-300">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* ── SECCIÓN 5 · CTA FINAL ────────────────────────────── */}
      <ScrollReveal direction="up">
        <section className="relative overflow-hidden border-t border-white/5 py-20 sm:py-28">
          <div className="pointer-events-none absolute -left-20 top-0 h-80 w-80 rounded-full bg-lime-400/15 blur-3xl" />
          <div className="pointer-events-none absolute -right-12 bottom-0 h-80 w-80 rounded-full bg-amber-300/15 blur-3xl" />
          <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
            <h2 className="font-display text-3xl font-extrabold leading-tight tracking-[-0.02em] text-white sm:text-4xl lg:text-5xl">
              ¿Qué esperas para ser parte de CropFind?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-stone-300 sm:text-base">
              Crea tu cuenta, publica tu catálogo y empieza a negociar con empresas de todo el país. Del campo al mercado, sin intermediarios.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => openAuth('register')}
                className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-400 px-7 py-3.5 text-xs font-bold text-green-950 shadow-xl shadow-yellow-500/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-yellow-400/35 active:scale-[0.98] sm:text-sm"
              >
                <UserPlus className="h-4 w-4" strokeWidth={1.9} />
                <span>Crear cuenta gratis</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" strokeWidth={2} />
              </button>
              <button
                type="button"
                onClick={() => openAuth('login')}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/10 px-6 py-3.5 text-xs font-semibold text-white transition-all hover:border-white/30 hover:bg-white/20 active:scale-[0.98] sm:text-sm"
              >
                <LogIn className="h-4 w-4 text-stone-300" strokeWidth={1.75} />
                <span>Iniciar sesión</span>
              </button>
            </div>
          </div>
        </section>
      </ScrollReveal>

      <Footer />

      <HowItWorksModal open={howOpen} onClose={() => setHowOpen(false)} />
    </main>
  );
}

// Encabezado de sección centrado y reutilizable.
function SectionHeading({ title, text }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <h2 className="font-display text-3xl font-extrabold leading-tight tracking-[-0.02em] text-white sm:text-4xl">
        {title}
      </h2>
      <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-stone-300 sm:text-base">{text}</p>
    </div>
  );
}

// Botón principal tipo píldora, con ícono y flecha.
function PrimaryButton({ children, onClick, icon: Icon }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-400 px-7 py-3.5 text-xs font-bold text-green-950 shadow-xl shadow-yellow-500/20 transition-all duration-300 hover:scale-[1.02] hover:shadow-yellow-400/35 active:scale-[0.98] sm:text-sm"
    >
      {Icon && <Icon className="h-4 w-4" strokeWidth={1.9} />}
      <span>{children}</span>
      <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={2} />
    </button>
  );
}
