import { useState, useEffect } from 'react';
import { TrendingUp, AlertTriangle, Globe2, ArrowLeft, Ship, PackagePlus, Plus } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useOpportunities } from '../context/OpportunityContext';
import OpportunityCard from '../components/home/OpportunityCard';
import OpportunityDetailModal from '../components/ui/OpportunityDetailModal';
import PublishOpportunityModal from '../components/ui/PublishOpportunityModal';
import OpportunityAccessModal from '../components/ui/OpportunityAccessModal';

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
];

const INTL_FILTERS = [
  { id: 'exportacion', label: 'Exportación', icon: Ship, desc: 'Vende tus productos al exterior' },
  { id: 'importacion', label: 'Importación', icon: PackagePlus, desc: 'Trae productos desde el exterior' },
];

export default function OpportunitiesPage() {
  const navigate = useNavigate();
  const { user, openAuth } = useAuth();
  const { allOpportunities, publishOpportunity } = useOpportunities();
  const [searchParams, setSearchParams] = useSearchParams();
  const [intlFilter, setIntlFilter] = useState('exportacion');
  const [selected, setSelected] = useState(null);
  const [publishing, setPublishing] = useState(false);
  const [accessReason, setAccessReason] = useState(null);

  // El tab se controla desde la URL (?tab=nacional|internacional).
  const tab = searchParams.get('tab') === 'internacional' ? 'internacional' : 'nacional';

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

  const setTab = (id) => {
    if (id === 'nacional' || id === 'internacional') {
      const next = new URLSearchParams(searchParams);
      next.set('tab', id);
      if (id === 'nacional') {
        next.delete('filter');
      }
      setSearchParams(next, { replace: true });
    }
  };

  const setIntlFilterWithUrl = (filter) => {
    setIntlFilter(filter);
    const next = new URLSearchParams(searchParams);
    next.set('filter', filter);
    setSearchParams(next, { replace: true });
  };

  const list = allOpportunities.filter((o) => {
    if (tab === 'nacional') return o.scope === 'nacional';
    return o.scope === intlFilter;
  });

  const counts = {
    nacional: allOpportunities.filter((o) => o.scope === 'nacional').length,
    internacional: allOpportunities.filter((o) => o.scope !== 'nacional').length,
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
    <main className="min-h-screen bg-stone-50 pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Encabezado */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-1.5 text-stone-400 hover:text-stone-600 text-xs font-semibold mb-4 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver al inicio
          </button>
          <div className="flex items-center gap-2 text-amber-600 text-xs font-semibold mb-2">
            <TrendingUp className="w-4 h-4" />
            TABLÓN DE OPORTUNIDADES
          </div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 mb-2" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                Oportunidades de Negocio
              </h1>
              <p className="text-stone-500 text-sm max-w-2xl">
                Conecta tu empresa con oportunidades nacionales e internacionales: exporta tus productos al mundo o
                importa desde el exterior. Solo empresas <b>verificadas por CropFind</b> pueden acceder y contactar.
              </p>
            </div>
            <button
              onClick={openPublish}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-green-700 hover:bg-green-600 text-white text-sm font-bold shadow-lg shadow-green-900/20 flex-shrink-0"
            >
              <Plus className="w-4 h-4" />
              Publicar oportunidad
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border text-sm font-semibold transition-all ${
                tab === t.id
                  ? 'bg-green-700 border-green-700 text-white shadow-lg shadow-green-900/20'
                  : 'bg-white border-stone-200 text-stone-600 hover:border-green-300 hover:text-green-700'
              }`}
            >
              <t.icon className="w-4 h-4" />
              {t.label}
              <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                tab === t.id ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-500'
              }`}>
                {counts[t.id]}
              </span>
            </button>
          ))}
        </div>

        {/* Descripción del módulo */}
        <p className="text-stone-500 text-sm mb-6 max-w-3xl">{active.desc}</p>

        {/* Precaución */}
        {active.caution && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 mb-8">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-amber-800 text-xs">{active.caution.title}</div>
              <p className="text-amber-700 text-xs leading-relaxed mt-0.5">{active.caution.text}</p>
            </div>
          </div>
        )}

        {/* Sub-filtros internacionales */}
        {tab === 'internacional' && (
          <div className="flex flex-wrap gap-3 mb-8">
            {INTL_FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setIntlFilterWithUrl(f.id)}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl border text-sm font-semibold transition-all ${
                  intlFilter === f.id
                    ? 'bg-blue-700 border-blue-700 text-white shadow-lg shadow-blue-900/20'
                    : 'bg-white border-stone-200 text-stone-600 hover:border-blue-300 hover:text-blue-700'
                }`}
              >
                <f.icon className="w-4 h-4" />
                {f.label}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                  intlFilter === f.id ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-500'
                }`}>
                  {allOpportunities.filter((o) => o.scope === f.id).length}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Grid */}
        {list.length > 0 ? (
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
        {user && !user.verified && (
          <p className="text-center text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mt-8">
            Tu cuenta está en revisión: cuando el equipo de CropFind valide tu empresa podrás entrar a todas las oportunidades.
          </p>
        )}
      </div>

      <OpportunityDetailModal opp={selected} onClose={() => setSelected(null)} />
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