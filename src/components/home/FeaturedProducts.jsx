import { useState, useEffect } from 'react';
import { ArrowRight, ShieldCheck, Eye, Flame, Trophy, ChevronRight, Star, Building2, Package, Pencil } from 'lucide-react';
import { Cart } from 'reicon-react';
import { products, companies } from '../../data/mockData';
import { useNavigate } from 'react-router-dom';
import ProductDetailModal from '../ui/ProductDetailModal';
import { buildProductMonthlyRanking } from '../../utils/monthlyRanking';
import { getProductSellers, familyName } from '../../utils/productSellers';
import SafeImage from '../ui/SafeImage';
import { useCart } from '../../context/CartContext';

function ProductCard({ product, onSelect, onEdit, isFeatured = false }) {
  const { addToCart } = useCart();

  const availabilityColor = {
    'Disponible': 'text-green-600 bg-green-50',
    'Bajo Pedido': 'text-amber-600 bg-amber-50',
    'Temporada': 'text-blue-600 bg-blue-50',
    'Agotado': 'text-red-600 bg-red-50',
    'Próximamente': 'text-purple-600 bg-purple-50',
  };

  const isImage = (v) => typeof v === 'string' && (v.startsWith('data:image') || v.startsWith('http://') || v.startsWith('https://'));
  const mainImage = product.cover || product.photos?.[0] || product.image;
  const chips = product.certifications?.length ? product.certifications : (product.tags || []);
  const extraCerts = Math.max(0, (product.certifications?.length || 0) - 2);

  const formatPrice = (price) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(price);

  return (
    <div
      className={`bg-white rounded-2xl border border-stone-100 shadow-sm hover:shadow-xl hover:border-green-200 transition-all duration-300 overflow-hidden card-hover group h-full ${onSelect ? 'cursor-pointer' : ''}`}
      onClick={() => onSelect?.(product)}
    >
      {/* Image area */}
      <div
        className="h-36 relative overflow-hidden"
        style={isImage(mainImage) ? { backgroundColor: '#f4f1ea' } : { backgroundColor: product.imageBg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        {isImage(mainImage) ? (
          <SafeImage src={mainImage} alt={product.name} width={800} height={600} loading="lazy" decoding="async" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" fallback="Producto" />
        ) : (
          <span className="text-5xl group-hover:scale-110 transition-transform duration-300 drop-shadow-sm">{mainImage}</span>
        )}
        {/* Reconocimientos / etiquetas */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1 max-w-[70%]">
          {isFeatured && (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400 text-amber-900 text-[10px] font-bold shadow-sm">
              <Star className="w-2.5 h-2.5 fill-current" />
              Destacado
            </span>
          )}
          {chips.slice(0, 2).map((tag) => (
            <span key={tag} className="px-2 py-0.5 rounded-full bg-white/85 backdrop-blur-sm text-[10px] font-semibold text-amber-700 border border-amber-200/70">
              {tag}
            </span>
          ))}
          {extraCerts > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-stone-900/70 backdrop-blur-sm text-[10px] font-semibold text-white">
              +{extraCerts}
            </span>
          )}
        </div>
        {/* Availability */}
        <span className={`absolute top-3 right-3 px-2 py-0.5 rounded-full text-[10px] font-semibold ${availabilityColor[product.availability] || 'text-stone-500 bg-stone-50'}`}>
          {product.availability}
        </span>
      </div>

      {/* Content */}
      <div className="p-4">
        <span className="text-[10px] font-semibold text-green-600 uppercase tracking-wider">{product.category}</span>
<h3 className="font-semibold text-stone-800 text-sm leading-snug mt-0.5 mb-1 group-hover:text-green-700 transition-colors line-clamp-2">{product.name}</h3>
        <p className="text-[11px] text-stone-500 leading-relaxed line-clamp-1 mb-2">{product.description}</p>
        {/* Precio */}
        <div className="mb-3">
          <span className="text-lg font-bold text-stone-900" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            {formatPrice(product.price)}
          </span>
          <span className="text-stone-400 text-xs ml-1">/ {product.unit}</span>
        </div>
        {/* Empresa + Botones */}
        <div className="flex flex-col gap-2 border-t border-stone-100 pt-3">
          <div className="flex items-center justify-between text-[11px] text-stone-500">
            <span className="flex items-center gap-1 min-w-0">
              {product.companyVerified && <ShieldCheck className="w-3 h-3 text-green-500 flex-shrink-0" />}
              <span className="truncate">{product.companyName}</span>
            </span>
          </div>
          <div className="flex gap-2">
            {onEdit ? (
              <button
                onClick={(e) => { e.stopPropagation(); onEdit(product); }}
                className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-green-700 text-white text-[11px] font-semibold hover:bg-green-600 transition"
              >
                <Pencil className="w-3 h-3" /> Editar
              </button>
            ) : (
              <>
                {onSelect && (
                  <>
                    <button
                      onClick={(e) => { e.stopPropagation(); onSelect(product); }}
                      className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg bg-green-700 text-white text-[11px] font-semibold hover:bg-green-600 transition"
                    >
                      <Package className="w-3 h-3" /> Solicitar compra
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); addToCart(product); }}
                      className="w-9 flex items-center justify-center rounded-lg bg-green-50 text-green-700 border border-green-200 hover:bg-green-700 hover:text-white hover:border-green-700 transition"
                      title="Añadir al carrito"
                      aria-label={`Añadir ${product.name} al carrito`}
                    >
                      <Cart size={15} />
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export { ProductCard };

export default function FeaturedProducts() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);
  const [spotIndex, setSpotIndex] = useState(0);

  const formatPrice = (price) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(price);

  // ── Ranking mensual de productos ──
  // Todas las empresas compiten cada mes: pedidos + calificaciones de compradores + calidad.
  const ranked = buildProductMonthlyRanking(products, new Date(), companies);
  const top = ranked.slice(0, 3);
  const spot = top[spotIndex % top.length];
  const listRows = ranked.slice(0, 7);
  // Empresas (verificadas) que comercializan el producto del foco.
  const spotSellers = getProductSellers(spot.product).length;

  // El foco ("Producto Estrella") gira solo entre los 3 mejores.
  useEffect(() => {
    if (top.length < 2) return;
    const t = setInterval(() => setSpotIndex((i) => (i + 1) % top.length), 4500);
    return () => clearInterval(t);
  }, [top.length]);

  const rankBadge = (rank) =>
    rank === 1
      ? 'bg-gradient-to-br from-amber-400 to-yellow-500 text-stone-900'
      : rank === 2
        ? 'bg-gradient-to-br from-stone-300 to-stone-400 text-stone-700'
        : rank === 3
          ? 'bg-gradient-to-br from-amber-700 to-orange-800 text-amber-100'
          : 'bg-stone-900 text-amber-400';

  const monthLabel = new Date()
    .toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })
    .replace(/^\w/, (c) => c.toUpperCase());

  return (
    <section className="py-20 bg-gradient-to-b from-amber-50/40 via-stone-50 to-white relative overflow-hidden">
      {/* Decoración sutil de fondo */}
      <div className="absolute top-24 -left-24 w-72 h-72 rounded-full bg-green-100/50 blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -right-24 w-80 h-80 rounded-full bg-amber-100/60 blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-semibold mb-3">
              <Flame className="w-3.5 h-3.5" />
              Lo más pedido del mes · {monthLabel}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-800" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Productos Destacados
            </h2>
            <p className="text-stone-500 text-sm mt-1 max-w-xl">
              Todos los meses evaluamos cada producto según sus pedidos, las calificaciones de los compradores y su calidad certificada. Estos son los que se llevan el mes.
            </p>
          </div>
          <button
            onClick={() => navigate('/empresas')}
            className="flex items-center gap-2 text-green-700 font-semibold text-sm hover:text-green-600 transition-colors flex-shrink-0"
          >
            Ver todas las empresas
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Vitrina: Producto Estrella + ranking lateral */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* ── PRODUCTO ESTRELLA ── */}
          <div className="lg:col-span-7">
            <div
              key={`${spot.product.id}-${spotIndex}`}
              className="relative h-full rounded-3xl bg-gradient-to-br from-green-950 via-green-800 to-emerald-900 text-white overflow-hidden shadow-2xl shadow-green-900/20 animate-fade-in"
            >
              {/* Decoraciones */}
              <div className="absolute -top-12 -right-12 w-60 h-60 rounded-full bg-amber-400/10 blur-2xl" />
              <div className="absolute -bottom-20 -left-12 w-72 h-72 rounded-full bg-emerald-400/10 blur-3xl" />
              {/* Emoji producto (marca de agua) */}
              <div className="absolute -right-4 -bottom-10 text-[11rem] leading-none opacity-15 select-none pointer-events-none">
                {typeof spot.product.image === 'string' && (spot.product.image.startsWith('http://') || spot.product.image.startsWith('https://')) ? (
                  <img src={spot.product.image} alt={spot.product.name} width={160} height={160} loading="lazy" decoding="async" className="w-40 h-40 object-cover rounded-2xl opacity-70 shadow-lg" />
                ) : (
                  spot.product.image
                )}
              </div>

              <div className="relative p-7 sm:p-9 flex flex-col h-full">
                {/* Chips */}
                <div className="flex flex-wrap items-center gap-2 mb-5">
                  <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400 text-amber-950 text-[11px] font-bold shadow-lg shadow-amber-900/30">
                    <Trophy className="w-3 h-3" />
                    Nº {spot.rank} del mes
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[11px] font-semibold backdrop-blur-sm">
                    {spot.product.category}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-green-500/20 border border-green-400/30 text-green-200 text-[11px] font-semibold">
                    {spot.product.availability}
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-bold leading-tight max-w-xl" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  {spot.product.name}
                </h3>
                <p className="text-green-100/75 text-sm mt-3 leading-relaxed line-clamp-3 max-w-xl">
                  {spot.product.description}
                </p>

                {/* Precio */}
                <div className="mt-6">
                  <div className="text-3xl font-bold" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    {formatPrice(spot.product.price)}
                    <span className="text-green-300/70 text-sm font-normal ml-2">/ {spot.product.unit}</span>
                  </div>
                  <div className="text-green-300/70 text-xs mt-1">
                    Pedido mínimo {spot.product.minOrder}
                  </div>
                </div>

                {/* ¿Quién lo vende? + CTA */}
                <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-green-100/70 text-xs min-w-0">
                    <Building2 className="w-4 h-4 text-green-300 flex-shrink-0" />
                    <span className="truncate">
                      Comercializado por <b className="text-white">{spotSellers}</b>{' '}
                      {spotSellers === 1 ? 'empresa verificada' : 'empresas verificadas'}
                    </span>
                  </div>

                  <button
                    onClick={() => setSelected(spot.product)}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-green-900 text-sm font-bold hover:bg-green-100 hover:scale-105 active:scale-95 transition-all shadow-lg"
                  >
                    <Eye className="w-4 h-4" />
                    Ver quién lo vende
                  </button>
                </div>

                {/* Paginación del foco */}
                <div className="mt-6 flex items-center gap-2">
                  {top.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setSpotIndex(i)}
                      aria-label={`Mostrar producto ${i + 1}`}
                      className={`h-1.5 rounded-full transition-all ${i === spotIndex ? 'w-8 bg-amber-400' : 'w-3 bg-white/30 hover:bg-white/50'}`}
                    />
                  ))}
                  <span className="ml-auto text-[10px] text-green-300/60 uppercase tracking-widest">
                    {spotIndex + 1} / {top.length}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ── RANKING LATERAL: top pedidos del mes ── */}
          <div className="lg:col-span-5">
            <div className="flex flex-col h-full bg-white rounded-3xl border border-stone-100 shadow-xl shadow-stone-200/40 overflow-hidden">
              <div className="px-5 py-4 border-b border-stone-100 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-green-600 to-emerald-700 flex items-center justify-center shadow-md flex-shrink-0">
                  <Flame className="w-4.5 h-4.5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-800 text-sm" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    Top pedidos del mes
                  </h3>
                  <p className="text-[10px] text-stone-400">Los más pedidos según el ranking CropFind</p>
                </div>
              </div>

              <div className="flex-1 divide-y divide-stone-50">
                {listRows.map((row) => {
                  const p = row.product;
                  const isImage = typeof p.image === 'string' && (p.image.startsWith('data:image') || p.image.startsWith('http'));
                  return (
                    <button
                      key={p.id}
                      onClick={() => navigate(`/empresas?search=${encodeURIComponent(familyName(p.name))}&verified=1`)}
                      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-green-50/50 transition-colors text-left group/row"
                    >
                      <span className={`flex items-center justify-center w-7 h-7 rounded-full text-[11px] font-bold flex-shrink-0 shadow-sm ${rankBadge(row.rank)}`}>
                        {row.rank}
                      </span>
                      <span
                        className="w-11 h-11 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 overflow-hidden"
                        style={{ backgroundColor: p.imageBg }}
                      >
                        {isImage ? <img src={p.image} alt={p.name} width={44} height={44} loading="lazy" decoding="async" className="w-full h-full object-cover" /> : p.image}
                      </span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-xs font-semibold text-stone-800 truncate group-hover/row:text-green-700 transition-colors">
                          {p.name}
                        </span>
                        <span className="text-[10px] text-stone-400 capitalize">
                          {p.category} · {formatPrice(p.price)}/{p.unit}
                        </span>
                      </span>
                      <span className="text-right flex-shrink-0 text-green-700 text-[11px] font-bold whitespace-nowrap">
                        ≈ {row.monthlyOrders} ped/mes
                        <ChevronRight className="w-3.5 h-3.5 inline -ml-0.5 opacity-0 group-hover/row:opacity-100 group-hover/row:translate-x-0.5 transition-all" />
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => navigate('/empresas')}
                className="flex items-center justify-center gap-2 px-5 py-3 bg-stone-50/80 border-t border-stone-100 text-green-700 text-xs font-semibold hover:bg-green-50 hover:text-green-600 transition-colors"
              >
                Ver todas las empresas
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <ProductDetailModal product={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
