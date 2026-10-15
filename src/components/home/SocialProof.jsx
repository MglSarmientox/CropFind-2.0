import {
  BadgeCheck,
  Handshake,
  MapPin,
  Package,
  Quote,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { motion } from 'motion/react';
import { stats } from '../../data/mockData';

// Cifras reales del ecosistema (mockData.stats) para no inventar números que
// luego haya que mantener en dos sitios.
const METRICS = [
  { icon: Users, value: stats.companies, suffix: '', label: 'Empresas y productores' },
  { icon: MapPin, value: stats.regions, suffix: '', label: 'Departamentos cubiertos' },
  { icon: Package, value: stats.products, suffix: '', label: 'Productos publicados' },
  { icon: Handshake, value: stats.transactions, suffix: '+', label: 'Negociaciones cerradas' },
];

const CERTIFICATIONS = [
  'Global G.A.P.',
  'Rainforest Alliance',
  'Fair Trade',
  'USDA Organic',
  'BPA',
  'ICA',
  'Invima',
  'ISO 22000',
];

const formatNumber = (value) => new Intl.NumberFormat('es-CO').format(value);

export default function SocialProof() {
  return (
    <section
      aria-labelledby="social-proof-title"
      className="relative w-full overflow-hidden border-t border-green-900/10 bg-emerald-50/75 py-12 sm:py-16"
    >
      <div className="absolute inset-0 bg-[radial-gradient(#9ba398_0.7px,transparent_0.7px)] [background-size:26px_26px] opacity-[0.12]" />

      <div className="relative mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Confianza + testimonio */}
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" />
              Confianza verificada
            </span>
            <h2
              id="social-proof-title"
              className="mt-3 font-display text-2xl font-bold tracking-[-0.02em] text-green-950 sm:text-3xl"
            >
              El agro colombiano ya negocia aquí
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-stone-600">
              Empresas verificadas, documentación auditada y certificaciones reales:
              lo que ves en CropFind es lo que recibes.
            </p>

            <figure className="mt-6 rounded-2xl border border-agro-200/80 bg-white p-5 shadow-sm">
              <Quote className="h-5 w-5 text-agro-400" />
              <blockquote className="mt-2 text-sm leading-relaxed text-stone-600">
                Publicamos nuestro primer lote de café y en dos semanas cerramos una compra
                con un distribuidor de Medellín. La verificación nos dio credibilidad inmediata.
              </blockquote>
              <figcaption className="mt-3 flex items-center gap-2 text-xs font-bold text-stone-700">
                <BadgeCheck className="h-4 w-4 text-emerald-600" />
                Camilo Restrepo · CafeSur Colombia
              </figcaption>
            </figure>
          </div>

          {/* Métricas + certificaciones */}
          <div className="lg:col-span-7">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {METRICS.map(({ icon: Icon, value, suffix, label }, index) => (
                <motion.div
                  key={label}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.45, ease: 'easeOut', delay: index * 0.06 }}
                  className="rounded-2xl border border-agro-200/80 bg-white p-5 shadow-sm"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="mt-3 font-display text-2xl font-extrabold text-green-950 sm:text-3xl">
                    {formatNumber(value)}
                    {suffix}
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-stone-500">{label}</div>
                </motion.div>
              ))}
            </div>

            <div className="mt-6">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                Operamos bajo estándares internacionales
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {CERTIFICATIONS.map((cert) => (
                  <span
                    key={cert}
                    className="inline-flex items-center gap-1.5 rounded-full border border-agro-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-600"
                  >
                    <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
                    {cert}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}