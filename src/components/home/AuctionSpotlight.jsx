import { useCallback } from 'react';
import { companies } from '../../data/mockData';

const DEMO_LOTS = [
  {
    id: 'demo-1',
    crop: 'Café Specialty',
    category: 'Café',
    volume: '450 kg',
    region: 'Antioquia',
    quality: '88 pts',
    status: 'disponible',
  },
  {
    id: 'demo-2',
    crop: 'Cacao Criollo',
    category: 'Cacao',
    volume: '200 kg',
    region: 'Santander',
    quality: '92 pts',
    status: 'disponible',
  },
];

export default function AuctionSpotlight() {
  const handleLotClick = useCallback((lotId) => {
    window.alert('Ver finca o lote: ' + lotId);
  }, []);

  return (
    <section
      className="py-12 sm:py-16 border-t border-green-900/10 bg-green-50/75"
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2
              className="bg-gradient-to-br from-green-950 via-green-900 to-green-700 bg-clip-text font-display text-[2rem] font-black leading-[1.05] tracking-[-0.02em] text-transparent sm:text-3xl lg:text-4xl"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Producción Disponible
            </h2>
            <span className="mt-2 block h-1 w-10 rounded-full bg-amber-500 sm:w-12" />
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone-600 sm:text-base">
              Fincas con café, cacao y otros cultivos listos para contacto directo.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-stone-500">
              {companies.length} fincas disponibles
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {DEMO_LOTS.map((lot) => (
            <article
              key={lot.id}
              className="group rounded-xl border border-stone-200/80 bg-white/80 p-4 sm:p-5 shadow-sm transition-all hover:border-agro-500/40 hover:bg-white dark:border-white/10 dark:hover:border-agro-500/40 dark:bg-stone-900/80"
            >
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg bg-amber-100">
                  <span
                    className="flex h-full items-center justify-center text-lg"
                    aria-hidden="true"
                  >
                    🌱
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-sm text-stone-800 dark:text-stone-100">{lot.crop}</h4>
                  <p className="mt-1 text-xs text-stone-400 dark:text-stone-300">{lot.category}</p>
                  <p className="mt-1 text-[10px] leading-snug text-stone-500 dark:text-stone-400">
                    {lot.volume} · {lot.region}
                  </p>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-stone-100/50">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-green-700 dark:text-green-400">{lot.quality}</span>
                  <button
                    onClick={() => handleLotClick(lot.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-agro-200 bg-agro-50 px-2 py-1.5 text-xs font-bold text-agro-800 transition-colors hover:bg-agro-100"
                    aria-label="Ver finca detalle"
                  >
                    Ver →
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}