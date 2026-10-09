import { Cart, X, Plus, Minus, Trash } from 'reicon-react';
import { toast } from 'sonner';
import { useCart } from '../../context/CartContext';
import { useNavigate } from 'react-router-dom';
import SafeImage from '../ui/SafeImage';

const formatPrice = (value) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value);

const isImage = (v) => typeof v === 'string' && (v.startsWith('data:image') || v.startsWith('http') || v.startsWith('https'));

export default function CartDrawer({ open, onClose }) {
  const navigate = useNavigate();
  const { items, count, subtotal, removeFromCart, setQty } = useCart();

  if (!open) return null;

  const handleCheckout = () => {
    toast.info('Modo demo', {
      description: 'La facturación se activará próximamente. Tu carrito es de prueba.',
      duration: 3500,
    });
  };

  const goToMarket = () => {
    onClose();
    navigate('/empresas');
  };

  return (
    <div className="fixed inset-0 z-[200]">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
      />
      <aside className="absolute top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl flex flex-col animate-slide-in-right">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-green-500 to-green-700 flex items-center justify-center shadow-md">
              <Cart size={18} color="#ffffff" weight="Filled" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-stone-800" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                Tu carrito
              </h2>
              <p className="text-[10px] text-stone-400">
                {count} {count === 1 ? 'producto' : 'productos'} · demo
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-stone-400 hover:bg-stone-100 hover:text-stone-600 transition-colors"
            aria-label="Cerrar carrito"
          >
            <X size={20} />
          </button>
        </div>

        {items.length === 0 ? (
          /* ── Vacío ── */
          <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-stone-50 flex items-center justify-center mb-4">
              <Cart size={28} className="text-stone-300" />
            </div>
            <h3 className="text-base font-bold text-stone-700">Tu carrito está vacío</h3>
            <p className="text-sm text-stone-400 mt-1 mb-6">
              Explora el Mercado y añade productos para armar tu pedido de prueba.
            </p>
            <button
              onClick={goToMarket}
              className="px-5 py-2.5 rounded-xl bg-green-700 hover:bg-green-600 text-white text-sm font-semibold transition-all active:scale-95"
            >
              Ir al Mercado
            </button>
          </div>
        ) : (
          <>
            {/* ── Items ── */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {items.map(({ product, qty }) => (
                <div key={product.id} className="flex gap-3 p-3 rounded-2xl border border-stone-100 bg-stone-50/50">
                  <div
                    className="w-14 h-14 rounded-xl overflow-hidden flex items-center justify-center flex-shrink-0"
                    style={isImage(product.cover || product.photos?.[0] || product.image) ? { backgroundColor: '#f4f1ea' } : { backgroundColor: product.imageBg }}
                  >
                    {isImage(product.cover || product.photos?.[0] || product.image) ? (
                      <SafeImage
                        src={product.cover || product.photos?.[0] || product.image}
                        alt={product.name}
                        width={56}
                        height={56}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                        fallback="Producto"
                      />
                    ) : (
                      <span className="text-2xl">{product.cover || product.photos?.[0] || product.image}</span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-stone-800 leading-snug line-clamp-2">{product.name}</p>
                        <p className="text-[10px] text-stone-400 mt-0.5 capitalize">{product.category}</p>
                      </div>
                      <button
                        onClick={() => removeFromCart(product.id)}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-red-500 hover:bg-red-50 transition-colors flex-shrink-0"
                        aria-label={`Eliminar ${product.name} del carrito`}
                        title="Eliminar del carrito"
                      >
                        <Trash size={15} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between mt-2.5">
                      <div className="flex items-center rounded-lg border border-stone-200 bg-white overflow-hidden">
                        <button
                          onClick={() => (qty === 1 ? removeFromCart(product.id) : setQty(product.id, qty - 1))}
                          className="w-7 h-7 flex items-center justify-center text-stone-500 hover:bg-stone-100 hover:text-green-700 transition-colors"
                          aria-label="Reducir cantidad"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-8 text-center text-xs font-bold text-stone-800">{qty}</span>
                        <button
                          onClick={() => setQty(product.id, qty + 1)}
                          className="w-7 h-7 flex items-center justify-center text-stone-500 hover:bg-stone-100 hover:text-green-700 transition-colors"
                          aria-label="Aumentar cantidad"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold text-stone-800">{formatPrice(product.price * qty)}</p>
                        <p className="text-[9px] text-stone-400">{formatPrice(product.price)} / {product.unit}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* ── Footer ── */}
            <div className="px-5 py-4 border-t border-stone-100 bg-white">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm text-stone-500">Subtotal</span>
                <span className="text-lg font-bold text-stone-900" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  {formatPrice(subtotal)}
                </span>
              </div>
              <button
                onClick={handleCheckout}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-green-700 hover:bg-green-600 text-white text-sm font-bold transition-all active:scale-95 shadow-lg shadow-green-900/10"
              >
                <Cart size={17} />
                Proceder al pago (demo)
              </button>
              <p className="text-[10px] text-stone-400 text-center mt-2.5">
                Carrito de demostración. La facturación llegará en una próxima versión.
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}