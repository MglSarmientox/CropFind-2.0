import { useSyncExternalStore } from 'react';

let query;
const listeners = new Set();

const changed = () => listeners.forEach((listener) => listener());

function media() {
  return (query ??= window.matchMedia('(prefers-reduced-motion: reduce)'));
}

function subscribe(listener) {
  const q = media();
  if (!listeners.size) q.addEventListener('change', changed);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) {
      q.removeEventListener('change', changed);
      query = undefined;
    }
  };
}

function snapshot() {
  return typeof window === 'undefined' ? false : media().matches;
}

const serverSnapshot = () => false;

/** Preferencia dinamica de accesibilidad, compartida por los componentes con animacion opcional. */
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}
