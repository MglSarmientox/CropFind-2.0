import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Clock3,
  Flame,
  Gavel,
  Layers,
  MapPin,
  Sprout,
  TrendingUp,
} from 'lucide-react';
import { companies, auctionLots } from '../../data/mockData';
import SafeImage from '../ui/SafeImage';
import VerificationBadge from '../ui/VerificationBadge';
import { useInViewport } from '../../hooks/useInViewport';
import { useAuth } from '../../context/AuthContext';
import {
  formatCop,
  formatCopShort,
  formatCountdown,
  lotDeadline,
  lotSchedule,
  lotStatus,
  perKg,
} from '../../utils/auction';

const companyById = new Map(companies.map((c) => [c.id, c]));

// Destino: la pestaña Subastas de Oportunidades, abriendo el lote indicado.
const AUCTIONS_LINK = '/oportunidades?tab=subastas';
const lotLink = (id) => `${AUCTIONS_LINK}&subasta=${id}`;

// Cuántas subastas calientes se destacan arriba y ventana de cierre para
// la "última oportunidad" (lotes que cierran dentro de 5 horas).
const HOT_COUNT = 4;
const LAST_CHANCE_COUNT = 5;
const LAST_CHANCE_MS = 5 * 3600e3;

export default function AuctionSpotlight() {
  const navigate = useNavigate();
  const { user, openAuth } = useAuth();

  const handleAuctionClick = (lotId) => {
    if (!user) {
      openAuth('login'); // Abre el modal de auth con opción de login/registro
      return;
    }
    if (lotId === 'all') {
      navigate(AUCTIONS_LINK);
    } else {
      navigate(lotLink(lotId));
    }
  };

  // Igual que en OpportunitiesPage: los instantes reales se calculan una sola
  // vez al montar y el estado/tiempo restante se deriva en cada tic.
  const [lots] = useState(() => {
    const mountedAt = Date.now();
    return auctionLots.map((lot) => ({ ...lot, ...lotSchedule(lot, mountedAt) }));
  });
  const [now, setNow] = useState(() => Date.now());
  const [sectionRef, inView] = useInViewport({ rootMargin: '200px' });

  // El reloj solo corre mientras la sección se ve: fuera de pantalla no hay
  // cuentas regresivas que refrescar, así que se apaga el tick de 1s.
  useEffect(() => {
    if (!inView) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [inView]);

  // Las más calientes: subastas en vivo con más pujas.
  const hotLots = lots
    .filter((lot) => lotStatus(lot, now) === 'en_vivo')
    .sort((a, b) => b.bids - a.bids)
    .slice(0, HOT_COUNT);

  // Próximas a caducar: en vivo y cierran dentro de 5 horas.
  const lastChance = lots
    .filter((lot) => {
      if (lotStatus(lot, now) !== 'en_vivo') return false;
      const remaining = lotDeadline(lot, now) - now;
      return remaining > 0 && remaining <= LAST_CHANCE_MS;
    })
    .sort((a, b) => lotDeadline(a, now) - lotDeadline(b, now))
    .slice(0, LAST_CHANCE_COUNT);

  const priceOf = (lot) => lot.currentBid ?? lot.basePrice;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="subastas-title"
      className="relative w-full overflow-hidden border-t border-green-900/10 bg-green-50/75 py-14 sm:py-16"
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        {/* Encabezado */}
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-white/70 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-green-800">
              <Gavel className="h-3.5 w-3.5 text-green-600" />
              Subastas en vivo
            </span>
            <h2
              id="subastas-title"
              className="mt-3 font-display text-2xl font-bold text-green-950 sm:text-3xl"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              Subastas
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-stone-500 sm:text-sm">
              Puja por la próxima producción de productores verificados y asegura volumen, origen y precio antes de cosechar.
            </p>
          </div>

          <button
            onClick={() => handleAuctionClick('all')}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-green-700 transition-colors hover:text-green-800"
          >
            Ver todas las subastas <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* Subastas calientes */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2">
            <Flame className="h-5 w-5 text-orange-500" />
            <h3 className="font-display text-base font-extrabold text-green-950 sm:text-lg">
              Subastas calientes en este momento
            </h3>
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-orange-700 ring-1 ring-orange-100">
            <TrendingUp className="h-3 w-3" />
            Las más pujadas
          </span>
        </div>

        {hotLots.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {hotLots.map((lot, index) => {
              const company = companyById.get(lot.companyId);
              return (
                <motion.article
                  key={lot.id}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.5, ease: 'easeOut', delay: index * 0.08 }}
                  whileHover={{ y: -4 }}
onClick={() => handleAuctionClick(lot.id)}
                  className="group flex cursor-pointer flex-col overflow-hidden rounded-[1.75rem] border border-stone-200/80 bg-white shadow-sm transition-all duration-300 hover:border-orange-300/70 hover:shadow-xl hover:shadow-orange-900/5"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
                    <SafeImage
                      src={lot.image}
                      alt={lot.crop}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-stone-950/10 to-transparent" />
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-orange-500/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-md">
                      <Flame className="h-3.5 w-3.5" />
                      {lot.bids} pujas
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-base font-extrabold leading-snug text-green-950">
                      {lot.crop}
                    </h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-xs font-semibold text-stone-600">{company?.name}</span>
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

                    <div className="mt-auto flex items-end justify-between gap-3 rounded-xl border border-stone-100 bg-stone-50/80 px-3.5 py-2.5">
                      <div className="min-w-0">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-400">
                          Puja actual
                        </span>
                        <span className="font-display text-lg font-extrabold text-green-950">
                          ${formatCop(priceOf(lot))}
                        </span>
                        {perKg(lot, priceOf(lot)) !== null && (
                          <span className="mt-0.5 block text-[10px] font-medium text-stone-400">
                            ≈ ${formatCop(perKg(lot, priceOf(lot)))}/kg
                          </span>
                        )}
                      </div>
                      <span className="shrink-0 text-[10px] text-stone-400">
                        Base ${formatCopShort(lot.basePrice)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAuctionClick(lot.id)}
                      className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 py-2.5 text-sm font-bold text-white shadow-lg shadow-green-900/15 transition-all group-hover:bg-green-600 active:scale-[0.98]"
                    >
                      Ver subasta
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white/90 p-10 text-center text-sm text-stone-400">
            No hay subastas activas en este momento.
          </div>
        )}

        {/* Última oportunidad */}
        <div className="mt-10 rounded-3xl border border-orange-200/80 bg-gradient-to-br from-red-50 via-orange-50/70 to-white/60 p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 text-white shadow-lg shadow-orange-900/20">
                <Clock3 className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-sm font-black uppercase tracking-wide text-red-700 sm:text-base">
                  Última oportunidad para pujar en estas subastas de lotes
                </h3>
                <p className="mt-0.5 text-xs text-stone-500">
                  Cierran en las próximas 5 horas. Asegura tu puja antes de que se adjudiquen.
                </p>
              </div>
            </div>
            {lastChance.length > 0 && (
              <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-red-100 px-3 py-1.5 text-[11px] font-bold text-red-700 ring-1 ring-red-200">
                <Flame className="h-3.5 w-3.5" />
                {lastChance.length} {lastChance.length === 1 ? 'lote por cerrar' : 'lotes por cerrar'}
              </span>
            )}
          </div>

          {lastChance.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {lastChance.map((lot) => {
                const company = companyById.get(lot.companyId);
                return (
                  <motion.div
                    key={lot.id}
                    whileHover={{ y: -3 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                    className="flex flex-col rounded-2xl border border-orange-100 bg-white/90 p-4 shadow-sm transition-colors hover:border-orange-300"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-orange-600">
                        {lot.category}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-black tabular-nums text-red-600">
                        <Clock3 className="h-3.5 w-3.5" />
                        {formatCountdown(lotDeadline(lot, now) - now)}
                      </span>
                    </div>

                    <h4 className="mt-2 font-display text-sm font-extrabold leading-snug text-green-950">
                      {lot.crop}
                    </h4>
                    <p className="mt-0.5 truncate text-[11px] text-stone-500">{company?.name}</p>

                    <div className="mt-2 flex items-center justify-between border-t border-stone-100 pt-2 text-[11px]">
                      <span className="text-stone-400">Puja actual</span>
                      <span className="font-bold text-green-800">
                        ${formatCopShort(priceOf(lot))}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAuctionClick(lot.id)}
                      className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-green-700 py-2 text-xs font-bold text-white shadow-lg shadow-green-900/15 transition-all hover:bg-green-600 active:scale-[0.98]"
                    >
                      Ver subasta
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-orange-200 bg-white/60 px-4 py-6 text-center text-xs text-stone-400">
              Por ahora no hay lotes cerrando en las próximas 5 horas. Vuelve pronto para no perderte la próxima puja.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
