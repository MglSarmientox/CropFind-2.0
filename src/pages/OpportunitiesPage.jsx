import { useState, useEffect, useMemo, useCallback } from 'react';
import { Info, Plus, Sprout, Gavel } from 'lucide-react';
import { toast } from 'sonner';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useOpportunities } from '../context/OpportunityContext';
import OpportunityCard from '../components/home/OpportunityCard';
import OpportunityDetailModal from '../components/ui/OpportunityDetailModal';
import PublishOpportunityModal from '../components/ui/PublishOpportunityModal';
import PublishAuctionModal from '../components/ui/PublishAuctionModal';
import OpportunityAccessModal from '../components/ui/OpportunityAccessModal';
import PageHero from '../components/layout/PageHero';
import AuctionLotCard from '../components/auctions/AuctionLotCard';
import AuctionDetailModal from '../components/auctions/AuctionDetailModal';
import { companies, auctionLots } from '../data/mockData';
import { lotSchedule } from '../utils/auction';

const companyById = new Map(companies.map((c) => [c.id, c]));

const normalize = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// Constante estable: el array de valuePoints no cambia nunca, no hace falta
// recrearlo en cada render de la página.
const VALUE_POINTS = ['Empresas verificadas', 'Contacto directo', 'Cosecha nacional', 'Sin intermediarios'];

const TABS = [
  {
    id: 'cosechas',
    label: 'Cosechas',
    icon: Sprout,
    ghost: 'COSECHAS',
    accent: 'de Cosecha',
    heroBadge: { icon: Sprout, label: 'Oportunidades de cosecha', shortLabel: 'Oportunidades' },
    heroDescription: 'Compra y vende lotes de cosecha con productores verificados. Solicita, cotiza y cierra acuerdos directos, sin intermediarios.',
    desc: 'Empresas colombianas que ofrecen o buscan lotes de cosecha: solicitudes de compra y ofertas de producto dentro del país.',
    keywords: ['Café', 'Cacao', 'Aguacate Hass', 'Frutas', 'Lácteos'],
    placeholder: 'Buscar cosechas, cultivos o empresas...',
    empty: 'Aún no hay cosechas publicadas en este módulo.',
    caution: null,
  },
  {
    id: 'subastas',
    label: 'Subastas',
    icon: Gavel,
    ghost: 'SUBASTAS',
    accent: 'de Subasta',
    heroBadge: { icon: Gavel, label: 'Subastas de cosecha futura', shortLabel: 'Subastas' },
    heroDescription: 'Puja por la próxima producción de productores verificados: asegura volumen, origen y precio antes de que se coseche.',
    desc: 'Lotes de cosecha futura: el productor subasta su próxima producción y el comprador asegura volumen, origen y precio antes de cosechar.',
    keywords: ['Café', 'Cacao', 'Aguacate'],
    placeholder: 'Buscar lotes de subasta...',
    empty: 'No hay lotes de subasta que coincidan con tu búsqueda.',
    caution: null,
    info: {
      title: 'Cómo funciona la subasta',
      text: 'Solo empresas verificadas pueden publicar lotes y pujar. Cada lote incluye ficha técnica (variedad y puntaje de calidad), logística (empaque, términos de entrega y cobertura de envío), disponibilidad de inspección y garantías de participación. El anticipo, la tolerancia de calidad y la penalidad por incumplimiento quedan pactados en los términos de cada lote.',
    },
  },
];

