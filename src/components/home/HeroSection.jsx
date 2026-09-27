import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeftRight,
  ArrowRight,
  BadgeCheck,
  Boxes,
  Search,
  ShieldCheck,
  Tags,
  Truck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import GlobalSearch from '../search/GlobalSearch';
import { ShapeArtwork } from '../cojeev/ShapeArtwork';
import { SproutsBackground } from '../cojeev/SproutsBackground';

const suggestions = [
  'Cacao orgánico',
  'Café especial Huila',
  'Maracuyá exportación',
  'Empaques biodegradables',
];

/** Los cuadritos de valor que ocupan la columna derecha del hero. */
const valueProps = [
  {
    icon: ArrowLeftRight,
    title: 'Compra y vende',
    text: 'Publica lo que produces o encuentra lo que tu negocio necesita.',
  },
  {
    icon: Tags,
    title: 'Los mejores precios',
    text: 'Compara referencias del mercado y negocia con datos, no de palabra.',
  },
  {
    icon: Truck,
    title: 'Envíos a todo el país',
    text: 'Coordinamos la logística desde la finca hasta tu bodega.',
  },
  {
    icon: ShieldCheck,
    title: 'Empresas verificadas',
    text: 'Cada perfil pasa por revisión antes de aparecer en el directorio.',
  },
  {
    icon: Boxes,
    title: 'Catálogo al día',
    text: 'Precios, inventarios y disponibilidad siempre actualizados.',
  },
  {
    icon: BadgeCheck,
    title: 'Compra protegida',
    text: 'Acuerdos y trazabilidad documentados en cada orden.',
  },
];

const rise = {
  hidden: { opacity: 0, y: 22 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', stiffness: 120, damping: 20, mass: 0.9 },
  },
};

const drift = (dx, dy, tilt) => ({
  y: [0, dy, 0],
  x: [0, dx, 0],
  rotate: [0, tilt, 0],
});

