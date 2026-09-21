import { useState } from 'react';
import { ArrowRight, TrendingUp, Globe2, Ship, PackagePlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useOpportunities } from '../../context/OpportunityContext';
import OpportunityCard from './OpportunityCard';
import OpportunityDetailModal from '../ui/OpportunityDetailModal';

export default function OpportunitiesSection() {
  const navigate = useNavigate();
  const { allOpportunities } = useOpportunities();
  const [selected, setSelected] = useState(null);

  const preview = allOpportunities.filter((o) => o.scope === 'nacional').slice(0, 4);
  const intlCount = allOpportunities.filter((o) => o.scope !== 'nacional').length;

  return (
    <section id="oportunidades" className="py-20 bg-stone-50 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-semibold mb-3">
              <TrendingUp className="w-3.5 h-3.5" />
              Tablón de Oportunidades
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-800" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Oportunidades Comerciales
            </h2>
            <p className="text-stone-500 text-sm mt-1">
              Nacionales e internacionales: exporta e importa con conexiones de negocio para empresas verificadas
            </p>
          </div>
          <button
            onClick={() => navigate('/oportunidades')}
            className="flex items-center gap-2 text-green-700 font-semibold text-sm hover:text-green-600 transition-colors flex-shrink-0"
          >
            Ver todas las oportunidades
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Avance rápido de módulos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-10">
          {[
            { icon: TrendingUp, label: 'Nacionales', scope: 'nacional', desc: 'Empresas del país ofreciendo y buscando negocios' },
            { icon: Globe2, label: 'Internacionales', scope: 'internacional', desc: 'Exportaciones e importaciones con el mundo' },
          ].map((m) => (
            <button
              key={m.label}
              onClick={() => navigate(`/oportunidades?tab=${m.scope}`)}
              className="flex items-center gap-3 rounded-2xl bg-white border border-stone-100 p-4 text-left hover:border-green-300 hover:shadow-md transition-all group"
            >
              <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0 group-hover:bg-green-600 transition-colors">
                <m.icon className="w-5 h-5 text-green-700 group-hover:text-white" />
              </div>
              <div>
                <div className="text-sm font-bold text-stone-800">{m.label}</div>
                <div className="text-[11px] text-stone-500 leading-snug">{m.desc}</div>
              </div>
              <div className="ml-auto flex gap-1.5 flex-shrink-0">
                {m.label === 'Internacionales' && (
                  <>
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-blue-50 text-blue-700 text-[10px] font-semibold border border-blue-200">
                      <Ship className="w-3 h-3" /> Exportar
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-amber-50 text-amber-700 text-[10px] font-semibold border border-amber-200">
                      <PackagePlus className="w-3 h-3" /> Importar
                    </span>
                  </>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {preview.map((opp) => (
            <OpportunityCard key={opp.id} opp={opp} onSelect={setSelected} />
          ))}
        </div>

        <div className="mt-8 text-center">
          <button
            onClick={() => navigate('/oportunidades')}
            className="inline-flex items-center gap-2 text-green-700 font-semibold text-sm hover:text-green-600 transition-colors"
          >
            Explorar las {allOpportunities.length} oportunidades publicadas ({intlCount} internacionales)
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <OpportunityDetailModal opp={selected} onClose={() => setSelected(null)} />
    </section>
  );
}