import { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { companies, products } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import HeaderTienda from '../components/tienda/HeaderTienda';
import CompanyHero from '../components/tienda/CompanyHero';
import StoreDescription from '../components/tienda/StoreDescription';
import CategoriaBar from '../components/tienda/CategoriaBar';
import ComprarDeNuevo from '../components/tienda/ComprarDeNuevo';
import GridVitrinas from '../components/tienda/GridVitrinas';
import BannerOfertas from '../components/tienda/BannerOfertas';
import ProductDetailModal from '../components/ui/ProductDetailModal';

const normalize = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function StoreView() {
  const { slug } = useParams();
  const navigate = useNavigate();
  useAuth(); // for auth context

  const company = useMemo(() => companies.find((c) => c.slug === slug), [slug]);
  const companyProducts = useMemo(() => products.filter((p) => p.companyId === company?.id), [company]);

  const [activeCategory, setActiveCategory] = useState('Todo');
  const [searchValue, setSearchValue] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [viewedProducts, setViewedProducts] = useState([]);
  const scrollRef = useRef(null);

  const allCategories = useMemo(() => {
    const cats = ['Todo', ...Array.from(new Set(companyProducts.map((p) => p.category)))];
    return cats;
  }, [companyProducts]);

  const topCategories = useMemo(() => allCategories.slice(0, 5), [allCategories]);

  const filteredProducts = useMemo(() => {
    return companyProducts.filter((p) => {
      const matchCategory = activeCategory === 'Todo' || p.category === activeCategory;
      const matchSearch = !searchValue ||
        normalize(p.name).includes(normalize(searchValue)) ||
        normalize(p.category).includes(normalize(searchValue));
      return matchCategory && matchSearch;
    });
  }, [companyProducts, activeCategory, searchValue]);

  useEffect(() => {
    if (!company) {
      navigate('/empresas');
    }
  }, [company, navigate]);

  const handleProductClick = (product) => {
    setSelectedProduct(product);
    setViewedProducts((prev) => {
      const filtered = prev.filter((p) => p.id !== product.id);
      return [product, ...filtered].slice(0, 20);
    });
  };

  const handleViewAllHistory = () => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (!company) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50 dark:bg-stone-900">
        <div className="text-center">
          <p className="text-stone-500 dark:text-stone-400">Cargando...</p>
        </div>
      </div>
    );
  }

  const recentlyViewed = viewedProducts.slice(0, 10);

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-stone-900">
      <HeaderTienda company={company} onBack={() => navigate('/empresas')} />

      <CompanyHero company={company} />

      <StoreDescription company={company} />

      <main className="pb-20" ref={scrollRef}>
        <CategoriaBar
          companyName={company.empresa}
          categories={allCategories}
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          onSearchChange={setSearchValue}
          searchValue={searchValue}
          scrollRef={scrollRef}
        />

        <ComprarDeNuevo
          companyName={company.empresa}
          products={recentlyViewed}
          onProductClick={handleProductClick}
          onViewAll={handleViewAllHistory}
        />

        <section className="px-4 sm:px-6 lg:px-8 py-4" aria-labelledby="productos-title">
          <div className="mx-auto max-w-7xl">
            <div className="flex items-center justify-between mb-4">
              <h2 id="productos-title" className="font-bold text-stone-800 dark:text-white text-xl" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                {activeCategory === 'Todo' ? 'Todos los productos' : activeCategory}
              </h2>
              <span className="text-sm text-stone-500 dark:text-stone-400">
                {filteredProducts.length} producto{filteredProducts.length !== 1 ? 's' : ''}
              </span>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-12 bg-white dark:bg-stone-800 rounded-2xl border border-stone-200 dark:border-stone-700">
                <div className="text-5xl mb-3">🔍</div>
                <h3 className="font-semibold text-stone-700 dark:text-stone-300 mb-1">No se encontraron productos</h3>
                <p className="text-stone-400 dark:text-stone-500 text-sm">
                  Intenta con otra categoría o término de búsqueda.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredProducts.map((product) => (
                  <article
                    key={product.id}
                    onClick={() => handleProductClick(product)}
                    className="group bg-white dark:bg-stone-800 rounded-2xl border border-stone-200 dark:border-stone-700 overflow-hidden shadow-sm hover:shadow-xl hover:border-green-200 dark:hover:border-green-800 transition-all duration-300 cursor-pointer"
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleProductClick(product); } }}
                  >
                    <div className="aspect-square relative overflow-hidden bg-stone-100 dark:bg-stone-700">
                      {(product.cover || product.photos?.[0] || product.image) && (product.cover || product.photos?.[0] || product.image).startsWith('data:image') ? (
                        <img src={product.cover || product.photos?.[0] || product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (product.cover || product.photos?.[0] || product.image) && ((product.cover || product.photos?.[0] || product.image).startsWith('http') || (product.cover || product.photos?.[0] || product.image).startsWith('https')) ? (
                        <img src={product.cover || product.photos?.[0] || product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-4xl" style={{ backgroundColor: product.imageBg || '#f5f5f4' }}>
                          {product.image || '📦'}
                        </div>
                      )}

                      {product.discount && product.discount > 0 && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-bold">
                          -{product.discount}%
                        </span>
                      )}

                      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="bg-white/95 dark:bg-stone-900/95 backdrop-blur-sm rounded-xl px-3 py-1.5 text-stone-900 dark:text-white font-bold text-sm">
                          {new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(
                            product.discount ? product.price * (1 - product.discount / 100) : product.price
                          )}
                          <span className="text-stone-500 dark:text-stone-400 text-xs font-normal ml-1">/ {product.unit}</span>
                        </span>
                      </div>
                    </div>

                    <div className="p-4">
                      <span className="text-[10px] font-semibold text-green-600 dark:text-green-400 uppercase tracking-wider">{product.category}</span>
                      <h3 className="font-semibold text-stone-900 dark:text-white text-sm leading-snug mt-1 mb-1 group-hover:text-green-700 dark:group-hover:text-green-300 transition-colors line-clamp-2">
                        {product.name}
                      </h3>
                      <p className="text-[11px] text-stone-500 dark:text-stone-400 leading-relaxed line-clamp-1 mb-2">{product.description}</p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          {product.companyVerified && (
                            <svg className="w-3.5 h-3.5 text-green-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                              <polyline points="22 4 12 14.01 9 11.01" />
                            </svg>
                          )}
                          <span className="text-[10px] text-stone-500 dark:text-stone-400 truncate max-w-[120px]">{company.empresa}</span>
                        </div>
                        <span className="text-green-700 dark:text-green-400 text-[10px] font-bold flex items-center gap-1">
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="18 15 12 9 6 15" />
                          </svg>
                          Ver
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        <GridVitrinas
          companyName={company.empresa}
          allCategories={allCategories}
          topCategories={topCategories}
          products={companyProducts}
          activeCategory={activeCategory}
          onCategoryClick={setActiveCategory}
        />

        <BannerOfertas
          companyName={company.empresa}
          products={companyProducts}
          onProductClick={handleProductClick}
        />
      </main>

      <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
}