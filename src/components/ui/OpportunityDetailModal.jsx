import { useState } from 'react';
import { X, TrendingUp, Package, MapPin, Clock, Store, Wallet, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { companies } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import VerificationBadge from './VerificationBadge';
import OpportunityAccessModal from './OpportunityAccessModal';

const typeConfig = {
  blue: { badge: 'bg-blue-100 text-blue-700 border-blue-200', dot: 'bg-blue-500' },
  green: { badge: 'bg-green-100 text-green-700 border-green-200', dot: 'bg-green-500' },
  amber: { badge: 'bg-amber-100 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
};

// Construye el enlace de contacto con la empresa. Prioriza WhatsApp y cae a
// correo si la empresa no tiene número. Devuelve null si no hay ningún canal.
function buildContactLink(company, opp) {
  const message = `Hola, vi su oportunidad "${opp.title}" en CropFind y quiero más información.`;
  const digits = typeof company?.whatsapp === 'string' ? company.whatsapp.replace(/\D/g, '') : '';
  if (digits) {
    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  }
  if (typeof company?.contactEmail === 'string' && company.contactEmail) {
    return `mailto:${company.contactEmail}?subject=${encodeURIComponent(opp.title)}&body=${encodeURIComponent(message)}`;
  }
  return null;
}

export default function OpportunityDetailModal({ opp, onClose }) {
  const { user, openAuth } = useAuth();
  const navigate = useNavigate();
  const [accessReason, setAccessReason] = useState(null);

  if (!opp) return null;

  const config = typeConfig[opp.typeColor] || typeConfig.blue;
  const company = companies.find((c) => c.name === opp.company);

  const handleContact = () => {
    if (!user?.verified) {
      setAccessReason(user ? 'pending' : 'login');
      return;
    }
    const link = buildContactLink(company, opp);
    if (!link) return;
    if (link.startsWith('https://wa.me/')) {
      window.open(link, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = link;
    }
  };

  return (
    <div className="fixed inset-0 z-[160] flex items-center justify-center p-4 bg-black/60 animate-fade-in" onClick={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto animate-scale-in" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="relative bg-gradient-to-r from-green-900 via-green-800 to-emerald-900 px-6 py-6">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.3) 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
          <button
            onClick={onClose}
            className="absolute top-2 right-2 p-3 rounded-xl bg-white/15 text-white hover:bg-white/25 hover:scale-105 active:scale-95 transition-all duration-150 shadow-lg"
            aria-label="Cerrar"
            style={{ zIndex: 10 }}
          >
            <X className="w-6 h-6" />
          </button>
          <div className="relative">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${config.badge}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
              {opp.type}
            </span>
            <div className="flex items-center gap-2 mt-3">
              <span className="text-white font-bold text-xl" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                {opp.company}
              </span>
              {opp.companyVerified && <VerificationBadge status="verified" size="sm" />}
            </div>
            <p className="text-green-200/70 text-xs mt-1 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {opp.location}
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <h2 className="text-lg font-bold text-stone-900 mb-2 leading-snug" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            {opp.title}
          </h2>
          <p className="text-stone-500 text-sm leading-relaxed mb-5">{opp.description}</p>

          {/* Detalle de lo que necesita */}
          <div className="rounded-2xl border border-stone-100 bg-stone-50/60 p-4 mb-5">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-3">
              Lo que necesita la empresa
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                  <Package className="w-4 h-4 text-green-700" />
                </div>
                <div>
                  <div className="text-[10px] text-stone-400 uppercase tracking-wide">Producto</div>
                  <div className="text-sm font-semibold text-stone-800">{opp.category}</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-4 h-4 text-green-700" />
                </div>
                <div>
                  <div className="text-[10px] text-stone-400 uppercase tracking-wide">Cantidad / kilos</div>
                  <div className="text-sm font-semibold text-stone-800">{opp.quantity}</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                  <Wallet className="w-4 h-4 text-amber-700" />
                </div>
                <div>
                  <div className="text-[10px] text-stone-400 uppercase tracking-wide">Presupuesto</div>
                  <div className="text-sm font-semibold text-stone-800">{opp.budget}</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <Clock className="w-4 h-4 text-blue-700" />
                </div>
                <div>
                  <div className="text-[10px] text-stone-400 uppercase tracking-wide">Vigencia</div>
                  <div className="text-sm font-semibold text-stone-800">{opp.deadline}{opp.postedDays === 0 ? ' · Hoy' : ` · hace ${opp.postedDays}d`}</div>
                </div>
              </div>
            </div>
          </div>

          {(opp.payment || opp.frequency || opp.deliveryDate || (opp.certifications && opp.certifications.length)) && (
            <div className="rounded-2xl border border-stone-100 p-4 mb-5 space-y-2">
              {opp.frequency && (
                <p className="text-xs text-stone-600"><span className="font-semibold text-stone-800">Frecuencia: </span>{opp.frequency === 'recurrente' ? 'Recurrente (Mensual / Trimestral)' : 'Compra única (Lote puntual)'}</p>
              )}
              {opp.payment && (
                <p className="text-xs text-stone-600"><span className="font-semibold text-stone-800">Forma de pago: </span>{opp.payment}</p>
              )}
              {opp.deliveryDate && (
                <p className="text-xs text-stone-600"><span className="font-semibold text-stone-800">Entrega requerida: </span>{opp.deliveryDate}</p>
              )}
              {opp.certifications?.length > 0 && (
                <p className="text-xs text-stone-600"><span className="font-semibold text-stone-800">Certificaciones: </span>{opp.certifications.join(', ')}</p>
              )}
            </div>
          )}

          {/* Acciones */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleContact}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-white font-bold text-sm transition-all duration-200 active:scale-95 shadow-lg bg-green-700 hover:bg-green-600 shadow-green-900/20"
            >
              <ShieldCheck className="w-4 h-4" /> Contactar
            </button>
            {company && (
              <button
                onClick={() => { onClose(); navigate(`/empresa/${company.slug}`); }}
                className="flex items-center justify-center gap-2 py-3 px-5 rounded-xl border-2 border-green-600 text-green-700 font-bold text-sm hover:bg-green-50 transition-all active:scale-95"
              >
                <Store className="w-4 h-4" />
                Ver local
              </button>
            )}
          </div>

          {!user && (
            <p className="text-[11px] text-stone-400 mt-3 text-center">
              Necesitas iniciar sesión para contactar.
            </p>
          )}
        </div>
      </div>

      <OpportunityAccessModal
        reason={accessReason}
        onClose={() => setAccessReason(null)}
        onLogin={() => { setAccessReason(null); openAuth('login'); }}
        onRegister={() => { setAccessReason(null); openAuth('register'); }}
      />
    </div>
  );
}
