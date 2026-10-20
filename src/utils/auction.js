// ── Subastas de cosecha futura ─────────────────────────────
// Un lote de subasta guarda tiempos relativos (`opensInHours` / `closesInHours`)
// porque es una demo: los instantes reales se calculan una sola vez al montar la
// página y el estado se deriva de ahí en cada tic. Así la subasta "avanza"
// mientras se navega y el archivo nunca queda con fechas muertas.

export const LOT_STATUS_LABEL = {
  programada: 'Programada',
  en_vivo: 'En vivo',
  cerrada: 'Cerrada',
  adjudicada: 'Adjudicada',
};

/** Estilos por estado, compartidos entre la tarjeta y el detalle del lote. */
export const LOT_STATUS_STYLE = {
  en_vivo: { badge: 'bg-red-500 text-white', dot: 'bg-white' },
  programada: { badge: 'bg-amber-400 text-amber-950', dot: null },
  cerrada: { badge: 'bg-stone-700 text-white', dot: null },
  adjudicada: { badge: 'bg-emerald-600 text-white', dot: null },
};

export const LOT_CTA_LABEL = {
  en_vivo: 'Pujar ahora',
  programada: 'Ver términos',
  cerrada: 'Ver resultado',
  adjudicada: 'Ver adjudicación',
};

/** Instante real de apertura/cierre de un lote, contado desde el montaje. */
export function lotSchedule(lot, mountedAt) {
  return {
    startsAt: lot.opensInHours ? mountedAt + lot.opensInHours * 3600e3 : null,
    closesAt: lot.closesInHours ? mountedAt + lot.closesInHours * 3600e3 : null,
  };
}

/** Estado vigente: programada → en vivo → cerrada; `adjudicada` es estado final. */
export function lotStatus(lot, now) {
  if (lot.status === 'adjudicada') return 'adjudicada';
  if (lot.startsAt && now < lot.startsAt) return 'programada';
  if (lot.closesAt && now >= lot.closesAt) return 'cerrada';
  return 'en_vivo';
}

/** Siguiente hito temporal (apertura o cierre) para la cuenta regresiva. */
export function lotDeadline(lot, now) {
  const status = lotStatus(lot, now);
  if (status === 'programada') return lot.startsAt;
  if (status === 'en_vivo') return lot.closesAt;
  return null;
}

/** Cuenta regresiva corta: "3d 04h 12m" o "05:12:30". */
export function formatCountdown(ms) {
  if (!Number.isFinite(ms) || ms <= 0) return '00:00';
  const total = Math.floor(ms / 1000);
  const pad = (n) => String(n).padStart(2, '0');
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  if (days > 0) return `${days}d ${pad(hours)}h ${pad(minutes)}m`;
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

// `Intl.NumberFormat` es costoso de construir (resuelve datos CLDR completos).
// Los formatters se crean una sola vez a nivel de módulo: los componentes de
// subasta re-renderizan cada segundo y antes construían decenas de instancias
// por segundo.
const copFormatter = new Intl.NumberFormat('es-CO');
const copCompactFormatter = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 });

export const formatCop = (value) => copFormatter.format(value);

/**
 * Precio de lote compacto en millones: "$260 M" / "$16,5 M".
 * Los lotes de subasta se negocian por valor total (desde $1.000.000), así que
 * en tarjetas conviene abreviar; en el detalle se usa el valor completo.
 */
export function formatCopShort(value) {
  if (!Number.isFinite(value)) return '—';
  if (Math.abs(value) >= 1e6) {
    return `$${copCompactFormatter.format(value / 1e6)} M`;
  }
  return `$${formatCop(value)}`;
}

/**
 * Referencia por kilo a partir del valor total del lote. Devuelve null si el
 * lote no declara peso (`weightKg`), para no inventar una cifra.
 */
export function perKg(lot, total) {
  const value = total ?? lot.currentBid ?? lot.basePrice;
  if (!lot.weightKg || !value) return null;
  return Math.round(value / lot.weightKg);
}