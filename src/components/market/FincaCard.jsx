import { memo, useState } from 'react';
import { ChevronDown, MapPin, MessageCircle, ShieldCheck, Sprout } from 'lucide-react';
import SafeImage from '../ui/SafeImage';
import { buildWhatsAppLink } from '../../utils/inventory';

const numberFormatter = new Intl.NumberFormat('es-CO');

const CATEGORY_COVERS = {
  Café: '/images/market/categoria-cafe.jpg',
  Cacao: '/images/market/categoria-cacao.jpg',
  Frutas: '/images/market/categoria-frutas.jpg',
  Hortalizas: '/images/market/categoria-hortalizas.jpg',
  Lácteos: '/images/market/categoria-lacteos.jpg',
  Insumos: '/images/market/categoria-insumos.jpg',
  Maquinaria: '/images/market/categoria-maquinaria.jpg',
  Granos: '/images/market/hero-campo.jpg',
};

const isImage = (value) =>
  typeof value === 'string' && (value.startsWith('https://') || value.startsWith('http://') || value.startsWith('data:image'));

// Para el resumen móvil: convierte bolsas de 25 kg y litros a kg aproximados.
// Las unidades sueltas (tractor, etiquetas) se cuentan aparte para no decir
// "0 kg" de una finca que sí tiene producción disponible.
const kgFactor = (unit) => {
  const value = String(unit ?? '').toLowerCase();
  const match = value.match(/(\d+(?:[.,]\d+)?)\s*kg/);
  if (match) return Number(match[1].replace(',', '.'));
  if (value.includes('kg')) return 1;
  if (value.includes('litro')) return 1;
  return 0;
};

const availableSummary = (production) => {
  const kg = production.reduce((total, cultivo) => total + cultivo.quantity * kgFactor(cultivo.unit), 0);
  const unidades = production.reduce(
    (total, cultivo) => total + (kgFactor(cultivo.unit) === 0 ? cultivo.quantity : 0),
    0
  );
  return kg > 0
    ? `${numberFormatter.format(Math.round(kg))} kg disponibles`
    : `${numberFormatter.format(unidades)} unidades disponibles`;
};

