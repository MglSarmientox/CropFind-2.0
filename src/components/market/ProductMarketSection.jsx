import { useMemo, useState } from 'react';
import { Package, ListFilter, ArrowDownUp, ChevronDown, SearchX } from 'lucide-react';
import { products } from '../../data/mockData';
import { ProductCard } from '../home/FeaturedProducts';
import ProductDetailModal from '../ui/ProductDetailModal';

const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const SORT_OPTIONS = [
  { value: 'recomendados', label: 'Recomendados' },
  { value: 'price-asc', label: 'Precio: menor a mayor' },
  { value: 'price-desc', label: 'Precio: mayor a menor' },
  { value: 'name', label: 'Nombre (A-Z)' },
];

export default function ProductMarketSection({ searchQuery, category, onCategoryChange, sort, onSortChange }) {
  const [selected, setSelected] = useState(null);

  const categories = useMemo(() => {
    const count = {};
    products.forEach((p) => { count[p.category] = (count[p.category] || 0) + 1; });
    return [
      { name: 'Todos', count: products.length },
      ...Object.entries(count).map(([name, c]) => ({ name, count: c })),
    ];
  }, []);

  const filtered = useMemo(() => {
    const q = normalize(searchQuery.trim());
    let list = products.filter((p) => {
      if (category !== 'Todos' && p.category !== category) return false;
      if (!q) return true;
      return normalize(`${p.name} ${p.companyName} ${p.category} ${(p.tags || []).join(' ')}`).includes(q);
    });
    switch (sort) {
      case 'price-asc':
        list = [...list].sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list = [...list].sort((a, b) => b.price - a.price);
        break;
      case 'name':
        list = [...list].sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        list = [...list].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || a.id - b.id);
    }
    return list;
  }, [searchQuery, category, sort]);

  return (
    <section className="py-10" aria-labelledby="productos-title">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Toolbar: contador + filtro + organizador */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 text-sm text-stone-600">
            <Package className="w-4 h-4 text-green-600" />
            <span>
              <b className="text-stone-800">{filtered.length}</b> producto{filtered.length !== 1 && 's'}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {/* Filtro por producto */}
            <div className="relative">
              <ListFilter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
              <select
                value={category}
                onChange={(e) => onCategoryChange(e.target.value)}
                aria-label="Filtrar por producto"
                className="appearance-none pl-9 pr-8 py-2.5 rounded-xl bg-white border border-stone-200 text-sm font-medium text-stone-700 focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/20 cursor-pointer shadow-sm"
              >
                {categories.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name} ({c.count})
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
            </div>

            {/* Organizador */}
            <div className="relative">
              <ArrowDownUp className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
              <select
                value={sort}
                onChange={(e) => onSortChange(e.target.value)}
                aria-label="Organizar productos"
                className="appearance-none pl-9 pr-8 py-2.5 rounded-xl bg-white border border-stone-200 text-sm font-medium text-stone-700 focus:outline-none focus:border-green-400 focus:ring-2 focus:ring-green-400/20 cursor-pointer shadow-sm"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Grid de productos */}
        {filtered.length === 0 ? (
          <div className="py-24 text-center">
            <SearchX className="w-12 h-12 text-stone-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-stone-700">No encontramos productos</h3>
            <p className="text-sm text-stone-500 mt-1">Prueba con otro término o cambia los filtros.</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} onSelect={setSelected} isFeatured={p.featured} />
            ))}
          </div>
        )}
      </div>

      <ProductDetailModal product={selected} onClose={() => setSelected(null)} />
    </section>
  );
}