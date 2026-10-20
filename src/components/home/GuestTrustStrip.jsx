import { BadgeCheck } from 'lucide-react';
import { companies } from '../../data/mockData';

// Tira de "ya confían en CropFind": nombres de empresas en un marquee lento.
// Usa la misma animación `.ticker-track` de la app; con pocos nodos de texto
// mantiene el costo mínimo (sin imágenes pesadas).
const NAMES = companies.map((c) => ({ name: c.name, sector: c.sector }));

function StripItem({ name, sector }) {
  return (
    <div className="flex shrink-0 items-center gap-2.5 px-5">
      <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.08] font-display text-sm font-extrabold text-lime-200">
        {name.charAt(0)}
      </span>
      <span className="flex flex-col leading-tight">
        <span className="flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-stone-200">
          {name}
          <BadgeCheck className="h-3.5 w-3.5 flex-shrink-0 text-lime-300" strokeWidth={2} />
        </span>
        <span className="whitespace-nowrap text-[11px] text-stone-500">{sector}</span>
      </span>
    </div>
  );
}

export default function GuestTrustStrip() {
  return (
    <section className="relative border-b border-white/5 py-12 sm:py-14" aria-label="Empresas que ya confían en CropFind">
      <div className="mx-auto mb-8 max-w-6xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
          Empresas que ya hacen parte de CropFind
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-stone-400">
          Productores, exportadores y proveedores que ya publican su catálogo con nosotros.
        </p>
      </div>

      <div className="ticker-root relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <div
          className="ticker-track flex w-max items-center"
          style={{ '--ticker-duration': `${NAMES.length * 3.4}s` }}
        >
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center" aria-hidden={copy === 1}>
              {NAMES.map((item) => (
                <StripItem key={`${copy}-${item.name}`} {...item} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
