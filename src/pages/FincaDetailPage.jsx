import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, Sprout, MessageCircle } from 'lucide-react';

const isImage = (value) =>
  typeof value === 'string' && (value.startsWith('data:image') || value.startsWith('http://') || value.startsWith('https://'));

export default function FincaDetailPage({ finca, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!finca) {
      onClose?.();
      return undefined;
    }

    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [finca, onClose]);

  const contactMessage =
    `Hola ${finca.farmer || finca.name}, vi tu finca ${finca.name} en CropFind y me gustaría conversar sobre ` +
    `${finca.production.slice(0, 3).map((cultivo) => cultivo.name).join(', ')}. ` +
    '¿Qué tienes disponible y en qué forma lo vendes?';

  return createPortal(
    <div
      className="fixed inset-0 z-[320] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        ref={closeRef}
        className="bg-white rounded-2xl border border-[#D8CDBB] max-w-[96%] max-h-[96%] sm:max-w-[98%] sm:max-h-[98%] mx-4 sm:mx-6 lg:max-w-[92%] lg:max-h-[92%] overflow-hidden animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header close button */}
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute top-4 right-4 rounded-full border border-[#D8CDBB] bg-white/80 p-2 text-[#6D4C41] transition hover:bg-white hover:text-[#3E2723] focus:outline-none focus:ring-2 focus:ring-[#8D6E63]/40"
        >
          <X className="h-4 w-4" strokeWidth={2.25} />
        </button>

        {/* Layout: two columns - finca left, products right */}
        <div className="grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] min-h-0 w-full">
          {/* LEFT: Finca banner (sticky on desktop) */}
          <aside
            className="lg:sticky lg:top-0 lg:self-start lg:overflow-y-auto lg:overscroll-contain lg:border-b lg:border-r bg-[#FBF8F1] border-y-0"
            style={{ minHeight: '80vh' }}
          >
            {/* Portada y info */}
            <div className="p-6 sm:p-8 lg:p-10 lg:pt-12 border-b border-[#E7DECD]">
              <div className="text-center">
                <h2
                  className="mt-4 text-3xl font-extrabold text-stone-800 sm:text-4xl lg:text-5xl tracking-tight"
                  style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                >
                  {finca.name}
                </h2>
                <p className="mt-2 text-lg text-stone-500 sm:text-base lg:text-base">{finca.tagline}</p>
                <p className="mt-4 text-sm text-stone-600 sm:text-base lg:text-base leading-relaxed">
                  {finca.location || 'Ubicación por confirmar'}
                </p>
              </div>
            </div>

            {/* Información del campesino */}
            <div className="p-6 sm:p-8 lg:p-10 border-t border-[#E7DECD]">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-agro-50">
                  <Sprout className="h-4 w-4 text-green-600" strokeWidth={2} />
                </div>
                <div>
                  <p className="font-medium text-stone-700">Campesino: {finca.farmer || 'Por confirmar'}</p>
                  <p className="text-sm text-stone-500">Municipio: {String(finca.location || '').split(',')[0] || 'Por confirmar'}</p>
                </div>
              </div>
            </div>
          </aside>

          {/* RIGHT: Productos de la finca */}
          <main className="lg:col-start-2 lg:col-end-3 overflow-y-auto p-6 sm:p-8 lg:p-10">
            <div className="mb-8 space-y-6">
              <h3
                className="text-xl font-bold text-stone-800 sm:text-2xl lg:text-2xl border-b border-[#E7DECD] pb-3 mb-4"
                style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
              >
                Productos principales
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {finca.production.slice(0, 6).map((cultivo) => (
                  <div
                    key={cultivo.id}
                    className="rounded-xl border border-[#E7DECD] bg-white p-4 shadow-sm hover:border-agro-500/40 transition-colors"
                  >
                    <div
                      className="h-16 sm:h-20 flex-shrink-0 overflow-hidden rounded-lg bg-[#F3ECDD] mb-3"
                    >
                      {isImage(cultivo.image) ? (
                        <img
                          src={cultivo.image}
                          alt={cultivo.name}
                          width={400}
                          height={400}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover"
                          fallback="Producto"
                        />
                      ) : (
                        <span
                          className="flex h-full items-center justify-center text-lg"
                          aria-hidden="true"
                        >
                          🌱
                        </span>
                      )}
                    </div>
                    <h4 className="font-bold text-stone-700 truncate">{cultivo.name}</h4>
                    <p className="text-xs text-stone-500">{cultivo.category || ''}</p>
                    <p className="mt-1 text-green-700 font-bold">
                      {cultivo.quantity > 0 ? 'cantidad: ' + cultivo.quantity + ' ' + cultivo.unit : '0 ' + cultivo.unit}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {finca.production.length > 6 && (
              <div>
                <h3
                  className="text-xl font-bold text-stone-800 sm:text-2xl lg:text-2xl border-b border-[#E7DECD] pb-3 mb-4"
                  style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                >
                  Otros productos ({finca.production.length - 6}+)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {finca.production.slice(6).map((cultivo) => (
                    <div
                      key={cultivo.id}
                      className="rounded-xl border border-[#E7DECD] bg-white p-3 shadow-sm hover:border-agro-500/40 transition-colors"
                    >
                      <div
                        className="h-14 sm:h-16 flex-shrink-0 overflow-hidden rounded-lg bg-[#F3ECDD] mb-2"
                      >
                        {isImage(cultivo.image) ? (
                          <img
                            src={cultivo.image}
                            alt={cultivo.name}
                            width={400}
                            height={400}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                            fallback="Producto"
                          />
                        ) : (
                          <span
                            className="flex h-full items-center justify-center text-sm"
                            aria-hidden="true"
                          >
                            🌱
                          </span>
                        )}
                      </div>
                      <p className="font-medium text-stone-700 truncate line-clamp-1">{cultivo.name}</p>
                      <p className="text-xs text-stone-500">{cultivo.category || ''}</p>
                      <p className="mt-1 text-green-600 font-small">
                        {cultivo.quantity > 0 ? 'cantidad: ' + cultivo.quantity + ' ' + cultivo.unit : '0 ' + cultivo.unit}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </main>
        </div>

        {/* Botón de contacto WhatsApp fijo en móvil */}
        {typeof window !== 'undefined' && window.innerWidth < 640 && (
          <div
            className="mt-6 p-4 sm:p-6 bg-green-950/80 rounded-xl border border-white/10 backdrop-blur-md"
          >
            <a
              href={buildWhatsAppLink(finca.whatsapp, contactMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full rounded-xl bg-[#25D366] px-4 py-3 text-xs font-black text-[#064e2b] shadow-md transition-all hover:bg-[#1ebe5d]"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={2.25} />
              Contactar por WhatsApp
            </a>
          </div>
        )}
      </div>
    </div>
  );
}