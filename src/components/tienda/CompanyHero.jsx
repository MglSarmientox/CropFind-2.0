import { Store, MapPin, Phone, Mail, Star, Award, ShieldCheck } from 'lucide-react';
import SafeImage from '../ui/SafeImage';

const isImage = (v) => typeof v === 'string' && (v.startsWith('data:image') || v.startsWith('http://') || v.startsWith('https://'));

export default function CompanyHero({ company }) {
  if (!company) return null;

  const bannerSrc = company.banner || company.coverImage;
  const logoSrc = company.logo || company.image;
  const logoColor = company.logoColor || '#166534';
  const tagline = company.tagline || company.description || 'Tu proveedor de confianza en agroindustria';

  const rating = Number(company.stats?.rating) || 0;
  const productsCount = Number(company.stats?.products) || 0;

  return (
    <section className="relative overflow-hidden" aria-labelledby="company-name">
      {/* Banner de fondo */}
      <div className="relative h-40 sm:h-48 md:h-56 w-full">
        {isImage(bannerSrc) ? (
          <SafeImage
            src={bannerSrc}
            alt=""
            className="w-full h-full object-cover"
            fallback="Banner de empresa"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-green-800 via-green-700 to-emerald-900" style={{ backgroundColor: bannerSrc || '#166534' }} />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        {/* Contenido superpuesto */}
        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-6">
          <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 flex-shrink-0">
              {/* Logo */}
              <div className="relative flex-shrink-0">
                <div
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-4 border-white/20 shadow-2xl"
                  style={{ backgroundColor: logoColor }}
                >
                  {isImage(logoSrc) ? (
                    <SafeImage src={logoSrc} alt={company.empresa} className="w-full h-full rounded-2xl object-cover" fallback="Empresa" />
                  ) : (
                    <Store className="w-12 h-12 text-white mx-auto my-auto" strokeWidth={2} />
                  )}
                </div>
                {company.verified && (
                  <span className="absolute -bottom-1 -right-1 bg-green-500 text-white px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    Verificada
                  </span>
                )}
              </div>

              <div className="min-w-0">
                <h1 id="company-name" className="font-bold text-white text-xl sm:text-2xl truncate" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  {company.empresa}
                </h1>
                <p className="text-green-100/80 text-sm sm:text-base mt-1 truncate max-w-xs sm:max-w-md">
                  {tagline}
                </p>

                {/* Badges y stats */}
                <div className="flex flex-wrap items-center gap-3 mt-3 text-[11px] sm:text-xs text-green-100/70">
                  {company.verified && (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/20">
                      <ShieldCheck className="w-3 h-3" /> Verificada
                    </span>
                  )}
                  {company.plan === 'Pro' && (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                      <Award className="w-3 h-3" /> Plan Pro
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Star className="w-3 h-3" /> {rating.toFixed(1)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Store className="w-3 h-3" /> {productsCount} productos
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {company.city || company.region || 'Colombia'}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions rápidas */}
            <div className="flex flex-col sm:flex-row gap-2 flex-shrink-0">
              {company.phone && (
                <a
                  href={`tel:${company.phone}`}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 text-white text-sm font-semibold hover:bg-white/25 transition-all whitespace-nowrap"
                >
                  <Phone className="w-4 h-4" />
                  <span className="hidden sm:inline">Llamar</span>
                </a>
              )}
              {company.email && (
                <a
                  href={`mailto:${company.email}`}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 text-white text-sm font-semibold hover:bg-white/25 transition-all whitespace-nowrap"
                >
                  <Mail className="w-4 h-4" />
                  <span className="hidden sm:inline">Contactar</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Barra de info rápida (opcional) */}
      <div className="bg-white/5 dark:bg-stone-900/50 backdrop-blur-sm border-b border-white/10 dark:border-stone-800 px-4 py-3">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-center gap-4 sm:justify-start text-[11px] sm:text-xs text-stone-500 dark:text-stone-400">
          {company.address && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {company.address}
            </span>
          )}
          {company.website && (
            <a href={company.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-green-400 transition-colors">
              <Store className="w-3 h-3" />
              Sitio web
            </a>
          )}
        </div>
      </div>
    </section>
  );
}