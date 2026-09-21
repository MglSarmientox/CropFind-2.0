import { Store, Package, Search, Truck, ShieldCheck } from 'lucide-react';

export default function StoreDescription({ company }) {
  if (!company) return null;

  return (
    <section className="px-4 sm:px-6 lg:px-8 py-6 bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-stone-800 dark:text-white text-xl sm:text-2xl" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Bienvenido a la tienda de {company.empresa}
            </h2>
            <p className="text-stone-500 dark:text-stone-400 mt-2 text-sm sm:text-base max-w-2xl">
              {company.storeDescription || `Nuestra tienda es tu destino para encontrar productos de calidad en ${company.category || 'el sector agroindustrial'}. 
              Aquí descubrirás una selección cuidada de productos frescos, insumos certificados y soluciones para tu negocio. 
              Cada producto proviene directamente de nuestra operación, garantizando trazabilidad, frescura y el mejor precio. 
              Explora nuestras categorías y encuentra exactamente lo que necesitas para tu operación.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-4 sm:mt-0 sm:ml-6 flex-shrink-0">
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800">
              <Store className="w-5 h-5 text-green-700 dark:text-green-400" />
              <span className="text-sm font-semibold text-green-700 dark:text-green-400">Tienda Oficial</span>
            </div>
            {company.verified && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800">
                <ShieldCheck className="w-5 h-5 text-amber-700 dark:text-amber-400" />
                <span className="text-sm font-semibold text-amber-700 dark:text-amber-400">Verificada</span>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
          <div className="flex items-center gap-3 p-4 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-700">
            <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <Package className="w-5 h-5 text-green-700 dark:text-green-400" />
            </div>
            <div>
              <p className="text-[11px] text-stone-400 dark:text-stone-500">Productos</p>
              <p className="font-bold text-stone-800 dark:text-white">{company.stats?.products || '0'}+</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-700">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <Truck className="w-5 h-5 text-blue-700 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-[11px] text-stone-400 dark:text-stone-500">Envíos a</p>
              <p className="font-bold text-stone-800 dark:text-white">{company.shippingRegions || 'Todo Colombia'}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-700">
            <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
              <Search className="w-5 h-5 text-amber-700 dark:text-amber-400" />
            </div>
            <div>
              <p className="text-[11px] text-stone-400 dark:text-stone-500">Categorías</p>
              <p className="font-bold text-stone-800 dark:text-white">{company.stats?.categories || '5'}+</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 rounded-xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-700">
            <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-purple-700 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-[11px] text-stone-400 dark:text-stone-500">Garantía</p>
              <p className="font-bold text-stone-800 dark:text-white">Calidad</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}