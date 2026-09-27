import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Clock3, MapPin, Star, ShoppingBag, ChevronRight, Sparkles, Heart, SlidersHorizontal } from 'lucide-react';
import { companies, products } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import ProductDetailModal from '../components/ui/ProductDetailModal';
import SafeImage from '../components/ui/SafeImage';

const normalize = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const formatPrice = (value) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value);

const getProductImage = (product) => product.cover || product.photos?.[0] || product.image;

export default function StoreView() {
  const { slug } = useParams();
  const navigate = useNavigate();
  useAuth();

  const company = useMemo(() => companies.find((c) => c.slug === slug), [slug]);
  const companyProducts = useMemo(() => products.filter((p) => p.companyId === company?.id), [company]);

  const [activeCategory, setActiveCategory] = useState('Todo');
  const [searchValue, setSearchValue] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);

  const allCategories = useMemo(() => {
    const cats = ['Todo', ...Array.from(new Set(companyProducts.map((p) => p.category)))];
    return cats;
  }, [companyProducts]);

  const filteredProducts = useMemo(() => {
    return companyProducts.filter((product) => {
      const matchCategory = activeCategory === 'Todo' || product.category === activeCategory;
      const matchSearch = !searchValue ||
        normalize(product.name).includes(normalize(searchValue)) ||
        normalize(product.category).includes(normalize(searchValue)) ||
        normalize(product.description || '').includes(normalize(searchValue));

      return matchCategory && matchSearch;
    });
  }, [companyProducts, activeCategory, searchValue]);

  useEffect(() => {
    if (!company) {
      navigate('/empresas');
    }
  }, [company, navigate]);

  if (!company) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f6f7f5]">
        <div className="text-center">
          <p className="text-stone-500">Cargando tienda...</p>
        </div>
      </div>
    );
  }

  const topProducts = companyProducts.slice(0, 5);
  const featuredOffers = companyProducts.filter((product) => product.featured || (product.discount && product.discount > 0)).slice(0, 3);

  return (
    <div className="min-h-screen bg-[#f6f7f5] px-3 py-4 sm:px-5 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="overflow-hidden rounded-[32px] border border-green-200 bg-[#faf8f4] shadow-[0_28px_90px_rgba(47,54,48,0.18)]">
          <header className="bg-[#67856b] px-4 pb-6 pt-5 text-white">
            <div className="flex items-center justify-between">
              <button
                onClick={() => navigate('/empresas')}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white shadow-lg backdrop-blur-sm transition hover:bg-white/20"
                aria-label="Volver"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>

              <div className="flex items-center gap-2 rounded-full bg-[#56635a] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-green-50">
                <Sparkles className="h-3.5 w-3.5" />
                Tienda
              </div>

              <button className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white shadow-lg backdrop-blur-sm transition hover:bg-white/20" aria-label="Favoritos">
                <Heart className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-[22px] border-4 border-white/20 bg-white/10 shadow-xl">
                {company.logo && (company.logo.startsWith('http://') || company.logo.startsWith('https://')) ? (
                  <SafeImage src={company.logo} alt={company.empresa} className="h-full w-full object-cover" fallback="Empresa" />
                ) : (
                  <ShoppingBag className="h-8 w-8" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-green-100/90">Proveedor verificado</p>
                <h1 className="mt-1 truncate text-2xl font-black tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  {company.empresa}
                </h1>
              </div>

              <div className="flex items-center gap-1 rounded-full bg-white/15 px-2 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-sm">
                <Star className="h-3.5 w-3.5 fill-yellow-300 text-yellow-300" />
                {company.stats?.rating || 4.8}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-center">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-white shadow-inner backdrop-blur-sm">
                <Clock3 className="h-4 w-4" />
                Entrega en 8 min
              </div>
            </div>

            <div className="mt-4 rounded-[26px] border border-white/15 bg-[#eceeeb] px-3 py-2.5 shadow-inner">
              <div className="flex items-center gap-3">
                <Search className="h-5 w-5 text-[#5f7a64]" />
                <input
                  type="search"
                  value={searchValue}
                  onChange={(event) => setSearchValue(event.target.value)}
                  placeholder={`Busca aquí en ${company.empresa}`}
                  className="w-full border-0 bg-transparent text-sm text-[#2f3630] placeholder:text-[#2b6f46] focus:outline-none"
                />
                {searchValue && (
                  <button
                    onClick={() => setSearchValue('')}
                    className="text-xs font-semibold text-[#2f3630]"
                    aria-label="Limpiar búsqueda"
                  >
                    Limpiar
                  </button>
                )}
              </div>
            </div>

            <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
              {allCategories.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                    activeCategory === category
                      ? 'bg-white text-[#56635a] shadow-lg'
                      : 'border border-white/15 bg-white/5 text-white/80 backdrop-blur-sm'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </header>

          <main className="bg-[#f4f1ea] p-4 sm:p-5">
            <section className="rounded-[28px] border border-[#e4e7e2] bg-[#e4e7e2] p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#46514a]">
                  <ShoppingBag className="h-3.5 w-3.5" />
                  Tienda
                </div>
                <button className="flex items-center gap-1 text-xs font-semibold text-[#46514a]">
                  Ver todo
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <h2 className="mt-3 text-3xl font-black leading-[1.05] tracking-[-0.06em] text-[#232823]" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                Todo tu super y más
              </h2>

              <div className="mt-4 grid grid-cols-5 gap-2">
                {topProducts.map((product, index) => {
                  const image = getProductImage(product);
                  return (
                    <button
                      key={product.id}
                      onClick={() => setSelectedProduct(product)}
                      className={`overflow-hidden rounded-[20px] border border-white/80 bg-white shadow-sm transition hover:-translate-y-0.5 ${
                        index === 0 ? 'col-span-2 row-span-2 h-40' : 'h-20'
                      }`}
                    >
                      {image && (image.startsWith('http://') || image.startsWith('https://') || image.startsWith('data:image')) ? (
                        <SafeImage src={image} alt={product.name} className="h-full w-full object-cover" fallback="Producto" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-[#f5f0dc] text-3xl">
                          {product.image || '📦'}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="mt-4 rounded-[28px] border border-[#eadfae] bg-[#fbf8ee] p-4 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[#46514a]">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dcca82] text-sm font-black text-[#26231d]">
                    %
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#46514a]">Oferta</p>
                    <p className="text-lg font-black text-[#1c201d]" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                      {formatPrice(25000)} OFF
                    </p>
                  </div>
                </div>

                <button className="rounded-full bg-[#eceeeb] px-3 py-1.5 text-xs font-semibold text-[#56635a]">
                  Aprovecha
                </button>
              </div>
            </section>

            <section className="mt-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#527866]">Lo más vendido</p>
                  <h3 className="mt-1 text-2xl font-black text-[#262b26]" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    {activeCategory === 'Todo' ? 'Productos' : activeCategory}
                  </h3>
                </div>

                <div className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-bold text-[#1e7d49] shadow-sm">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  {filteredProducts.length} items
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                {filteredProducts.length === 0 ? (
                  <div className="col-span-2 rounded-[24px] border border-dashed border-stone-300 bg-white p-6 text-center">
                    <p className="text-sm font-semibold text-stone-500">No encontramos productos con ese filtro</p>
                  </div>
                ) : (
                  filteredProducts.map((product) => {
                    const image = getProductImage(product);

                    return (
                      <article
                        key={product.id}
                        onClick={() => setSelectedProduct(product)}
                        className="group cursor-pointer overflow-hidden rounded-[24px] border border-stone-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                      >
                        <div className="relative h-38 overflow-hidden bg-stone-100">
                          {image && (image.startsWith('http://') || image.startsWith('https://') || image.startsWith('data:image')) ? (
                            <SafeImage src={image} alt={product.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" fallback="Producto" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-4xl" style={{ backgroundColor: product.imageBg || '#f6f7f5' }}>
                              {product.image || '📦'}
                            </div>
                          )}

                          {product.discount && product.discount > 0 && (
                            <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2 py-1 text-[10px] font-bold text-white">
                              -{product.discount}%
                            </span>
                          )}

                          <button
                            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#56635a] shadow-md"
                            aria-label={`Guardar ${product.name}`}
                            onClick={(event) => event.stopPropagation()}
                          >
                            <Heart className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="p-3">
                          <div className="mb-2 flex items-center justify-between">
                            <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#1e7d49]">
                              {product.category}
                            </span>
                            <span className="flex items-center gap-1 text-[10px] font-semibold text-[#56635a]">
                              <MapPin className="h-3 w-3" />
                              {company.location || 'Colombia'}
                            </span>
                          </div>

                          <h4 className="text-sm font-bold leading-snug text-[#232823]">{product.name}</h4>

                          <div className="mt-2 flex items-end justify-between gap-2">
                            <div>
                              <p className="text-lg font-black text-[#1c201d]">{formatPrice(product.price)}</p>
                              <p className="text-[10px] text-stone-500">/ {product.unit}</p>
                            </div>

                            <button className="rounded-full bg-[#56635a] px-3 py-2 text-[10px] font-bold text-white shadow-md transition hover:bg-[#16663b]">
                              Ver
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </section>

            {featuredOffers.length > 0 && (
              <section className="mt-5 rounded-[28px] bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-xl font-black text-[#232823]" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    Favoritos de la tienda
                  </h3>
                  <button className="text-xs font-semibold text-[#56635a]">Ver más</button>
                </div>

                <div className="space-y-3">
                  {featuredOffers.map((product) => {
                    const image = getProductImage(product);
                    return (
                      <button
                        key={product.id}
                        onClick={() => setSelectedProduct(product)}
                        className="flex w-full items-center gap-3 rounded-[20px] border border-stone-200 bg-[#faf8f4] p-2 text-left transition hover:border-green-200 hover:bg-[#faf8f4]"
                      >
                        <div className="h-16 w-16 overflow-hidden rounded-[16px] bg-stone-100">
                          {image && (image.startsWith('http://') || image.startsWith('https://') || image.startsWith('data:image')) ? (
                            <SafeImage src={image} alt={product.name} className="h-full w-full object-cover" fallback="Producto" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-2xl">{product.image || '📦'}</div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#51684f]">{product.category}</p>
                          <p className="mt-1 truncate text-sm font-bold text-[#232823]">{product.name}</p>
                        </div>

                        <div className="text-right">
                          <p className="text-sm font-black text-[#1c201d]">{formatPrice(product.price)}</p>
                          <p className="text-[10px] text-stone-500">{product.unit}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </main>
        </div>
      </div>

      <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
}