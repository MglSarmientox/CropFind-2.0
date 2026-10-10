import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import NoticiasFeed from '../components/news/NoticiasFeed';
import { useNoticias } from '../hooks/useNoticias';
import SectionHeader from '../components/layout/SectionHeader';

export default function NewsPage() {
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
    <main className="min-h-screen bg-stone-50">
      <SectionHeader
        title="Noticias"
        accent="del agro"
        message="Precios, comercio, innovación y actualidad del campo para mantenerte al día."
        search={{
          value: query,
          onChange: setQuery,
          onClear: () => setQuery(''),
          placeholder: 'Buscar noticias...',
        }}
      />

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