export default function OpportunitiesPage() {
  const { user, openAuth } = useAuth();
  const { allOpportunities, publishOpportunity } = useOpportunities();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selected, setSelected] = useState(null);
  const [publishing, setPublishing] = useState(false);
  const [publishingLot, setPublishingLot] = useState(false);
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

  // El tab se controla desde la URL (?tab=cosechas|subastas). El valor antiguo
  // "nacional" se conserva como alias para no romper enlaces guardados.
  const tabParam = searchParams.get('tab');
  const tab = tabParam === 'subastas' ? 'subastas' : 'cosechas';

  // Auto-abrir oportunidad desde URL (?opp=ID) - solo una vez al montar
  useEffect(() => {
    const oppId = searchParams.get('opp');
    if (!oppId) return;
    const opp = allOpportunities.find((o) => o.id === Number(oppId));
    if (!opp) return;
    const next = new URLSearchParams(searchParams);
    next.set('tab', 'cosechas');
    next.delete('opp');
    setSearchParams(next, { replace: true });
    setSelected(opp);
  }, []); // Solo al montar

  // Auto-abrir subasta desde URL (?subasta=ID) - solo una vez al montar
  useEffect(() => {
    const lotId = searchParams.get('subasta');
    if (!lotId) return;
    const lot = lots.find((l) => String(l.id) === String(lotId));
    if (!lot) return;
    const next = new URLSearchParams(searchParams);
    next.set('tab', 'subastas');
    next.delete('subasta');
    setSearchParams(next, { replace: true });
    setSelectedLot(lot);
  }, []); // Solo al montar

  // Reloj de 1 s para las cuentas regresivas, activo solo en la pestaña de subastas.
  useEffect(() => {
    if (tab !== 'subastas') return undefined;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [tab]);

  const setTab = useCallback((id) => {
    if (id !== 'cosechas' && id !== 'subastas') return;
    const next = new URLSearchParams(searchParams);
    next.set('tab', id);
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams]);

  const handleBid = (lotId, amount) => {
    setLots((prev) =>
      prev.map((lot) => (lot.id === lotId ? { ...lot, currentBid: amount, bids: lot.bids + 1 } : lot))
    );
    setSelectedLot((prev) =>
      prev && prev.id === lotId ? { ...prev, currentBid: amount, bids: prev.bids + 1 } : prev
    );
  };

  const handlePublishAuction = (form) => {
    const mountedAt = Date.now();
    const unitLabel = form.unit === 'Toneladas' ? 'Ton' : form.unit;
    const volumeNum = Number(form.volume) || 0;
    const weightKg = Number(form.weightKg) || (form.unit === 'Toneladas' ? volumeNum * 1000 : volumeNum);
    const lot = {
      id: Date.now(),
      crop: form.crop.trim(),
      category: form.category,
      companyId: user?.id ?? 'mine',
      companyName: user?.empresa,
      region: form.region.trim(),
      description: form.description.trim(),
      variety: form.variety.trim(),
      cupScore: form.cupScore.trim(),
      volume: `${volumeNum.toLocaleString('es-CO')} ${unitLabel}`,
      weightKg,
      harvestWindow: form.harvestWindow.trim(),
      unit: 'kg',
      basePrice: Number(form.basePrice) || 0,
      currentBid: null,
      minIncrement: Number(form.minIncrement) || 0,
      bids: 0,
      depositPercent: Number(form.depositPercent) || 0,
      participationGuarantee: form.participationGuarantee.trim(),
      qualityTolerance: form.qualityTolerance.trim(),
      packaging: form.packaging.trim(),
      deliveryTerms: form.deliveryTerms.trim(),
      inspection: form.inspection.trim(),
      shipping: form.shipping,
      penalty: form.penalty.trim(),
      certifications: form.certifications,
      attachmentName: form.attachmentName || '',
      bidHistory: [],
      status: 'en_vivo',
      closesInHours: Number(form.closesInHours) || 72,
      image: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80',
    };
    setLots((prev) => [{ ...lot, ...lotSchedule(lot, mountedAt) }, ...prev]);
    toast.success(`Lote "${lot.crop}" publicado por $${lot.basePrice.toLocaleString('es-CO')}.`);
    setTab('subastas');
    return { ok: true, lot };
  };

  // Filtros memoizados: el reloj de 1 s (setNow) re-renderiza la página entera
  // cada segundo; sin memo, los filtros y el sort se re-ejecutaban íntegros en
  // cada tic aunque la consulta no hubiera cambiado.
  const trimmedQuery = query.trim();
  const normalizedQuery = trimmedQuery ? normalize(trimmedQuery) : '';

  // Solo oportunidades de cosecha (nacional): las publicadas antes con alcance
  // internacional quedan fuera hasta la fase 2.
  const cosechas = useMemo(
    () => allOpportunities.filter((o) => o.scope === 'nacional'),
    [allOpportunities],
  );

  const list = useMemo(() => {
    if (!normalizedQuery) return cosechas;
    return cosechas.filter((o) =>
      [o.title, o.description, o.company, o.companyName].some((f) => normalize(f).includes(normalizedQuery)),
    );
  }, [cosechas, normalizedQuery]);

  const lotList = useMemo(() => {
    if (!normalizedQuery) return lots;
    return lots.filter((lot) => {
      const company = companyById.get(lot.companyId);
      return [lot.crop, lot.category, lot.region, company?.name].some((field) =>
        normalize(field).includes(normalizedQuery),
      );
    });
  }, [lots, normalizedQuery]);

  const active = TABS.find((t) => t.id === tab);

  const heroTabs = useMemo(
    () => TABS.map((t) => ({
      id: t.id,
      label: t.label,
      icon: t.icon,
      count: t.id === 'subastas' ? lots.length : cosechas.length,
    })),
    [lots.length, cosechas.length],
  );

  const clearQuery = useCallback(() => setQuery(''), []);

  const closeSelected = useCallback(() => setSelected(null), []);
  const closeSelectedLot = useCallback(() => setSelectedLot(null), []);
  const closePublishing = useCallback(() => setPublishing(false), []);
  const closePublishingLot = useCallback(() => setPublishingLot(false), []);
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
    if (tab === 'subastas') {
      setPublishingLot(true);
    } else {
      setPublishing(true);
    }
  };

  return (
    <main className="min-h-screen bg-stone-50 pb-20">
      <PageHero
        badge={active.heroBadge}
        ghost={active.ghost}
        title="Oportunidades"
        accent={active.accent}
        description={active.heroDescription}
        tabs={heroTabs}
        activeTab={tab}
        onTabChange={setTab}
        search={{
          value: query,
          onChange: setQuery,
          onClear: clearQuery,
          placeholder: active.placeholder,
        }}
        keywords={active.keywords}
        onKeyword={setQuery}
        right={
          <button
            onClick={openPublish}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-green-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-green-900/30 transition-all hover:bg-green-400 active:scale-95 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">{tab === 'subastas' ? 'Publicar subasta' : 'Publicar oportunidad'}</span>
            <span className="sm:hidden">Publicar</span>
          </button>
        }
        valuePoints={VALUE_POINTS}
      />

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        {/* Descripción del módulo activo */}
        <p className="max-w-3xl text-sm leading-relaxed text-stone-500">{active.desc}</p>

        {/* Explicación del módulo (subastas) */}
        {active.info && (
          <div className="flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-4">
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
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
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
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center text-sm text-stone-400">
              {active.empty}
            </div>
          )
        ) : list.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((opp) => (
              <OpportunityCard key={opp.id} opp={opp} onSelect={setSelected} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center text-sm text-stone-400">
            {active.empty}
          </div>
        )}

        {/* Nota de acceso */}
        {user && !user.verified && tab !== 'subastas' && (
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-xs text-amber-700">
            Tu cuenta está en revisión: cuando el equipo de CropFind valide tu empresa podrás entrar a todas las oportunidades.
          </p>
        )}
      </div>

      <OpportunityDetailModal opp={selected} onClose={closeSelected} />
      <AuctionDetailModal
        lot={selectedLot}
        company={selectedLot ? companyById.get(selectedLot.companyId) : undefined}
        now={now}
        onClose={closeSelectedLot}
        onBid={handleBid}
      />
      <PublishOpportunityModal
        open={publishing}
        onClose={closePublishing}
        onPublish={(form) => {
          const result = publishOpportunity(form);
          if (result?.ok) setTab('cosechas');
          return result;
        }}
        companyName={user?.empresa}
        verified={user?.verified}
      />
      <PublishAuctionModal
        open={publishingLot}
        onClose={closePublishingLot}
        onPublish={handlePublishAuction}
        company={{ name: user?.empresa, verified: user?.verified }}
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
