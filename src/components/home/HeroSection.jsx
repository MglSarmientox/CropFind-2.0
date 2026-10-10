import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeftRight,
  ArrowRight,
  BadgeCheck,
  Boxes,
  Search,
  ShieldCheck,
  Sparkles,
  Tags,
  Truck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import GlobalSearch from '../search/GlobalSearch';

const suggestions = [
  'Cacao orgánico',
  'Café especial Huila',
  'Maracuyá exportación',
  'Empaques biodegradables',
];

const valueProps = [
  {
    icon: ArrowLeftRight,
    title: 'Compra y vende',
    text: 'Publica lo que produces o encuentra lo que tu negocio necesita sin intermediarios.',
    tile: 'bg-green-100 text-green-700',
  },
  {
    icon: Tags,
    title: 'Precios en tiempo real',
    text: 'Compara referencias del mercado nacional y negocia con cotizaciones transparentes.',
    tile: 'bg-yellow-100 text-yellow-700',
  },
  {
    icon: Truck,
    title: 'Logística nacional',
    text: 'Coordinación eficiente de transporte desde la finca hasta la bodega.',
    tile: 'bg-earth-100 text-earth-700',
  },
  {
    icon: ShieldCheck,
    title: 'Empresas verificadas',
    text: 'Directorio auditado de productores, asociaciones y agroindustrias del país.',
    tile: 'bg-emerald-100 text-emerald-700',
  },
  {
    icon: Boxes,
    title: 'Catálogos actualizados',
    text: 'Lotes disponibles, calidades, fichas técnicas e inventario al día.',
    tile: 'bg-lime-100 text-lime-700',
  },
  {
    icon: BadgeCheck,
    title: 'Trazabilidad y acuerdos',
    text: 'Garantía comercial y seguimiento formalizado en cada negociación B2B.',
    tile: 'bg-orange-100 text-orange-700',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

const riseVariants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 120,
      damping: 18,
    },
  },
};

