import { useMemo } from 'react';
import { ArrowRight, Clock3, Tag, ShieldCheck } from 'lucide-react';
import { products, weeklyDiscounts } from '../../data/mockData';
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
  const { items, range } = useMemo(() => {
    // El rango sale de los propios discounts: hoy hasta el mayor daysLeft.
    const longest = weeklyDiscounts.reduce((max, d) => Math.max(max, d.daysLeft), 0);
    const today = new Date();

    const joined = weeklyDiscounts
      .map((deal) => {
        const product = products.find((p) => p.id === deal.productId);
        if (!product) return null;
        return {
          ...deal,
          product,
          originalPrice: product.price,
          finalPrice: Math.round(product.price * (1 - deal.discountPercent / 100)),
          endsAt: addDays(today, deal.daysLeft),
        };
      })
      .filter(Boolean);

    return {
      items: joined,
      range: `${formatDate(today)} — ${formatDate(addDays(today, longest))}`,
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="pb-16 pt-4" aria-labelledby="descuentos-semana-title">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-red-700">
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              Oferta de la semana
            </span>
            <h2
              id="descuentos-semana-title"
              className="text-2xl font-bold tracking-[-0.02em] text-stone-900 sm:text-3xl"
            >
              Los descuentos de la semana
            </h2>
            <p className="mt-1.5 text-sm text-stone-500">
              Precios promotionales vigentes del <span className="font-semibold text-stone-700">{range}</span>.
            </p>
          </div>

          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-600">
            <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
            {items.length} productos en descuento
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map(({ product, discountPercent, originalPrice, finalPrice, daysLeft, endsAt }) => {
            const body = (
              <>
                <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
                  <SafeImage
                    src={product.image}
                    alt={product.name}
                    width={800}
                    height={600}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    fallback="Producto"
                  />
                  <span className="absolute left-2.5 top-2.5 rounded-lg bg-red-600 px-2 py-0.5 text-xs font-extrabold text-white shadow-sm">
                    −{discountPercent}%
                  </span>
                  <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-stone-700 backdrop-blur-sm">
                    {deadlineLabel(daysLeft)}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h3 className="text-sm font-bold leading-snug text-stone-900">{product.name}</h3>
                  <p className="mt-1 flex items-center gap-1 text-xs text-stone-500">
                    {product.companyVerified && (
                      <ShieldCheck className="h-3.5 w-3.5 flex-shrink-0 text-agro-600" aria-hidden="true" />
                    )}
                    <span className="truncate">{product.companyName}</span>
                  </p>

                  <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="text-lg font-extrabold tabular-nums text-stone-900">
                      {money.format(finalPrice)}
                    </span>
                    <span className="text-xs text-stone-400 line-through tabular-nums">
                      {money.format(originalPrice)}
                    </span>
                    <span className="text-[11px] text-stone-500">/ {product.unit}</span>
                  </div>

                  <div className="mt-auto flex items-center justify-between border-t border-stone-100 pt-3 text-[11px] text-stone-500">
                    <span>Mínimo {product.minOrder}</span>
                    <span className="font-semibold text-stone-700">Ver producto</span>
                  </div>
                </div>
              </>
            );

            const className =
              'group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white text-left shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-lg hover:shadow-stone-900/5';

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

        <p className="mt-5 flex items-center gap-1.5 text-xs text-stone-400">
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          Los descuentos se aplican hasta agotar existencias en el Marketplace.
        </p>
      </div>
    </section>
  );
}
