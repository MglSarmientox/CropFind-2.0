import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Search, Sparkles, TrendingUp } from 'lucide-react';
import { categories } from '../../data/mockData';

// Búsquedas que hoy son tendencia en el mercado. Al hacer clic se lanza la
// búsqueda igual que si se hubiera escrito en el campo.
const POPULAR = [
  'Café especial',
  'Cacao fino de aroma',
  'Aguacate Hass',
  'Bioinsumos',
  'Maquinaria postcosecha',
];

export default function QuickDiscover() {
  const navigate = useNavigate();
  const [term, setTerm] = useState('');
  const sectors = categories.filter((category) => category.id !== 'all');

  // Único punto de salida: todo desemboca en /empresas respetando los parámetros
  // que ya entiende MarketplacePage (`search` y `sector`).
  const goToMarket = (value) => {
    const query = String(value ?? '').trim();
    navigate(query ? `/empresas?search=${encodeURIComponent(query)}` : '/empresas');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    goToMarket(term);
  };

  return (
    <section aria-labelledby="discover-title" className="relative overflow-hidden bg-white py-12 sm:py-16">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_100%_0%,rgba(134,206,150,0.14)_0%,transparent_55%)]" />

      <div className="relative mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Copy */}
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-green-800">
              <Sparkles className="h-3.5 w-3.5" />
              Explorador rápido
            </span>
            <h2
              id="discover-title"
              className="mt-3 font-display text-2xl font-bold tracking-[-0.02em] text-green-950 sm:text-3xl"
            >
              Encuentra lo que tu negocio necesita
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-stone-600">
              Busca por producto, sector o certificación y conecta directo con productores,
              distribuidores y proveedores de todo el país.
            </p>
          </div>

          {/* Buscador + accesos */}
          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row">
              <label className="relative flex-1">
                <span className="sr-only">Buscar en el mercado</span>
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400" />
                <input
                  type="search"
                  value={term}
                  onChange={(event) => setTerm(event.target.value)}
                  placeholder="Café, cacao, aguacate, insumos, maquinaria…"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 py-3.5 pl-12 pr-4 text-sm text-stone-800 placeholder-stone-400 outline-none transition focus:border-green-400 focus:bg-white focus:ring-2 focus:ring-green-400/20"
                />
              </label>
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex flex-shrink-0 items-center justify-center gap-2 rounded-xl bg-green-800 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-900/20 transition-colors hover:bg-green-700"
              >
                Buscar
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            </form>

            {/* Búsquedas populares */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-stone-400">
                <TrendingUp className="h-3.5 w-3.5" />
                Populares
              </span>
              {POPULAR.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => goToMarket(item)}
                  className="rounded-full border border-stone-200 bg-white px-3 py-1 text-xs font-medium text-stone-600 transition hover:border-green-300 hover:bg-green-50 hover:text-green-800"
                >
                  {item}
                </button>
              ))}
            </div>

            {/* Sectores */}
            <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {sectors.map((sector) => (
                <button
                  key={sector.id}
                  type="button"
                  onClick={() => goToMarket(sector.label)}
                  className="group flex items-center gap-2.5 rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-left transition hover:border-green-300 hover:bg-green-50"
                >
                  <span className="text-lg leading-none" aria-hidden="true">{sector.icon}</span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-bold text-stone-700 group-hover:text-green-800">
                      {sector.label}
                    </span>
                    <span className="block text-[10px] text-stone-400">{sector.count} ofertas</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}