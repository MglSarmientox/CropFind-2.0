import { useMemo } from 'react';
import { Search, ShoppingBag, Building2, TrendingUp, ArrowRight, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { products, companies } from '../../data/mockData';
import { useOpportunities } from '../../context/OpportunityContext';
import SafeImage from '../ui/SafeImage';

const normalize = (s) =>
  String(s ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const isRealImage = (v) => typeof v === 'string' && (v.startsWith('data:image') || v.startsWith('http://') || v.startsWith('https://'));

function SectionHeader({ icon: Icon, label, count, color }) {
  return (
    <div className="flex items-center gap-2 px-4 pt-3 pb-1.5">
      <Icon className={`w-3.5 h-3.5 ${color}`} />
      <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400">{label}</span>
      <span className="text-[10px] font-semibold text-stone-300">{count}</span>
    </div>
  );
}

export default function GlobalSearch({ query, onNavigate, maxItems = 4, compact = false }) {
  const navigate = useNavigate();
  const { allOpportunities } = useOpportunities();
  const q = normalize(query).trim();

  const results = useMemo(() => {
    if (!q) {
      return { products: [], companies: [], opportunities: [] };
    }
    const hit = (fields) => fields.some((f) => normalize(f).includes(q));
    const matchProducts = products
      .filter((p) => hit([p.name, p.category, p.companyName, p.description, ...(p.tags || [])]))
      .slice(0, maxItems);
    const matchCompanies = companies
      .filter((c) => hit([c.name, c.sector, c.location, c.description]))
      .slice(0, maxItems);
    const matchOpportunities = allOpportunities
      .filter((o) => hit([o.title, o.description, o.company, o.category, o.type]))
      .slice(0, maxItems);
    return { products: matchProducts, companies: matchCompanies, opportunities: matchOpportunities };
  }, [q, maxItems, allOpportunities]);

  const { products: productHits, companies: companyHits, opportunities: opportunityHits } = results;
  const totalHits = productHits.length + companyHits.length + opportunityHits.length;

  if (!q) return null;

  const go = (to) => {
    onNavigate?.();
    navigate(to);
  };

  const goToOpportunities = () => {
    onNavigate?.();
    navigate('/');
    setTimeout(() => {
      document.getElementById('oportunidades')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
  };

  const rowClass = 'w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-green-50/70 transition-colors cursor-pointer';

  return (
    <div className={`w-full bg-white rounded-2xl shadow-2xl shadow-black/20 border border-stone-100 overflow-hidden flex flex-col ${compact ? 'max-h-80' : 'max-h-[70vh]'} animate-scale-in origin-top`}>
      <div className="overflow-y-auto">
        {/* Productos */}
        {productHits.length > 0 && (
          <>
            <SectionHeader icon={ShoppingBag} label="Productos" count={productHits.length} color="text-green-600" />
            {productHits.map((p) => (
              <button type="button" key={p.id} onClick={() => go(`/empresas?search=${encodeURIComponent(q)}&product=${p.id}`)} className={rowClass}>
                <span className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0 overflow-hidden" style={{ backgroundColor: p.imageBg }}>
                  {isRealImage(p.cover) || isRealImage(p.photos?.[0]) || isRealImage(p.image) ? (
                    <SafeImage src={p.cover || p.photos?.[0] || p.image} alt={p.name} width={36} height={36} loading="lazy" decoding="async" className="w-full h-full object-cover" fallback="Producto" />
                  ) : (
                    <span className="text-sm font-bold text-stone-500">{p.category?.slice(0, 2)}</span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-stone-800 truncate">{p.name}</span>
                  <span className="block text-xs text-stone-400 truncate">
                    {p.category} · {p.companyName}
                  </span>
                </span>
                <span className="text-stone-300 flex-shrink-0">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}
          </>
        )}

        {/* Empresas */}
        {companyHits.length > 0 && (
          <>
            <SectionHeader icon={Building2} label="Empresas" count={companyHits.length} color="text-amber-500" />
            {companyHits.map((c) => (
              <button type="button" key={c.id} onClick={() => go(`/empresa/${c.slug}`)} className={rowClass}>
                <span className="w-9 h-9 rounded-xl flex items-center justify-center text-lg bg-stone-50 flex-shrink-0 overflow-hidden">
                  {isRealImage(c.logo) ? (
                    <img src={c.logo} alt={c.name} width={36} height={36} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-lg">{c.logo}</span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className="block text-sm font-semibold text-stone-800 truncate">{c.name}</span>
                    {c.verified && <ShieldCheck className="w-3.5 h-3.5 text-green-500 flex-shrink-0" />}
                  </span>
                  <span className="block text-xs text-stone-400 truncate">
                    {c.sector} · {c.location}
                  </span>
                </span>
                <span className="text-stone-300 flex-shrink-0">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}
          </>
        )}

        {/* Oportunidades */}
        {opportunityHits.length > 0 && (
          <>
            <SectionHeader icon={TrendingUp} label="Oportunidades" count={opportunityHits.length} color="text-blue-500" />
            {opportunityHits.map((o) => (
              <button type="button" key={o.id} onClick={goToOpportunities} className={rowClass}>
                <span className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-lg flex-shrink-0">🤝</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-stone-800 truncate">{o.title}</span>
                  <span className="block text-xs text-stone-400 truncate">
                    {o.type} · {o.category}
                  </span>
                </span>
                <span className="text-stone-300 flex-shrink-0">
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}
          </>
        )}

        {/* Sin resultados */}
        {totalHits === 0 && (
          <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
            <span className="text-4xl mb-3">🔍</span>
            <p className="text-sm font-semibold text-stone-700">No encontramos "{query}"</p>
            <p className="text-xs text-stone-400 mt-1">Prueba con otro término o revisa el Marketplace completo.</p>
            <button
              type="button"
              onClick={() => go(`/empresas?search=${encodeURIComponent(q)}`)}
              className="mt-4 text-green-700 font-semibold text-xs hover:underline"
            >
              Ver todos los resultados →
            </button>
          </div>
        )}
      </div>

      {/* Footer con accesos directos */}
      {totalHits > 0 && (
        <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-t border-stone-100 bg-stone-50/70">
          <div className="flex items-center gap-1 text-stone-400 text-[11px]">
            <Search className="w-3 h-3" />
            {totalHits} resultado{totalHits !== 1 ? 's' : ''} para "{query}"
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            {productHits.length > 0 && (
              <button
                type="button"
                onClick={() => go(`/empresas?search=${encodeURIComponent(q)}`)}
                className="text-[11px] font-semibold text-green-700 hover:text-green-600 transition-colors"
              >
                Ver productos
              </button>
            )}
            {companyHits.length > 0 && (
              <button
                type="button"
                onClick={() => go(`/empresas?search=${encodeURIComponent(q)}`)}
                className="text-[11px] font-semibold text-green-700 hover:text-green-600 transition-colors"
              >
                Ver empresas
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}