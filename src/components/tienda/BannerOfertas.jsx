import { Flame, Tag, ChevronRight, Clock, Percent } from 'lucide-react';
import SafeImage from '../ui/SafeImage';

const formatPrice = (price) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(price);

const isImage = (v) => typeof v === 'string' && (v.startsWith('data:image') || v.startsWith('http://') || v.startsWith('https://'));

export default function BannerOfertas({ companyName, products, onProductClick }) {
  const discountProducts = products.filter((p) => p.discount && p.discount > 0).slice(0, 6);

  if (discountProducts.length === 0) return null;

  return (
    <section className="px-4 sm:px-6 lg:px-8 pb-8" aria-labelledby="ofertas-title">
      <div className="mx-auto max-w-7xl">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-green-900 via-green-800 to-emerald-900 shadow-2xl shadow-green-900/30">
          <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full bg-amber-400/10 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-60 h-60 rounded-full bg-emerald-400/10 blur-3xl" />

          <div className="relative p-6 sm:p-8 md:p-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-amber-950 text-[11px] font-bold shadow-lg">
                    <Flame className="w-3 h-3" />
                    Ofertas de temporada
                  </div>
                </div>
                <h2 id="ofertas-title" className="text-2xl sm:text-3xl font-bold text-white max-w-xl" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  Descuentos especiales en {companyName}
                </h2>
                <p className="text-green-100/75 text-sm mt-2 max-w-xl">
                  Aprovecha precios especiales por tiempo limitado en productos seleccionados.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {discountProducts.map((product) => (
                <article
                  key={product.id}
                  onClick={() => onProductClick?.(product)}
                  className="group relative bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20 overflow-hidden hover:border-amber-400/50 hover:bg-white/15 transition-all duration-300 cursor-pointer"
                  role="listitem"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onProductClick?.(product); } }}
                  aria-label={`${product.name}, ${product.discount}% descuento, ${formatPrice(product.price * (1 - product.discount / 100))}`}
                >
                  <div className="aspect-square relative overflow-hidden">
                    {isImage(product.cover || product.photos?.[0] || product.image) ? (
                      <SafeImage
                        src={product.cover || product.photos?.[0] || product.image}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        fallback="Oferta"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl" style={{ backgroundColor: product.imageBg || '#166534' }}>
                        {product.image || '🌱'}
                      </div>
                    )}

                    <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                      <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-600 text-white text-[10px] font-bold shadow-lg">
                        <Percent className="w-2.5 h-2.5" />
                        -{product.discount}%
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-amber-400/90 text-amber-950 text-[10px] font-semibold backdrop-blur-sm">
                        <Tag className="w-2.5 h-2.5" />
                        Oferta
                      </span>
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                      <div className="bg-white/95 backdrop-blur-sm rounded-xl px-3 py-2 text-green-900 font-bold text-sm">
                        {formatPrice(product.price * (1 - product.discount / 100))}
                        <span className="text-green-700/70 text-xs font-normal ml-1">/ {product.unit}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-green-100/70 text-[11px] font-medium flex items-center gap-1">
                          <Clock className="w-2.5 h-2.5" />
                          {product.discountDaysLeft ? `${product.discountDaysLeft} días` : 'Tiempo limitado'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4">
                    <h3 className="font-semibold text-white text-sm leading-snug group-hover:text-amber-300 transition-colors line-clamp-1">
                      {product.name}
                    </h3>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-green-200/70 text-[11px] line-through">
                        {formatPrice(product.price)}/{product.unit}
                      </span>
                      <button
                        onClick={(e) => { e.stopPropagation(); onProductClick?.(product); }}
                        className="p-2 rounded-xl bg-amber-400/20 text-amber-300 hover:bg-amber-400/30 hover:text-white transition-all opacity-0 group-hover:opacity-100"
                        aria-label={`Ver oferta de ${product.name}`}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}