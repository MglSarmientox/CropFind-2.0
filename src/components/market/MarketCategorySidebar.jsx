import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Leaf, PanelLeftClose, PanelLeftOpen, Sparkles, X } from 'lucide-react';
import { products } from '../../data/mockData';
import { MARKET_CATEGORIES } from '../../data/marketCategories';

// ── Datos derivados ────────────────────────────────────────────────────────
// Cuenta productos por categoría y los tags (subcategorías) más frecuentes,
// para no mantener nada hardcodeado aparte del catálogo real.
function useMarketCategoryData() {
  return useMemo(() => {
    const counts = {};
    const perCategoryTags = {};

    products.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
      if (!perCategoryTags[p.category]) perCategoryTags[p.category] = {};
      const bucket = perCategoryTags[p.category];
      (p.tags || []).forEach((t) => { bucket[t] = (bucket[t] || 0) + 1; });
    });

    const globalTags = {};
    Object.values(perCategoryTags).forEach((bucket) => {
      Object.entries(bucket).forEach(([t, c]) => { globalTags[t] = (globalTags[t] || 0) + c; });
    });

    const topTags = (bucket, max = 8) =>
      Object.entries(bucket)
        .sort((a, b) => b[1] - a[1])
        .slice(0, max)
        .map(([name, count]) => ({ name, count }));

    const tags = { Todos: topTags(globalTags) };
    MARKET_CATEGORIES.forEach(({ name }) => {
      tags[name] = perCategoryTags[name] ? topTags(perCategoryTags[name]) : [];
    });

    return { total: products.length, counts, tags };
  }, []);
}

