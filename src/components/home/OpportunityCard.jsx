import { Clock, MapPin, TrendingUp, ArrowRight, Globe2, PackagePlus } from 'lucide-react';
import VerificationBadge from '../ui/VerificationBadge';

const typeConfig = {
  blue: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-500' },
  green: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-200', dot: 'bg-green-500' },
  amber: { bg: 'bg-amber-100', text: 'text-amber-700', border: 'border-amber-200', dot: 'bg-amber-500' },
};

const scopeConfig = {
  nacional: { label: 'Nacional', icon: TrendingUp, cls: 'bg-stone-100 text-stone-600 border-stone-200' },
  exportacion: { label: 'Exportación', icon: Globe2, cls: 'bg-blue-100 text-blue-700 border-blue-200' },
  importacion: { label: 'Importación', icon: PackagePlus, cls: 'bg-amber-100 text-amber-700 border-amber-200' },
};

export default function OpportunityCard({ opp, onSelect, isHovered, onMouseEnter, onMouseLeave }) {
  const config = typeConfig[opp.typeColor] || typeConfig.blue;
  const scope = scopeConfig[opp.scope] || scopeConfig.nacional;

  return (
    <div
      onClick={() => onSelect(opp)}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className={`bg-white rounded-2xl border border-stone-100 shadow-sm hover:shadow-lg hover:border-green-200 transition-all duration-300 p-5 card-hover group cursor-pointer ${
        isHovered ? 'transform scale-105 z-10 shadow-2xl shadow-green-500/20 border-green-300' : ''
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.bg} ${config.text} ${config.border}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
          {opp.type}
        </span>
        <span className="flex items-center gap-1 text-stone-400 text-xs">
          <Clock className="w-3 h-3" />
          {opp.postedDays === 0 ? 'Hoy' : `Hace ${opp.postedDays}d`}
        </span>
      </div>

      {/* Company */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-sm font-semibold text-stone-700">{opp.company}</span>
        {opp.companyVerified && <VerificationBadge status="verified" size="xs" />}
      </div>

      {/* Title */}
      <h3 className="text-stone-800 font-semibold text-sm leading-snug mb-2 group-hover:text-green-700 transition-colors">
        {opp.title}
      </h3>

      <p className="text-stone-500 text-xs leading-relaxed mb-4 line-clamp-2">
        {opp.description}
      </p>

      {/* Details */}
      <div className="space-y-1.5 mb-4">
        <div className="flex items-center gap-2 text-xs text-stone-500">
          <TrendingUp className="w-3.5 h-3.5 text-green-500" />
          <span>{opp.quantity}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-stone-500">
          <MapPin className="w-3.5 h-3.5 text-amber-500" />
          <span>{opp.location}</span>
        </div>
      </div>

      {/* Footer: scope + CTA */}
      <div className="flex items-center justify-between gap-2">
        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-semibold border ${scope.cls}`}>
          <scope.icon className="w-3 h-3" />
          {scope.label}
        </span>
        <button
          onClick={(e) => { e.stopPropagation(); onSelect(opp); }}
          className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-green-200 text-green-700 text-xs font-semibold hover:bg-green-50 hover:border-green-300 transition-all"
        >
          Ver oportunidad
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}