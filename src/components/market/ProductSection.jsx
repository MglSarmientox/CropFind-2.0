import { useMemo } from 'react';
import { ChevronRight } from 'lucide-react';
import { products } from '../../data/mockData';
import { useInventory } from '../../context/InventoryContext';
import MarketProductCard from './MarketProductCard';

function ProductSection({
  title,
  subtitle,
  filterFn,
  maxItems = 8,
  linkHref,
  linkText = 'Ver todos',
}) {
  const { resolveProduct } = useInventory();
  const items = useMemo(
    () => products.filter(filterFn).slice(0, maxItems).map(resolveProduct),
    [filterFn, maxItems, resolveProduct],
  );

  if (items.length === 0) return null;

  return (
    <section className="pb-16 pt-8" aria-labelledby={`section-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2
              id={`section-${title.toLowerCase().replace(/\s+/g, '-')}`}
              className="font-display text-2xl font-bold tracking-[-0.02em] text-stone-900 sm:text-3xl"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1.5 text-sm text-stone-500">{subtitle}</p>
            )}
          </div>
          {linkHref && (
            <a
              href={linkHref}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5D4037] hover:underline transition-colors"
            >
              {linkText}
              <ChevronRight className="w-3.5 h-3.5" strokeWidth={2} />
            </a>
          )}
        </div>

        <div className="grid gap-5 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {items.map((p) => (
            <MarketProductCard key={p.id} product={p} isFeatured={p.featured} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default ProductSection;