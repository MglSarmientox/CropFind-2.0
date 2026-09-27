// ── Helpers puros para Noticias Agroindustriales ──────────────
// Funciones sin estado ni dependencias de red: convierten filas de
// `noticias_agricolas` al contrato NoticiaAgricola y formatean fechas.
import { DEFAULT_NEWS_IMAGE } from '../types/noticias';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const CATEGORY_FALLBACK = 'General';
const HTTP_URL = /^https?:\/\//i;

/** Devuelve el primer texto no vacío de los candidatos recibidos. */
function firstText(...values) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}

/** Genera un slug estable para noticias que llegan sin `id`. */
function slugify(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function toTimestamp(value) {
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isNaN(time) ? null : time;
}

/**
 * Garantiza una URL de imagen utilizable: si el valor no es un string con
 * protocolo http/https (null, vacío, ruta local o base64 sin prefijo) devuelve
 * la imagen de respaldo del agro.
 * @param {string | null | undefined} value
 * @returns {string} URL http/https.
 */
function normalizeImageUrl(value) {
  return typeof value === 'string' && HTTP_URL.test(value.trim()) ? value.trim() : DEFAULT_NEWS_IMAGE;
}

/**
 * Formatea una fecha en estilo relativo y en español, igualando el tono
 * editorial del feed ("Hace 2 horas", "Ayer", "Hace 3 días").
 * @param {string | Date | null | undefined} value
 * @returns {string} Cadena legible, o '' si la fecha no es válida.
 */
function formatRelativeDate(value) {
  const time = toTimestamp(value);
  if (time === null) return '';

  const date = new Date(time);
  const elapsed = Date.now() - time;
  const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOfDay(new Date()) - startOfDay(date)) / DAY);

  if (days <= 0) {
    if (elapsed < MINUTE) return 'Recién publicado';
    if (elapsed < HOUR) {
      const minutes = Math.floor(elapsed / MINUTE);
      return `Hace ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`;
    }
    const hours = Math.floor(elapsed / HOUR);
    return hours === 1 ? 'Hace 1 hora' : `Hace ${hours} horas`;
  }
  if (days === 1) return 'Ayer';
  if (days < 7) return `Hace ${days} días`;
  if (days < 30) {
    const weeks = Math.floor(days / 7);
    return `Hace ${weeks} ${weeks === 1 ? 'semana' : 'semanas'}`;
  }
  return date.toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * Normaliza una fila de `noticias_agricolas` al contrato NoticiaAgricola.
 * Tolera los dos esquemas de nombres habituales (snake_case de Postgres y
 * camelCase) para no acoplar el front al esquema exacto de la tabla.
 * @param {object} row Fila devuelta por Supabase.
 * @param {number} [index] Posición de la fila, usada como `id` de reserva.
 * @returns {import('../types/noticias').NoticiaAgricola | null} null si la fila no es una noticia.
 */
export function mapNoticiaRow(row, index = 0) {
  if (!row || typeof row !== 'object') return null;

  const title = firstText(row.titulo, row.title, row.headline, row.nombre);
  if (!title) return null;

  const publishedAtRaw = firstText(
    row.fecha_publicacion,
    row.published_at,
    row.fecha,
    row.created_at,
    row.date,
  );

  return {
    id: String(row.id ?? row.noticia_id ?? `${slugify(title) || 'noticia'}-${index}`),
    category: firstText(row.categoria, row.category, row.seccion) || CATEGORY_FALLBACK,
    title,
    summary: firstText(row.resumen, row.summary, row.bajada, row.extracto),
    image: normalizeImageUrl(firstText(row.imagen_url, row.image_url, row.imagen, row.image, row.foto)),
    publishedAt: toTimestamp(publishedAtRaw) === null ? '' : publishedAtRaw,
    date: formatRelativeDate(publishedAtRaw) || publishedAtRaw,
    source: firstText(row.fuente, row.source, row.medio),
    url: firstText(row.url, row.link, row.enlace),
  };
}

/**
 * Ordena de más reciente a más antigua. Las noticias sin fecha válida
 * quedan al final conservando el orden que devolvió la base de datos.
 * @param {import('../types/noticias').NoticiaAgricola[]} noticias
 */
export function sortNoticiasByDateDesc(noticias) {
  return [...noticias].sort((a, b) => {
    const timeA = toTimestamp(a.publishedAt);
    const timeB = toTimestamp(b.publishedAt);
    if (timeA === null && timeB === null) return 0;
    if (timeA === null) return 1;
    if (timeB === null) return -1;
    return timeB - timeA;
  });
}
