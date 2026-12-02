import { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus, Sprout } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useOpportunities } from '../context/OpportunityContext';
import OpportunityCard from '../components/home/OpportunityCard';
import OpportunityDetailModal from '../components/ui/OpportunityDetailModal';
import PublishOpportunityModal from '../components/ui/PublishOpportunityModal';
import OpportunityAccessModal from '../components/ui/OpportunityAccessModal';
import PageHero from '../components/layout/PageHero';

const normalize = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const VALUE_POINTS = ['Empresas verificadas', 'Contacto directo', 'Negocio nacional', 'Sin intermediarios'];

export default function OpportunitiesPage() {
  const { user, openAuth } = useAuth();
  const { allOpportunities, publishOpportunity } = useOpportunities();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selected, setSelected] = useState(null);
  const [publishing, setPublishing] = useState(false);
  const [accessReason, setAccessReason] = useState(null);
  const [query, setQuery] = useState('');

  // Auto-abrir oportunidad desde URL (?opp=ID) - solo una vez al montar
  useEffect(() => {
    const oppId = searchParams.get('opp');
    if (!oppId) return;
    const opp = allOpportunities.find((o) => o.id === Number(oppId));
    if (!opp) return;
    const next = new URLSearchParams(searchParams);
    next.delete('opp');
    next.delete('tab');
    next.delete('subasta');
    setSearchParams(next, { replace: true });
    setSelected(opp);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const trimmedQuery = query.trim();
  const normalizedQuery = trimmedQuery ? normalize(trimmedQuery) : '';

  const list = useMemo(() => {
    const base = allOpportunities.filter((o) => o.scope === 'nacional');
    if (!normalizedQuery) return base;
    return base.filter((o) =>
      [o.title, o.description, o.company, o.companyName].some((f) => normalize(f).includes(normalizedQuery))
    );
  }, [allOpportunities, normalizedQuery]);

  const clearQuery = useCallback(() => setQuery(''), []);
  const closeSelected = useCallback(() => setSelected(null), []);
  const closePublishing = useCallback(() => setPublishing(false), []);
  const closeAccess = useCallback(() => setAccessReason(null), []);

  const openPublish = () => {
    if (!user) {
      setAccessReason('login');
      return;
    }
    if (!user.verified) {
      setAccessReason('pending');
      return;
    }
    setPublishing(true);
  };

  return (
    <main className="min-h-screen bg-stone-50 pb-20">
      <PageHero
        badge={{ icon: Sprout, label: 'Oportunidades de negocio', shortLabel: 'Oportunidades' }}
        ghost="OPORTUNIDADES"
        title="Oportunidades"
        accent="de Negocio"
        description="Compra y vende con productores verificados. Publica, cotiza y cierra acuerdos directos, sin intermediarios."
        search={{
          value: query,
          onChange: setQuery,
          onClear: clearQuery,
          placeholder: 'Buscar oportunidades, cultivos o empresas...',
        }}
        keywords={['Café', 'Cacao', 'Aguacate Hass', 'Frutas', 'Lácteos']}
        onKeyword={setQuery}
        right={
          <button
            onClick={openPublish}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-green-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-green-900/30 transition-all hover:bg-green-400 active:scale-95 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Publicar oportunidad</span>
            <span className="sm:hidden">Publicar</span>
          </button>
        }
        valuePoints={VALUE_POINTS}
      />

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <p className="max-w-3xl text-sm leading-relaxed text-stone-500">
          Empresas colombianas que ofrecen o buscan productos del campo: solicitudes de compra y ofertas directas dentro del país.
        </p>

        {list.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((opp) => (
              <OpportunityCard key={opp.id} opp={opp} onSelect={setSelected} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center text-sm text-stone-400">
            No hay oportunidades que coincidan con tu búsqueda.
          </div>
        )}

        {user && !user.verified && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-xs text-amber-700">
            Tu cuenta está en revisión: cuando el equipo de CropFind valide tu empresa podrás publicar oportunidades.
          </p>
        )}
      </div>

      <OpportunityDetailModal opp={selected} onClose={closeSelected} />
      <PublishOpportunityModal
        open={publishing}
        onClose={closePublishing}
        onPublish={publishOpportunity}
        companyName={user?.empresa}
        verified={user?.verified}
      />
      <OpportunityAccessModal
        reason={accessReason}
        onClose={closeAccess}
        onLogin={() => { setAccessReason(null); openAuth('login'); }}
        onRegister={() => { setAccessReason(null); openAuth('register'); }}
      />
    </main>
  );
}
