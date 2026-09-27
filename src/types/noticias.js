// ── Contratos de la sección de Noticias Agroindustriales ──────────────
// Origen de datos: tabla `noticias_agricolas` en Supabase (PostgREST).
// El tipo vive aquí como typedef JSDoc para que el editor yoxlint-resueltos
// lo autocompleten sin necesidad de migrar el proyecto a TypeScript.

/**
 * @typedef {Object} NoticiaAgricola
 * @property {string} id              Identificador único de la noticia (clave de React y parámetro ?news=).
 * @property {string} category        Categoría visible en los filtros ("Mercados", "Innovación"...).
 * @property {string} title           Titular de la noticia.
 * @property {string} summary         Bajada o resumen corto.
 * @property {string} image           URL de la imagen de portada.
 * @property {string} publishedAt     Fecha de publicación en ISO 8601 ('' si la fila no la trae).
 * @property {string} date            Fecha ya formateada para pantalla ("Hace 2 horas", "Ayer"...).
 * @property {string} source          Medio o fuente de la noticia.
 * @property {string} url             Enlace externo al artículo original ('' si no existe).
 */

/** Tabla física en Supabase que alimenta el feed. */
export const NOTICIAS_TABLE = 'noticias_agricolas';

/** Categoría virtual que representa "sin filtro de categoría". */
export const DEFAULT_CATEGORY = 'Todas';
