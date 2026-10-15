import { useState } from 'react';
import {
  AlertTriangle,
  Award,
  BadgeCheck,
  Calendar,
  Clock3,
  Gavel,
  Globe,
  History,
  Layers,
  MapPin,
  Package,
  SearchCheck,
  ShieldCheck,
  Sprout,
  Tag,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import SafeImage from '../ui/SafeImage';
import VerificationBadge from '../ui/VerificationBadge';
import OpportunityAccessModal from '../ui/OpportunityAccessModal';
import {
  formatCop,
  formatCountdown,
  lotDeadline,
  lotStatus,
  perKg,
  LOT_STATUS_LABEL,
  LOT_STATUS_STYLE,
} from '../../utils/auction';

function formatAgo(minutesAgo) {
  if (minutesAgo < 1) return 'hace unos segundos';
  if (minutesAgo < 60) return `hace ${minutesAgo} min`;
  const hours = Math.floor(minutesAgo / 60);
  return `hace ${hours} h`;
}

export default function AuctionDetailModal({ lot, company, now, onClose, onBid }) {
  const { user, openAuth } = useAuth();
  const [accessReason, setAccessReason] = useState(null);
  const [bidInput, setBidInput] = useState('');

  if (!lot) return null;

  const status = lotStatus(lot, now);
  const style = LOT_STATUS_STYLE[status];
  const deadline = lotDeadline(lot, now);
  const hasBids = lot.bids > 0;
  const price = status === 'programada' ? lot.basePrice : lot.currentBid ?? lot.basePrice;
  const minBid = hasBids ? (lot.currentBid ?? lot.basePrice) + lot.minIncrement : lot.basePrice;

  const timeText =
    status === 'programada'
      ? `Abre en ${formatCountdown(deadline - now)}`
      : status === 'en_vivo'
        ? `Cierra en ${formatCountdown(deadline - now)}`
        : status === 'adjudicada'
          ? lot.closedAgo || 'Subasta adjudicada'
          : 'Subasta cerrada';

  const handlePlaceBid = () => {
    if (!user) {
      setAccessReason('login');
      return;
    }
    if (!user.verified) {
      setAccessReason('pending');
      return;
    }
    const amount = Number(bidInput);
    if (!Number.isFinite(amount) || amount < minBid) {
      toast.error(`La puja mínima para este lote es $${formatCop(minBid)}.`);
      return;
    }
    onBid(lot.id, amount);
    setBidInput('');
    toast.success('Puja registrada (demo): lideras este lote.');
  };

  return (
    <div
      className="fixed inset-0 z-[160] flex items-center justify-center bg-black/60 p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl animate-scale-in"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Cabecera visual del lote */}
        <div className="relative h-48 overflow-hidden sm:h-56">
          <SafeImage src={lot.image} alt={lot.crop} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-green-950 via-green-950/45 to-black/10" />
          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 z-10 rounded-xl bg-white/15 p-2.5 text-white shadow-lg backdrop-blur-md transition-all hover:bg-white/25 hover:scale-105 active:scale-95"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="absolute inset-x-0 bottom-0 p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide shadow-lg ${style.badge}`}>
                {status === 'en_vivo' && <span className={`h-1.5 w-1.5 animate-pulse rounded-full ${style.dot}`} />}
                {LOT_STATUS_LABEL[status]}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-md">
                <Clock3 className="h-3.5 w-3.5 text-amber-300" />
                {timeText}
              </span>
              <span className="rounded-full border border-white/25 bg-white/15 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
                {lot.category}
              </span>
            </div>
            <h2 className="font-display mt-3 text-2xl font-extrabold leading-tight text-white">
              {lot.crop}
            </h2>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-green-100/90">
              <span className="font-bold">{company?.name}</span>
              {company?.verified && <VerificationBadge status="verified" size="xs" />}
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {lot.region}
              </span>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-sm leading-relaxed text-stone-500">{lot.description}</p>

          {/* Certificaciones del lote */}
          {lot.certifications?.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-1.5">
              {lot.certifications.map((cert) => (
                <span
                  key={cert}
                  className="inline-flex items-center gap-1 rounded-full border border-green-200 bg-green-50 px-2.5 py-1 text-[10px] font-bold text-green-800"
                >
                  <BadgeCheck className="h-3 w-3" />
                  {cert}
                </span>
              ))}
            </div>
          )}

          {/* Ficha técnica y de producto */}
          <div className="mt-5 rounded-2xl border border-stone-100 bg-stone-50/60 p-4">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
              Ficha técnica del producto
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {lot.variety && (
                <div className="flex items-start gap-2.5">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-green-100">
                    <Tag className="h-4 w-4 text-green-700" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wide text-stone-400">Variedad / genética</div>
                    <div className="text-sm font-semibold text-stone-800">{lot.variety}</div>
                  </div>
                </div>
              )}
              {lot.cupScore && (
                <div className="flex items-start gap-2.5">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-amber-100">
                    <Award className="h-4 w-4 text-amber-700" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wide text-stone-400">Puntaje de taza / calidad</div>
                    <div className="text-sm font-semibold text-stone-800">{lot.cupScore}</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Logística y empaque */}
          <div className="mt-4 rounded-2xl border border-stone-100 bg-white p-4">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
              Logística, empaque y entrega
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {lot.packaging && (
                <div className="flex items-start gap-2.5">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-green-100">
                    <Package className="h-4 w-4 text-green-700" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wide text-stone-400">Tipo de empaque</div>
                    <div className="text-sm font-semibold text-stone-800">{lot.packaging}</div>
                  </div>
                </div>
              )}
              {lot.deliveryTerms && (
                <div className="flex items-start gap-2.5">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-green-100">
                    <MapPin className="h-4 w-4 text-green-700" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wide text-stone-400">Términos de entrega (Incoterm)</div>
                    <div className="text-sm font-semibold text-stone-800">{lot.deliveryTerms}</div>
                  </div>
                </div>
              )}
              {lot.inspection && (
                <div className="flex items-start gap-2.5">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-blue-100">
                    <SearchCheck className="h-4 w-4 text-blue-700" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wide text-stone-400">Inspección / muestra</div>
                    <div className="text-sm font-semibold text-stone-800">{lot.inspection}</div>
                  </div>
                </div>
              )}
              {lot.shipping && (
                <div className="flex items-start gap-2.5">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-blue-100">
                    <Globe className="h-4 w-4 text-blue-700" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wide text-stone-400">Cobertura de envío</div>
                    <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-800">
                      <Truck className="h-3.5 w-3.5 text-blue-600" />
                      {lot.shipping}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Ficha del lote */}
          <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-stone-100 bg-stone-50/60 p-4">
            <div className="flex items-start gap-2.5">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-green-100">
                <Layers className="h-4 w-4 text-green-700" />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wide text-stone-400">Volumen ofertado</div>
                <div className="text-sm font-semibold text-stone-800">{lot.volume}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-green-100">
                <Calendar className="h-4 w-4 text-green-700" />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wide text-stone-400">Ventana de cosecha</div>
                <div className="text-sm font-semibold text-stone-800">{lot.harvestWindow}</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-green-100">
                <Sprout className="h-4 w-4 text-green-700" />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wide text-stone-400">Área sembrada</div>
                <div className="text-sm font-semibold text-stone-800">{lot.hectares} hectáreas</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-amber-100">
                <Gavel className="h-4 w-4 text-amber-700" />
              </div>
              <div>
                  <div className="text-[10px] uppercase tracking-wide text-stone-400">Incremento mínimo</div>
                  <div className="text-sm font-semibold text-stone-800">${formatCop(lot.minIncrement)}</div>
              </div>
            </div>
          </div>

          {/* Puja */}
          <div className="mt-5 rounded-2xl border border-green-100 bg-green-50/60 p-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-400">
                  {status === 'programada' ? 'Precio base' : status === 'adjudicada' ? 'Precio final' : 'Puja actual'}
                </span>
                <span className="font-display text-3xl font-extrabold text-green-950">
                  ${formatCop(price)}
                </span>
                {perKg(lot, price) !== null && (
                  <span className="mt-1 block text-[11px] font-semibold text-stone-500">
                    ≈ ${formatCop(perKg(lot, price))}/kg · valor total del lote
                  </span>
                )}
                <span className="mt-1 block text-[11px] text-stone-500">
                  Precio base ${formatCop(lot.basePrice)} · {lot.bids} {lot.bids === 1 ? 'puja' : 'pujas'}
                </span>
              </div>
              {status === 'en_vivo' && (
                <div className="text-right">
                  <span className="block text-[10px] uppercase tracking-wide text-stone-400">Puja mínima</span>
                  <span className="font-display text-lg font-extrabold text-green-700">${formatCop(minBid)}</span>
                </div>
              )}
            </div>

            {status === 'en_vivo' ? (
              <>
                <div className="mt-4 flex gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-stone-400">$</span>
                    <input
                      type="number"
                      value={bidInput}
                      min={minBid}
                      step={lot.minIncrement}
                      onChange={(event) => setBidInput(event.target.value)}
                      placeholder={formatCop(minBid)}
                      className="w-full rounded-xl border border-stone-200 bg-white py-3 pl-8 pr-3 text-sm font-semibold text-stone-800 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-100"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handlePlaceBid}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-green-900/20 transition-all hover:bg-green-600 active:scale-95"
                  >
                    <Gavel className="h-4 w-4" />
                    Pujar
                  </button>
                </div>
                {!user && (
                  <p className="mt-2 text-[11px] text-stone-400">
                    Necesitas iniciar sesión con una empresa verificada para pujar.
                  </p>
                )}
                {user && !user.verified && (
                  <p className="mt-2 text-[11px] text-amber-700">
                    Tu cuenta está en revisión: cuando CropFind valide tu empresa podrás pujar.
                  </p>
                )}
              </>
            ) : (
              <p className="mt-3 text-xs leading-relaxed text-stone-500">
                {status === 'programada' && `La subasta abre en ${formatCountdown(deadline - now)}. Guarda el lote para no perdértelo.`}
                {status === 'cerrada' && 'La subasta cerró. La adjudicación al mejor postor está en revisión.'}
                {status === 'adjudicada' && (
                  <span className="inline-flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-emerald-800">
                    <ShieldCheck className="h-4 w-4 flex-shrink-0 text-emerald-600" />
                    Adjudicado a <span className="font-bold">{lot.winner}</span> por ${formatCop(lot.currentBid)} {lot.closedAgo}
                  </span>
                )}
              </p>
            )}
          </div>

          {/* Historial de pujas recientes */}
          {lot.bidHistory?.length > 0 && (
            <div className="mt-4 rounded-2xl border border-stone-100 p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                  <History className="h-3.5 w-3.5" />
                  Historial de pujas recientes
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-600">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
                  En vivo
                </span>
              </div>
              <ul className="mt-3 space-y-1">
                {lot.bidHistory.map((bid, index) => (
                  <li
                    key={`${bid.bidder}-${bid.minutesAgo}`}
                    className={`flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-xs ${
                      index === 0 ? 'bg-green-50 ring-1 ring-green-100' : 'bg-stone-50'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                          index === 0 ? 'bg-green-700 text-white' : 'bg-stone-200 text-stone-600'
                        }`}
                      >
                        {bid.bidder.charAt(0)}
                      </span>
                      <span className="truncate font-semibold text-stone-700">{bid.bidder}</span>
                      {index === 0 && (
                        <span className="hidden shrink-0 rounded-full bg-green-700 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white sm:inline">
                          Mejor puja
                        </span>
                      )}
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <span className="font-display font-extrabold text-green-950">
                        ${formatCop(bid.amount)}
                      </span>
                      <span className="w-16 text-right text-[10px] text-stone-400">{formatAgo(bid.minutesAgo)}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[10px] text-stone-400">
                Historial ilustrativo para demostrar el nivel de competencia del lote.
              </p>
            </div>
          )}

          {/* Términos */}
          <div className="mt-5 rounded-2xl border border-stone-100 p-4">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
              Términos de la subasta
            </h3>
            <div className="mt-3 space-y-3">
              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-amber-100">
                  <Wallet className="h-4 w-4 text-amber-700" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wide text-stone-400">Anticipo al adjudicar</div>
                  <div className="text-sm font-semibold text-stone-800">{lot.depositPercent}% del valor de la puja</div>
                </div>
              </div>
              {lot.participationGuarantee && (
                <div className="flex items-start gap-2.5">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-blue-100">
                    <ShieldCheck className="h-4 w-4 text-blue-700" />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wide text-stone-400">Garantía de participación</div>
                    <div className="text-sm font-semibold text-stone-800">{lot.participationGuarantee}</div>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-green-100">
                  <ShieldCheck className="h-4 w-4 text-green-700" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wide text-stone-400">Tolerancia de calidad</div>
                  <div className="text-sm font-semibold text-stone-800">{lot.qualityTolerance}</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-red-100">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wide text-stone-400">Penalidad por incumplimiento</div>
                  <div className="text-sm font-semibold text-stone-800">{lot.penalty}</div>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-4 rounded-xl border border-dashed border-stone-200 bg-stone-50 px-4 py-2.5 text-center text-[11px] text-stone-400">
            Demo: las pujas no generan obligación real. La puja en vivo llegará cuando conectemos la subasta con Supabase.
          </p>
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