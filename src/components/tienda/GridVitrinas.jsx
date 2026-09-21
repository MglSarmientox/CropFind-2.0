import { ChevronRight, Package } from 'lucide-react';

const isImage = (v) => typeof v === 'string' && (v.startsWith('data:image') || v.startsWith('http://') || v.startsWith('https://'));

const CATEGORY_ICONS = {
  'Granos': '🌾',
  'Proteínas': '🥩',
  'Lácteos': '🥛',
  'Frutas': '🍎',
  'Verduras': '🥕',
  'Cereales': '🌽',
  'Tubérculos': '🥔',
  'Carnes': '🥩',
  'Aves': '🍗',
  'Piscicultura': '🐟',
  'Frutos secos': '🌰',
  'Maquinaria': '🚜',
  'Insumos': '🧪',
  'Fertilizantes': '🧪',
  'Cultivo': '🌱',
  'Semillas': '🌱',
  'Herramientas': '🔧',
  'Embalajes': '📦',
  'Logística': '🚚',
  'Servicios': '🛠️',
  'Otros': '📦',
};

function getCategoryIcon(category) {
  for (const [key, icon] of Object.entries(CATEGORY_ICONS)) {
    if (category.toLowerCase().includes(key.toLowerCase())) return icon;
  }
  return '📦';
}

function CategoryMosaicCard({ category, products, onClick, productCount }) {
  const categoryProducts = products.filter((p) => p.category === category);
  const displayProducts = categoryProducts.slice(0, 4);
  const icon = getCategoryIcon(category);

  return (
    <article
      onClick={() => onClick(category)}
      className="group relative bg-white dark:bg-stone-800 rounded-2xl border border-stone-200 dark:border-stone-700 overflow-hidden shadow-sm hover:shadow-xl hover:border-green-200 dark:hover:border-green-800 transition-all duration-300 cursor-pointer"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(category); } }}
      aria-label={`Ver productos de ${category} (${productCount} productos)`}
    >
      <div className="aspect-square relative overflow-hidden">
        <div className="grid grid-cols-2 grid-rows-2 h-full w-full">
          {displayProducts.length > 0 ? (
            displayProducts.map((product, idx) => (
              <div key={idx} className="relative overflow-hidden">
                {isImage(product.cover || product.photos?.[0] || product.image) ? (
                  <img
                    src={product.cover || product.photos?.[0] || product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(event) => {
                      event.currentTarget.style.display = 'none';
                      event.currentTarget.parentElement?.classList.add('image-fallback');
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-3xl" style={{ backgroundColor: product.imageBg || '#f5f5f4' }}>
                    {product.image || icon}
                  </div>
                )}
                {idx > 0 && idx < 3 && <div className="absolute inset-0 border-l border-stone-200 dark:border-stone-700" />}
                {idx < 2 && <div className="absolute inset-0 border-t border-stone-200 dark:border-stone-700" />}
              </div>
            ))
          ) : (
            <>
              <div className="col-span-2 row-span-2 flex flex-col items-center justify-center gap-2 p-6" style={{ backgroundColor: '#f0fdf4' }}>
                <span className="text-5xl">{icon}</span>
                <span className="text-stone-500 dark:text-stone-400 text-sm">Sin productos</span>
              </div>
            </>
          )}
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{icon}</span>
              <div>
                <h3 className="font-bold text-white text-lg" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  {category}
                </h3>
                <p className="text-green-200 text-sm">{productCount} productos</p>
              </div>
            </div>
            <div className="p-2 rounded-full bg-white/20 backdrop-blur-sm text-white opacity-0 group-hover:opacity-100 transition-opacity">
              <ChevronRight className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function GridVitrinas({
  companyName,
  allCategories,
  topCategories,
  products,
  onCategoryClick,
}) {
  const secondaryCategories = allCategories.filter((cat) => !topCategories.includes(cat) && cat !== 'Todo');

  if (secondaryCategories.length === 0) return null;

  return (
    <section className="px-4 sm:px-6 lg:px-8 py-6" aria-labelledby="vitrinas-title">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between mb-5">
          <h2 id="vitrinas-title" className="font-bold text-stone-800 dark:text-white text-xl" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            Encuentra todo en {companyName}
          </h2>
          <Package className="w-5 h-5 text-green-600 dark:text-green-400" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {secondaryCategories.map((category) => {
            const count = products.filter((p) => p.category === category).length;
            return (
              <CategoryMosaicCard
                key={category}
                category={category}
                products={products}
                productCount={count}
                onClick={onCategoryClick}
              />
            );
          })}
        </div>

        {secondaryCategories.length > 8 && (
          <div className="mt-6 text-center">
            <button
              onClick={() => onCategoryClick('Todo')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border-2 border-green-600 text-green-700 dark:text-green-400 dark:border-green-400 font-semibold text-sm hover:bg-green-50 dark:hover:bg-green-900/30 transition-all active:scale-95"
            >
              <Package className="w-4 h-4" />
              Ver todas las categorías ({secondaryCategories.length})
            </button>
          </div>
        )}
      </div>
    </section>
  );
}