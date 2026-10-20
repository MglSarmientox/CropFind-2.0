import { useEffect, useRef, useState } from 'react';
import { useInViewport } from '../../hooks/useInViewport';

// Banda de números que cuentan hacia arriba cuando entra en pantalla. Es
// puramente decorativa y ligera: un solo rAF mientras dura la cuenta, sin
// listeners globales. Respeta prefers-reduced-motion mostrando el valor final.
function prefersReducedMotion() {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

function Counter({ value, suffix = '', decimals = 0, duration = 1400 }) {
  const [display, setDisplay] = useState(() => (prefersReducedMotion() ? value : 0));
  const [ref, inView] = useInViewport({ rootMargin: '0px', threshold: 0.4 });
  const started = useRef(false);

  useEffect(() => {
    if (prefersReducedMotion() || !inView || started.current) return;
    started.current = true;

    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(value * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {display.toFixed(decimals)}
      {suffix}
    </span>
  );
}

const STATS = [
  { value: 240, suffix: '+', label: 'Empresas publicando' },
  { value: 1800, suffix: '+', label: 'Productos en catálogo' },
  { value: 32, suffix: '', label: 'Departamentos cubiertos' },
  { value: 100, suffix: '%', label: 'Negociación directa' },
];

export default function GuestStatsBand() {
  return (
    <section className="relative border-y border-white/10 bg-black/20 py-14 backdrop-blur-sm sm:py-16">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
        {STATS.map((stat) => (
          <div key={stat.label} className="text-center">
            <p className="font-display text-3xl font-extrabold text-lime-300 sm:text-4xl lg:text-5xl">
              <Counter value={stat.value} suffix={stat.suffix} />
            </p>
            <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-stone-400 sm:text-sm">
              {stat.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
