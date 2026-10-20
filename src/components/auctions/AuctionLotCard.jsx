import { memo } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Clock3, Gavel, Layers, MapPin, Sprout } from 'lucide-react';
import SafeImage from '../ui/SafeImage';
import VerificationBadge from '../ui/VerificationBadge';
import {
  formatCop,
  formatCopShort,
  formatCountdown,
  lotDeadline,
  lotStatus,
  perKg,
  LOT_CTA_LABEL,
  LOT_STATUS_LABEL,
  LOT_STATUS_STYLE,
} from '../../utils/auction';

// `memo`: los props (lot, company, now, onSelect) solo cambian cuando el lote
// o el reloj cambian, no por renders externos de la página.
export default memo(function AuctionLotCard({ lot, company, now, onSelect }) {
  const status = lotStatus(lot, now);
  const style = LOT_STATUS_STYLE[status];
  const deadline = lotDeadline(lot, now);

  const price = status === 'programada' ? lot.basePrice : lot.currentBid ?? lot.basePrice;
  const timeText =
    status === 'programada'
      ? `Abre en ${formatCountdown(deadline - now)}`
      : status === 'en_vivo'
        ? `Cierra en ${formatCountdown(deadline - now)}`
        : status === 'adjudicada'
          ? lot.closedAgo || 'Subasta adjudicada'
          : 'Subasta cerrada';

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      onClick={() => onSelect(lot)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-colors hover:border-green-300 hover:shadow-xl hover:shadow-green-900/5"
    >
      {/* Imagen + estado */}
      <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
        <SafeImage
          src={lot.image}
          alt={lot.crop}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />

        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide shadow-lg ${style.badge}`}
        >
          {status === 'en_vivo' && (
            <span className={`h-1.5 w-1.5 animate-pulse rounded-full ${style.dot}`} />
          )}
          {LOT_STATUS_LABEL[status]}
        </span>

        <span className="absolute right-3 top-3 rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md">
          {lot.category}
        </span>

        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-md">
          <Clock3 className="h-3.5 w-3.5 text-amber-300" />
          {timeText}
        </span>
      </div>

      {/* Contenido */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-base font-extrabold leading-snug text-green-950">
          {lot.crop}
        </h3>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-xs font-semibold text-stone-600">{company?.name || lot.companyName}</span>
          {company?.verified && <VerificationBadge status="verified" size="xs" />}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
          <div className="flex items-center gap-1.5 text-[11px] text-stone-500">
            <Layers className="h-3.5 w-3.5 flex-shrink-0 text-green-600" />
            <span className="truncate font-medium text-stone-700">{lot.volume}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-stone-500">
            <Sprout className="h-3.5 w-3.5 flex-shrink-0 text-green-600" />
            <span className="truncate font-medium text-stone-700">{lot.harvestWindow}</span>
          </div>
          <div className="col-span-2 flex items-center gap-1.5 text-[11px] text-stone-500">
            <MapPin className="h-3.5 w-3.5 flex-shrink-0 text-green-600" />
            <span className="truncate font-medium text-stone-700">{lot.region}</span>
          </div>
        </div>

        {/* Puja (valor total del lote) */}
        <div className="mt-auto flex items-end justify-between gap-3 rounded-xl border border-stone-100 bg-stone-50 px-3.5 py-2.5 pt-2.5">
          <div className="min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-400">
              {status === 'programada' ? 'Precio base' : status === 'adjudicada' ? 'Precio final' : 'Puja actual'}
            </span>
            <span className="font-display text-lg font-extrabold text-green-950">
              ${formatCop(price)}
            </span>
            {perKg(lot) !== null && (
              <span className="mt-0.5 block text-[10px] font-medium text-stone-400">
                ≈ ${formatCop(perKg(lot))}/kg
              </span>
            )}
          </div>
          <div className="shrink-0 text-right">
            {lot.bids > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-bold text-green-800">
                <Gavel className="h-3 w-3" />
                {lot.bids} pujas
              </span>
            ) : (
              <span className="text-[10px] font-semibold text-stone-400">Sin pujas aún</span>
            )}
            {status !== 'programada' && (
              <span className="mt-1 block text-[10px] text-stone-400">
                Base ${formatCopShort(lot.basePrice)}
              </span>
            )}
          </div>
        </div>

        <button
          type="button"
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 py-2.5 text-sm font-bold text-white shadow-lg shadow-green-900/15 transition-all group-hover:bg-green-600 active:scale-[0.98]"
        >
          {status === 'en_vivo' && <Gavel className="h-4 w-4" />}
          {LOT_CTA_LABEL[status]}
          {status !== 'en_vivo' && <ArrowRight className="h-4 w-4" />}
        </button>
      </div>
    </motion.article>
  );
});