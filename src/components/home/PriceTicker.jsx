import { useState } from 'react';
import {
  Activity,
  Apple,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Bean,
  Candy,
  Citrus,
  Coffee,
  Grape,
  Leaf,
  Milk,
  Pause,
  Play,
  Sprout,
} from 'lucide-react';
import { priceTickers } from '../../data/mockData';

/* Importación explícita (no un mapa dinámico) para que el bundler pueda
   eliminar los iconos que no usa el tablero. */
const ICONS = {
  Apple,
  Bean,
  Candy,
  Citrus,
  Coffee,
  Grape,
  Leaf,
  Milk,
  Sprout,
};

/* El estado va primero porque es lo que la persona tiene que leer de un
   vistazo; el color solo acompaña. 'flat' usa la flecha hacia el lado. */
const TRENDS = {
  up: { Arrow: ArrowUp, chip: 'bg-green-50 text-green-700 border-green-200', label: 'subió' },
  down: { Arrow: ArrowDown, chip: 'bg-red-50 text-red-700 border-red-200', label: 'bajó' },
  flat: { Arrow: ArrowRight, chip: 'bg-stone-100 text-stone-500 border-stone-200', label: 'sin cambio' },
};

const SECONDS_PER_ITEM = 3.6;

function formatPercent(percent) {
  if (percent === 0) return '0.0%';
  return `${percent > 0 ? '+' : '−'}${Math.abs(percent).toFixed(1)}%`;
}

function TickerChip({ item }) {
  const Icon = ICONS[item.icon] ?? Activity;
  const { Arrow, chip, label } = TRENDS[item.direction] ?? TRENDS.flat;

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border py-1 pl-1.5 pr-2.5 ${chip}`}
    >
      <Icon className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
      <span className="text-xs font-semibold tracking-tight">{item.name}</span>
      <span className="inline-flex items-center gap-0.5 text-xs font-bold tabular-nums">
        <Arrow className="h-3 w-3 flex-shrink-0" aria-hidden="true" />
        {formatPercent(item.percent)}
      </span>
      <span className="sr-only">
        {label} {formatPercent(item.percent)}
      </span>
    </span>
  );
}

export default function PriceTicker() {
  const [paused, setPaused] = useState(false);

  return (
    <div
      className="ticker-root w-full border-y border-green-900/10 bg-green-50/85"
      aria-label="Tablero de precios del agro"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2 sm:px-6 lg:px-8">
        {/* Etiqueta fija: el tablero siempre se lee aunque la cinta se mueva */}
        <div className="flex flex-shrink-0 items-center gap-1.5 border-r border-agro-200/80 pr-3">
          <Activity className="h-3.5 w-3.5 text-agro-600" aria-hidden="true" />
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-agro-700">
            <span className="hidden sm:inline">Precios del&nbsp;</span>agro
          </span>
        </div>

        {/* Pausa: el contenido se mueve solo, así que necesita un freno */}
        <button
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Reanudar el tablero de precios' : 'Pausar el tablero de precios'}
          className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-agro-500 transition-colors hover:bg-agro-200/70 hover:text-agro-800"
        >
          {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
        </button>

        {/* Cinta: dos copias idénticas, la segunda solo existe para que el
            translateX(-50%) del keyframe pueda reiniciar sin costura. */}
        <div className="relative flex-1 overflow-hidden">
          <div
            className="ticker-track flex w-max items-center gap-2"
            data-paused={paused ? 'true' : 'false'}
            style={{ '--ticker-duration': `${priceTickers.length * SECONDS_PER_ITEM}s` }}
          >
            {[0, 1].map((copy) => (
              <div key={copy} className="flex items-center gap-2" aria-hidden={copy === 1}>
                {priceTickers.map((item) => (
                  <TickerChip key={`${copy}-${item.id}`} item={item} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