// ── Fila de categoría (con acordeón de subcategorías) ───────────────────────
function CategoryRow({
  cat, isActive, isExpanded, isCollapsed,
  count, tags, activeTag, onSelect, onSelectTag,
}) {
  const Icon = cat.icon;
  const { theme } = cat;
  const hasSub = tags.length > 0;

  // Modo riel (colapsado): solo el icono con su color agro.
  if (isCollapsed) {
    return (
      <button
        type="button"
        onClick={() => onSelect(cat.name)}
        title={`${cat.name} · ${count} productos`}
        className={`group relative flex h-11 w-11 items-center justify-center rounded-2xl transition-all duration-200 ${
          isActive
            ? `bg-gradient-to-br ${theme.active} text-white shadow-lg ${theme.glow}`
            : `${theme.soft} hover:scale-105 hover:shadow-md`
        }`}
      >
        <Icon className="h-5 w-5" />
        {isActive && (
          <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-amber-400" />
        )}
      </button>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => onSelect(cat.name)}
        aria-expanded={hasSub ? isExpanded : undefined}
        className={`group flex w-full items-center gap-3 rounded-2xl px-2.5 py-2.5 text-left transition-all duration-200 ${
          isActive
            ? `bg-gradient-to-r ${theme.active} text-white shadow-md ${theme.glow}`
            : 'text-stone-600 hover:bg-stone-100'
        }`}
      >
        <span
          className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl transition-colors ${
            isActive ? 'bg-white/20 text-white' : theme.soft
          }`}
        >
          <Icon className="h-[18px] w-[18px]" />
        </span>

        <span className="min-w-0 flex-1">
          <span className={`block truncate text-sm font-semibold ${isActive ? 'text-white' : 'text-stone-800'}`}>
            {cat.name}
          </span>
          <span className={`block truncate text-[10px] leading-tight ${isActive ? 'text-white/70' : 'text-stone-400'}`}>
            {cat.subtitle}
          </span>
        </span>

        <span
          className={`flex-shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
            isActive ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-500 group-hover:bg-stone-200'
          }`}
        >
          {count}
        </span>

        {hasSub && (
          <ChevronDown
            className={`h-4 w-4 flex-shrink-0 transition-transform duration-300 ${
              isActive ? 'text-white/80' : 'text-stone-400'
            } ${isExpanded ? 'rotate-180' : ''}`}
          />
        )}
      </button>

      <AnimatePresence initial={false}>
        {isExpanded && hasSub && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="flex flex-wrap gap-1.5 py-2 pl-3 pr-1">
              {tags.map((t) => {
                const tagActive = isActive && activeTag === t.name;
                return (
                  <button
                    key={t.name}
                    type="button"
                    onClick={() => onSelectTag(cat.name, t.name)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      tagActive
                        ? `border-transparent bg-gradient-to-r ${theme.active} text-white`
                        : 'border-stone-200 bg-white text-stone-500 hover:border-stone-300 hover:text-stone-700'
                    }`}
                  >
                    {t.name}
                    <span className={`ml-1 tabular-nums ${tagActive ? 'text-white/70' : 'text-stone-400'}`}>
                      {t.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Sidebar principal ───────────────────────────────────────────────────────
export default function MarketCategorySidebar({
  activeCategory = 'Todos',
  onSelectCategory,
  activeTag = null,
  onSelectTag,
  collapsed = false,
  onToggleCollapsed,
  mobileOpen = false,
  onCloseMobile,
}) {
  const { total, counts, tags } = useMarketCategoryData();
  const [expanded, setExpanded] = useState(activeCategory);

  const handleSelectCategory = (name) => {
    onSelectCategory?.(name);
    setExpanded((prev) => (prev === name ? null : name));
  };

  const handleSelectTag = (catName, tagName) => {
    if (activeCategory === catName && activeTag === tagName) {
      onSelectTag?.(null);
    } else {
      onSelectCategory?.(catName);
      onSelectTag?.(tagName);
    }
  };

  const renderPanel = (isCollapsed, variant) => (
    <div
      className={`flex flex-col overflow-hidden bg-white ${
        variant === 'desktop'
          ? 'rounded-r-3xl border-y border-r border-stone-200 shadow-sm'
          : 'rounded-3xl border border-stone-200 shadow-sm'
      }`}
    >
      {/* Encabezado */}
      <div
        className={`relative overflow-hidden bg-gradient-to-br from-green-950 via-green-900 to-agro-800 text-white ${
          isCollapsed ? 'px-2 py-3' : 'px-4 pb-5 pt-5'
        }`}
      >
        <div className="absolute -right-6 -top-8 h-24 w-24 rounded-full bg-amber-400/15 blur-2xl" />
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.5) 1px, transparent 1px)', backgroundSize: '16px 16px' }} />

        {isCollapsed ? (
          <div className="relative flex flex-col items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
              <Leaf className="h-4.5 w-4.5 text-amber-300" />
            </span>
            {variant === 'desktop' && (
              <button
                type="button"
                onClick={onToggleCollapsed}
                title="Expandir categorías"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
              >
                <PanelLeftOpen className="h-4 w-4" />
              </button>
            )}
          </div>
        ) : (
          <div className="relative">
            <div className="flex items-start justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-green-100">
                <Sparkles className="h-3 w-3 text-amber-300" />
                Mercado
              </span>
              {variant === 'desktop' ? (
                <button
                  type="button"
                  onClick={onToggleCollapsed}
                  title="Colapsar categorías"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                >
                  <PanelLeftClose className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onCloseMobile}
                  title="Cerrar"
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <h2 className="mt-3 text-lg font-bold leading-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Categorías
            </h2>
            <p className="mt-0.5 text-xs text-green-200/70">
              {total} productos disponibles
            </p>
          </div>
        )}
      </div>

      {/* Lista de categorías */}
      <div
        className={
          isCollapsed
            ? 'flex flex-1 flex-col items-center gap-2 overflow-y-auto p-2'
            : 'flex-1 space-y-0.5 overflow-y-auto p-2.5'
        }
      >
        {MARKET_CATEGORIES.map((cat) => (
          <CategoryRow
            key={cat.name}
            cat={cat}
            isActive={activeCategory === cat.name}
            isExpanded={expanded === cat.name}
            isCollapsed={isCollapsed}
            count={cat.name === 'Todos' ? total : counts[cat.name] || 0}
            tags={tags[cat.name] || []}
            activeTag={activeTag}
            onSelect={handleSelectCategory}
            onSelectTag={handleSelectTag}
          />
        ))}
      </div>

      {!isCollapsed && activeTag && (
        <button
          type="button"
          onClick={() => onSelectTag?.(null)}
          className="border-t border-stone-100 bg-stone-50 px-4 py-3 text-xs font-semibold text-green-700 transition-colors hover:bg-green-50"
        >
          Limpiar filtro «{activeTag}»
        </button>
      )}
    </div>
  );

  return (
    <>
      {/* Panel de escritorio (sticky: visible al hacer scroll, colapsable a riel) */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? '6.5%' : '20%' }}
        transition={{ type: 'spring', stiffness: 260, damping: 30, mass: 0.9 }}
        className="relative hidden flex-shrink-0 lg:block"
      >
        <div className="sticky top-20">{renderPanel(collapsed, 'desktop')}</div>
      </motion.aside>

      {/* Cajón móvil */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] lg:hidden"
          >
            <button
              type="button"
              aria-label="Cerrar categorías"
              onClick={onCloseMobile}
              className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 34 }}
              className="absolute left-0 top-0 h-full w-[86%] max-w-sm overflow-y-auto bg-stone-100 p-3"
            >
              {renderPanel(false, 'mobile')}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