// La ficha prioriza cultivo, ubicación y disponibilidad; los datos extensos
// siguen disponibles en el detalle y en la vista intermedia.
export default memo(function FincaCard({ finca, highlight = false, onSelect, navigate }) {
  const [expanded, setExpanded] = useState(false);
  const cultivos = expanded ? finca.production : finca.production.slice(0, 3);
  const hiddenCount = finca.production.length - cultivos.length;
  const municipio = String(finca.location || '').split(',')[0] || finca.location;
  const disponible = availableSummary(finca.production);
  const primaryCultivo = finca.production[0];
  const coverImage =
    CATEGORY_COVERS[primaryCultivo?.category] ||
    (isImage(primaryCultivo?.image) ? primaryCultivo.image : finca.logo);

  const openDetail = () => onSelect?.(finca);

  const handleKeyDown = (event) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openDetail();
    }
  };

  const stop = (event) => event.stopPropagation();

  const contactMessage =
    `Hola ${finca.farmer || finca.name}, vi tu finca ${finca.name} en CropFind y me gustaría conversar sobre ` +
    `${finca.production.slice(0, 3).map((cultivo) => cultivo.name).join(', ')}. ` +
    '¿Qué tienes disponible y en qué forma lo vendes?';

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={openDetail}
      onKeyDown={handleKeyDown}
      aria-label={`Ver finca ${finca.name}`}
      className={`market-finca-card group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-agro-500/70 dark:bg-stone-900 ${
        highlight
          ? 'border-agro-500 ring-2 ring-agro-500/60'
          : 'border-stone-200/80 hover:border-agro-500/40 dark:border-white/10 dark:hover:border-agro-500/40'
      }`}
    >
      {/* Portada con proporción fluida en móvil y formato compacto en escritorio */}
      <div className={`market-finca-cover relative aspect-[1.4] w-full flex-shrink-0 overflow-hidden bg-gradient-to-br ${finca.coverColor} sm:aspect-auto sm:h-36`}>
        {isImage(coverImage) ? (
          <SafeImage
            src={coverImage}
            alt={finca.name}
            width={800}
            height={450}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105"
            fallback="Finca"
          />
        ) : (
          <span className="flex h-full items-center justify-center text-4xl transition-transform duration-500 group-hover:scale-110 sm:text-6xl" aria-hidden="true">
            🌱
          </span>
        )}

        <span className="absolute right-2 top-2 hidden rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-black text-[#5D4037] shadow-sm sm:inline-block">
          {finca.productionCount} {finca.productionCount === 1 ? 'lote' : 'lotes'}
        </span>

        <div className="market-finca-cover-content absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 to-transparent p-[4%] sm:inset-x-0 sm:bottom-0 sm:top-auto sm:bg-gradient-to-t sm:from-black/80 sm:p-4 sm:pt-10">
          <div className="flex flex-wrap items-center gap-1 sm:gap-2">
            {finca.featured && (
              <span className="hidden rounded-full bg-amber-400/95 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-amber-950 sm:inline-block sm:px-2.5">
                Destacada
              </span>
            )}
            {finca.verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold text-green-800 sm:px-2.5">
                <ShieldCheck className="h-3 w-3" strokeWidth={2.5} />
                Verificada
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Contenido */}
      <div className="market-finca-details flex flex-1 flex-col p-[4%] sm:p-[5%]">
        <h3
          className="market-finca-card-title mb-[2%] line-clamp-1 text-sm font-extrabold leading-tight text-stone-900 dark:text-white sm:text-base"
          style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
        >
          {finca.name}
        </h3>
        <p className="market-finca-card-location mb-[3%] flex items-center gap-[2%] truncate text-xs text-stone-500 dark:text-stone-400">
          <MapPin className="h-3 w-3 flex-shrink-0" strokeWidth={2} />
          <span className="truncate">{municipio}</span>
        </p>

        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-agro-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-agro-700 dark:bg-agro-900/40 dark:text-agro-300 sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-[10px]">
            <Sprout className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2} />
            {finca.sector}
          </span>
          <span className="hidden text-[10px] font-semibold text-stone-400 sm:block">
            {finca.productionCount} cultivo{finca.productionCount !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="market-finca-product-tags hidden">
          {primaryCultivo && (
            <span>
              {primaryCultivo.category}
              {primaryCultivo.variety ? ` · ${primaryCultivo.variety}` : ''}
              {' · '}{numberFormatter.format(primaryCultivo.quantity)} {primaryCultivo.unit}
            </span>
          )}
          {finca.certifications[0] && <span>{finca.certifications[0]}</span>}
        </div>

        {/* Datos complementarios de la ficha */}
        <p className="market-finca-farmer mt-1 hidden text-[10px] font-black uppercase tracking-wider text-[#8D6E63] dark:text-[#BCAAA4] sm:block">
          Finca de {finca.farmer}
        </p>
        <p className="market-finca-tagline mt-[2%] hidden line-clamp-2 text-xs leading-relaxed text-stone-600 dark:text-stone-300 sm:block">
          {finca.tagline}
        </p>

        {/* Lista detallada: solo desde sm */}
        <div className="market-finca-production-list mt-[4%] hidden rounded-2xl border border-stone-100 bg-stone-50/70 p-[4%] dark:border-white/5 dark:bg-stone-800/50 sm:block">
          <p className="mb-2 text-[10px] font-black uppercase tracking-wider text-[#795548] dark:text-[#BCAAA4]">
            Producción de la finca
          </p>
          <ul className="space-y-[3%]">
            {cultivos.map((cultivo) => (
              <li key={cultivo.id} className="flex items-start justify-between gap-3">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-bold text-stone-800 dark:text-stone-100">
                    {cultivo.name}
                  </span>
                  <span
                    className="block truncate text-[10px] text-stone-400"
                    title={cultivo.presentationLabel || cultivo.category}
                  >
                    {cultivo.presentationLabel || cultivo.category}
                  </span>
                </span>
                <span className="flex-shrink-0 text-right">
                  <span className="block text-xs font-black tabular-nums text-green-700 dark:text-green-400">
                    {numberFormatter.format(cultivo.quantity)}
                  </span>
                  <span className="block text-[10px] font-semibold text-stone-400">{cultivo.unit}</span>
                </span>
              </li>
            ))}
          </ul>
          {finca.production.length > 3 && (
            <button
              type="button"
              onClick={(event) => {
                stop(event);
                setExpanded((value) => !value);
              }}
              onKeyDown={stop}
              className="mt-[3%] inline-flex items-center gap-1 text-[11px] font-bold text-agro-700 transition-colors hover:text-agro-800 dark:text-agro-400"
              aria-expanded={expanded}
            >
              {expanded ? 'Ver menos' : `Ver ${hiddenCount} cultivo${hiddenCount !== 1 ? 's' : ''} más`}
              <ChevronDown className={`h-3.5 w-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} strokeWidth={2} />
            </button>
          )}
        </div>

        {/* Contacto directo: solo desde sm */}
        <a
          href={buildWhatsAppLink(finca.whatsapp, contactMessage)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={stop}
          onKeyDown={stop}
          aria-label={`Contactar por WhatsApp con ${finca.name}`}
          className="market-finca-contact-action mt-auto hidden w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-black text-[#064e2b] shadow-sm transition-all hover:bg-[#1ebe5d] hover:shadow-md active:scale-[0.98] sm:inline-flex"
        >
          <MessageCircle className="h-4 w-4" strokeWidth={2.25} />
          Contactar
        </a>

        {/* Botón Ver más: abre la página completa de la finca */}
        <button
          type="button"
          onClick={(event) => {
            stop(event);
            navigate?.(`/fincas/${finca.slug}/detail`);
          }}
          onKeyDown={stop}
          aria-label={`Ver detalle de ${finca.name}`}
          className="market-finca-more-action mt-2 sm:mt-4 hidden rounded-lg border border-agro-200 bg-agro-50 px-4 py-2 text-sm font-bold text-agro-800 transition-colors hover:bg-agro-100 sm:block"
        >
          Ver más
        </button>

        <div className="market-finca-mobile-footer hidden items-center justify-between gap-[2%] sm:hidden">
          <p className="market-finca-availability flex items-center gap-1 text-xs font-black tabular-nums text-green-800 dark:text-green-400">
            {disponible}
          </p>
          {/* Acceso corto en móvil al detalle completo */}
          <button
            type="button"
            onClick={(event) => {
              stop(event);
              openDetail();
            }}
            onKeyDown={stop}
            className="market-finca-mobile-action inline-flex items-center justify-center text-xs font-bold text-agro-800 transition-colors hover:text-agro-600 dark:text-agro-300 sm:hidden"
          >
            Ver finca →
          </button>
        </div>

        <div className="market-finca-desktop-footer hidden">
          <span>{disponible}</span>
          <div>
            <a
              href={buildWhatsAppLink(finca.whatsapp, contactMessage)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={stop}
              onKeyDown={stop}
              aria-label={`Contactar por WhatsApp con ${finca.name}`}
              title="Contactar por WhatsApp"
            >
              <MessageCircle aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={(event) => {
                stop(event);
                navigate?.(`/fincas/${finca.slug}/detail`);
              }}
              onKeyDown={stop}
            >
              Explorar finca <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
});