export default function HeroSection() {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/empresas?search=${encodeURIComponent(query.trim())}`);
  };

  const goSuggestion = (s) => {
    setQuery(s);
    navigate(`/empresas?search=${encodeURIComponent(s)}`);
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-green-950 via-green-900 to-emerald-950 pt-28 pb-20 sm:pt-36 sm:pb-28">
      {/* Fondo verde tierra: texturas y luces cálidas */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {/* Surcos de tierra (líneas diagonales sutiles) */}
        <div className="absolute inset-0 bg-[repeating-linear-gradient(115deg,rgba(255,255,255,0.045)_0px,rgba(255,255,255,0.045)_1px,transparent_1px,transparent_26px)]" />
        {/* Malla de puntos orgánica */}
        <div className="absolute inset-0 bg-[radial-gradient(#bbf7d0_0.7px,transparent_0.7px)] [background-size:26px_26px] opacity-10" />

        {/* Sol dorado entrando por arriba a la derecha */}
        <div className="absolute -top-40 -right-24 h-[560px] w-[560px] rounded-full bg-yellow-400/25 blur-[140px]" />
        {/* Tierra fértil cálida abajo */}
        <div className="absolute -bottom-32 -left-24 h-[520px] w-[520px] rounded-full bg-earth-500/25 blur-[140px]" />
        {/* Verdor fresco */}
        <div className="absolute top-1/3 left-1/4 h-[420px] w-[420px] rounded-full bg-lime-400/15 blur-[130px]" />
        <div className="absolute bottom-0 right-1/4 h-[360px] w-[360px] rounded-full bg-emerald-400/20 blur-[120px]" />

        {/* Viñeta superior para asentar la mirada */}
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/30 to-transparent" />
        {/* Transición suave hacia la siguiente sección clara */}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-agro-50" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-8 items-center"
        >
          {/* Columna Principal (7 cols) */}
          <div className="lg:col-span-7 max-w-2xl">
            {/* Badge de estado */}
            <motion.div
              variants={riseVariants}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-green-50 shadow-sm backdrop-blur-md"
            >
              <Sparkles className="h-3.5 w-3.5 text-yellow-300 animate-pulse" />
              <span>Plataforma Digital de la <span className="text-yellow-300 font-bold">Agroindustria</span> Colombiana</span>
            </motion.div>

            {/* Título Principal */}
            <motion.h1
              variants={riseVariants}
              className="mt-6 font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08]"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Conectamos el campo con{' '}
              <span className="bg-gradient-to-r from-lime-300 via-yellow-200 to-amber-300 bg-clip-text text-transparent">
                grandes oportunidades B2B
              </span>
            </motion.h1>

            {/* Subtítulo */}
            <motion.p
              variants={riseVariants}
              className="mt-5 text-base sm:text-lg leading-relaxed text-green-100/80"
            >
              Descubre productores certificados, negocia lotes por volumen y asegura la logística
              directa para tu empresa en el mayor centro comercial digital del agro.
            </motion.p>

            {/* Barra de búsqueda interactiva */}
            <motion.form
              variants={riseVariants}
              onSubmit={handleSearch}
              className="relative mt-8"
            >
              <div
                className={`relative flex items-center rounded-2xl border bg-white transition-all duration-300 ${
                  focused
                    ? 'border-lime-300 shadow-[0_10px_50px_rgba(0,0,0,0.35)] ring-2 ring-lime-300/40'
                    : 'border-white/20 shadow-2xl shadow-black/30 hover:border-lime-300/60'
                }`}
              >
                <Search className="ml-4 h-5 w-5 flex-shrink-0 text-green-700" aria-hidden="true" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  placeholder="Busca productos, empresas u oportunidades del agro..."
                  aria-label="Buscar en CropFind"
                  className="flex-1 bg-transparent px-3.5 py-4 text-sm sm:text-base text-stone-800 placeholder-stone-400 focus:outline-none"
                />
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="mr-2 flex items-center gap-2 rounded-xl bg-gradient-to-r from-yellow-400 to-amber-400 px-5 py-3 text-sm font-bold text-green-950 shadow-lg shadow-black/20 transition-all hover:from-yellow-300 hover:to-amber-300"
                >
                  <span className="hidden sm:inline">Explorar</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </motion.button>
              </div>

              {query.trim() && (
                <div className="relative z-30 mt-2">
                  <GlobalSearch query={query} onNavigate={() => setQuery('')} maxItems={4} compact />
                </div>
              )}
            </motion.form>

            {/* Sugerencias Rápidas */}
            <motion.div variants={riseVariants} className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium uppercase tracking-wider text-green-200/60">
                Tendencias:
              </span>
              {suggestions.map((s) => (
                <motion.button
                  key={s}
                  type="button"
                  onClick={() => goSuggestion(s)}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-green-50 backdrop-blur-sm transition-colors hover:border-lime-300/50 hover:bg-lime-400/20 hover:text-white"
                >
                  {s}
                </motion.button>
              ))}
            </motion.div>
          </div>

          {/* Columna Derecha: Grid de 6 Tarjetas de Valor (5 cols) */}
          <motion.div
            variants={containerVariants}
            className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            {valueProps.map(({ icon: Icon, title, text, tile }) => (
              <motion.div
                key={title}
                variants={riseVariants}
                whileHover={{ y: -4, scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.07] p-4 shadow-lg shadow-black/10 backdrop-blur-md transition-all duration-300 hover:border-lime-300/40 hover:bg-white/[0.12]"
              >
                {/* Glow decorativo al hover */}
                <div className="absolute -right-8 -top-8 h-20 w-20 rounded-full bg-yellow-300/30 blur-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                <div className={`flex h-10 w-10 items-center justify-center rounded-xl border border-black/5 ${tile}`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-3 font-display text-sm font-bold text-white">
                  {title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-green-100/70">
                  {text}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
