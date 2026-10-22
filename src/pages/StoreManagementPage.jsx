import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, BarChart3, Boxes, Package, Plus, Store, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { companies, products } from '../data/mockData';
import { useAuth } from '../context/AuthContext';
import { ProductCard } from '../components/home/FeaturedProducts';
import AddProductModal from '../components/ui/AddProductModal';

function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

export default function StoreManagementPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [editingProduct, setEditingProduct] = useState(null);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [userProducts, setUserProducts] = useState(() => {
    const saved = readJson(`cropfind_products_${user?.id}`);
    return Array.isArray(saved) ? saved : [];
  });

  // Si el usuario entra después de montar la página, recarga sus productos.
  useEffect(() => {
    const saved = readJson(`cropfind_products_${user?.id}`);
    setUserProducts(Array.isArray(saved) ? saved : []);
  }, [user?.id]);

  const userId = user?.id;
  const userSlug = user?.slug;
  const company = useMemo(
    () => companies.find((item) => item.id === userId || item.slug === userSlug),
    [userId, userSlug],
  );
  const demoProducts = useMemo(() => products.filter((product) => product.companyId === company?.id), [company]);

  // Set O(1) de ids propios: evita el escaneo lineal `.some` por cada tarjeta
  // en el map (era O(n·m) en cada render).
  const ownedIds = useMemo(() => new Set(userProducts.map((p) => p.id)), [userProducts]);
  const allProducts = useMemo(() => [...userProducts, ...demoProducts], [userProducts, demoProducts]);

  const openAddProduct = useCallback(() => {
    setEditingProduct(null);
    setProductModalOpen(true);
  }, []);

  const closeProductModal = useCallback(() => {
    setProductModalOpen(false);
    setEditingProduct(null);
  }, []);

  const handleEdit = useCallback((item) => {
    setEditingProduct(item);
    setProductModalOpen(true);
  }, []);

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
    try {
      localStorage.setItem(`cropfind_products_${user.id}`, JSON.stringify(next));
    } catch {
      toast.error('No se pudo guardar', { description: 'Tus productos superan el espacio local disponible.' });
    }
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
    <main className="min-h-screen bg-stone-50 pt-[calc(var(--header-h)_+_1rem)] pb-16">
      <div className="border-b border-green-900/30 bg-green-950 px-4 py-8 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <button onClick={() => navigate('/mi-local')} className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-green-200 hover:text-white"><ArrowLeft className="h-4 w-4" /> Volver a Mi Local</button>
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-4xl font-black tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Mi Local</h1>
              <p className="mt-2 max-w-xl text-sm text-green-100/75">Gestiona todo lo que vendes y comunicas desde un solo lugar.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => navigate('/mi-local/inventario')} className="inline-flex items-center justify-center gap-2 rounded-xl border border-green-200/30 bg-green-900/60 px-4 py-3 text-sm font-bold text-green-100 shadow-lg transition hover:bg-green-800"><Boxes className="h-4 w-4" /> Inventario y agente</button>
              <button onClick={openAddProduct} className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-500 px-4 py-3 text-sm font-bold text-white shadow-lg hover:bg-green-400"><Plus className="h-4 w-4" /> Agregar producto</button>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <section className="grid gap-4 sm:grid-cols-2">
          {[{ icon: Package, label: 'Productos publicados', value: userProducts.length }, { icon: Store, label: 'Productos demo de tu empresa', value: demoProducts.length }].map(({ icon: Icon, label, value }) => (
            <div key={label} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"><Icon className="h-5 w-5 text-green-700" /><p className="mt-4 text-2xl font-black text-stone-800">{value}</p><p className="mt-1 text-xs font-semibold text-stone-500">{label}</p></div>
          ))}
        </section>

        <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><h2 className="text-2xl font-black text-stone-800">Todo lo que vendes</h2><p className="mt-1 text-sm text-stone-500">Edita tus productos publicados o revisa los productos demo de tu empresa.</p></div><button onClick={() => navigate('/mi-local')} className="inline-flex items-center gap-2 text-xs font-bold text-green-700"><BarChart3 className="h-4 w-4" /> Ver solicitudes y estadísticas</button></div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {allProducts.map((product) => {
              const isOwned = ownedIds.has(product.id);
              return <div key={product.id} className="relative"><ProductCard product={product} onEdit={isOwned ? handleEdit : undefined} />{isOwned && <button onClick={() => handleDelete(product.id)} className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-red-500 shadow" aria-label={`Eliminar ${product.name}`}><Trash2 className="h-3.5 w-3.5" /></button>}{!isOwned && <span className="absolute left-3 top-3 z-10 rounded-full bg-stone-900/75 px-2 py-1 text-[10px] font-bold text-white">Producto demo</span>}</div>;
            })}
          </div>
          {allProducts.length === 0 && <div className="rounded-2xl border border-dashed border-stone-300 p-10 text-center text-sm text-stone-500">Todavía no tienes productos. Agrega el primero para comenzar a vender.</div>}
        </section>
      </div>

      {productModalOpen && <AddProductModal onClose={closeProductModal} onSave={handleSave} onDelete={editingProduct ? handleDelete : undefined} product={editingProduct} companyName={user.empresa} companyId={user.id} />}
    </main>
  );
}
