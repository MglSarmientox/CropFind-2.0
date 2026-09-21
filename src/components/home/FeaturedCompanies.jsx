import { useState, useEffect } from 'react';
import { ArrowRight, ChevronRight, Crown, MapPin, ShieldCheck, Star, Store, Trophy } from 'lucide-react';
import { companies } from '../../data/mockData';
import { useNavigate } from 'react-router-dom';
import { buildMonthlyRanking } from '../../utils/monthlyRanking';
import { buildRecognitions } from '../../utils/recognitions';

const formatNum = (n) => n.toLocaleString('es-CO');

export default function FeaturedCompanies() {
  const navigate = useNavigate();
  const [spotIndex, setSpotIndex] = useState(0);

  // Ranking mensual: ventas del mes + calificación de compradores.
  const ranking = buildMonthlyRanking(companies.filter((c) => c.verified));
  const top = ranking.slice(0, 3);
  const spot = top[spotIndex % top.length];
  const restRows = ranking.slice(3, 9);
  const topIds = new Set(ranking.slice(0, 6).map((r) => r.company.id));

  // La "Empresa del mes" gira sola entre las 3 primeras.
  useEffect(() => {
    if (top.length < 2) return;
    const t = setInterval(() => setSpotIndex((i) => (i + 1) % top.length), 4500);
    return () => clearInterval(t);
  }, [top.length]);

  const monthLabel = new Date()
    .toLocaleDateString('es-CO', { month: 'long', year: 'numeric' })
    .replace(/^\w/, (c) => c.toUpperCase());

  const podium = [
    { row: top[1], medal: 'bg-gradient-to-br from-stone-300 to-stone-400', bar: 'h-8 bg-stone-300' },
    { row: top[0], medal: 'bg-gradient-to-br from-amber-300 to-amber-500', bar: 'h-16 bg-gradient-to-t from-amber-400 to-amber-300' },
    { row: top[2], medal: 'bg-gradient-to-br from-amber-700 to-amber-900', bar: 'h-8 bg-amber-700' },
  ];

  const spotlightRecognitions = buildRecognitions(spot.company, topIds).length;

  return (
    <section className="py-20 bg-white relative overflow-hidden">
      {/* Decoración cálida */}
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-amber-100/50 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 -right-20 w-96 h-96 rounded-full bg-orange-100/50 blur-3xl pointer-events-none" />
      <div className="absolute bottom-24 right-1/4 w-72 h-72 rounded-full bg-green-100/40 blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-700 text-xs font-semibold mb-3">
              <Trophy className="w-3.5 h-3.5" />
              Premiación del mes · {monthLabel}
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Empresas Destacadas
            </h2>
            <p className="text-stone-500 text-sm mt-1 max-w-xl">
              Las 20 mejores del mes: primero por ventas totales y luego por la calificación 1-5 ★ que dejan los compradores al recibir sus productos.
            </p>
          </div>
          <button
            onClick={() => navigate('/marketplace?tab=empresas')}
            className="flex items-center gap-2 text-amber-700 font-semibold text-sm hover:text-amber-600 transition-colors flex-shrink-0"
          >
            Ver ranking completo
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* ── EMPRESA DEL MES ── */}
          <div className="lg:col-span-7">
            <div
              key={`${spot.company.id}-${spotIndex}`}
              className="relative h-full rounded-3xl bg-gradient-to-br from-amber-100 via-orange-50 to-amber-200 text-stone-900 overflow-hidden shadow-xl shadow-amber-200/60 animate-fade-in"
            >
              {/* Decoraciones */}
              <div className="absolute -top-14 -right-14 w-64 h-64 rounded-full bg-amber-200/60 blur-2xl" />
              <div className="absolute -bottom-24 -left-12 w-72 h-72 rounded-full bg-orange-100/70 blur-3xl" />

              <div className="relative p-7 sm:p-9 flex flex-col sm:flex-row gap-7 items-center sm:items-start h-full">
                {/* Emblema */}
                <div className="flex flex-col items-center gap-3 flex-shrink-0">
                  <div className="relative">
                    <div
                      className="w-28 h-28 rounded-3xl bg-white border-4 shadow-2xl flex items-center justify-center text-5xl"
                      style={{ borderColor: spot.company.logoColor }}
                    >
                      {spot.company.logo}
                    </div>
                    <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-stone-950 text-amber-400 text-[10px] font-bold shadow-lg whitespace-nowrap">
                      <Crown className="w-3 h-3" />
                      Nº {spot.rank}
                    </span>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center gap-1 text-base font-bold">
                      {spot.ratingAvg.toFixed(1)}
                      <Star className="w-4 h-4 fill-current" />
                    </div>
                    <div className="text-[9px] font-bold uppercase tracking-widest text-stone-900/50">rating</div>
                  </div>
                </div>

                {/* Información */}
                <div className="flex-1 min-w-0 w-full sm:text-left text-center">
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-3">
                    <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/90 text-amber-700 text-[10px] font-semibold shadow-sm">
                      {spot.company.sector}
                    </span>
                    <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-200/70 text-stone-700 text-[10px] font-semibold">
                      <MapPin className="w-3 h-3" />
                      {spot.company.location}
                    </span>
                    {spot.company.verified && <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-600 text-white text-[10px] font-bold"><ShieldCheck className="w-3 h-3" /> Verificada</span>}
                    {spot.company.plan === 'Pro' && <span className="px-2 py-0.5 rounded-full bg-stone-950 text-amber-300 text-[10px] font-bold">⭐ PRO</span>}
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-bold leading-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    {spot.company.name}
                  </h3>
                  <p className="text-stone-700/60 text-sm mt-2 leading-relaxed line-clamp-2">
                    {spot.company.description}
                  </p>

                  {/* Mini estadísticas */}
                  <div className="mt-5 grid grid-cols-3 gap-2 max-w-md mx-auto sm:mx-0">
                    <div className="rounded-xl bg-white/80 border border-amber-200/60 px-3 py-2 shadow-sm">
                      <div className="text-lg font-bold" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{formatNum(spot.monthlySales)}</div>
                      <div className="text-[9px] font-semibold uppercase tracking-wide text-stone-600/70">ventas del mes</div>
                    </div>
                    <div className="rounded-xl bg-white/80 border border-amber-200/60 px-3 py-2 shadow-sm">
                      <div className="text-lg font-bold" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{spot.company.stats.products}</div>
                      <div className="text-[9px] font-semibold uppercase tracking-wide text-stone-600/70">productos</div>
                    </div>
                    <div className="rounded-xl bg-white/80 border border-amber-200/60 px-3 py-2 shadow-sm">
                      <div className="text-lg font-bold" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{spotlightRecognitions}</div>
                      <div className="text-[9px] font-semibold uppercase tracking-wide text-stone-600/70">reconocimientos</div>
                    </div>
                  </div>

                  {/* CTA */}
                  <div className="mt-6 flex flex-wrap gap-3 justify-center sm:justify-start">
                    <button
                      onClick={() => navigate(`/empresa/${spot.company.slug}`)}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-700 text-white text-sm font-bold hover:bg-green-600 hover:scale-105 active:scale-95 transition-all shadow-lg"
                    >
                      <Store className="w-4 h-4" />
                      Ver Local
                    </button>
                    <button
                      onClick={() => navigate(`/empresa/${spot.company.slug}`)}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-900/15 bg-white/50 text-stone-800 text-sm font-semibold hover:bg-white/80 active:scale-95 transition-all"
                    >
                      Ver perfil completo
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Paginación */}
                  <div className="mt-6 flex items-center gap-2 justify-center sm:justify-start">
                    {top.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setSpotIndex(i)}
                        aria-label={`Mostrar empresa ${i + 1}`}
                        className={`h-1.5 rounded-full transition-all ${i === spotIndex ? 'w-8 bg-stone-900' : 'w-3 bg-stone-900/20 hover:bg-stone-900/40'}`}
                      />
                    ))}
                    <span className="ml-auto text-[10px] text-stone-600/60 uppercase tracking-widest">
                      {spotIndex + 1} / {top.length}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── PODIO DEL MES ── */}
          <div className="lg:col-span-5">
            <div className="flex flex-col h-full bg-white rounded-3xl border border-stone-100 shadow-xl shadow-stone-200/40 overflow-hidden">
              <div className="px-5 py-4 border-b border-stone-100 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-md flex-shrink-0">
                  <Trophy className="w-4.5 h-4.5 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-900 text-sm" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    Podio del mes
                  </h3>
                  <p className="text-[10px] text-stone-400">Las 3 mejores según el ranking CropFind</p>
                </div>
              </div>

              {/* Pódium */}
              <div className="flex items-end justify-center gap-4 px-5 pt-5 pb-2">
                {podium.map((slot, i) => (
                  <button
                    key={i}
                    onClick={() => navigate(`/empresa/${slot.row.company.slug}`)}
                    className="flex flex-col items-center gap-1.5 group flex-1"
                  >
                    <span
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl overflow-hidden transition-transform group-hover:scale-110 ${slot.medal}`}
                      style={{ border: `3px solid ${slot.row.company.logoColor}` }}
                    >
                      {typeof slot.row.company.logo === 'string' && (slot.row.company.logo.startsWith('http://') || slot.row.company.logo.startsWith('https://')) ? (
                        <img src={slot.row.company.logo} alt={slot.row.company.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-xl">{slot.row.company.logo}</span>
                      )}
                    </span>
                    <span className={`w-10 rounded-t-lg transition-all ${slot.bar}`} />
                    <span className="text-[10px] text-stone-600 font-semibold truncate max-w-full px-1 group-hover:text-amber-600 transition-colors">
                      {slot.row.company.name}
                    </span>
                    <span className="text-[9px] font-bold text-stone-400">{slot.row.rank}º</span>
                  </button>
                ))}
              </div>

              {/* Siguientes puestos */}
              <div className="mt-2 border-t border-stone-100 flex-1">
                {restRows.map((row) => (
                  <button
                    key={row.company.id}
                    onClick={() => navigate(`/empresa/${row.company.slug}`)}
                    className="w-full flex items-center gap-3 px-5 py-2.5 hover:bg-amber-50/50 transition-colors text-left group"
                  >
                    <span className="flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 text-amber-700 text-[10px] font-bold flex-shrink-0">
                      {row.rank}
                    </span>
                    <span
                      className="w-8 h-8 rounded-lg bg-stone-50 flex items-center justify-center text-base overflow-hidden flex-shrink-0 border"
                      style={{ border: `2px solid ${row.company.logoColor}` }}
                    >
                      {typeof row.company.logo === 'string' && (row.company.logo.startsWith('http://') || row.company.logo.startsWith('https://')) ? (
                        <img src={row.company.logo} alt={row.company.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-base">{row.company.logo}</span>
                      )}
                    </span>
                    <span className="flex-1 min-w-0">
                      <span className="block text-xs font-semibold text-stone-700 truncate group-hover:text-amber-600 transition-colors">
                        {row.company.name}
                      </span>
                      <span className="flex items-center gap-1 text-[10px] text-stone-400">
                        <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                        {row.ratingAvg.toFixed(1)}
                        <span className="text-stone-300">·</span>
                        {formatNum(row.monthlySales)} ventas/mes
                      </span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-stone-300 group-hover:text-amber-500 transition-colors flex-shrink-0" />
                  </button>
                ))}
              </div>

              <button
                onClick={() => navigate('/marketplace?tab=empresas')}
                className="flex items-center justify-center gap-2 px-5 py-3 bg-amber-50 border-t border-stone-100 text-amber-700 text-xs font-semibold hover:bg-amber-100 transition-colors"
              >
                Ver las {ranking.length} del ranking
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}