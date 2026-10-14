import { useState, useEffect } from 'react';
import { TrendingUp, AlertTriangle, Globe2, Ship, PackagePlus, Plus, Gavel, Info } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useOpportunities } from '../context/OpportunityContext';
import OpportunityCard from '../components/home/OpportunityCard';
import OpportunityDetailModal from '../components/ui/OpportunityDetailModal';
import PublishOpportunityModal from '../components/ui/PublishOpportunityModal';
import OpportunityAccessModal from '../components/ui/OpportunityAccessModal';
import SectionHeader from '../components/layout/SectionHeader';
import AuctionLotCard from '../components/auctions/AuctionLotCard';
import AuctionDetailModal from '../components/auctions/AuctionDetailModal';
import { companies, auctionLots } from '../data/mockData';
import { lotSchedule } from '../utils/auction';

const companyById = new Map(companies.map((c) => [c.id, c]));

const TABS = [
  {
    id: 'nacional',
    label: 'Nacionales',
    icon: TrendingUp,
    desc: 'Empresas colombianas que ofrecen o buscan oportunidades de negocio dentro del país.',
    caution: null,
  },
  {
    id: 'internacional',
    label: 'Internacionales',
    icon: Globe2,
    desc: 'Todo lo que cruza fronteras: oportunidades de exportación (vender tus productos al exterior) e importación (traer productos desde el exterior). Empresas que buscan importar encuentran aquí proveedores internacionales.',
    caution: {
      title: 'Precaución — Operaciones internacionales',
      text: 'Por el momento, todo lo relacionado con aduanas, logística internacional y trámites de exportación e importación se realizará directamente entre las partes. CropFind no interviene en estos procesos.',
    },
  },
  {
    id: 'subastas',
    label: 'Subastas',
    icon: Gavel,
    desc: 'Lotes de cosecha futura: el productor subasta su próxima producción y el comprador asegura volumen, origen y precio antes de cosechar.',
    caution: null,
    info: {
      title: 'Cómo funciona la subasta',
      text: 'Solo empresas verificadas pueden publicar lotes y pujar. El anticipo, la tolerancia de calidad y la penalidad por incumplimiento quedan pactados en los términos de cada lote.',
    },
  },
];

const INTL_FILTERS = [
  { id: 'exportacion', label: 'Exportación', icon: Ship, desc: 'Vende tus productos al exterior' },
  { id: 'importacion', label: 'Importación', icon: PackagePlus, desc: 'Trae productos desde el exterior' },
];

