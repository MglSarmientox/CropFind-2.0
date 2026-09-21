import { useState } from 'react';
import { X, ShieldCheck, Check, Award, Package } from 'lucide-react';
import { companies } from '../../data/mockData';
import { useAuth } from '../../context/AuthContext';
import { useApplications } from '../../context/ApplicationContext';
import SafeImage from './SafeImage';

const formatPrice = (value) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value);

const isImage = (v) => typeof v === 'string' && (v.startsWith('data:image') || v.startsWith('http') || v.startsWith('https'));

const availabilityColor = {
  'Disponible': 'text-green-700 bg-green-50 border-green-200',
  'Bajo Pedido': 'text-amber-700 bg-amber-50 border-amber-200',
  'Temporada': 'text-blue-700 bg-blue-50 border-blue-200',
  'Agotado': 'text-red-700 bg-red-50 border-red-200',
  'Próximamente': 'text-purple-700 bg-purple-50 border-purple-200',
};

export default function ProductDetailModal({ product, onClose, storeView = false }) {
  const { user, openAuth } = useAuth();
  const { apply } = useApplications();
  const [applied, setApplied] = useState(false);
  const photos = product?.cover || product?.photos?.length
    ? [product?.cover, ...(product?.photos?.filter(Boolean) || [])].filter(Boolean)
    : [];
  const [activePhoto, setActivePhoto] = useState(0);
  const mainImage = isImage(product?.cover)
    ? product.cover
    : isImage(product?.photos?.[0])
      ? product.photos[0]
      : product?.image;

  if (!product) return null;

  const company = companies.find((c) => c.id === product.companyId);

  const handleContact = () => {
    if (!user) { openAuth('login'); return; }
    if (!company) return;
    apply(product, company);
    setApplied(true);
    setTimeout(() => { setApplied(false); onClose(); }, 1500);
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[92vh] overflow-y-auto animate-scale-in" onClick={(e) => e.stopPropagation()}>
        {/* ── IMAGEN + NAV INTEGRADO ── */}
        <div className="relative h-48 sm:h-56 bg-stone-100 overflow-hidden rounded-t-3xl">
          {isImage(mainImage) ? (
            <SafeImage src={photos[activePhoto] || mainImage} alt={product.name} className="w-full h-full object-cover" fallback="Producto" />
          ) : (
            <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: product.imageBg }}>
              <span className="text-7xl drop-shadow-sm animate-float">{mainImage}</span>
            </div>
          )}

          {/* Nav integrado en la imagen - gradiente suave */}
          <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 via-black/20 to-transparent px-4 pt-3 pb-8">
            <div className="flex items-center justify-between">
              <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/30 transition-colors" aria-label="Cerrar">
                <X className="w-4 h-4" />
              </button>
              <span className="flex-1 text-center text-white text-xs font-semibold drop-shadow-lg">
                {product.category}
              </span>
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold border backdrop-blur-md ${availabilityColor[product.availability] || 'text-stone-600 bg-white/80 border-stone-200'}`}>
                {product.availability}
              </span>
            </div>
          </div>

          {/* Fotos paginación */}
          {photos.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
              {photos.map((photo, i) => (
                <button key={i} onClick={() => setActivePhoto(i)}
                  className={`w-2 h-2 rounded-full border transition-all ${i === activePhoto ? 'bg-white border-white scale-110' : 'bg-white/40 border-white/50'}`} />
              ))}
            </div>
          )}
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap gap-1.5 mb-2">
            {(product.tags || []).filter((t) => t !== product.availability).map((t) => (
              <span key={t} className="px-2 py-0.5 rounded-full bg-green-50 text-green-700 text-[10px] font-semibold border border-green-100">{t}</span>
            ))}
          </div>
          <span className="text-[10px] font-semibold text-green-600 uppercase tracking-wider">{product.category}</span>
          <h2 className="text-xl font-bold text-stone-900 mb-2" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{product.name}</h2>

          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-2xl font-bold text-stone-900" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{formatPrice(product.price)}</span>
            <span className="text-stone-400 text-sm">/ {product.unit}</span>
          </div>

          {/* Descripción */}
          <div className="mb-4">
            <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5">Descripción</h3>
            <p className="text-stone-600 text-sm leading-relaxed">{product.description}</p>
          </div>

          {/* Reconocimientos del producto */}
          {product.certifications?.length > 0 && (
            <div className="mb-5">
              <h3 className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-1.5">Reconocimientos</h3>
              <div className="flex flex-wrap gap-1.5">
                {product.certifications.map((cert) => (
                  <span key={cert} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-[11px] font-semibold border border-amber-200">
                    <Award className="w-3 h-3" /> {cert}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Acciones */}
          <div className="flex flex-col gap-3">
            <button
              onClick={handleContact}
              disabled={applied}
              className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-white font-bold text-sm transition-all duration-200 active:scale-95 shadow-lg ${
                applied
                  ? 'bg-emerald-600 shadow-emerald-900/20'
                  : 'bg-green-700 hover:bg-green-600 shadow-green-900/20'
              }`}>
              {applied ? (
                <><Check className="w-4 h-4" /> Solicitud enviada</>
              ) : (
                <><Package className="w-4 h-4" /> Enviar solicitud de compra</>
              )}
            </button>
          </div>

          {!user && (
            <p className="text-[11px] text-stone-400 mt-3 text-center">Inicia sesión para contactar a la empresa.</p>
          )}
        </div>
      </div>
    </div>
  );
}
