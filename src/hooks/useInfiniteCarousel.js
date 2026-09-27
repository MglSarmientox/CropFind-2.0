import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

/** Copias consecutivas de la lista. El índice físico avanza libre durante muchos
 * pasos, sin saltos ni reinicios; solo al llegar al final de la pista reapunta al
 * equivalente de la copia central, que es visualmente idéntico pixel a pixel. */
export const COPIES = 3;

/**
 * Bucle infinito para pistas horizontales.
 *
 * Es el mismo motor que usa el carrusel de sectores: `total` es el largo de la
 * lista original y el componente solo dibuja `loop`. Devuelve el índice físico
 * (el que va en el `x` de Motion) y el índice lógico (el que ve el contador), que
 * no son lo mismo.
 */
export function useInfiniteCarousel({
  total,
  perView,
  lockMs = 520,
  autoplayMs = 4000,
  autoplay = true,
}) {
  const [index, setIndex] = useState(0);
  const [snap, setSnap] = useState(false);
  const [locked, setLocked] = useState(false);
  const [paused, setPaused] = useState(false);
  const pointerStart = useRef(null);
  const unlockTimer = useRef(null);
  const reduceMotion = useReducedMotion();

  const loopLength = total * COPIES;
  // Último índice que aún cabe completo en la pista.
  const maxIndex = Math.max(0, loopLength - perView);

  // Suelta el modo "salto" después de que el navegador pinte el nuevo índice,
  // para que el reapunte del bucle no se vea.
  const releaseSnap = useCallback(() => {
    requestAnimationFrame(() => requestAnimationFrame(() => setSnap(false)));
  }, []);

  // Bloquea la entrada mientras la pista se desliza: sin esto, un clic en pleno
  // vuelo saltaría a un destino equivocado y se vería un tirón. El bloqueo se
  // toma desde el gesto que lo origina y se suelta con un temporizador.
  const lock = useCallback(() => {
    setLocked(true);
    clearTimeout(unlockTimer.current);
    unlockTimer.current = setTimeout(() => setLocked(false), lockMs);
  }, [lockMs]);

  useEffect(() => () => clearTimeout(unlockTimer.current), []);

  const step = useCallback(
    (delta) => {
      if (locked) return;
      lock();
      const raw = index + delta;

      if (raw < 0) {
        // El equivalente visual del índice -1 es total - 1 (mismos elementos, misma
        // posición en pantalla), así que se salta sin transición.
        setSnap(true);
        setIndex(total - 1);
        releaseSnap();
        return;
      }

      if (raw > maxIndex) {
        // El equivalente visual de `maxIndex + 1` es `maxIndex + 1 - total`: una
        // fila menos de lo que aparenta, porque la ventana buscada ya es la
        // siguiente. Ojo: apuntar a `maxIndex - total` mostraría la MISMA ventana
        // que ya estaba en pantalla, y la pista se congelaría un paso.
        setSnap(true);
        setIndex(maxIndex + 1 - total);
        releaseSnap();
        return;
      }

      setSnap(false);
      setIndex(raw);
    },
    [index, lock, locked, maxIndex, releaseSnap, total],
  );

  const next = useCallback(() => step(1), [step]);
  const prev = useCallback(() => step(-1), [step]);

  // Posición lógica dentro del ciclo (0..total-1), la que ven el contador, la
  // barra de progreso y los dots.
  const logical = total ? ((index % total) + total) % total : 0;

  // Salta a un elemento concreto. Si hay que dar la vuelta, reapunta al
  // equivalente de la copia central en un solo salto instantáneo.
  //
  // Cuando el destino queda a la derecha del final de la pista, avanzar por
  // encima de `maxIndex` dejaría celdas vacías al final del track. En ese caso se
  // va por el camino corto en sentido contrario, que muestra la misma ventana
  // destino y sí cabe: siempre hay holgura para una de las dos direcciones,
  // porque la pista abarca `total` copias a cada lado de la posición actual.
  const goTo = useCallback(
    (target) => {
      if (locked || !total) return;
      const goal = (((target % total) + total) % total);
      if (goal === logical) return;
      const distance = (goal - logical + total) % total;
      const forward = index + distance;
      lock();
      setSnap(false);
      setIndex(forward <= maxIndex ? forward : index - (total - distance));
    },
    [index, lock, locked, logical, maxIndex, total],
  );

  useEffect(() => {
    if (!autoplay || paused || reduceMotion || total < 2) return;
    const id = setInterval(next, autoplayMs);
    return () => clearInterval(id);
  }, [autoplay, autoplayMs, next, paused, reduceMotion, total]);

  const handlePointerDown = useCallback((e) => {
    pointerStart.current = e.clientX;
  }, []);

  const handlePointerUp = useCallback(
    (e) => {
      if (pointerStart.current === null) return;
      const diff = pointerStart.current - e.clientX;
      pointerStart.current = null;
      if (Math.abs(diff) <= 45) return;
      if (diff > 0) next();
      else prev();
    },
    [next, prev],
  );

  const pause = useCallback(() => setPaused(true), []);
  const resume = useCallback(() => setPaused(false), []);

  return {
    index,
    snap,
    logical,
    locked,
    /** Ancho de cada slot en porcentaje; se multiplica por el índice para el `x`. */
    width: 100 / perView,
    next,
    prev,
    goTo,
    trackProps: {
      onPointerDown: handlePointerDown,
      onPointerUp: handlePointerUp,
    },
    sectionProps: {
      onMouseEnter: pause,
      onMouseLeave: resume,
      onFocusCapture: pause,
      onBlurCapture: resume,
    },
  };
}