export default function OpportunitiesPage() {
  const { user, openAuth } = useAuth();
  const { allOpportunities, publishOpportunity } = useOpportunities();
  const [searchParams, setSearchParams] = useSearchParams();
  const [intlFilter, setIntlFilter] = useState('exportacion');
  const [selected, setSelected] = useState(null);
  const [publishing, setPublishing] = useState(false);
  const [accessReason, setAccessReason] = useState(null);
  const [query, setQuery] = useState('');

  // Subastas demo: los instantes reales (apertura/cierre) se calculan una sola vez
  // al montar y de allí se deriva el estado en cada tic (ver utils/auction.js).
  const [lots, setLots] = useState(() => {
    const mountedAt = Date.now();
    return auctionLots.map((lot) => ({ ...lot, ...lotSchedule(lot, mountedAt) }));
  });
  const [now, setNow] = useState(() => Date.now());
  const [selectedLot, setSelectedLot] = useState(null);

  // El tab se controla desde la URL (?tab=nacional|internacional|subastas).
  const tabParam = searchParams.get('tab');
  const tab = tabParam === 'internacional' || tabParam === 'subastas' ? tabParam : 'nacional';

  // Leer filtro internacional desde URL
  useEffect(() => {
    const filter = searchParams.get('filter');
    if (filter && (filter === 'exportacion' || filter === 'importacion')) {
      setIntlFilter(filter);
    }
  }, [searchParams]);

  // Auto-abrir oportunidad desde URL (?opp=ID) - solo una vez al montar
  useEffect(() => {
    const oppId = searchParams.get('opp');
    if (oppId) {
      const opp = allOpportunities.find((o) => o.id === Number(oppId));
      if (opp) {
        if (opp.scope === 'nacional') {
          const next = new URLSearchParams(searchParams);
          next.set('tab', 'nacional');
          next.delete('opp');
          setSearchParams(next, { replace: true });
        } else {
          const filter = opp.scope === 'importacion' ? 'importacion' : 'exportacion';
          const next = new URLSearchParams(searchParams);
          next.set('tab', 'internacional');
          next.set('filter', filter);
          next.delete('opp');
          setSearchParams(next, { replace: true });
        }
        setSelected(opp);
      }
    }
  }, []); // Solo al montar

  // Reloj de 1 s para las cuentas regresivas, activo solo en la pestaña de subastas.
  useEffect(() => {
    if (tab !== 'subastas') return undefined;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [tab]);

  const setTab = (id) => {
    if (id === 'nacional' || id === 'internacional' || id === 'subastas') {
      const next = new URLSearchParams(searchParams);
      next.set('tab', id);
      if (id !== 'internacional') {
        next.delete('filter');
      }
      setSearchParams(next, { replace: true });
    }
  };

  const handleBid = (lotId, amount) => {
    setLots((prev) =>
      prev.map((lot) => (lot.id === lotId ? { ...lot, currentBid: amount, bids: lot.bids + 1 } : lot))
    );
    setSelectedLot((prev) =>
      prev && prev.id === lotId ? { ...prev, currentBid: amount, bids: prev.bids + 1 } : prev
    );
  };

  const setIntlFilterWithUrl = (filter) => {
    setIntlFilter(filter);
    const next = new URLSearchParams(searchParams);
    next.set('filter', filter);
    setSearchParams(next, { replace: true });
  };

  const normalize = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const list = allOpportunities
    .filter((o) => {
      if (tab === 'nacional') return o.scope === 'nacional';
      return o.scope === intlFilter;
    })
    .filter((o) =>
      query.trim()
        ? [o.title, o.description, o.companyName].some((f) => normalize(f).includes(normalize(query)))
        : true
    );

  const lotList = lots.filter((lot) => {
    if (!query.trim()) return true;
    const company = companyById.get(lot.companyId);
    return [lot.crop, lot.category, lot.region, company?.name].some((field) =>
      normalize(field).includes(normalize(query))
    );
  });

  const counts = {
    nacional: allOpportunities.filter((o) => o.scope === 'nacional').length,
    internacional: allOpportunities.filter((o) => o.scope !== 'nacional').length,
    subastas: lots.length,
  };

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

  const active = TABS.find((t) => t.id === tab);
  const activeIntlFilter = INTL_FILTERS.find((f) => f.id === intlFilter);

  return (
    <main className="min-h-screen bg-stone-50 pb-20">
      <SectionHeader
        title="Oportunidades"
        accent="de Negocio"
        message="Conecta tu empresa con oportunidades nacionales e internacionales: exporta tus productos al mundo o importa desde el exterior. Solo empresas verificadas por CropFind pueden acceder y contactar."
        search={{
          value: query,
          onChange: setQuery,
          onClear: () => setQuery(''),
          placeholder: tab === 'subastas' ? 'Buscar lotes de subasta...' : 'Buscar oportunidades...',
        }}
        actions={
          <button
            onClick={openPublish}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-green-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-green-900/30 transition-all hover:bg-green-400 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            Publicar oportunidad
          </button>
        }
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Barra de filtros: alcance + sub-filtro internacional */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Selector de alcance */}
          <div className="inline-flex w-full rounded-2xl border border-stone-200 bg-white p-1 shadow-sm sm:w-auto">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all sm:flex-none ${
                  tab === t.id
                    ? 'bg-green-700 text-white shadow-md shadow-green-900/20'
                    : 'text-stone-500 hover:text-green-700'
                }`}
              >
                <t.icon className="h-4 w-4" />
                {t.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    tab === t.id ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-500'
                  }`}
                >
                  {counts[t.id]}
                </span>
              </button>
            ))}
          </div>

          {/* Sub-filtro internacional */}
          {tab === 'internacional' && (
            <div className="inline-flex w-full rounded-2xl border border-blue-100 bg-blue-50 p-1 sm:w-auto">
              {INTL_FILTERS.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setIntlFilterWithUrl(f.id)}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all sm:flex-none ${
                    intlFilter === f.id
                      ? 'bg-blue-700 text-white shadow-md shadow-blue-900/20'
                      : 'text-blue-700/70 hover:text-blue-800'
                  }`}
                >
                  <f.icon className="h-4 w-4" />
                  {f.label}
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      intlFilter === f.id ? 'bg-white/20 text-white' : 'bg-white text-blue-700/70'
                    }`}
                  >
                    {allOpportunities.filter((o) => o.scope === f.id).length}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Descripción del módulo */}
        <p className="mb-6 max-w-3xl text-sm text-stone-500">{active.desc}</p>

        {/* Precaución */}
        {active.caution && (
          <div className="mb-8 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600" />
            <div>
              <div className="text-xs font-bold text-amber-800">{active.caution.title}</div>
              <p className="mt-0.5 text-xs leading-relaxed text-amber-700">{active.caution.text}</p>
            </div>
          </div>
        )}

        {/* Explicación del módulo (subastas) */}
        {active.info && (
          <div className="mb-8 flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-4">
            <Info className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-600" />
            <div>
              <div className="text-xs font-bold text-green-900">{active.info.title}</div>
              <p className="mt-0.5 text-xs leading-relaxed text-green-800">{active.info.text}</p>
            </div>
          </div>
        )}

        {/* Grid */}
        {tab === 'subastas' ? (
          lotList.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {lotList.map((lot) => (
                <AuctionLotCard
                  key={lot.id}
                  lot={lot}
                  company={companyById.get(lot.companyId)}
                  now={now}
                  onSelect={setSelectedLot}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-white border border-dashed border-stone-300 p-12 text-center text-stone-400 text-sm">
              No hay lotes de subasta que coincidan con tu búsqueda.
            </div>
          )
        ) : list.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {list.map((opp) => (
              <OpportunityCard key={opp.id} opp={opp} onSelect={setSelected} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white border border-dashed border-stone-300 p-12 text-center text-stone-400 text-sm">
            {tab === 'internacional'
              ? `Aún no hay oportunidades de ${activeIntlFilter?.label.toLowerCase()} en este módulo.`
              : 'Aún no hay oportunidades en este módulo.'}
          </div>
        )}

        {/* Nota de acceso */}
        {user && !user.verified && tab !== 'subastas' && (
          <p className="text-center text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mt-8">
            Tu cuenta está en revisión: cuando el equipo de CropFind valide tu empresa podrás entrar a todas las oportunidades.
          </p>
        )}
      </div>

      <OpportunityDetailModal opp={selected} onClose={() => setSelected(null)} />
      <AuctionDetailModal
        lot={selectedLot}
        company={selectedLot ? companyById.get(selectedLot.companyId) : undefined}
        now={now}
        onClose={() => setSelectedLot(null)}
        onBid={handleBid}
      />
      <PublishOpportunityModal
        open={publishing}
        onClose={() => setPublishing(false)}
        onPublish={(form) => {
          const result = publishOpportunity(form);
          if (result?.ok) {
            const scope = result.opportunity.scope;
            if (scope === 'nacional') setTab('nacional');
            else {
              setTab('internacional');
              setIntlFilterWithUrl(scope);
            }
          }
          return result;
        }}
        companyName={user?.empresa}
        verified={user?.verified}
      />
      <OpportunityAccessModal
        reason={accessReason}
        onClose={() => setAccessReason(null)}
        onLogin={() => { setAccessReason(null); openAuth('login'); }}
        onRegister={() => { setAccessReason(null); openAuth('register'); }}
      />
    </main>
  );
}