export default function HeroSection() {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/empresas?search=${encodeURIComponent(query.trim())}`);
  };

  const goSuggestion = (s) => {
    setQuery(s);
    navigate(`/empresas?search=${encodeURIComponent(s)}`);
  };

  return (
    <section className="relative isolate overflow-hidden bg-earth-50">
      {/* Terreno: base crema, dos lavados de salvia y arcilla, y brotes al fondo. */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_18%_12%,rgba(155,163,152,0.22)_0%,transparent_58%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_84%_82%,rgba(198,157,108,0.20)_0%,transparent_56%)]" />
        <SproutsBackground
          spacing={38}
          opacity={0.5}
          color="rgba(70,81,74,0.16)"
          className="absolute inset-0"
        />
      </div>

      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-12 px-4 pt-28 pb-20 sm:px-6 lg:grid-cols-[1fr_auto] lg:gap-10 lg:px-8 lg:pt-36 lg:pb-24">
        {/* ─── Columna principal ─── */}
        <div className="max-w-2xl">
          <motion.p
            variants={rise}
            className="inline-flex items-center gap-2 rounded-full border border-agro-300 bg-white/70 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-agro-700"
          >
            Ecosistema B2B del agro colombiano
          </motion.p>

          <motion.h1
            variants={rise}
            className="mt-6 mb-6 font-display text-4xl font-extrabold leading-[1.06] tracking-[-0.025em] text-agro-950 sm:text-5xl lg:text-6xl"
          >
            La Plataforma Digital de la{' '}
            <span className="text-agro-600">Agroindustria</span>
          </motion.h1>

          <motion.p variants={rise} className="max-w-xl text-lg leading-relaxed text-agro-700">
            Descubre empresas, explora productos y establece relaciones comerciales
            en el ecosistema digital del agro colombiano.
          </motion.p>

          <motion.form variants={rise} onSubmit={handleSearch} className="relative mt-10">
            <div
              className={`relative flex items-center rounded-2xl border bg-white/70 backdrop-blur-xl transition-all duration-300 ${
                focused
                  ? 'border-agro-400/70 shadow-xl shadow-agro-900/10'
                  : 'border-agro-200/80 shadow-lg shadow-agro-900/5'
              }`}
            >
              <Search className="ml-4 h-5 w-5 flex-shrink-0 text-agro-500" aria-hidden="true" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                placeholder="Busca productos, empresas u oportunidades..."
                aria-label="Buscar productos, empresas u oportunidades"
                className="flex-1 bg-transparent px-3 py-4 text-sm text-agro-950 placeholder-agro-400 focus:outline-none"
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="mr-2 flex items-center gap-2 rounded-xl bg-agro-800 px-5 py-2.5 text-sm font-semibold text-agro-50 transition-colors duration-200 hover:bg-agro-700"
              >
                <span className="hidden sm:inline">Buscar</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </motion.button>
            </div>
          </motion.form>

          {query.trim() && (
            <div className="relative z-20 mt-3">
              <GlobalSearch query={query} onNavigate={() => setQuery('')} maxItems={4} compact />
            </div>
          )}

          <motion.div variants={rise} className="mt-6 flex flex-wrap items-center gap-2">
            <span className="text-[11px] uppercase tracking-[0.16em] text-agro-500">
              Sugerencias
            </span>
            {suggestions.map((s) => (
              <motion.button
                key={s}
                type="button"
                onClick={() => goSuggestion(s)}
                whileHover={{ y: -2 }}
                className="rounded-full border border-agro-200 bg-white/60 px-3 py-1.5 text-xs text-agro-700 transition-colors hover:border-agro-300 hover:bg-white"
              >
                {s}
              </motion.button>
            ))}
          </motion.div>

          {/* ─── Qué hacemos ─── */}
          <motion.section
            variants={rise}
            aria-labelledby="hero-que-hacemos"
            className="mt-12 rounded-3xl border border-agro-200/80 bg-white/70 p-6 backdrop-blur-sm sm:p-7"
          >
            <h2
              id="hero-que-hacemos"
              className="text-[11px] font-semibold uppercase tracking-[0.2em] text-agro-500"
            >
              Qué hacemos
            </h2>
            <p className="mt-3 font-display text-xl font-semibold leading-snug text-agro-900 sm:text-2xl">
              Te acompañamos en toda la compra, hasta que llega a tu negocio.
            </p>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-agro-700">
              Desde que el producto sale de la finca hasta que entra a tu bodega,
              coordinamos precio, logística y trazabilidad en un mismo lugar. Sin
              llamadas perdidas ni correos que se pierden.
            </p>
          </motion.section>
        </div>

        {/* ─── Cuadritos de valor ─── */}
        <motion.ul
          variants={rise}
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:w-[26rem] lg:self-center lg:grid-cols-2"
        >
          {valueProps.map(({ icon: Icon, title, text }) => (
            <motion.li
              key={title}
              whileHover={{ y: -3 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="group rounded-2xl border border-agro-200/80 bg-white/70 p-4 backdrop-blur-sm transition-colors duration-300 hover:border-agro-300 hover:bg-white"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-agro-100 text-agro-700 transition-colors duration-300 group-hover:bg-agro-800 group-hover:text-agro-50">
                <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <h3 className="mt-3 font-display text-[15px] font-semibold leading-snug text-agro-900">
                {title}
              </h3>
              <p className="mt-1 text-[13px] leading-relaxed text-agro-600">{text}</p>
            </motion.li>
          ))}
        </motion.ul>
      </div>

      {/* ─── Siluetas flotantes ─── */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -z-10 hidden lg:block"
        initial={{ y: 0, x: 0, rotate: 0 }}
        animate={drift(10, -16, 6)}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
        style={{ top: '18%', left: '4%' }}
      >
        <ShapeArtwork name="daisy-12" tone="yellow" className="h-24 w-24 opacity-70" />
      </motion.div>

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -z-10 hidden lg:block"
        initial={{ y: 0, x: 0, rotate: 0 }}
        animate={drift(-12, 14, -7)}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
        style={{ bottom: '14%', left: '36%' }}
      >
        <ShapeArtwork name="seed-wing" tone="olive" className="h-16 w-16 opacity-60" />
      </motion.div>

      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -z-10 hidden lg:block"
        initial={{ y: 0, x: 0, rotate: 0 }}
        animate={drift(14, 12, 5)}
        transition={{ duration: 17, repeat: Infinity, ease: 'easeInOut', delay: 2.2 }}
        style={{ top: '24%', right: '2%' }}
      >
        <ShapeArtwork name="clover-soft" tone="pink" className="h-28 w-28 opacity-60" />
      </motion.div>
    </section>
  );
}
