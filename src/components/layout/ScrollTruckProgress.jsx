import { useCallback, useEffect, useRef, useState } from 'react';
import { Truck } from 'lucide-react';

// Barra de progreso de lectura anclada arriba. Un camión recorre la pista de
// izquierda a derecha según el scroll de la página. Además, el camión puede
// arrastrarse con el cursor: al soltarlo, la página salta a esa posición.
function readProgress() {
  if (typeof document === 'undefined') return 0;
  const doc = document.documentElement;
  const max = doc.scrollHeight - doc.clientHeight;
  return max > 0 ? Math.min(1, Math.max(0, doc.scrollTop / max)) : 0;
}

export default function ScrollTruckProgress() {
  const [progress, setProgress] = useState(readProgress);
  const [dragging, setDragging] = useState(false);
  const trackRef = useRef(null);
  const draggingRef = useRef(false);

  // Progreso = cuánto se ha scrolleado respecto al total de la página.
  const computeProgress = useCallback(() => setProgress(readProgress()), []);

  useEffect(() => {
    const onScroll = () => { if (!draggingRef.current) computeProgress(); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [computeProgress]);

  // Convierte una posición X del puntero a un progreso [0,1] sobre la pista.
  const progressFromClientX = useCallback((clientX) => {
    const el = trackRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  }, []);

  const scrollToProgress = useCallback((p) => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    window.scrollTo({ top: p * max, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!dragging) return;

    const onMove = (e) => {
      const x = e.touches ? e.touches[0].clientX : e.clientX;
      const p = progressFromClientX(x);
      setProgress(p);
      scrollToProgress(p);
    };
    const onUp = () => { draggingRef.current = false; setDragging(false); };

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
  }, [dragging, progressFromClientX, scrollToProgress]);

  const startDrag = (e) => {
    e.preventDefault();
    draggingRef.current = true;
    setDragging(true);
  };

  return (
    <div
      className="fixed left-0 right-0 top-0 z-[70] h-1.5 bg-black/25 backdrop-blur-sm"
      role="progressbar"
      aria-label="Progreso de lectura"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
    >
      {/* Relleno recorrido */}
      <div
        className="absolute inset-y-0 left-0 bg-gradient-to-r from-lime-400 via-yellow-300 to-amber-400"
        style={{ width: `${progress * 100}%` }}
      />

      {/* Pista interactiva (zona de clic/arrastre) */}
      <div ref={trackRef} className="absolute inset-0 cursor-pointer" onClick={(e) => scrollToProgress(progressFromClientX(e.clientX))} />

      {/* Camión: avanza con el scroll y puede arrastrarse con el cursor */}
      <button
        type="button"
        onMouseDown={startDrag}
        onTouchStart={startDrag}
        aria-label="Arrastra para navegar por la página"
        className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex h-8 w-8 items-center justify-center rounded-full border border-yellow-300/50 bg-green-950 text-yellow-300 shadow-lg shadow-black/40 transition-transform ${
          dragging ? 'cursor-grabbing scale-110' : 'cursor-grab hover:scale-110'
        }`}
        style={{ left: `calc(${progress * 100}% )` }}
      >
        <Truck className={`h-4 w-4 ${dragging ? '' : 'transition-transform'}`} strokeWidth={2} />
      </button>
    </div>
  );
}
