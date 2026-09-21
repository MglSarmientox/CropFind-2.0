import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Clock3, Newspaper, Search } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { agroNews } from '../data/agroNews';

export default function NewsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('Todas');
  const categories = ['Todas', ...Array.from(new Set(agroNews.map((news) => news.category)))];
  const visibleNews = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return agroNews.filter((news) => {
      const matchesCategory = activeCategory === 'Todas' || news.category === activeCategory;
      const matchesQuery = !normalizedQuery || `${news.title} ${news.summary} ${news.category}`.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [activeCategory, query]);
  const selectedNews = agroNews.find((news) => news.id === searchParams.get('news'));

  return (
    <main className="min-h-screen bg-stone-50 pt-16">
      <section className="bg-green-950 px-4 py-12 text-white sm:py-16">
        <div className="mx-auto max-w-7xl">
          <button onClick={() => navigate('/')} className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-green-200 transition hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Volver al inicio
          </button>
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-green-200"><Newspaper className="h-3.5 w-3.5" /> Actualidad agroindustrial</div>
              <h1 className="text-4xl font-black tracking-tight sm:text-5xl" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Noticias del agro</h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-green-100/75">Precios, comercio, innovación y actualidad del campo para mantenerte al día.</p>
            </div>
            <div className="flex w-full items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-sm lg:max-w-sm">
              <Search className="h-5 w-5 text-green-300" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar noticias..." className="w-full bg-transparent text-sm text-white outline-none placeholder:text-green-200/60" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {selectedNews && (
          <article className="mb-8 overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-lg">
            <div className="grid md:grid-cols-2">
              <img src={selectedNews.image} alt={selectedNews.title} className="h-64 w-full object-cover md:h-full" />
              <div className="p-6 sm:p-8">
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">{selectedNews.category}</span>
                <h2 className="mt-4 text-2xl font-black leading-tight text-stone-800">{selectedNews.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-stone-600">{selectedNews.summary}</p>
                <div className="mt-5 flex items-center gap-1 text-xs text-stone-400"><Clock3 className="h-3.5 w-3.5" /> {selectedNews.date}</div>
                <button onClick={() => navigate('/noticias')} className="mt-6 text-xs font-bold text-green-700">Ver todas las noticias</button>
              </div>
            </div>
          </article>
        )}
        <div className="mb-8 flex gap-2 overflow-x-auto pb-1">
          {categories.map((category) => (
            <button key={category} onClick={() => setActiveCategory(category)} className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${activeCategory === category ? 'bg-green-700 text-white shadow-md' : 'border border-stone-200 bg-white text-stone-600 hover:border-green-300 hover:text-green-700'}`}>
              {category}
            </button>
          ))}
        </div>

        {visibleNews.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-stone-300 bg-white p-12 text-center text-sm text-stone-500">No encontramos noticias con ese criterio.</div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleNews.map((news) => (
              <article key={news.id} className="group flex flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
                <div className="h-56 overflow-hidden bg-stone-200"><img src={news.image} alt={news.title} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /></div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-3"><span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700">{news.category}</span><span className="flex items-center gap-1 text-[10px] text-stone-400"><Clock3 className="h-3 w-3" />{news.date}</span></div>
                  <h2 className="mt-4 text-xl font-bold leading-snug text-stone-800">{news.title}</h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-500">{news.summary}</p>
                  <button className="mt-6 inline-flex items-center gap-1 self-start text-xs font-bold text-green-700">Leer noticia <ArrowRight className="h-3.5 w-3.5" /></button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
