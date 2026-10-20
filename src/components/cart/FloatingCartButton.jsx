import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShoppingCart } from 'lucide-react';
import { useCart } from '../../context/CartContext';

// Formatter a nivel de módulo: no se re-crea `Intl.NumberFormat` por render.
const priceFormatter = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const formatPrice = (value) => priceFormatter.format(value);

const isImage = (v) => typeof v === 'string' && (v.startsWith('data:image') || v.startsWith('http') || v.startsWith('https'));

export default function FloatingCartButton() {
  const { items, count, subtotal, setOpen } = useCart();
  const [summary, setSummary] = useState(false);

  if (count === 0) return null;

  return (
    <>
      <AnimatePresence>
        {summary && (
          <>
            <motion.div
              key="cart-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSummary(false)}
              className="fixed inset-0 z-[118] bg-black/20"
            />
            <motion.div
              key="cart-summary"
              initial={{ opacity: 0, x: 48, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 48, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 340, damping: 28 }}
              className="fixed bottom-24 right-6 z-[121] w-72 overflow-hidden rounded-2xl border border-stone-200/80 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-stone-900/95"
            >
              <div className="flex items-center justify-between border-b border-stone-100/80 px-4 py-3 dark:border-white/10">
                <span className="text-sm font-bold text-stone-800 dark:text-stone-200">
                  Tu pedido · {count} {count === 1 ? 'producto' : 'productos'}
                </span>
                <button onClick={() => setSummary(false)} className="text-stone-400 transition hover:text-stone-600" aria-label="Cerrar resumen">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-52 space-y-2 overflow-y-auto px-3 py-3">
                {items.map(({ product, qty }) => (
                  <div key={product.id} className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg bg-stone-100" style={{ backgroundColor: product.imageBg }}>
                      {isImage(product.image) ? (
                        <img src={product.image} alt={product.name} className="h-full w-full object-cover" loading="lazy" />
                      ) : (
                        <span className="text-base">{product.image}</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-stone-700 dark:text-stone-300">{product.name}</p>
                      <p className="text-[10px] text-stone-400 dark:text-stone-500">
                        {qty} {product.unit} · {formatPrice(product.price)}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-stone-800 dark:text-stone-200">{formatPrice(product.price * qty)}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-stone-100/80 px-4 py-2.5 dark:border-white/10">
                <span className="text-xs font-semibold text-stone-500 dark:text-stone-400">Total</span>
                <span className="text-sm font-bold text-stone-900 dark:text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{formatPrice(subtotal)}</span>
              </div>

              <button
                onClick={() => { setSummary(false); setOpen(true); }}
                className="w-full bg-green-700 py-3 text-sm font-bold text-white transition hover:bg-green-600"
              >
                Ver carrito completo
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <motion.button
        key="cart-floating"
        initial={{ opacity: 0, y: 24, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.8 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        onClick={() => setSummary((v) => !v)}
        aria-label={`Ver resumen del carrito (${count} productos)`}
        aria-expanded={summary}
        className="fixed bottom-6 right-6 z-[121] flex items-center gap-2 rounded-full bg-green-700 px-4 py-3 text-white shadow-2xl shadow-green-900/40 transition-colors hover:bg-green-600 active:scale-95"
      >
        <span className="relative flex items-center">
          <ShoppingCart className="h-5 w-5" strokeWidth={1.75} />
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-300 text-green-950 text-[10px] font-bold flex items-center justify-center">
            {count}
          </span>
        </span>
        <span className="text-sm font-bold tabular-nums hidden sm:inline">
          {count} {count === 1 ? 'producto' : 'productos'}
        </span>
      </motion.button>
    </>
  );
}