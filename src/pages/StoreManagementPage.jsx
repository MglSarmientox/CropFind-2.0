import { useMemo, useState } from 'react';
import { ArrowLeft, BarChart3, Megaphone, Package, Plus, Store, Tag, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { companies, products } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import { ProductCard } from '../components/home/FeaturedProducts';
import AddProductModal from '../components/ui/AddProductModal';

export default function StoreManagementPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [editingProduct, setEditingProduct] = useState(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [userProducts, setUserProducts] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(`agrosync_products_${user?.id}`));
      return Array.isArray(saved) ? saved : [];
    } catch { return []; }
  });

  const company = useMemo(() => companies.find((item) => item.id === user?.id || item.slug === user?.slug), [user]);
  const demoProducts = useMemo(() => products.filter((product) => product.companyId === company?.id), [company]);
  const allProducts = [...userProducts, ...demoProducts];
  const [offer] = useState(() => {
    try { return JSON.parse(localStorage.getItem(`agrosync_offer_${user?.id}`)); } catch { return null; }
  });
  const [announcement] = useState(() => {
    try { return JSON.parse(localStorage.getItem(`agrosync_news_${user?.id}`)); } catch { return null; }
  });

  if (!user) {
    return <div className="flex min-h-screen items-center justify-center bg-stone-50"><p className="text-sm text-stone-500">Inicia sesión para administrar tu local.</p></div>;
  }

  if (!user.verified) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-stone-50 px-4 py-16">
        <section className="max-w-lg rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm">
          <Store className="mx-auto h-10 w-10 text-green-700" />
          <h1 className="mt-4 text-2xl font-bold text-stone-800">Verifica tu cuenta para vender</h1>
          <p className="mt-2 text-sm leading-relaxed text-stone-500">
            Cuando CropFind apruebe la documentación de tu empresa, podrás administrar y publicar productos.
          </p>
          <button
            onClick={() => navigate('/mi-local?utility=documentacion')}
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-green-700 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-green-600"
          >
            Ir a documentación legal
          </button>
        </section>
      </main>
    );
  }

  const persistProducts = (next) => {
    setUserProducts(next);
    localStorage.setItem(`agrosync_products_${user.id}`, JSON.stringify(next));
  };
  const handleSave = (product) => {
    const next = userProducts.some((item) => item.id === product.id)
      ? userProducts.map((item) => item.id === product.id ? product : item)
      : [product, ...userProducts];
    persistProducts(next);
    setProductModalOpen(false);
    setEditingProduct(null);
  };
  const handleDelete = (id) => persistProducts(userProducts.filter((product) => product.id !== id));

  return (
    <main className="min-h-screen bg-stone-50 pt-16 pb-16">
      <div className="border-b border-green-900/30 bg-green-950 px-4 py-8 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <button onClick={() => navigate('/mi-local')} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-green-200 hover:text-white"><ArrowLeft className="h-4 w-4" /> Volver a Mi Local</button>
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-4xl font-black tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Mi Local</h1>
              <p className="mt-2 max-w-xl text-sm text-green-100/75">Gestiona todo lo que vendes y comunicas desde un solo lugar.</p>
            </div>
            <button onClick={() => { setEditingProduct(null); setProductModalOpen(true); }} className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-500 px-4 py-3 text-sm font-bold text-white shadow-lg hover:bg-green-400"><Plus className="h-4 w-4" /> Agregar producto</button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <section className="grid gap-4 sm:grid-cols-3">
          {[{ icon: Package, label: 'Productos publicados', value: allProducts.length }, { icon: Tag, label: 'Oferta activa', value: offer ? 'Sí' : 'No' }, { icon: Megaphone, label: 'Anuncio publicado', value: announcement ? 'Sí' : 'No' }].map(({ icon: Icon, label, value }) => (
            <div key={label} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"><Icon className="h-5 w-5 text-green-700" /><p className="mt-4 text-2xl font-black text-stone-800">{value}</p><p className="mt-1 text-xs font-semibold text-stone-500">{label}</p></div>
          ))}
        </section>

        <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><h2 className="text-2xl font-black text-stone-800">Todo lo que vendes</h2><p className="mt-1 text-sm text-stone-500">Edita tus productos publicados o revisa los productos demo de tu empresa.</p></div><button onClick={() => navigate('/mi-local')} className="inline-flex items-center gap-2 text-xs font-bold text-green-700"><BarChart3 className="h-4 w-4" /> Ver solicitudes y estadísticas</button></div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {allProducts.map((product) => {
              const isOwned = userProducts.some((item) => item.id === product.id);
              return <div key={product.id} className="relative"><ProductCard product={product} onEdit={isOwned ? (item) => { setEditingProduct(item); setProductModalOpen(true); } : undefined} />{isOwned && <button onClick={() => handleDelete(product.id)} className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-red-500 shadow" aria-label={`Eliminar ${product.name}`}><Trash2 className="h-3.5 w-3.5" /></button>}{!isOwned && <span className="absolute left-3 top-3 z-10 rounded-full bg-stone-900/75 px-2 py-1 text-[10px] font-bold text-white">Producto demo</span>}</div>;
            })}
          </div>
          {allProducts.length === 0 && <div className="rounded-2xl border border-dashed border-stone-300 p-10 text-center text-sm text-stone-500">Todavía no tienes productos. Agrega el primero para comenzar a vender.</div>}
        </section>

        <section className="grid gap-5 md:grid-cols-2">
          <article className="rounded-3xl border border-amber-200 bg-amber-50 p-5"><div className="flex items-center gap-2 text-amber-800"><Tag className="h-5 w-5" /><h2 className="font-bold">Ofertas y descuentos</h2></div><p className="mt-2 text-sm text-amber-900/70">Crea una promoción desde la sección de utilidades de Mi Local.</p><button onClick={() => navigate('/mi-local')} className="mt-4 text-xs font-bold text-amber-800">Ir a gestionar ofertas</button></article>
          <article className="rounded-3xl border border-blue-200 bg-blue-50 p-5"><div className="flex items-center gap-2 text-blue-800"><Megaphone className="h-5 w-5" /><h2 className="font-bold">Anuncios de tu negocio</h2></div><p className="mt-2 text-sm text-blue-900/70">Publica novedades para que tus compradores conozcan lo nuevo.</p><button onClick={() => navigate('/mi-local')} className="mt-4 text-xs font-bold text-blue-800">Ir a publicar anuncios</button></article>
        </section>
      </div>

      {productModalOpen && <AddProductModal onClose={() => { setProductModalOpen(false); setEditingProduct(null); }} onSave={handleSave} onDelete={editingProduct ? handleDelete : undefined} product={editingProduct} companyName={user.empresa} companyId={user.id} />}
    </main>
  );
}
