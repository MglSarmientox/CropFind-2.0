import { ShieldCheck, ShoppingCart, Check, Heart } from 'lucide-react';
import { memo, useState } from 'react';
import SafeImage from '../ui/SafeImage';
import { useCart } from '../../context/CartContext';
import { useTimeout } from '../../hooks/useTimeout';

const money = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

const isImage = (v) =>
  typeof v === 'string' &&
  (v.startsWith('data:image') || v.startsWith('http://') || v.startsWith('https://'));

const AVAILABILITY_CONFIG = {
  Disponible: { dot: 'bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-400', bg: 'bg-emerald-500/10' },
  'Bajo Pedido': { dot: 'bg-amber-600', text: 'text-amber-800 dark:text-amber-400', bg: 'bg-amber-500/10' },
  Temporada: { dot: 'bg-amber-700', text: 'text-[#6D4C41] dark:text-amber-300', bg: 'bg-[#6D4C41]/10' },
  Agotado: { dot: 'bg-rose-500', text: 'text-rose-700 dark:text-rose-400', bg: 'bg-rose-500/10' },
  'Sin stock': { dot: 'bg-rose-500', text: 'text-rose-700 dark:text-rose-400', bg: 'bg-rose-500/10' },
  'Próximamente': { dot: 'bg-stone-500', text: 'text-stone-700 dark:text-stone-400', bg: 'bg-stone-500/10' },
};

// `memo`: el catálogo es estático y `onSelect` es estable, así que los renders
// del padre (keystrokes de búsqueda, etc.) no re-renderizan cada tarjeta.
export default memo(function MarketProductCard({ product, onSelect, isFeatured = false }) {
  const { addToCart } = useCart();
  const schedule = useTimeout();
  const [added, setAdded] = useState(false);
  const [favorite, setFavorite] = useState(false);
  const mainImage = product.cover || product.photos?.[0] || product.image;
  const hasImage = isImage(mainImage);
  const isOutOfStock =
    product.availability === 'Agotado' || product.inventoryStatus === 'out';
  const availabilityLabel = isOutOfStock
    ? product.availability === 'Agotado'
      ? 'Agotado'
      : 'Sin stock'
    : product.availability;
  const avail = AVAILABILITY_CONFIG[availabilityLabel] || AVAILABILITY_CONFIG.Disponible;

  const handleAdd = (e) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product);
    setAdded(true);
    schedule(() => setAdded(false), 1200);
  };

  const handleFavorite = (e) => {
    e.stopPropagation();
    setFavorite((prev) => !prev);
  };

  return (
    <article
      onClick={() => onSelect?.(product)}
      className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-[1.75rem] border border-stone-200/80 bg-white p-3 sm:p-3.5 shadow-sm transition-shadow duration-300 hover:border-[#8D6E63]/40 hover:shadow-xl hover:shadow-[#3E2723]/5 dark:border-white/10 dark:bg-stone-900 dark:hover:border-agro-500/40"
    >
      {/* Contenedor de Imagen con fondo arena cálido y bordes redondeados (Estilo Referencia) */}
      <div
        className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#F6F4EF] dark:bg-stone-800/90"
        style={hasImage ? undefined : { backgroundColor: product.imageBg }}
      >
        {hasImage ? (
          <SafeImage
            src={mainImage}
            alt={product.name}
            width={800}
            height={600}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
            fallback="Producto"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-5xl transition-transform duration-500 group-hover:scale-110">
            {mainImage}
          </span>
        )}

        {/* Botón flotante superior derecho: Favoritos (Corazón) */}
        <button
          type="button"
          onClick={handleFavorite}
          aria-label={favorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
          className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-md backdrop-blur-md transition-all active:scale-90 hover:scale-105 dark:bg-stone-900/90 ${
            favorite ? 'text-rose-500' : 'text-stone-400 hover:text-stone-700 dark:hover:text-stone-200'
          }`}
        >
          <Heart className={`h-4 w-4 ${favorite ? 'fill-rose-500' : ''}`} strokeWidth={1.75} />
        </button>

        {/* Indicador Destacado o Píldora de Categoría en Cristal */}
        {isFeatured ? (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-amber-400/90 px-2.5 py-0.5 text-[9px] font-bold text-amber-950 shadow-sm backdrop-blur-md">
            Destacado
          </span>
        ) : (
          <span className="absolute left-2.5 top-2.5 rounded-full border border-white/20 bg-black/40 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
            {product.category}
          </span>
        )}

        {/* Botón flotante inferior derecho: Carrito de Compras (En lugar del +) */}
        <button
          type="button"
          onClick={handleAdd}
          disabled={isOutOfStock}
          className={`absolute bottom-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-full shadow-lg backdrop-blur-md transition-all active:scale-95 ${
            isOutOfStock
              ? 'cursor-not-allowed border border-stone-200/60 bg-stone-200 text-stone-400 dark:border-white/10 dark:bg-stone-800 dark:text-stone-600'
              : added
                ? 'bg-agro-700 text-white scale-110 shadow-agro-900/30'
                : 'border border-stone-200/60 bg-white/95 text-stone-700 hover:bg-agro-700 hover:text-white hover:border-agro-700 hover:scale-105 dark:bg-stone-900/95 dark:text-stone-200 dark:hover:bg-agro-600'
          }`}
          aria-label={isOutOfStock ? `${product.name} está agotado` : `Añadir ${product.name} al carrito`}
          title={isOutOfStock ? 'Producto agotado' : 'Añadir al carrito'}
        >
          {added ? (
            <Check className="h-4 w-4 text-white stroke-[2.5]" />
          ) : (
            <ShoppingCart className="h-4 w-4 transition-transform group-hover:scale-110" strokeWidth={1.75} />
          )}
        </button>
      </div>

      {/* Contenido Editorial con Tipografía Limpia & Toque Marrón/Tierra */}
      <div className="flex flex-1 flex-col pt-3 pb-1 px-1">
        {/* Categoría / Subtítulo en marrón cálido */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#795548] dark:text-[#BCAAA4]">
            {product.category}
          </span>
          <span className={`inline-flex items-center gap-1 text-[10px] font-semibold ${avail.text}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${avail.dot}`} />
            {availabilityLabel}
          </span>
        </div>

        {/* Nombre del Producto */}
        <h3
          className="mt-1 line-clamp-1 text-sm sm:text-base font-bold text-stone-900 transition-colors group-hover:text-agro-700 dark:text-stone-100 dark:group-hover:text-agro-400"
          style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          {product.name}
        </h3>

        {/* Proveedor y Verificación */}
        <div className="mt-1 flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
          {product.companyVerified && (
            <ShieldCheck className="h-3.5 w-3.5 flex-shrink-0 text-agro-600 dark:text-agro-400" aria-hidden="true" />
          )}
          <span className="truncate">{product.companyName}</span>
        </div>

        {/* Precio y Unidad */}
        <div className="mt-auto flex items-baseline justify-between pt-3 border-t border-stone-100 dark:border-white/5">
          <div className="flex items-baseline gap-1">
            <span
              className="text-base sm:text-lg font-black text-stone-900 dark:text-white tracking-tight"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              {money.format(product.price)}
            </span>
            <span className="text-[11px] font-medium text-stone-400">/ {product.unit}</span>
          </div>

          <span className="text-[11px] font-semibold text-[#8D6E63] dark:text-[#A1887F]">
            {product.presentation || 'Mayorista'}
          </span>
        </div>
      </div>
    </article>
  );
});