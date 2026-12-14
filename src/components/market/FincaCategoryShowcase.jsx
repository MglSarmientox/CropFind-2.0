import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { buildCategoryCards } from '../../utils/fincaCategoryCards';

function CategoryTile({ card, active, featured, onSelect }) {
  const { Icon } = card;

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(card.name)}
      aria-pressed={active}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      className={`group relative flex h-full min-h-[150px] flex-col justify-end overflow-hidden rounded-2xl border text-left shadow-sm transition-shadow hover:shadow-xl sm:rounded-3xl ${
        active
          ? 'border-emerald-300 ring-2 ring-emerald-400/70'
          : 'border-stone-200/80'
      } ${featured ? 'col-span-2 min-h-[230px] lg:col-span-6 lg:row-span-3 lg:min-h-[420px]' : 'col-span-1 lg:col-span-3'}`}
    >
      <img
        src={card.image}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
      />
      <div className={`absolute inset-0 bg-gradient-to-t ${card.shade}`} />

      <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/25 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-md">
        <Icon className="h-3.5 w-3.5" strokeWidth={2} />
        {card.name}
      </span>
      <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-black text-stone-800 shadow-sm">
        {card.fincasCount} {card.fincasCount === 1 ? 'finca' : 'fincas'}
      </span>

      <div className="relative z-10 p-4 text-white sm:p-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-lime-200/90">
          {card.productsCount} {card.productsCount === 1 ? 'producto' : 'productos'} publicados
        </p>
        <h3 className={`mt-1 font-display font-extrabold leading-tight ${featured ? 'text-2xl sm:text-4xl' : 'text-base sm:text-xl'}`}>
          {card.name}
        </h3>
        <p className={`mt-1 text-white/75 ${featured ? 'text-xs sm:text-sm' : 'text-[10px] sm:text-xs'}`}>
          {card.subtitle}
        </p>
        {featured && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold backdrop-blur-md">
              {card.producer}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-lime-200">
              Explorar <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>
        )}
      </div>
    </motion.button>
  );
}

export default function FincaCategoryShowcase({ fincas, category, onCategoryChange }) {
  const cards = buildCategoryCards(fincas);
  if (cards.length === 0) return null;

  return (
    <section className="mb-8 sm:mb-10" aria-labelledby="categorias-fincas-title">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 sm:mb-6">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-700/80">Colecciones del campo</p>
          <h2 id="categorias-fincas-title" className="mt-1.5 font-display text-2xl font-extrabold text-stone-900 dark:text-white sm:text-3xl">
            Explora por lo que cultivan
          </h2>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-stone-600 dark:text-emerald-50/70 sm:text-sm">
            Cada imagen muestra la producción real de nuestras fincas. Elige una categoría para filtrar el mercado.
          </p>
        </div>
        {category !== 'Todos' && (
          <button
            type="button"
            onClick={() => onCategoryChange('Todos')}
            className="rounded-full border border-stone-200 bg-white px-4 py-2 text-xs font-bold text-stone-700 shadow-sm transition hover:border-emerald-300 hover:text-emerald-700 dark:border-white/15 dark:bg-stone-900 dark:text-stone-200"
          >
            Ver todas las fincas
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-12 lg:gap-4">
        {cards.map((card, index) => (
          <CategoryTile
            key={card.name}
            card={card}
            active={category === card.name}
            featured={index === 0}
            onSelect={onCategoryChange}
          />
        ))}
      </div>
    </section>
  );
}
