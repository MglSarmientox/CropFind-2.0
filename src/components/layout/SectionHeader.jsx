import { Search, X } from 'lucide-react';
import Logo from '../ui/Logo';

/**
 * Barra compacta de sección: logo + título, un mensaje corto, y una fila con
 * buscador + acciones. La usan secciones de contenido simple (p. ej. Noticias);
 * Mercado y Oportunidades usan el hero completo de PageHero.
 */
export default function SectionHeader({
  title,
  accent,
  message,
  search,
  actions,
  right,
}) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-green-950 via-green-900 to-emerald-950 pt-[calc(var(--header-h)_+_1.75rem)] pb-6">
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute -top-28 -left-20 h-72 w-72 rounded-full bg-green-500/20 blur-3xl" />
        <div className="absolute -bottom-28 right-0 h-72 w-72 rounded-full bg-yellow-400/10 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.06] bg-[radial-gradient(circle,rgba(255,255,255,0.7)_1px,transparent_1px)] [background-size:26px_26px]" />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-black/10" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Fila 1: identidad + acciones de la derecha */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Logo className="h-10 w-10 rounded-xl shadow-lg flex-shrink-0" />
            <h1
              className="font-display text-lg sm:text-2xl font-extrabold tracking-tight text-white truncate"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              {title} {accent && <span className="text-green-300">{accent}</span>}
            </h1>
          </div>
          {right && <div className="flex items-center gap-2 flex-shrink-0">{right}</div>}
        </div>

        {/* Mensaje corto */}
        {message && (
          <p className="mt-2 max-w-2xl text-xs sm:text-sm leading-relaxed text-green-100/70">
            {message}
          </p>
        )}

        {/* Fila 2: buscador + acciones */}
        {(search || actions) && (
          <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center">
            {search && (
              <div className="relative flex-1 min-w-0">
                <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-green-300" />
                <input
                  type="text"
                  value={search.value}
                  onChange={(e) => search.onChange(e.target.value)}
                  placeholder={search.placeholder}
                  className="w-full rounded-xl border border-white/15 bg-white/10 py-3 pl-11 pr-10 text-sm text-white placeholder-green-200/50 outline-none backdrop-blur-md transition-all hover:bg-white/15 focus:border-green-400 focus:ring-2 focus:ring-green-400/25"
                />
                {search.value && (
                  <button
                    onClick={search.onClear}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-green-300 transition-colors hover:text-white"
                    aria-label="Limpiar búsqueda"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
        )}
      </div>
    </section>
  );
}
