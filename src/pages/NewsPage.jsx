import { useState } from 'react';
import { ArrowLeft, Newspaper, Search } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import NoticiasFeed from '../components/news/NoticiasFeed';
import { useNoticias } from '../hooks/useNoticias';

export default function NewsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const { noticias, loading, error, isDemo, reload } = useNoticias();
  const selectedId = searchParams.get('news');

  const handleSelect = (noticia) => {
    setSearchParams({ news: noticia.id }, { replace: true });
  };

  const handleClearSelection = () => {
    setSearchParams({}, { replace: true });
  };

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
        <NoticiasFeed
          noticias={noticias}
          loading={loading}
          error={error}
          isDemo={isDemo}
          query={query}
          selectedId={selectedId}
          onSelect={handleSelect}
          onClearSelection={handleClearSelection}
          onRetry={reload}
        />
      </section>
    </main>
  );
}
