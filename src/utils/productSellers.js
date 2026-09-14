// ── Vendedores de productos ────────────────────────────────
// Un producto puede ser comercializado por varias empresas (quien lo crea + otras
// que lo tienen en stock). Aquí se resuelven los "sellers" del ranking mensual.
import { companies } from '../data/mockData';

export const normalizeStr = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function getProductSellers(product, allCompanies = companies) {
  const ids = [product?.companyId, ...(product?.stockCompanies || [])];
  const seen = new Set();
  return ids
    .map((id) => allCompanies.find((c) => c.id === id))
    .filter((c) => c && c.verified)
    .filter((c) => {
      if (seen.has(c.id)) return false;
      seen.add(c.id);
      return true;
    })
    .sort((a, b) => (b.stats?.rating || 0) - (a.stats?.rating || 0));
}

// Catálogo completo de una empresa: lo que crea + lo que comercializa en stock.
export function getCompanyCatalog(company, allProducts) {
  return allProducts.filter(
    (p) => p.companyId === company.id || (p.stockCompanies || []).includes(company.id),
  );
}

export function productMatches(product, query) {
  const q = normalizeStr(query);
  if (!q || !product) return false;
  return [product.name, product.category, product.description, product.companyName].some(
    (v) => v && normalizeStr(v).includes(q),
  );
}

// Nombre "de familia" del producto para el filtro del Marketplace:
// quita los calificadores finales ("Tomate Chonto de Mesa Selección" → "Tomate Chonto de Mesa").
const QUALIFIERS = [
  'selección', 'seleccion', 'premium', 'orgánico', 'organico', 'fresco', 'fresca',
  'especial', 'microlote', 'exportación', 'exportacion', 'certificado', 'certificada',
];

export function familyName(productName) {
  const words = String(productName || '').trim().split(/\s+/).filter(Boolean);
  const last = normalizeStr(words[words.length - 1]);
  if (last && QUALIFIERS.includes(last)) words.pop();
  return words.join(' ');
}