/**
 * Ajustes de movimiento compartidos.
 *
 * Recortado a propósito respecto al modulo original de 000h: aqui solo viven
 * el modo global de animacion y el caracter de "flow", que son las dos piezas
 * que consultan `useMotionVisibility`, `useChoreography` y `AnimatedNumber`.
 * Se descarta el motor de morph (spinners, pills, import/export JSON) porque
 * ningun componente de este proyecto lo usa.
 */

export const MOTION_KEY = 'v-motion';
export const FLOW_KEY = 'v-flow-v1';

const FLOW_VARIANTS = [
  'glide',
  'stretch',
  'jelly',
  'comet',
  'drop',
  'rubber',
  'pebble',
  'ripple',
  'halo',
  'off',
];

const PRODUCT_CATEGORIES = ['buttons', 'icons', 'pills', 'cards', 'skeleton'];

export const FLOW_DEFAULTS = Object.freeze({
  variant: 'glide',
  hover: true,
  speed: 1,
  intensity: 1,
  hoverStrength: 1,
});

const DEFAULT_MOTION = {
  v: 3,
  mode: 'subtle',
  cats: {
    buttons: true,
    icons: true,
    pills: true,
    cards: false,
    skeleton: true,
    nav: false,
    inputs: false,
    controls: false,
    surfaces: false,
  },
};

function deepFreeze(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

const serverSnapshot = deepFreeze({
  motion: structuredClone(DEFAULT_MOTION),
  flow: { ...FLOW_DEFAULTS },
  authored: false,
});

let motion = structuredClone(DEFAULT_MOTION);
let flow = { ...FLOW_DEFAULTS };
let authored = false;
let loaded = false;
let snapshot = serverSnapshot;

const listeners = new Set();
let releaseEvents;

function storage() {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

function parse(key) {
  try {
    return JSON.parse(storage()?.getItem(key) || 'null');
  } catch {
    return null;
  }
}

function isRecord(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function normalizeFlow(value) {
  const v = isRecord(value) ? value : {};
  const number = (key, fallback, min) =>
    typeof v[key] === 'number' && Number.isFinite(v[key]) ? Math.max(min, v[key]) : fallback;
  return {
    variant:
      typeof v.variant === 'string' && FLOW_VARIANTS.includes(v.variant) ? v.variant : 'glide',
    hover: typeof v.hover === 'boolean' ? v.hover : true,
    speed: number('speed', 1, 0.25),
    intensity: number('intensity', 1, 0),
    hoverStrength: number('hoverStrength', 1, 0),
  };
}

export function getSettingsSnapshot() {
  loadMotionSettings();
  return snapshot;
}

export function getServerSettingsSnapshot() {
  return serverSnapshot;
}

export function getMotionSettings() {
  loadMotionSettings();
  return structuredClone(motion);
}

export function getFlowSettings() {
  loadMotionSettings();
  return { ...flow };
}

export function setFlowSettings(patch) {
  loadMotionSettings();
  flow = normalizeFlow({ ...flow, ...patch });
  publish();
  window.dispatchEvent(new CustomEvent('v-flow', { detail: getFlowSettings() }));
}

export function setMotionMode(mode) {
  loadMotionSettings();
  motion.mode = mode === 'off' ? 'off' : 'subtle';
  persist(MOTION_KEY, {
    v: 3,
    mode: motion.mode,
    cats: Object.fromEntries(PRODUCT_CATEGORIES.map((k) => [k, motion.cats[k]])),
  });
  publish();
  window.dispatchEvent(new CustomEvent('v-motion-change', { detail: getMotionSettings() }));
}

export function reloadMotionSettings() {
  loaded = false;
  loadMotionSettings();
}

export function loadMotionSettings() {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  motion = structuredClone(DEFAULT_MOTION);
  flow = { ...FLOW_DEFAULTS };
  authored = false;

  const rawMotion = parse(MOTION_KEY);
  if (isRecord(rawMotion)) {
    if (rawMotion.mode === 'off' || rawMotion.mode === 'subtle') motion.mode = rawMotion.mode;
    if (rawMotion.v === 3 && isRecord(rawMotion.cats)) {
      for (const key of PRODUCT_CATEGORIES) {
        if (typeof rawMotion.cats[key] === 'boolean') motion.cats[key] = rawMotion.cats[key];
      }
    }
  }

  flow = normalizeFlow(parse(FLOW_KEY));
  authored = isRecord(parse(FLOW_KEY));
  publish();
}

export function subscribeSettings(fn) {
  loadMotionSettings();
  listeners.add(fn);
  acquireEvents();
  return () => {
    listeners.delete(fn);
    if (!listeners.size) releaseEvents?.();
  };
}

function acquireEvents() {
  if (releaseEvents || typeof window === 'undefined') return;
  const onStorage = (event) => {
    if (event.key === null || [MOTION_KEY, FLOW_KEY].includes(event.key)) reloadMotionSettings();
  };
  const onEngine = () => reloadMotionSettings();
  window.addEventListener('storage', onStorage);
  window.addEventListener('v-motion-change', onEngine);
  window.addEventListener('v-flow', onEngine);
  releaseEvents = () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('v-motion-change', onEngine);
    window.removeEventListener('v-flow', onEngine);
    releaseEvents = undefined;
  };
}

function persist(key, value) {
  try {
    storage()?.setItem(key, JSON.stringify(value));
  } catch {
    /* Los controles siguen vivos si no hay almacenamiento. */
  }
}

/** Solo reconstruye el snapshot cuando algo cambio, para mantener la identidad estable. */
function publish() {
  const next = { motion, flow, authored };
  if (JSON.stringify(next) === JSON.stringify(snapshot)) return;
  snapshot = deepFreeze(structuredClone(next));
  listeners.forEach((fn) => fn());
}
