import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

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
  autoplayMs = 3200,
  autoplay = true,
  autoplayDirection = 1,
}) {
  const [index, setIndex] = useState(() => 0);
  const [snap, setSnap] = useState(false);
  const [locked, setLocked] = useState(false);
  const pointerStart = useRef(null);
  const wheelDistance = useRef(0);
  const unlockTimer = useRef(null);

  const loopLength = total * COPIES;
  // Último índice que aún cabe completo en la pista.
  const maxIndex = Math.max(0, loopLength - perView);

  // Suelta el modo "salto" después de que el navegador pinte el nuevo índice,
  // para que el reapunte del bucle no se vea.
  const releaseSnap = useCallback(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setSnap(false));
    });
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
        // Al ir hacia la izquierda/atrás (elementos moviéndose hacia la derecha visualmente),
        // colocamos el índice en una copia segura hacia el centro sin snap visible
        setSnap(true);
        const wrapped = raw + total;
        setIndex(wrapped);
        releaseSnap();
        return;
      }

      if (raw > maxIndex) {
        setSnap(true);
        setIndex(raw - total);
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
  const stepRef = useRef(step);

  useEffect(() => {
    stepRef.current = step;
  }, [step]);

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
    if (!autoplay || total < 2) return;
    const id = setInterval(() => stepRef.current(autoplayDirection), autoplayMs);
    return () => clearInterval(id);
  }, [autoplay, autoplayDirection, autoplayMs, total]);

  const handlePointerDown = useCallback((e) => {
    pointerStart.current = e.clientX;
  }, []);

  const handlePointerCancel = useCallback(() => {
    pointerStart.current = null;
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

  const handleWheel = useCallback(
    (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;

      wheelDistance.current += e.deltaX;
      if (Math.abs(wheelDistance.current) < 45) return;

      const direction = wheelDistance.current > 0 ? -1 : 1;
      wheelDistance.current = 0;
      if (direction > 0) next();
      else prev();
    },
    [next, prev],
  );

  // trackProps memoizado: antes era un objeto nuevo con una flecha inline en
  // cada render, lo que anulaba cualquier memo() del componente que lo recibiera.
  const trackProps = useMemo(
    () => ({
      onPointerDown: handlePointerDown,
      onPointerUp: handlePointerUp,
      onPointerCancel: handlePointerCancel,
      onWheel: handleWheel,
    }),
    [handlePointerDown, handlePointerUp, handlePointerCancel, handleWheel],
  );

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
    trackProps,
  };
}
