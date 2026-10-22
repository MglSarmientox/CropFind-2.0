import { useMemo } from 'react';
import { Clock3, ShieldCheck } from 'lucide-react';
import { products, weeklyDiscounts } from '../../data/mockData';
import { useInventory } from '../../context/InventoryContext';
import SafeImage from '../ui/SafeImage';

const DATE_FMT = { day: 'numeric', month: 'long' };

/** Suma días calendario sobre la fecha local, sin pasar por UTC: `toISOString`
 *  se corre un día en zonas como UTC-5 y corría el rango. */
function addDays(base, days) {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

function formatDate(date) {
  return date.toLocaleDateString('es-CO', DATE_FMT);
}

function deadlineLabel(daysLeft) {
  if (daysLeft <= 0) return 'Vence hoy';
  if (daysLeft === 1) return 'Vence mañana';
  return `Vence en ${daysLeft} días`;
}

const money = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

export default function WeeklyDiscounts({ onSelect }) {
  const { resolveProduct } = useInventory();
  const { items, range } = useMemo(() => {
    // El rango sale de los propios discounts: hoy hasta el mayor daysLeft.
    const longest = weeklyDiscounts.reduce((max, d) => Math.max(max, d.daysLeft), 0);
    const today = new Date();

    const joined = weeklyDiscounts
      .map((deal) => {
        const product = products.find((p) => p.id === deal.productId);
        if (!product) return null;
        const resolved = resolveProduct(product);
        return {
          ...deal,
          product: resolved,
          originalPrice: resolved.price,
          finalPrice: Math.round(resolved.price * (1 - deal.discountPercent / 100)),
          endsAt: addDays(today, deal.daysLeft),
        };
      })
      .filter(Boolean);

    return {
      items: joined,
      range: `${formatDate(today)} — ${formatDate(addDays(today, longest))}`,
    };
  }, [resolveProduct]);

  if (items.length === 0) return null;

  return (
    <section className="pb-20 pt-8" aria-labelledby="descuentos-semana-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id="descuentos-semana-title"
              className="font-display text-2xl font-bold tracking-[-0.02em] text-stone-900 sm:text-3xl"
            >
              Los descuentos de la semana
            </h2>
            <p className="mt-1.5 text-sm text-stone-500">
              Precios promotionales vigentes del <span className="font-semibold text-stone-700">{range}</span>.
            </p>
          </div>

          <span className="glass-soft inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-stone-600">
            <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
            {items.length} productos en descuento
          </span>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map(({ product, discountPercent, originalPrice, finalPrice, daysLeft, endsAt }) => {
            const body = (
              <>
                <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-stone-100 dark:bg-stone-800">
                  <SafeImage
                    src={product.image}
                    alt={product.name}
                    width={800}
                    height={600}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
                    fallback="Producto"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-black text-white shadow-md">
                    −{discountPercent}%
                  </span>
                  <span className="absolute bottom-3 left-3 rounded-full border border-white/20 bg-black/50 px-3 py-1 text-[10px] font-bold text-white backdrop-blur-md">
                    {deadlineLabel(daysLeft)}
                  </span>
                </div>

                <div className="flex flex-1 flex-col pt-3.5 pb-1 px-1.5">
                  <h3
                    className="text-sm font-bold leading-snug text-stone-800 dark:text-stone-100 group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors"
                    style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                  >
                    {product.name}
                  </h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
                    {product.companyVerified && (
                      <ShieldCheck className="h-3.5 w-3.5 flex-shrink-0 text-green-600 dark:text-green-400" aria-hidden="true" />
                    )}
                    <span className="truncate">{product.companyName}</span>
                  </p>

                  <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-4 border-t border-stone-100 dark:border-white/5">
                    <span
                      className="text-base sm:text-lg font-black text-stone-900 dark:text-white"
                      style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                    >
                      {money.format(finalPrice)}
                    </span>
                    <span className="text-xs text-stone-400 line-through">
                      {money.format(originalPrice)}
                    </span>
                    <span className="text-[11px] font-medium text-stone-500">/ {product.unit}</span>
                  </div>
                </div>
              </>
            );

            const className =
              'group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-stone-200/80 bg-white p-3.5 text-left shadow-sm transition-shadow duration-300 hover:border-green-300/60 hover:shadow-xl dark:border-white/10 dark:bg-stone-900 dark:hover:border-green-400/30';

            return onSelect ? (
              <button
                key={product.id}
                onClick={() => onSelect(product)}
                title={`Vence el ${formatDate(endsAt)}`}
                className={className}
              >
                {body}
              </button>
            ) : (
              <article key={product.id} className={className} title={`Vence el ${formatDate(endsAt)}`}>
                {body}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
