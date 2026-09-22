import { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MapPin, Package, ShieldCheck, Phone, Search, ShoppingBag,
  Mail, Star, Award, Users,
  ChevronRight, Globe, Calendar, Building2, Tag, LogIn, Store, Heart,
  Camera, BarChart3, Settings, Pencil, AlertTriangle,
  Check, Sparkles, ImageIcon, FileText, Plus, Trash2, X,
  Upload, Landmark, Clock, Paperclip, Trophy, Flame,
} from 'lucide-react';
import { useFollow } from '../context/FollowContext';
import { useApplications } from '../context/ApplicationContext';
import { useAuth } from '../context/AuthContext';
import { companies, products } from '../data/mockData';
import VerificationBadge from '../components/ui/VerificationBadge';
import FeaturedBadge from '../components/ui/FeaturedBadge';
import RecognitionsGrid from '../components/ui/RecognitionsGrid';
import { buildRecognitions, getShowRecognitions, setShowRecognitions, getHiddenRecognitions, toggleRecognition } from '../utils/recognitions';
import { buildMonthlyRanking, buildProductMonthlyRanking } from '../utils/monthlyRanking';
import { ProductCard } from '../components/home/FeaturedProducts';
import AddProductModal from '../components/ui/AddProductModal';
import EditProfileModal from '../components/ui/EditProfileModal';
import ProductDetailModal from '../components/ui/ProductDetailModal';
import SafeImage from '../components/ui/SafeImage';

const isRealImage = (v) => typeof v === 'string' && (v.startsWith('data:image') || v.startsWith('http://') || v.startsWith('https://'));
const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const tabs = [
  { id: 'about', label: 'Acerca de la Empresa' },
  { id: 'catalog', label: 'Ver tienda' },
  { id: 'certifications', label: 'Certificaciones y Contacto' },
  { id: 'recognitions', label: 'Reconocimientos' },
];

// ── ABOUT TAB ──────────────────────────────────────────────
function AboutTab({ company }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main description */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-2xl border border-stone-100 p-6 shadow-sm">
          <h3 className="font-bold text-stone-800 text-base mb-3 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-green-600" />
            Nuestra Historia
          </h3>
          <p className="text-stone-600 text-sm leading-relaxed">{company.about}</p>
        </div>

        {/* Key info grid */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { icon: Calendar, label: 'Fundada en', value: company.founded },
            { icon: Users, label: 'Empleados', value: company.employees },
            { icon: MapPin, label: 'Ubicación', value: company.location },
            { icon: Tag, label: 'Sector', value: company.sector },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="bg-white rounded-xl border border-stone-100 p-4 shadow-sm flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center flex-shrink-0">
                <Icon className="w-4.5 h-4.5 text-green-600" />
              </div>
              <div>
                <div className="text-stone-400 text-[10px] uppercase tracking-wide font-medium">{label}</div>
                <div className="text-stone-800 font-semibold text-sm">{value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stats sidebar */}
      <div className="space-y-4">
        <div className="bg-gradient-to-br from-green-700 to-green-900 rounded-2xl p-5 text-white shadow-lg">
          <h4 className="font-semibold text-green-100 text-sm mb-4">Estadísticas del Local</h4>
          <div className="space-y-4">
            <div>
              <div className="text-3xl font-bold" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{company.stats.rating}</div>
              <div className="flex items-center gap-1 mt-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`w-3.5 h-3.5 ${i < Math.floor(company.stats.rating) ? 'text-amber-300 fill-amber-300' : 'text-green-600'}`} />
                ))}
                <span className="text-green-300 text-xs ml-1">Calificación</span>
              </div>
            </div>
            <div className="border-t border-green-600/40 pt-4 grid grid-cols-2 gap-4">
              <div>
                <div className="text-2xl font-bold">{company.stats.products}</div>
                <div className="text-green-300 text-xs">Productos</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{company.stats.sales}</div>
                <div className="text-green-300 text-xs">Ventas</div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

// ── CATALOG TAB ────────────────────────────────────────────
function CatalogTab({ companyProducts, featuredProducts = [] }) {
  const [selected, setSelected] = useState(null);
  const [activeCategory, setActiveCategory] = useState('Todo');
  const [search, setSearch] = useState('');

  const categories = ['Todo', ...Array.from(new Set(companyProducts.map((product) => product.category)))];
  const filteredProducts = companyProducts.filter((product) => {
    const matchesCategory = activeCategory === 'Todo' || product.category === activeCategory;
    const term = normalize(search);
    const matchesSearch = !term || normalize(product.name).includes(term) || normalize(product.category).includes(term);
    return matchesCategory && matchesSearch;
  });
  const storeHighlights = (featuredProducts.length ? featuredProducts : companyProducts).slice(0, 4);
  const getImage = (product) => product.cover || product.photos?.[0] || product.image;

  return (
    <div className="overflow-hidden rounded-[28px] border border-green-100 bg-[#f4f8f3] shadow-[0_18px_55px_rgba(22,101,52,0.10)]">
      <div className="bg-gradient-to-br from-[#157347] via-[#16834d] to-[#2ba866] p-5 text-white sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em]">
              <Store className="h-3.5 w-3.5" />
              Tienda oficial
            </div>
            <h2 className="text-3xl font-black tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Compra directo del productor
            </h2>
            <p className="mt-2 max-w-xl text-sm text-green-50/85">
              Explora productos seleccionados, conoce su disponibilidad y contacta directamente con la empresa.
            </p>
          </div>
          <div className="hidden h-16 w-16 items-center justify-center rounded-[22px] bg-white/15 sm:flex">
            <ShoppingBag className="h-8 w-8" />
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-2xl border border-white/15 bg-white/95 px-4 py-3 text-stone-700 shadow-lg">
          <Search className="h-5 w-5 text-green-700" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Busca productos en esta tienda..."
            className="w-full bg-transparent text-sm outline-none placeholder:text-stone-400"
          />
          {search && <button onClick={() => setSearch('')} className="text-xs font-bold text-green-700">Limpiar</button>}
        </div>

        <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${activeCategory === category ? 'bg-white text-green-800 shadow-lg' : 'border border-white/20 bg-white/10 text-white'}`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-6 p-4 sm:p-6">
        <section className="rounded-[24px] border border-green-100 bg-[#e4f0e5] p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-green-700">Descubre la tienda</p>
              <h3 className="mt-1 text-2xl font-black text-green-950" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Lo más destacado</h3>
            </div>
            <Sparkles className="h-5 w-5 text-green-700" />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {storeHighlights.map((product) => {
              const image = getImage(product);
              return (
                <button key={product.id} onClick={() => setSelected(product)} className="group overflow-hidden rounded-2xl border border-white bg-white text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                  <div className="h-28 overflow-hidden bg-stone-100">
                    {isRealImage(image) ? <img src={image} alt={product.name} className="h-full w-full object-cover transition group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-4xl" style={{ backgroundColor: product.imageBg || '#fef3c7' }}>{image || '📦'}</div>}
                  </div>
                  <div className="p-2.5">
                    <p className="line-clamp-2 text-xs font-bold text-stone-800">{product.name}</p>
                    <p className="mt-1 text-[11px] font-bold text-green-700">${new Intl.NumberFormat('es-CO').format(product.price)}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-green-700">Catálogo de la tienda</p>
              <h3 className="mt-1 text-2xl font-black text-stone-800" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                {activeCategory === 'Todo' ? 'Todos los productos' : activeCategory}
              </h3>
            </div>
            <span className="rounded-full bg-white px-3 py-2 text-xs font-bold text-green-700 shadow-sm">{filteredProducts.length} productos</span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">No encontramos productos con esa búsqueda.</div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => {
                const image = getImage(product);
                return (
                  <article key={product.id} onClick={() => setSelected(product)} className="group cursor-pointer overflow-hidden rounded-[22px] border border-stone-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
                    <div className="relative h-44 overflow-hidden bg-stone-100">
                      {isRealImage(image) ? <img src={image} alt={product.name} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-5xl" style={{ backgroundColor: product.imageBg || '#f5f5f4' }}>{image || '📦'}</div>}
                      {product.discount > 0 && <span className="absolute left-3 top-3 rounded-full bg-red-600 px-2.5 py-1 text-[10px] font-bold text-white">-{product.discount}%</span>}
                      <button onClick={(event) => event.stopPropagation()} aria-label={`Guardar ${product.name}`} className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-green-700 shadow"><Heart className="h-4 w-4" /></button>
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-green-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-green-700">{product.category}</span>
                        <span className="text-[10px] font-semibold text-green-600">{product.availability || 'Disponible'}</span>
                      </div>
                      <h4 className="mt-3 line-clamp-2 text-base font-bold text-stone-900">{product.name}</h4>
                      <p className="mt-1 line-clamp-1 text-xs text-stone-500">{product.description}</p>
                      <div className="mt-4 flex items-end justify-between gap-3">
                        <div><p className="text-xl font-black text-stone-900">${new Intl.NumberFormat('es-CO').format(product.price)}</p><p className="text-[10px] text-stone-500">por {product.unit}</p></div>
                        <button className="rounded-full bg-green-700 px-4 py-2 text-xs font-bold text-white shadow-md transition hover:bg-green-800">Ver producto</button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <ProductDetailModal product={selected} onClose={() => setSelected(null)} storeView />
    </div>
  );
}

// ── CERTIFICATIONS TAB ─────────────────────────────────────
function CertificationsTab({ company }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Certifications */}
      <div className="bg-white rounded-2xl border border-stone-100 p-6 shadow-sm">
        <h3 className="font-bold text-stone-800 text-base mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-green-600" />
          Certificaciones
        </h3>
        <div className="space-y-3">
          {company.certifications.map((cert) => (
            <div key={cert} className="flex items-center gap-3 p-3 rounded-xl bg-green-50 border border-green-100">
              <div className="w-8 h-8 rounded-lg bg-green-600 flex items-center justify-center flex-shrink-0">
                <ShieldCheck className="w-4 h-4 text-white" strokeWidth={2.5} />
              </div>
              <span className="font-semibold text-green-800 text-sm">{cert}</span>
              <ChevronRight className="w-4 h-4 text-green-400 ml-auto" />
            </div>
          ))}
        </div>
      </div>

      {/* Contact info */}
      <div className="bg-white rounded-2xl border border-stone-100 p-6 shadow-sm">
        <h3 className="font-bold text-stone-800 text-base mb-4 flex items-center gap-2">
          <Phone className="w-5 h-5 text-green-600" />
          Información de Contacto
        </h3>
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 transition-colors cursor-pointer">
            <div className="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center">
              <Mail className="w-4.5 h-4.5 text-green-700" />
            </div>
            <div>
              <div className="text-stone-400 text-[10px] uppercase tracking-wide">Email comercial</div>
              <div className="text-stone-700 text-sm font-medium">{company.contactEmail}</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 transition-colors cursor-pointer">
            <div className="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center">
              <Phone className="w-4.5 h-4.5 text-green-700" />
            </div>
            <div>
              <div className="text-stone-400 text-[10px] uppercase tracking-wide">WhatsApp empresarial</div>
              <div className="text-stone-700 text-sm font-medium">{company.whatsapp}</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 transition-colors cursor-pointer">
            <div className="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center">
              <Globe className="w-4.5 h-4.5 text-green-700" />
            </div>
            <div>
              <div className="text-stone-400 text-[10px] uppercase tracking-wide">Sitio web</div>
              <div className="text-stone-700 text-sm font-medium">{company.website}</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 transition-colors cursor-pointer">
            <div className="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center">
              <MapPin className="w-4.5 h-4.5 text-green-700" />
            </div>
            <div>
              <div className="text-stone-400 text-[10px] uppercase tracking-wide">Ubicación</div>
              <div className="text-stone-700 text-sm font-medium">{company.location}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── RECOGNITIONS TAB ───────────────────────────────────────
function RecognitionsTab({ company }) {
  const topIds = useMemo(() => new Set(buildMonthlyRanking(companies).slice(0, 6).map((r) => r.company.id)), []);
  const items = buildRecognitions(company, topIds);
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
          <Trophy className="w-4.5 h-4.5 text-amber-600" />
        </div>
        <div>
          <h3 className="font-bold text-stone-800 text-base">Reconocimientos</h3>
          <p className="text-stone-400 text-xs">Trofeos y logros ganados dentro de CropFind.</p>
        </div>
        <span className="ml-auto px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold">
          {items.length} logros
        </span>
      </div>
      <RecognitionsGrid items={items} />
    </div>
  );
}

// ── MI LOCAL (LOGGED IN) ────────────────────────────────────
const setupItems = [
  { id: 'logo', icon: Camera, label: 'Sube el logo de tu empresa', hint: 'Se sube en "Editar perfil"' },
  { id: 'banner', icon: ImageIcon, label: 'Ponle un banner a tu local', hint: 'Se sube en "Editar perfil"' },
  { id: 'info', icon: FileText, label: 'Cuenta la historia de tu empresa', hint: 'Editala en "Editar perfil"' },
  { id: 'producto', icon: Package, label: 'Publica tu primer producto', hint: 'Tu catálogo sale al Marketplace' },
  { id: 'certificaciones', icon: ShieldCheck, label: 'Añade tus certificaciones (opcional)', hint: 'Solo si quieres mostrarlas en tu perfil' },
  { id: 'contacto', icon: Phone, label: 'Verifica tus datos de contacto', hint: 'Email de comercio y WhatsApp' },
];

function DealEvaluationBanner({ application, onClose, onSubmit }) {
  const [rating, setRating] = useState(application.evaluation?.rating || 0);
  const [dealReached, setDealReached] = useState(application.evaluation?.dealReached ?? null);
  const [comment, setComment] = useState(application.evaluation?.comment || '');
  const [noDealReason, setNoDealReason] = useState(application.evaluation?.noDealReason || '');
  const [noDealComment, setNoDealComment] = useState(application.evaluation?.noDealComment || '');
  const reasons = ['Precio alto', 'No había suficiente stock para la compra', 'No me gustó la calidad'];

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!rating || dealReached === null || (dealReached === false && !noDealReason)) return;
    onSubmit({ rating, dealReached, comment, noDealReason: dealReached ? '' : noDealReason, noDealComment: dealReached ? '' : noDealComment });
  };

  return (
    <div className="fixed inset-0 z-[180] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="evaluation-title">
      <form onSubmit={handleSubmit} className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-green-700">Proceso finalizado</span>
            <h2 id="evaluation-title" className="mt-3 text-2xl font-black text-stone-800" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>¿Cómo fue tu experiencia?</h2>
            <p className="mt-1 text-sm text-stone-500">Cuéntanos cómo salió el proceso con {application.companyName}.</p>
          </div>
          <button type="button" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-stone-500 hover:bg-stone-200" aria-label="Cerrar"><X className="h-4 w-4" /></button>
        </div>

        <div className="mt-6 rounded-2xl bg-stone-50 p-4">
          <p className="text-sm font-bold text-stone-700">Califica la experiencia</p>
          <div className="mt-3 flex gap-2" role="radiogroup" aria-label="Calificación de 1 a 5 estrellas">
            {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} type="button" onClick={() => setRating(star)} className="transition hover:scale-110" aria-label={`${star} estrellas`} aria-pressed={rating === star}>
                <Star className={`h-9 w-9 ${star <= rating ? 'fill-amber-400 text-amber-400' : 'text-stone-300'}`} />
              </button>
            ))}
          </div>
        </div>

        <label className="mt-5 block text-sm font-bold text-stone-700">
          Comentario <span className="font-normal text-stone-400">(opcional)</span>
          <textarea value={comment} onChange={(event) => setComment(event.target.value)} rows="3" placeholder="Cuéntanos cómo fue la negociación..." className="mt-2 w-full resize-none rounded-xl border border-stone-200 p-3 text-sm font-normal text-stone-700 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-100" />
        </label>

        <fieldset className="mt-5">
          <legend className="text-sm font-bold text-stone-700">¿Se llegó a un trato?</legend>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {[{ value: true, label: 'Sí, se llegó a un trato' }, { value: false, label: 'No se llegó a un trato' }].map((option) => (
              <button key={String(option.value)} type="button" onClick={() => setDealReached(option.value)} className={`rounded-xl border-2 p-3 text-sm font-semibold transition ${dealReached === option.value ? option.value ? 'border-green-500 bg-green-50 text-green-700' : 'border-red-400 bg-red-50 text-red-700' : 'border-stone-200 text-stone-600 hover:border-stone-300'}`}>
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>

        {dealReached === false && (
          <div className="mt-5 rounded-2xl border border-red-100 bg-red-50/60 p-4">
            <p className="text-sm font-bold text-red-800">¿Cuál fue el motivo?</p>
            <div className="mt-3 space-y-2">
              {reasons.map((reason) => (
                <label key={reason} className="flex cursor-pointer items-center gap-3 rounded-xl bg-white px-3 py-2.5 text-sm text-stone-700">
                  <input type="radio" name="no-deal-reason" value={reason} checked={noDealReason === reason} onChange={(event) => setNoDealReason(event.target.value)} className="h-4 w-4 accent-red-600" />
                  {reason}
                </label>
              ))}
            </div>
            <label className="mt-4 block text-sm font-semibold text-stone-700">Comentario adicional <span className="font-normal text-stone-400">(opcional)</span>
              <textarea value={noDealComment} onChange={(event) => setNoDealComment(event.target.value)} rows="2" placeholder="Agrega más detalles si lo deseas..." className="mt-2 w-full resize-none rounded-xl border border-red-100 bg-white p-3 text-sm font-normal outline-none focus:border-red-400" />
            </label>
          </div>
        )}

        <button type="submit" disabled={!rating || dealReached === null || (dealReached === false && !noDealReason)} className="mt-6 w-full rounded-xl bg-green-700 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-green-600 disabled:cursor-not-allowed disabled:bg-stone-300">Guardar evaluación</button>
      </form>
    </div>
  );
}

function OperationForm({ title, application, onClose, onSubmit, type }) {
  const [reason, setReason] = useState('');
  const [comment, setComment] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [shipDate, setShipDate] = useState('');
  const [tracking, setTracking] = useState('');
  const [rating, setRating] = useState(0);
  const [receivedCorrectly, setReceivedCorrectly] = useState(null);
  const reasons = ['Precio alto', 'No hubo acuerdo sobre las condiciones', 'No me gustó la calidad', 'Otro motivo'];

  const submit = (event) => {
    event.preventDefault();
    if (type === 'no-deal' && !reason) return;
    if (type === 'shipping' && (!deliveryDate || !shipDate)) return;
    if (type === 'receipt' && (!rating || receivedCorrectly === null)) return;
    onSubmit({ reason, comment, deliveryDate, shipDate, tracking, rating, receivedCorrectly });
  };

  return (
    <div className="fixed inset-0 z-[190] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <form onSubmit={submit} className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div><span className="text-[10px] font-bold uppercase tracking-wider text-green-700">{type === 'shipping' ? 'Logística de despacho' : type === 'receipt' ? 'Confirmar recepción' : 'Cierre de negociación'}</span><h2 className="mt-2 text-2xl font-black text-stone-800">{title}</h2><p className="mt-1 text-sm text-stone-500">{application.productName} · {application.quantity || 'Cantidad por confirmar'}</p></div>
          <button type="button" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-stone-500" aria-label="Cerrar"><X className="h-4 w-4" /></button>
        </div>

        {type === 'no-deal' && <>
          <p className="mt-6 text-sm font-bold text-stone-700">¿Por qué no hubo acuerdo?</p>
          <div className="mt-3 space-y-2">{reasons.map((item) => <label key={item} className="flex items-center gap-3 rounded-xl border border-stone-200 p-3 text-sm text-stone-700"><input type="radio" name="reason" value={item} checked={reason === item} onChange={(event) => setReason(event.target.value)} className="accent-red-600" />{item}</label>)}</div>
          <label className="mt-4 block text-sm font-bold text-stone-700">Explicación <span className="font-normal text-stone-400">(opcional)</span><textarea value={comment} onChange={(event) => setComment(event.target.value)} rows="4" placeholder="Explica qué ocurrió..." className="mt-2 w-full resize-none rounded-xl border border-stone-200 p-3 text-sm font-normal outline-none focus:border-green-500" /></label>
        </>}

        {type === 'shipping' && <>
          <div className="mt-5 rounded-2xl bg-stone-50 p-4 text-sm text-stone-600"><p><strong>Comprador:</strong> {application.buyerName}</p><p className="mt-1"><strong>Vendedor:</strong> {application.companyName}</p></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm font-bold text-stone-700">Fecha estimada de entrega<input required type="date" value={deliveryDate} onChange={(event) => setDeliveryDate(event.target.value)} className="mt-2 w-full rounded-xl border border-stone-200 p-3 text-sm font-normal outline-none focus:border-green-500" /></label><label className="text-sm font-bold text-stone-700">Fecha de salida<input required type="date" value={shipDate} onChange={(event) => setShipDate(event.target.value)} className="mt-2 w-full rounded-xl border border-stone-200 p-3 text-sm font-normal outline-none focus:border-green-500" /></label></div>
          <label className="mt-4 block text-sm font-bold text-stone-700">Transportadora / guía <span className="font-normal text-stone-400">(opcional)</span><input value={tracking} onChange={(event) => setTracking(event.target.value)} placeholder="Transportadora, número de guía o referencia" className="mt-2 w-full rounded-xl border border-stone-200 p-3 text-sm font-normal outline-none focus:border-green-500" /></label>
          <label className="mt-4 block text-sm font-bold text-stone-700">Detalles logísticos <span className="font-normal text-stone-400">(opcional)</span><textarea value={comment} onChange={(event) => setComment(event.target.value)} rows="3" placeholder="Bodega, ruta, empaque o instrucciones..." className="mt-2 w-full resize-none rounded-xl border border-stone-200 p-3 text-sm font-normal outline-none focus:border-green-500" /></label>
        </>}

        {type === 'receipt' && <>
          <p className="mt-6 text-sm font-bold text-stone-700">¿El producto llegó correctamente?</p>
          <div className="mt-3 grid grid-cols-2 gap-3"><button type="button" onClick={() => setReceivedCorrectly(true)} className={`rounded-xl border-2 p-3 text-sm font-bold ${receivedCorrectly === true ? 'border-green-500 bg-green-50 text-green-700' : 'border-stone-200 text-stone-600'}`}>Sí, está correcto</button><button type="button" onClick={() => setReceivedCorrectly(false)} className={`rounded-xl border-2 p-3 text-sm font-bold ${receivedCorrectly === false ? 'border-red-500 bg-red-50 text-red-700' : 'border-stone-200 text-stone-600'}`}>Tengo un problema</button></div>
          <p className="mt-5 text-sm font-bold text-stone-700">Califica el producto y el servicio</p><div className="mt-2 flex gap-2">{[1, 2, 3, 4, 5].map((star) => <button type="button" key={star} onClick={() => setRating(star)} aria-label={`${star} estrellas`}><Star className={`h-8 w-8 ${star <= rating ? 'fill-amber-400 text-amber-400' : 'text-stone-300'}`} /></button>)}</div>
          <label className="mt-4 block text-sm font-bold text-stone-700">Detalles de recepción <span className="font-normal text-stone-400">(opcional)</span><textarea value={comment} onChange={(event) => setComment(event.target.value)} rows="3" placeholder={receivedCorrectly === false ? 'Describe la queja o solicitud de devolución...' : 'Cuéntanos cómo llegó el producto...'} className="mt-2 w-full resize-none rounded-xl border border-stone-200 p-3 text-sm font-normal outline-none focus:border-green-500" /></label>
        </>}
        <button type="submit" className="mt-6 w-full rounded-xl bg-green-700 py-3 text-sm font-bold text-white hover:bg-green-600">{type === 'shipping' ? 'Generar constancia y marcar enviado' : type === 'receipt' ? 'Confirmar recepción' : 'Guardar motivo y cerrar operación'}</button>
      </form>
    </div>
  );
}

function MiLocalDashboard({ user, updateUser }) {
  const navigate = useNavigate();
  const { myApplications, sentApplications, counts, updateStatus, updatePhase, updateDetails, saveEvaluation } = useApplications();
  const isNewCompany = !!user.newCompany;
  const [activeUtility, setActiveUtility] = useState(null);
  const [readyShown, setReadyShown] = useState(true);
  const [appTab, setAppTab] = useState('solicitud');
  const [evaluationApp, setEvaluationApp] = useState(null);
  const [noDealApp, setNoDealApp] = useState(null);
  const [shippingApp, setShippingApp] = useState(null);
  const [receiptApp, setReceiptApp] = useState(null);
  const [detailsAppId, setDetailsAppId] = useState(null);

  const phaseLabels = {
    proceso: 'Proceso de negociación',
    acuerdo: 'Acuerdo alcanzado',
    enviado: 'Enviado',
    recibido: 'Recibido',
  };

  // Visitas: una empresa nueva arranca en 0 porque nadie la ha visitado aún.
  const [visits] = useState(() => {
    if (isNewCompany) {
      return { total: 0, today: 0 };
    }
    const now = Date.now();
    const today = new Date().toDateString();
    try {
      const saved = JSON.parse(localStorage.getItem('agrosync_milocal_visits'));
      const last = typeof saved?.last === 'number' ? saved.last : 0;
      const isFresh = last && now - last < 60000;
      const rawTotal = Number(saved?.total);
      const currentTotal = Number.isFinite(rawTotal) && rawTotal > 0 ? Math.floor(rawTotal) : 128;
      const currentToday = saved?.today === today && Number.isFinite(Number(saved?.todayCount))
        ? Math.max(0, Math.floor(Number(saved.todayCount)))
        : 0;

      if (isFresh) {
        return { total: currentTotal, today: currentToday };
      }

      const elapsedHours = Math.max((now - last) / 3600000, 0);
      const increment = Math.max(1, Math.min(14, Math.round(elapsedHours * 0.8)));
      const newTotal = currentTotal + increment;
      const newToday = currentToday + 1;
      localStorage.setItem('agrosync_milocal_visits', JSON.stringify({ total: newTotal, last: now, today, todayCount: newToday }));
      return { total: newTotal, today: newToday };
    } catch {
      localStorage.setItem('agrosync_milocal_visits', JSON.stringify({ total: 128, last: now, today, todayCount: 1 }));
      return { total: 128, today: 1 };
    }
  });

  // Datos del local: logo, banner, descripción, certificaciones y contacto.
  const [media, setMedia] = useState(() => {
    try { return JSON.parse(localStorage.getItem(`agrosync_media_${user.id}`)) || {}; } catch { return {}; }
  });
  const [profile, setProfile] = useState(() => {
    const fallback = { description: '', certifications: [], email: user.email || '', whatsapp: '' };
    try {
      const saved = JSON.parse(localStorage.getItem(`agrosync_profile_${user.id}`));
      if (!saved || typeof saved !== 'object') return fallback;
      return {
        ...fallback,
        ...saved,
        description: typeof saved.description === 'string' ? saved.description : '',
        certifications: Array.isArray(saved.certifications) ? saved.certifications : [],
      };
    } catch { return fallback; }
  });
  const [userProducts, setUserProducts] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(`agrosync_products_${user.id}`));
      return Array.isArray(saved) ? saved : [];
    } catch { return []; }
  });

  const persistMedia = (next) => {
    setMedia(next);
    try { localStorage.setItem(`agrosync_media_${user.id}`, JSON.stringify(next)); } catch {}
  };
  const persistProfile = (next) => {
    setProfile(next);
    try { localStorage.setItem(`agrosync_profile_${user.id}`, JSON.stringify(next)); } catch {}
  };
  const persistProducts = (next) => {
    setUserProducts(next);
    try { localStorage.setItem(`agrosync_products_${user.id}`, JSON.stringify(next)); } catch {}
  };

  // Checklist de puesta en marcha.
  const [done, setDone] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(`agrosync_setup_${user.id}`));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const allDone = done.length === setupItems.length;
  const setupPct = Math.round((done.length / setupItems.length) * 100);
  // El mensaje "¡Todo listo!" se muestra 30 s en cada visita al local.
  const showReady = allDone && readyShown;

  useEffect(() => {
    if (!allDone) return;
    const t = setTimeout(() => setReadyShown(false), 30000);
    return () => clearTimeout(t);
  }, [allDone]);

  const completeItem = (id) => {
    setDone((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try { localStorage.setItem(`agrosync_setup_${user.id}`, JSON.stringify(next)); } catch {}
      return next;
    });
  };

  // Productos: crear / editar / eliminar.
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editProfileOpen, setEditProfileOpen] = useState(false);

  const openAddProduct = () => { setEditingProduct(null); setProductModalOpen(true); };
  const openEditProduct = (p) => { setEditingProduct(p); setProductModalOpen(true); };
  const openEditProfile = () => setEditProfileOpen(true);

  // Aviso de bienvenida: se cierra con la X y no vuelve a salir en este local.
  const [welcomeDismissed, setWelcomeDismissed] = useState(() => {
    try { return localStorage.getItem(`agrosync_welcome_${user.id}`) === '1'; } catch { return false; }
  });
  const dismissWelcome = () => {
    setWelcomeDismissed(true);
    try { localStorage.setItem(`agrosync_welcome_${user.id}`, '1'); } catch {}
  };

  // Guarda los cambios del perfil desde el modal "Editar perfil".
  const saveProfileChanges = ({ empresa, description, logo, banner }) => {
    const cleanName = String(empresa || '').trim().slice(0, 60);
    updateUser({ empresa: cleanName || user.empresa });
    persistProfile({ ...profile, description: String(description || '') });
    const nextMedia = { ...media };
    if (logo !== undefined) nextMedia.logo = logo || null;
    if (banner !== undefined) nextMedia.banner = banner || null;
    persistMedia(nextMedia);
    if (logo) completeItem('logo');
    if (banner) completeItem('banner');
    completeItem('info');
    setEditProfileOpen(false);
  };

  // Mi Local: productos, ofertas y comunicaciones del negocio.
  const linkedCompany = companies.find((c) => c.slug === user.slug);
  const topIds = useMemo(() => new Set(buildMonthlyRanking(companies).slice(0, 6).map((r) => r.company.id)), []);
  const isFeatured = !!linkedCompany && topIds.has(linkedCompany.id);
  const [showRec, setShowRec] = useState(() => getShowRecognitions(linkedCompany?.slug));
  const [hiddenRecs, setHiddenRecs] = useState(() => getHiddenRecognitions(linkedCompany?.slug));
  const mockStoreProducts = linkedCompany ? products.filter((p) => p.companyId === linkedCompany.id) : [];
  const storeProducts = [...userProducts, ...mockStoreProducts].map((p) => ({
    ...p,
    tags: p.tags && p.tags.length ? p.tags : [p.availability],
    imageBg: p.imageBg || '#f5f5f4',
    imageColor: p.imageColor || '#78716c',
  }));
  const storeCategories = ['all', ...Array.from(new Set(storeProducts.map((p) => p.category)))];
  const [storeCategory, setStoreCategory] = useState('all');
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [storeSearch, setStoreSearch] = useState('');
  const [storeSortBy, setStoreSortBy] = useState('name');
  const [showVitrina, setShowVitrina] = useState(false);
  const [vitrinaSections, setVitrinaSections] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(`agrosync_vitrina_${user.id}`)) || [];
    } catch { return []; }
  });
  const [newSectionName, setNewSectionName] = useState('');
  const [newSectionCategory, setNewSectionCategory] = useState('');
  const [offerForm, setOfferForm] = useState(() => {
    try { return JSON.parse(localStorage.getItem(`agrosync_offer_${user.id}`)) || { productId: '', discount: '', endDate: '' }; } catch { return { productId: '', discount: '', endDate: '' }; }
  });
  const [newsForm, setNewsForm] = useState(() => {
    try { return JSON.parse(localStorage.getItem(`agrosync_news_${user.id}`)) || { title: '', body: '' }; } catch { return { title: '', body: '' }; }
  });

  const storeRef = useRef(null);
  const statsRef = useRef(null);
  const utilitiesRef = useRef(null);
  const goToStats = () => statsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const goToUtilities = () => utilitiesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const persistVitrinaSections = (sections) => {
    setVitrinaSections(sections);
    try { localStorage.setItem(`agrosync_vitrina_${user.id}`, JSON.stringify(sections)); } catch {}
  };

  const addVitrinaSection = () => {
    if (!newSectionName.trim() || !newSectionCategory.trim()) return;
    const next = [...vitrinaSections, {
      id: Date.now(),
      name: newSectionName.trim(),
      category: newSectionCategory.trim(),
      productIds: [],
    }];
    persistVitrinaSections(next);
    setNewSectionName('');
    setNewSectionCategory('');
  };

  const removeVitrinaSection = (sectionId) => {
    persistVitrinaSections(vitrinaSections.filter((s) => s.id !== sectionId));
  };

  const toggleProductInSection = (sectionId, productId) => {
    const next = vitrinaSections.map((s) => {
      if (s.id !== sectionId) return s;
      const has = s.productIds.includes(productId);
      return { ...s, productIds: has ? s.productIds.filter((id) => id !== productId) : [...s.productIds, productId] };
    });
    persistVitrinaSections(next);
  };

  const saveOffer = (event) => {
    event.preventDefault();
    if (!offerForm.productId || !offerForm.discount) return;
    try { localStorage.setItem(`agrosync_offer_${user.id}`, JSON.stringify(offerForm)); } catch {}
    setActiveUtility(null);
  };

  const saveNews = (event) => {
    event.preventDefault();
    if (!newsForm.title.trim() || !newsForm.body.trim()) return;
    try { localStorage.setItem(`agrosync_news_${user.id}`, JSON.stringify({ ...newsForm, publishedAt: new Date().toISOString() })); } catch {}
    setActiveUtility(null);
  };

  const SECCIONES_SUGERIDAS = [
    'Lácteos', 'Frutas', 'Verduras', 'Cereales', 'Tubérculos',
    'Carnes', 'Aves', 'Piscicultura', 'Frutos secos',
    'Maquinaria agrícola', 'Insumos agrícolas', 'Fertilizantes',
    'Cultivo y cuidado de plantas', 'Semillas', 'Herramientas',
    'Embalajes y empaques', 'Servicios logísticos', 'Otros',
  ];

  // Estadísticas de ventas: los locales nuevos aún no tienen historial → todo en 0.
  const periodOptions = [
    { id: 'mes', label: 'Este mes' },
    { id: 'trimestre', label: 'Este trimestre' },
    { id: 'semestre', label: 'Este semestre' },
    { id: 'anio', label: 'Este año' },
  ];
  const PERIOD_FACTOR = { mes: 1, trimestre: 3, semestre: 6, anio: 12 };
  const [statsPeriod, setStatsPeriod] = useState('mes');
  const hasSalesHistory = isNewCompany ? false : storeProducts.length > 0;

  const salesData = storeProducts.map((p) => {
    let seed = 0;
    const s = String(p.id);
    for (let i = 0; i < s.length; i++) seed = (seed * 31 + s.charCodeAt(i)) >>> 0;
    const value = hasSalesHistory ? ((seed % 89) + 8) * PERIOD_FACTOR[statsPeriod] : 0;
    return {
      id: p.id,
      name: p.name,
      image: p.image,
      imageBg: p.imageBg || '#f5f5f4',
      unit: p.unit,
      price: p.price,
      value,
    };
  });
  const sortedSales = [...salesData].sort((a, b) => b.value - a.value);
  const maxSale = Math.max(...sortedSales.map((s) => s.value), 1);

  const removeUserProduct = (id) => {
    persistProducts(userProducts.filter((p) => p.id !== id));
  };

  const handleAddProduct = (product) => {
    persistProducts([product, ...userProducts]);
    completeItem('producto');
    setProductModalOpen(false);
  };

  const handleUpdateProduct = (product) => {
    if (userProducts.some((p) => p.id === product.id)) {
      persistProducts(userProducts.map((p) => (p.id === product.id ? product : p)));
    } else {
      persistProducts([product, ...userProducts]);
      completeItem('producto');
    }
    setProductModalOpen(false);
  };

  const handleDeleteProduct = (id) => {
    persistProducts(userProducts.filter((p) => p.id !== id));
  };

  const [newCert, setNewCert] = useState('');

  // Documentación legal enviada al equipo CropFind para validar la empresa.
  const [docs, setDocs] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(`agrosync_docs_${user.id}`));
      return saved || { sent: false, docs: [], status: null, correctionNote: null };
    } catch { return { sent: false, docs: [], status: null, correctionNote: null }; }
  });
  const [docType, setDocType] = useState('');
  const [docFile, setDocFile] = useState('');
  const [nit, setNit] = useState('');

  const persistDocs = (next) => {
    setDocs(next);
    try { localStorage.setItem(`agrosync_docs_${user.id}`, JSON.stringify(next)); } catch {}
  };

  const handleSendDocs = () => {
    if (!docType || !docFile.trim()) return;
    persistDocs({
      sent: true,
      status: 'pending',
      correctionNote: null,
      nit: nit.trim(),
      docs: [...docs.docs, { type: docType, file: docFile.trim(), at: new Date().toISOString() }],
    });
    setDocType('');
    setDocFile('');
  };

  const addCertification = (cert) => {
    if (!cert.trim()) return;
    const next = { ...profile, certifications: [...(profile.certifications || []), cert.trim()] };
    persistProfile(next);
    completeItem('certificaciones');
    setNewCert('');
  };

  const removeCertification = (cert) => {
    persistProfile({ ...profile, certifications: (profile.certifications || []).filter((c) => c !== cert) });
  };

  const saveContact = () => {
    persistProfile({ ...profile });
    completeItem('contacto');
  };

  const toggleUtility = (id) => {
    if (id === 'productos') { setActiveUtility((prev) => (prev === 'productos' ? null : 'productos')); return; }
    if (id === 'estadisticas') { goToStats(); return; }
    setActiveUtility((prev) => (prev === id ? null : id));
  };

  const invokeChecklist = (id) => {
    if (id === 'logo' || id === 'banner' || id === 'info') { openEditProfile(); return; }
    if (id === 'producto') { openAddProduct(); return; }
    if (id === 'certificaciones') { setActiveUtility('certificaciones'); goToUtilities(); return; }
    if (id === 'contacto') { setActiveUtility('config'); goToUtilities(); return; }
  };

  const utilities = [
    { id: 'productos', icon: Package, title: 'Gestionar productos', desc: 'Agrega, edita, organiza o retira productos de lo que vendes en tu local.' },
    { id: 'ofertas', icon: Tag, title: 'Ofertas y descuentos', desc: 'Elige un producto, define un descuento y publícalo en tu tienda.' },
    { id: 'anuncios', icon: Sparkles, title: 'Publicar anuncio', desc: 'Comparte una novedad, lanzamiento o comunicación importante de tu negocio.' },
    { id: 'documentacion', icon: FileText, title: 'Documentación legal', desc: 'Envía la documentación legal de tu empresa al equipo CropFind para validación. Recibirás notificación de aprobación o corrección.' },
    { id: 'certificaciones', icon: Award, title: 'Certificados y sellos', desc: 'Sellos gubernamentales como manipulación de alimentos, calidad, etc. Sube los tuyos para generar confianza en compradores.' },
    { id: 'reconocimientos', icon: Trophy, title: 'Reconocimientos', desc: 'Insignias otorgadas por CropFind por logros de ventas, calificación y más. Como logros de Steam, tú decides si mostrarlas.' },
    { id: 'config', icon: Settings, title: 'Configuración', desc: 'Administra datos de tu empresa, red de contacto y preferencias de tu local.' },
  ];

  const sharedApplications = [...myApplications, ...sentApplications].filter((application, index, list) => list.findIndex((item) => item.id === application.id) === index);
  const displayedApplications = appTab === 'enviadas'
    ? sentApplications.filter((application) => application.status === 'solicitud')
    : appTab === 'negociacion'
      ? sharedApplications.filter((application) => application.status === 'negociacion')
      : ['finalizado', 'incidencia', 'rechazada'].includes(appTab)
      ? sharedApplications.filter((application) => application.status === appTab)
      : myApplications.filter((application) => application.status === appTab);

  const downloadAgreement = (application) => {
    const content = [
      'CROPFIND - CONSTANCIA DE ACUERDO',
      `Producto: ${application.productName}`,
      `Cantidad: ${application.quantity || 'Por confirmar'}`,
      `Comprador: ${application.buyerName}`,
      `Vendedor: ${application.companyName}`,
      `Fecha: ${new Date().toLocaleDateString('es-CO')}`,
      '',
      'Documento generado como constancia del acuerdo comercial.',
    ].join('\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' }));
    link.download = `acuerdo-${application.productName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <main className="pt-16 min-h-screen bg-stone-50 pb-16">
      {/* Banner */}
      <div
        className="relative bg-gradient-to-r from-green-900 via-green-800 to-emerald-900 h-44 sm:h-52 overflow-hidden"
        style={media.banner ? { backgroundImage: `url(${media.banner})`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
      >
        {!media.banner && (
          <>
            <div className="absolute inset-0 opacity-15" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.3) 1px, transparent 1px)', backgroundSize: '22px 22px' }} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
          </>
        )}
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Identity card */}
        <div className="-mt-14 relative z-10">
          <div className="bg-white rounded-2xl shadow-xl border border-stone-100 p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="relative flex-shrink-0 w-fit">
                <div className="w-24 h-24 rounded-2xl border-4 border-white shadow-xl bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center overflow-hidden">
                  {media.logo ? (
                    <SafeImage src={media.logo} alt="Logo" className="w-full h-full object-cover" fallback="Logo" />
                  ) : (
                    <span className="text-5xl">🏷️</span>
                  )}
                </div>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h1 className="text-xl sm:text-2xl font-bold text-stone-900" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    {user.empresa}
                  </h1>
                  {isFeatured && <FeaturedBadge />}
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm text-stone-500 mb-2">
                  <span className="flex items-center gap-1.5">
                    <Tag className="w-4 h-4 text-green-500" />
                    {user.sector}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-amber-500" />
                    {user.location}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-blue-500" />
                    {user.email}
                  </span>
                </div>
                <p className="text-stone-500 text-sm leading-relaxed max-w-2xl">
                  {profile.description || 'Este es tu local digital. Desde aquí administras lo que vendes, tus ofertas y tus contactos en CropFind.'}
                </p>
                <div className="flex items-center gap-2 mt-3">
                  <button
                    onClick={openEditProfile}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg border border-stone-200 text-stone-600 text-xs font-semibold hover:border-green-300 hover:text-green-700 transition-all"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    {profile.description ? 'Editar perfil' : 'Añadir descripción'}
                  </button>
                </div>
              </div>


            </div>
          </div>
        </div>

        {/* Welcome hero — solo para empresas recién registradas */}
        {isNewCompany && !welcomeDismissed && (
          <div className="mt-6 animate-fade-in-up">
            <div className="relative bg-gradient-to-r from-green-700 to-emerald-800 rounded-2xl shadow-xl overflow-hidden">
              <button
                onClick={dismissWelcome}
                className="absolute top-3 right-3 p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                aria-label="Cerrar aviso de bienvenida"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="p-5 sm:p-8">
                <div className="flex items-center gap-2 text-amber-300 text-[10px] font-bold uppercase tracking-[0.2em] mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  Bienvenido a CropFind
                </div>
                <h2 className="text-white font-bold text-xl sm:text-2xl" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  ¡Bienvenido a la familia CropFind, {user.empresa}!
                </h2>
                <p className="text-green-100/85 text-sm mt-2 max-w-2xl">
                  Agradecemos que tu empresa se una a CropFind. Sigue los pasos de abajo para dejar tu local listo: cuando completes cada uno, se marcará automáticamente.
                </p>
                <button
                  onClick={goToUtilities}
                  className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 border border-white/20 text-white text-xs font-semibold hover:bg-white/20 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  Ver novedades
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Setup checklist */}
        {!allDone ? (
          <div className="mt-6 animate-fade-in-up">
            <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <div className="flex items-center gap-2 text-green-700 text-[10px] font-bold uppercase tracking-[0.2em] mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    Antes de usar la plataforma
                  </div>
                  <h3 className="font-bold text-stone-800 text-lg" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    Deja tu local listo
                  </h3>
                  <p className="text-stone-500 text-sm mt-1 max-w-xl">
                    Completa estas tareas para presentar tu empresa de la mejor forma. Se marcan automáticamente al hacerlas.
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-2xl font-bold text-green-700" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{setupPct}%</div>
                  <div className="text-xs text-stone-400">{done.length}/{setupItems.length} completados</div>
                </div>
              </div>

              <div className="h-2 rounded-full bg-stone-100 overflow-hidden mb-5">
                <div
                  className="h-full bg-gradient-to-r from-green-500 to-green-600 rounded-full transition-all duration-500"
                  style={{ width: `${setupPct}%` }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {setupItems.map((item) => {
                  const Icon = item.icon;
                  const isDone = done.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      onClick={() => invokeChecklist(item.id)}
                      className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all active:scale-[0.99] ${
                        isDone
                          ? 'border-green-300 bg-green-50'
                          : 'border-stone-100 bg-white hover:border-green-200 hover:bg-green-50/40'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${isDone ? 'bg-green-600 text-white' : 'bg-green-50 text-green-600'}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className={`text-sm font-semibold ${isDone ? 'text-green-800 line-through decoration-green-400/60' : 'text-stone-800'}`}>
                          {item.label}
                        </div>
                        <div className={`text-[11px] ${isDone ? 'text-green-600' : 'text-stone-400'}`}>
                          {isDone ? '¡Completado!' : item.hint}
                        </div>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${isDone ? 'border-green-600 bg-green-600' : 'border-stone-200'}`}>
                        {isDone && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : showReady ? (
          <div className="mt-6 animate-fade-in-up">
            <div className="flex items-center justify-between gap-4 bg-gradient-to-r from-green-600 to-emerald-700 rounded-2xl shadow-xl p-5 sm:p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center flex-shrink-0">
                  <Check className="w-6 h-6 text-white" strokeWidth={3} />
                </div>
                <div>
                  <h3 className="text-white font-bold text-lg" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    ¡Tu local está listo!
                  </h3>
                  <p className="text-green-100/85 text-sm max-w-xl">
                    Completaste todos los pasos. Tu empresa ya está lista para vender en CropFind.
                  </p>
                </div>
              </div>
              <span className="hidden sm:block px-3 py-1.5 rounded-full bg-white/15 text-white text-xs font-bold uppercase tracking-wider flex-shrink-0">
                100% completo
              </span>
            </div>
          </div>
        ) : null}

        {/* ── TIENDA: productos del local (estilo vitrina) ── */}
        <section ref={storeRef} className="mt-10 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold mb-3">
                <Store className="w-3.5 h-3.5" />
                Mi Local
              </div>
              <h2 className="font-bold text-stone-800 text-2xl" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                Lo que vende {user.empresa}
              </h2>
              <p className="text-stone-500 text-sm mt-1">
                Gestiona tus productos, ofertas y publicaciones desde un solo lugar.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => navigate('/mi-local/tienda')}
                className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm transition-all active:scale-95 ${
                  'bg-green-100 text-green-700 border border-green-200 hover:bg-green-200'
                }`}
              >
                <Store className="w-4 h-4" />
                Administrar mi local
              </button>
              <button
                onClick={openAddProduct}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-green-700 hover:bg-green-600 text-white font-semibold text-sm transition-all shadow-lg active:scale-95"
              >
                <Plus className="w-4 h-4" />
                Agregar producto
              </button>
            </div>
          </div>

          {storeProducts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-dashed border-stone-200 p-12 text-center">
              <span className="text-5xl mb-3 block">🛍️</span>
              <h3 className="font-semibold text-stone-700 text-base mb-1">Tu tienda aún está vacía</h3>
              <p className="text-stone-400 text-sm max-w-md mx-auto mb-5">
                Publica tu primer producto y aparecerá aquí, organizado por categorías y listo para el Marketplace.
              </p>
              <button
                onClick={openAddProduct}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-700 hover:bg-green-600 text-white text-sm font-semibold transition-all"
              >
                <Plus className="w-4 h-4" />
                Publicar mi primer producto
              </button>
            </div>
          ) : (
            <>
              {/* Vista previa: primeros 4 productos */}
              {!showAllProducts && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {storeProducts.slice(0, 4).map((product) => (
                      <div key={product.id} className="relative">
                        <ProductCard product={product} onEdit={openEditProduct} />
                        {userProducts.some((up) => up.id === product.id) && (
                          <button
                            onClick={() => removeUserProduct(product.id)}
                            className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/90 shadow border border-stone-200 text-red-500 hover:bg-red-50 hover:text-red-600 flex items-center justify-center transition-all"
                            title="Quitar producto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  {storeProducts.length > 4 && (
                    <div className="mt-6 text-center">
                      <button
                        onClick={() => setShowAllProducts(true)}
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border-2 border-green-600 text-green-700 font-semibold text-sm hover:bg-green-50 transition-all active:scale-95"
                      >
                        <Package className="w-4 h-4" />
                        Ver todos mis productos ({storeProducts.length})
                      </button>
                    </div>
                  )}
                </>
              )}

              {/* Vista completa: todos los productos con filtros */}
              {showAllProducts && (
                <>
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <button
                      onClick={() => setShowAllProducts(false)}
                      className="text-green-700 text-sm font-semibold hover:underline"
                    >
                      ← Volver a vista previa
                    </button>
                    <span className="text-stone-400 text-xs">{storeProducts.length} productos</span>
                  </div>

                  {/* Filtros completos */}
                  <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-4 mb-5">
                    <div className="flex flex-col sm:flex-row gap-3">
                      {/* Búsqueda */}
                      <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                        <input
                          type="text"
                          value={storeSearch}
                          onChange={(e) => setStoreSearch(e.target.value)}
                          placeholder="Buscar productos..."
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-green-500 transition-all"
                        />
                      </div>
                      {/* Categoría */}
                      <select
                        value={storeCategory}
                        onChange={(e) => setStoreCategory(e.target.value)}
                        className="px-3 py-2.5 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-green-500 cursor-pointer transition-all"
                      >
                        {storeCategories.map((cat) => (
                          <option key={cat} value={cat}>{cat === 'all' ? 'Todas las categorías' : cat}</option>
                        ))}
                      </select>
                      {/* Ordenar */}
                      <select
                        value={storeSortBy}
                        onChange={(e) => setStoreSortBy(e.target.value)}
                        className="px-3 py-2.5 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-green-500 cursor-pointer transition-all"
                      >
                        <option value="name">Nombre A-Z</option>
                        <option value="price_asc">Menor precio</option>
                        <option value="price_desc">Mayor precio</option>
                        <option value="category">Categoría</option>
                      </select>
                    </div>
                  </div>

                  {/* Productos filtrados */}
                  {storeProducts
                    .filter((p) => {
                      const matchCategory = storeCategory === 'all' || p.category === storeCategory;
                      const matchSearch = !storeSearch || 
                        normalize(p.name).includes(normalize(storeSearch)) ||
                        normalize(p.category).includes(normalize(storeSearch));
                      return matchCategory && matchSearch;
                    })
                    .sort((a, b) => {
                      if (storeSortBy === 'price_asc') return a.price - b.price;
                      if (storeSortBy === 'price_desc') return b.price - a.price;
                      if (storeSortBy === 'category') return a.category.localeCompare(b.category);
                      return a.name.localeCompare(b.name);
                    }).length === 0 ? (
                    <div className="text-center py-12 text-stone-400 text-sm">No hay productos con estos filtros.</div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                      {storeProducts
                        .filter((p) => {
                          const matchCategory = storeCategory === 'all' || p.category === storeCategory;
                          const matchSearch = !storeSearch || 
                            normalize(p.name).includes(normalize(storeSearch)) ||
                            normalize(p.category).includes(normalize(storeSearch));
                          return matchCategory && matchSearch;
                        })
                        .sort((a, b) => {
                          if (storeSortBy === 'price_asc') return a.price - b.price;
                          if (storeSortBy === 'price_desc') return b.price - a.price;
                          if (storeSortBy === 'category') return a.category.localeCompare(b.category);
                          return a.name.localeCompare(b.name);
                        })
                        .map((product) => (
                          <div key={product.id} className="relative">
                            <ProductCard product={product} onEdit={openEditProduct} />
                            {userProducts.some((up) => up.id === product.id) && (
                              <button
                                onClick={() => removeUserProduct(product.id)}
                                className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/90 shadow border border-stone-200 text-red-500 hover:bg-red-50 hover:text-red-600 flex items-center justify-center transition-all"
                                title="Quitar producto"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </section>

      {/* ── ORGANIZACIÓN DEL LOCAL: secciones personalizables ── */}
        {showVitrina && (
          <section className="mt-6 scroll-mt-24">
            <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-stone-100">
                <div className="flex items-center gap-3 mb-1">
                  <Store className="w-5 h-5 text-amber-600" />
                  <h3 className="font-bold text-stone-800 text-lg" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    Organización de Mi Local
                  </h3>
                </div>
                <p className="text-xs text-stone-500 leading-relaxed mt-1">
                  Organiza tus productos en secciones personalizadas. Los compradores verán tu local organizado por tipo de producto.
                </p>
              </div>

              <div className="p-5">
                {/* Agregar nueva sección */}
                <div className="flex flex-wrap gap-3 mb-5 p-4 bg-stone-50 rounded-xl border border-stone-100">
                  <input
                    value={newSectionName}
                    onChange={(e) => setNewSectionName(e.target.value)}
                    placeholder="Nombre de la sección (ej: Lácteos)"
                    className="flex-1 min-w-[200px] px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-white focus:bg-white focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
                  />
                  <select
                    value={newSectionCategory}
                    onChange={(e) => setNewSectionCategory(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-white focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
                  >
                    <option value="">Selecciona categoría</option>
                    {SECCIONES_SUGERIDAS.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <button
                    onClick={addVitrinaSection}
                    disabled={!newSectionName.trim() || !newSectionCategory.trim()}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-700 hover:bg-green-600 disabled:bg-stone-300 disabled:cursor-not-allowed text-white text-sm font-semibold transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    Agregar
                  </button>
                </div>

                {/* Lista de secciones */}
                {vitrinaSections.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-3">📋</div>
                    <h4 className="font-semibold text-stone-700 text-sm mb-1">Aún no tienes secciones</h4>
                    <p className="text-stone-400 text-xs max-w-sm mx-auto mb-4">
                      Crea secciones para organizar tu vitrina por tipo de producto.
                    </p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {SECCIONES_SUGERIDAS.slice(0, 8).map((s) => (
                        <button
                          key={s}
                          onClick={() => { setNewSectionName(s); setNewSectionCategory(s); }}
                          className="px-3 py-1.5 rounded-full bg-stone-100 text-stone-600 text-[11px] font-semibold hover:bg-green-100 hover:text-green-700 transition-all"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {vitrinaSections.map((section) => {
                      const sectionProducts = storeProducts.filter((p) => section.productIds.includes(p.id));
                      const allCategoryProducts = storeProducts.filter((p) => p.category === section.category);
                      const unassignedProducts = allCategoryProducts.filter((p) => !section.productIds.includes(p.id));

                      return (
                        <div key={section.id} className="border border-stone-200 rounded-xl overflow-hidden">
                          <div className="flex items-center justify-between p-4 bg-stone-50 border-b border-stone-100">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-stone-700">{section.name}</span>
                              <span className="px-2 py-0.5 rounded-full bg-stone-200 text-stone-600 text-[10px] font-semibold">
                                {section.category}
                              </span>
                              <span className="text-[10px] text-stone-400">· {sectionProducts.length} productos</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => removeVitrinaSection(section.id)}
                                className="p-1.5 rounded-lg text-stone-400 hover:text-red-500 hover:bg-red-50 transition-all"
                                title="Eliminar sección"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="p-4">
                            {sectionProducts.length > 0 && (
                              <div className="mb-3">
                                <div className="text-[10px] font-semibold text-stone-500 mb-2">Productos asignados</div>
                                <div className="flex flex-wrap gap-2">
                                  {sectionProducts.map((p) => (
                                    <span
                                      key={p.id}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-50 border border-green-200 text-green-700 text-[11px] font-semibold"
                                    >
                                      {p.name}
                                      <button
                                        onClick={() => toggleProductInSection(section.id, p.id)}
                                        className="w-4 h-4 rounded-full bg-green-200 hover:bg-red-200 flex items-center justify-center transition-colors"
                                      >
                                        <X className="w-2.5 h-2.5" />
                                      </button>
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {unassignedProducts.length > 0 && (
                              <div>
                                <div className="text-[10px] font-semibold text-stone-400 mb-2">Disponibles en esta categoría</div>
                                <div className="flex flex-wrap gap-2">
                                  {unassignedProducts.map((p) => (
                                    <button
                                      key={p.id}
                                      onClick={() => toggleProductInSection(section.id, p.id)}
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-100 border border-stone-200 text-stone-600 text-[11px] font-semibold hover:bg-green-50 hover:border-green-300 hover:text-green-700 transition-all"
                                    >
                                      <Plus className="w-3 h-3" />
                                      {p.name}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {sectionProducts.length === 0 && unassignedProducts.length === 0 && (
                              <div className="text-xs text-stone-400 text-center py-4">
                                No hay productos en la categoría "{section.category}". Publica productos en esta categoría para asignarlos.
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ── SOLICITUDES (solo login) ── */}
        <section className="mt-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold mb-3">
                <FileText className="w-3.5 h-3.5" />
                Gestión de contactos
              </div>
              <h2 className="font-bold text-stone-800 text-2xl" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                Solicitudes de compra
              </h2>
              <p className="text-stone-500 text-sm mt-1">
                Contactos directos de compradores interesados en tus productos.
              </p>
            </div>
          </div>

          {/* Tabs de estado */}
          <div className="flex flex-wrap gap-2 mb-5">
            {[
              { id: 'solicitud', label: 'Solicitudes recibidas', count: counts.solicitud, color: 'amber' },
              { id: 'negociacion', label: 'En negociación', count: counts.negociacion, color: 'blue' },
              { id: 'enviadas', label: 'Solicitudes enviadas', count: counts.enviadas, color: 'purple' },
              { id: 'finalizado', label: 'Finalizadas', count: counts.finalizado, color: 'green' },
              { id: 'incidencia', label: 'Incidencias', count: counts.incidencia, color: 'red' },
              { id: 'rechazada', label: 'Rechazadas', count: counts.rechazada, color: 'red' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setAppTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border-2 ${
                  appTab === tab.id
                    ? tab.color === 'amber' ? 'border-amber-400 bg-amber-50 text-amber-700' :
                      tab.color === 'blue' ? 'border-blue-400 bg-blue-50 text-blue-700' :
                      tab.color === 'green' ? 'border-green-400 bg-green-50 text-green-700' :
                      tab.color === 'red' ? 'border-red-400 bg-red-50 text-red-700' :
                      'border-purple-400 bg-purple-50 text-purple-700'
                    : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300'
                }`}
              >
                {tab.label}
                <span className={`ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  appTab === tab.id
                    ? tab.color === 'amber' ? 'bg-amber-200 text-amber-800' :
                      tab.color === 'blue' ? 'bg-blue-200 text-blue-800' :
                      tab.color === 'green' ? 'bg-green-200 text-green-800' :
                      tab.color === 'red' ? 'bg-red-200 text-red-800' :
                      'bg-purple-200 text-purple-800'
                    : 'bg-stone-100 text-stone-500'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Lista de aplicaciones */}
          <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
            {displayedApplications.length === 0 ? (
              <div className="text-center py-12">
                <span className="text-4xl mb-3 block">
                  {appTab === 'solicitud' ? '📩' : appTab === 'negociacion' ? '🤝' : appTab === 'finalizado' ? '✅' : appTab === 'incidencia' ? '⚠️' : appTab === 'rechazada' ? '❌' : '📤'}
                </span>
                <h3 className="font-semibold text-stone-700 text-sm mb-1">
                  {appTab === 'enviadas' ? 'No has enviado solicitudes' : appTab === 'solicitud' ? 'No hay solicitudes recibidas' :
                   appTab === 'negociacion' ? 'No hay operaciones en negociación' :
                   appTab === 'finalizado' ? 'No hay operaciones finalizadas' : appTab === 'incidencia' ? 'No hay incidencias abiertas' : 'No hay solicitudes rechazadas'}
                </h3>
                <p className="text-stone-400 text-xs max-w-sm mx-auto">
                  {appTab === 'enviadas' ? 'Las solicitudes pendientes y sus avances aparecerán aquí.' : appTab === 'solicitud' ? 'Las solicitudes de compra que recibas aparecerán aquí.' :
                   appTab === 'negociacion' ? 'Aquí verás la fase actual: proceso, acuerdo, enviado o recibido.' :
                   appTab === 'finalizado' ? 'Solo el comprador puede confirmar el cierre de una operación.' :
                   appTab === 'incidencia' ? 'Los productos con problemas se gestionan por separado.' : 'Las solicitudes rechazadas se conservan en una sección independiente.'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-stone-50">
                {displayedApplications
                  .map((app) => (
                    <div key={app.id} className={`p-4 sm:p-5 transition-colors ${appTab === 'enviadas' ? 'border-l-4 border-purple-400 bg-purple-50/40 hover:bg-purple-50' : 'hover:bg-stone-50/50'}`}>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-bold text-stone-800 truncate">{app.productName}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${appTab === 'enviadas' ? 'bg-purple-100 text-purple-700' : 'bg-emerald-100 text-emerald-700'}`}>
                              {appTab === 'enviadas' ? 'Enviada' : 'Recibida'}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              app.status === 'solicitud' ? 'bg-amber-100 text-amber-700' :
                              app.status === 'negociacion' ? 'bg-blue-100 text-blue-700' :
                              app.status === 'finalizado' ? 'bg-green-100 text-green-700' :
                              app.status === 'rechazada' ? 'bg-stone-200 text-stone-700' :
                              'bg-red-100 text-red-700'
                            }`}>
                              {app.status === 'solicitud' ? 'Pendiente' :
                               app.status === 'negociacion' ? (phaseLabels[app.phase] || 'Proceso de negociación') :
                               app.status === 'finalizado' ? 'Finalizada' : app.status === 'rechazada' ? 'Rechazada' : 'Incidencia'}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-stone-500 mt-1">
                            <span>{appTab === 'enviadas' ? 'Para' : 'De'}: <span className="font-semibold text-stone-700">{appTab === 'enviadas' ? (app.receiverName || app.companyName) : app.buyerName}</span></span>
                            <span className="text-stone-300">·</span>
                            <span>{new Date(app.createdAt).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                          </div>
                          {app.quantity && (
                            <div className="mt-2 inline-flex rounded-lg bg-green-50 px-2.5 py-1 text-xs font-bold text-green-700">
                              Cantidad solicitada: {app.quantity}
                            </div>
                          )}
                          {app.buyerMessage && (
                            <p className="mt-2 rounded-lg bg-stone-50 px-3 py-2 text-xs leading-relaxed text-stone-600">
                              “{app.buyerMessage}”
                            </p>
                          )}
                          {app.shippingDetails && (
                            <button onClick={() => setDetailsAppId((id) => id === app.id ? null : app.id)} className="mt-2 text-xs font-bold text-indigo-700 hover:underline">
                              {detailsAppId === app.id ? 'Ocultar detalles' : (appTab === 'enviadas' ? 'Ver detalles de compra' : 'Ver detalles de venta')}
                            </button>
                          )}
                          {detailsAppId === app.id && app.shippingDetails && (
                            <div className="mt-2 grid gap-1 rounded-xl bg-indigo-50 p-3 text-xs text-indigo-900 sm:grid-cols-2">
                              <span>Entrega: {app.shippingDetails.deliveryDate}</span><span>Salida: {app.shippingDetails.shipDate}</span>
                              {app.shippingDetails.tracking && <span className="sm:col-span-2">Guía: {app.shippingDetails.tracking}</span>}
                              {app.shippingDetails.comment && <span className="sm:col-span-2">Detalles: {app.shippingDetails.comment}</span>}
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2 flex-shrink-0">
                          {app.companyId === user.id && app.status === 'solicitud' && (
                            <>
                              <button
                                onClick={() => updateStatus(app.id, 'negociacion', 'proceso')}
                                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-all"
                              >
                                Aceptar
                              </button>
                              <button
                                onClick={() => updateStatus(app.id, 'rechazada')}
                                className="px-3 py-1.5 rounded-lg bg-stone-200 hover:bg-stone-300 text-stone-600 text-xs font-semibold transition-all"
                              >
                                Rechazar
                              </button>
                            </>
                          )}
                          {app.companyId === user.id && app.status === 'negociacion' && app.phase === 'proceso' && (
                            <>
                              <button onClick={() => updatePhase(app.id, 'acuerdo')} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-all">Acuerdo alcanzado</button>
                              <button onClick={() => setNoDealApp(app)} className="px-3 py-1.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-700 text-xs font-semibold transition-all">No hubo acuerdo</button>
                            </>
                          )}
                          {app.companyId === user.id && app.status === 'negociacion' && app.phase === 'acuerdo' && (
                            <>
                              <button onClick={() => downloadAgreement(app)} className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold transition-all">
                                Descargar acuerdo
                              </button>
                              <button onClick={() => setShippingApp(app)} className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all">Preparar envío</button>
                            </>
                          )}
                          {app.buyerId === user.id && app.status === 'negociacion' && app.phase === 'enviado' && (
                            <>
                              <button onClick={() => setReceiptApp(app)} className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-all">Recibí el producto</button>
                              <button onClick={() => updateStatus(app.id, 'incidencia', 'incidencia')} className="px-3 py-1.5 rounded-lg bg-red-100 hover:bg-red-200 text-red-700 text-xs font-semibold transition-all">Queja / devolución</button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </section>

        {/* ── ESTADÍSTICAS DEL LOCAL ── */}
        <section ref={statsRef} className="mt-12 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-semibold mb-3">
                <BarChart3 className="w-3.5 h-3.5" />
                Estadísticas del local
              </div>
              <h2 className="font-bold text-stone-800 text-2xl" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                Rendimiento de {user.empresa}
              </h2>
              <p className="text-stone-500 text-sm mt-1">
                Visitas, catálogo y lo más vendido por periodo.
              </p>
            </div>
          </div>

          {/* Tarjetas resumen */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-stone-100 p-4 shadow-sm">
              <div className="text-2xl font-bold text-green-700" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{visits.total}</div>
              <div className="text-xs text-stone-500 font-semibold mt-0.5">Visitas a tu local</div>
              <div className="text-[10px] text-green-600 mt-1">{visits.today} nuevo{visits.today !== 1 ? 's' : ''} visitante{visits.today !== 1 ? 's' : ''} hoy</div>
            </div>
            <div className="bg-white rounded-2xl border border-stone-100 p-4 shadow-sm">
              <div className="text-2xl font-bold text-stone-800" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{storeProducts.length}</div>
              <div className="text-xs text-stone-500 font-semibold mt-0.5">Productos publicados</div>
              <div className="text-[10px] text-green-600 mt-1">{storeProducts.length > 0 ? 'Listos en el Marketplace' : 'Publica tu primer producto'}</div>
            </div>
            <div className="bg-white rounded-2xl border border-stone-100 p-4 shadow-sm">
              <div className="text-2xl font-bold text-stone-800" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{counts.solicitud}</div>
              <div className="text-xs text-stone-500 font-semibold mt-0.5">Solicitudes recibidas</div>
              <div className="text-[10px] text-green-600 mt-1">{counts.solicitud > 0 ? 'Tienes solicitudes pendientes' : 'Aún sin solicitudes'}</div>
            </div>
            <div className="bg-white rounded-2xl border border-stone-100 p-4 shadow-sm">
              <div className="text-2xl font-bold text-stone-800" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>{counts.solicitud}</div>
              <div className="text-xs text-stone-500 font-semibold mt-0.5">Solicitudes</div>
              <div className="text-[10px] text-green-600 mt-1">Pendientes de respuesta</div>
            </div>
          </div>

          {/* Lo más vendido por periodo */}
          <div className="mt-6 bg-white rounded-2xl border border-stone-100 shadow-sm p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h3 className="font-bold text-stone-800 text-base" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  Lo más vendido
                </h3>
                <p className="text-stone-400 text-xs mt-0.5">Volumen despachado por producto según el periodo.</p>
              </div>
              <div className="flex flex-wrap gap-1.5 bg-stone-100 rounded-xl p-1">
                {periodOptions.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setStatsPeriod(p.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      statsPeriod === p.id ? 'bg-white text-green-700 shadow-sm' : 'text-stone-500 hover:text-stone-700'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {hasSalesHistory ? (
              <div className="space-y-4">
                {sortedSales.map((s) => (
                  <div key={s.id} className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center text-lg flex-shrink-0 overflow-hidden" style={{ backgroundColor: s.imageBg }}>
                      {isRealImage(s.image) ? <SafeImage src={s.image} alt={s.name} className="w-full h-full object-cover" fallback="Producto" /> : <span>{s.image}</span>}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="text-xs font-semibold text-stone-700 truncate">{s.name}</span>
                        <span className="text-xs font-bold text-green-700 flex-shrink-0">{s.value.toLocaleString('es-CO')} {s.unit}</span>
                      </div>
                      <div className="h-2 rounded-full bg-stone-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-600 transition-all duration-500"
                          style={{ width: `${(s.value / maxSale) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10">
                <div className="w-16 h-16 rounded-2xl bg-stone-100 flex items-center justify-center text-3xl mx-auto mb-3">📊</div>
                <h4 className="font-semibold text-stone-700 text-sm mb-1">Aún no hay ventas que mostrar</h4>
                <p className="text-stone-400 text-xs max-w-sm mx-auto">
                  Aún no has publicado productos ni recibido solicitudes. Cuando empieces a vender, aquí verás las barras de lo más vendido en cada periodo.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* ── UTILIDADES DE TU EMPRESA ── */}
        <section ref={utilitiesRef} className="mt-12 scroll-mt-24">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="font-bold text-stone-800 text-lg" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Utilidades de tu empresa
            </h2>
            <span className="text-xs text-stone-400">Todo lo que puedes hacer desde tu local</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {utilities.map((u) => {
              const Icon = u.icon;
              const isActive = activeUtility === u.id;
              return (
                <button
                  key={u.id}
                  onClick={() => toggleUtility(u.id)}
                  className={`text-left rounded-2xl border p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                    isActive
                      ? 'border-green-400 bg-green-50 shadow-md'
                      : 'bg-white border-stone-100 hover:border-green-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${isActive ? 'bg-green-600 text-white' : 'bg-green-50 text-green-600'}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    {isActive && <Check className="w-4 h-4 text-green-600" />}
                  </div>
                  <h3 className="font-semibold text-stone-800 text-sm mb-1.5">{u.title}</h3>
                  <p className={`text-xs leading-relaxed transition-colors ${isActive ? 'text-green-900' : 'text-stone-500'}`}>
                    {u.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {activeUtility && (
          <div className="mt-4 bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden animate-fade-in-up">
            <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100 bg-stone-50/60">
              <h3 className="font-bold text-stone-800 text-sm">
                {utilities.find((u) => u.id === activeUtility)?.title}
              </h3>
              <button
                onClick={() => setActiveUtility(null)}
                className="p-1.5 rounded-lg hover:bg-stone-200/60 text-stone-500 transition-colors"
                aria-label="Cerrar panel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">
              {activeUtility === 'productos' && (
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h4 className="font-bold text-stone-800">Gestiona lo que vendes</h4>
                    <p className="mt-1 text-sm text-stone-500">Tienes {storeProducts.length} productos visibles en tu local.</p>
                  </div>
                  <button onClick={openAddProduct} className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-green-600">
                    <Plus className="h-4 w-4" /> Agregar producto
                  </button>
                </div>
              )}

              {activeUtility === 'ofertas' && (
                <form onSubmit={saveOffer} className="grid gap-4 sm:grid-cols-3 sm:items-end">
                  <label className="text-xs font-bold text-stone-600">Producto
                    <select value={offerForm.productId} onChange={(event) => setOfferForm({ ...offerForm, productId: event.target.value })} className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm font-normal outline-none focus:border-green-500">
                      <option value="">Selecciona un producto</option>
                      {storeProducts.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
                    </select>
                  </label>
                  <label className="text-xs font-bold text-stone-600">Descuento (%)
                    <input type="number" min="1" max="90" value={offerForm.discount} onChange={(event) => setOfferForm({ ...offerForm, discount: event.target.value })} placeholder="Ej. 15" className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-green-500" />
                  </label>
                  <label className="text-xs font-bold text-stone-600">Válida hasta
                    <input type="date" value={offerForm.endDate} onChange={(event) => setOfferForm({ ...offerForm, endDate: event.target.value })} className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-green-500" />
                  </label>
                  <button type="submit" className="sm:col-span-3 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-amber-950 hover:bg-amber-400"><Tag className="h-4 w-4" /> Publicar oferta</button>
                  {offerForm.productId && <p className="sm:col-span-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">Oferta guardada para este local. Podrás actualizarla cuando quieras.</p>}
                </form>
              )}

              {activeUtility === 'anuncios' && (
                <form onSubmit={saveNews} className="space-y-4">
                  <label className="block text-xs font-bold text-stone-600">Título del anuncio
                    <input value={newsForm.title} onChange={(event) => setNewsForm({ ...newsForm, title: event.target.value })} maxLength={100} placeholder="Ej. Nueva cosecha disponible" className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-green-500" />
                  </label>
                  <label className="block text-xs font-bold text-stone-600">Mensaje
                    <textarea value={newsForm.body} onChange={(event) => setNewsForm({ ...newsForm, body: event.target.value })} rows="4" maxLength={500} placeholder="Cuenta una novedad a tus compradores..." className="mt-1.5 w-full resize-none rounded-xl border border-stone-200 px-3 py-2.5 text-sm font-normal outline-none focus:border-green-500" />
                  </label>
                  <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-green-600"><Sparkles className="h-4 w-4" /> Publicar anuncio</button>
                </form>
              )}

              {activeUtility === 'documentacion' && (
                <div className="space-y-5">
                  <div className="rounded-xl bg-sky-50 border border-sky-200 p-4 flex gap-3">
                    <Landmark className="w-5 h-5 text-sky-600 flex-shrink-0" />
                    <div className="text-xs text-sky-900 leading-relaxed">
                      <p>
                        Envía la documentación legal de tu empresa. El equipo de <strong>CropFind</strong> la revisará
                        desde nuestro backoffice de validación.
                      </p>
                      <p className="mt-2">
                        <strong>Estados posibles:</strong> Pendiente → Aprobada o Corrección requerida.
                        Si se requiere corrección, recibirás una notificación con los detalles.
                      </p>
                    </div>
                  </div>

                  {docs.sent ? (
                    <div className="space-y-4">
                      <div className={`rounded-xl border p-4 ${
                        docs.status === 'approved' ? 'bg-green-50 border-green-200' :
                        docs.status === 'correction' ? 'bg-amber-50 border-amber-200' :
                        'bg-green-50 border-green-200'
                      }`}>
                        <div className={`flex items-center gap-2 font-semibold text-sm mb-1 ${
                          docs.status === 'approved' ? 'text-green-800' :
                          docs.status === 'correction' ? 'text-amber-800' :
                          'text-green-800'
                        }`}>
                          {docs.status === 'approved' ? (
                            <><Check className="w-4 h-4" /> ¡Documentación aprobada!</>
                          ) : docs.status === 'correction' ? (
                            <><AlertTriangle className="w-4 h-4" /> Corrección requerida</>
                          ) : (
                            <><Check className="w-4 h-4" /> ¡Recibimos tu documentación!</>
                          )}
                        </div>
                        <p className={`text-xs leading-relaxed ${
                          docs.status === 'approved' ? 'text-green-700/80' :
                          docs.status === 'correction' ? 'text-amber-700/80' :
                          'text-green-700/80'
                        }`}>
                          {docs.status === 'approved' ? (
                            'Tu documentación fue validada por CropFind. Tu empresa ya tiene la insignia verificada.'
                          ) : docs.status === 'correction' ? (
                            docs.correctionNote || 'El equipo de CropFind requiere ajustes en tu documentación. Revisa los detalles abajo.'
                          ) : (
                            'El equipo de CropFind está validando tu empresa. Te avisaremos por correo cuando esté lista.'
                          )}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-stone-500 mb-2">Documentos enviados</h4>
                        <ul className="space-y-2">
                          {docs.docs.map((d, i) => (
                            <li key={i} className="flex items-center gap-3 rounded-xl border border-stone-100 bg-stone-50 px-4 py-2.5">
                              <Paperclip className="w-4 h-4 text-stone-400" />
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium text-stone-700 truncate">{d.file}</div>
                                <div className="text-xs text-stone-400">{d.type}</div>
                              </div>
                              <span className={`inline-flex items-center gap-1 text-[11px] font-semibold rounded-full px-2.5 py-1 ${
                                docs.status === 'approved' ? 'text-green-600 bg-green-50 border border-green-200' :
                                docs.status === 'correction' ? 'text-amber-600 bg-amber-50 border border-amber-200' :
                                'text-amber-600 bg-amber-50 border border-amber-200'
                              }`}>
                                {docs.status === 'approved' ? (
                                  <><Check className="w-3 h-3" /> Aprobado</>
                                ) : docs.status === 'correction' ? (
                                  <><AlertTriangle className="w-3 h-3" /> Corrección</>
                                ) : (
                                  <><Clock className="w-3 h-3" /> En revisión</>
                                )}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      {docs.status !== 'correction' && (
                        <button
                          onClick={() => setDocs({ sent: false, docs: [], status: null, correctionNote: null })}
                          className="text-xs text-stone-400 hover:text-stone-600 transition-colors"
                        >
                          Enviar nueva documentación
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-4 max-w-lg">
                      <div>
                        <label className="block text-xs font-semibold text-stone-500 mb-1.5">NIT o identificación de la empresa</label>
                        <input
                          value={nit}
                          onChange={(e) => setNit(e.target.value)}
                          placeholder="Ej: 901.123.456-7"
                          maxLength={30}
                          className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-500 mb-1.5">Tipo de documento</label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {['Cámara de Comercio', 'RUT / NIT', 'Registro Invima', 'Certificado fitosanitario'].map((t) => (
                            <button
                              key={t}
                              onClick={() => setDocType(t)}
                              className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-all text-left ${
                                docType === t
                                  ? 'border-green-500 bg-green-50 text-green-800 ring-2 ring-green-500/20'
                                  : 'border-stone-200 bg-white text-stone-600 hover:border-green-300'
                              }`}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-500 mb-1.5">Adjuntar documento (PDF, máx. 10 MB)</label>
                        <label className="flex items-center gap-3 rounded-xl border-2 border-dashed border-stone-200 px-4 py-3.5 cursor-pointer hover:border-green-400 hover:bg-green-50/50 transition-colors">
                          <Upload className="w-5 h-5 text-stone-400" />
                          <span className={`text-xs truncate ${docFile ? 'font-medium text-stone-700' : 'text-stone-400'}`}>
                            {docFile || 'Haz clic para adjuntar tu documento legal'}
                          </span>
                          <input
                            type="file"
                            accept=".pdf,application/pdf,image/*"
                            className="hidden"
                            onChange={(e) => { const f = e.target.files?.[0]; if (f) setDocFile(f.name); e.target.value = ''; }}
                          />
                        </label>
                      </div>
                      <button
                        onClick={handleSendDocs}
                        disabled={!docType || !docFile.trim()}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                          docType && docFile.trim()
                            ? 'bg-green-700 hover:bg-green-600 text-white'
                            : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                        }`}
                      >
                        <Upload className="w-3.5 h-3.5" />
                        Enviar documentación a CropFind
                      </button>
                    </div>
                  )}
                </div>
              )}

              {activeUtility === 'certificaciones' && (
                <div className="space-y-5 max-w-lg">
                  <div className="rounded-xl bg-green-50 border border-green-200 p-4 flex gap-3">
                    <Award className="w-5 h-5 text-green-600 flex-shrink-0" />
                    <div className="text-xs text-green-900 leading-relaxed">
                      <p>
                        Los certificados son sellos <strong>gubernamentales</strong> como manipulación de alimentos,
                        calidad certificada, registros sanitarios, etc.
                      </p>
                      <p className="mt-2">
                        <strong>Son recomendados:</strong> si tu empresa no tiene certificados, los compradores
                        verán tu perfil como menos confiable. Sube los que tengas para generar más confianza.
                      </p>
                    </div>
                  </div>

                  <div>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {(profile.certifications || []).length > 0 ? (
                        profile.certifications.map((cert) => (
                          <span key={cert} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-50 text-green-700 text-xs font-medium border border-green-100">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            {cert}
                            <button
                              onClick={() => removeCertification(cert)}
                              className="ml-0.5 text-green-400 hover:text-red-500 transition-colors"
                              aria-label={`Quitar ${cert}`}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))
                      ) : (
                        <span className="text-stone-400 text-xs">Aún sin certificaciones. Agrega la primera si quieres:</span>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <input
                        value={newCert}
                        onChange={(e) => setNewCert(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCertification(newCert); } }}
                        placeholder="Ej: Orgánico USDA, Global G.A.P., Rainforest Alliance"
                        maxLength={60}
                        className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
                      />
                      <button
                        onClick={() => addCertification(newCert)}
                        className="px-4 py-2.5 rounded-xl bg-green-700 hover:bg-green-600 text-white text-sm font-semibold transition-all"
                        aria-label="Agregar certificación"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeUtility === 'reconocimientos' && (
                <div className="space-y-5 max-w-2xl">
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex gap-3">
                    <Trophy className="w-5 h-5 text-amber-600 flex-shrink-0" />
                    <div className="text-xs text-amber-900 leading-relaxed">
                      <p>
                        Los reconocimientos son <strong>distinciones otorgadas por CropFind</strong> que certifican
                        los hitos alcanzados por tu empresa en la plataforma. Cada reconocimiento representa
                        un nivel de excelencia y compromiso comprobado.
                      </p>
                      <p className="mt-2">
                        <strong>Tú decides cuáles mostrar</strong> en tu perfil público. Las empresas con más
                        distinciones activas generan mayor confianza en los compradores.
                      </p>
                    </div>
                  </div>

                  {linkedCompany ? (
                    <>
                      <div className="flex items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-4">
                        <div>
                          <div className="font-semibold text-stone-800 text-sm">Mostrar reconocimientos en mi perfil</div>
                          <div className="text-xs text-stone-400 mt-0.5">
                            Los compradores verán los trofeos en el apartado "Reconocimientos" de tu local.
                          </div>
                        </div>
                        <button
                          onClick={() => { const next = !showRec; setShowRec(next); setShowRecognitions(linkedCompany.slug, next); }}
                          className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${showRec ? 'bg-green-600' : 'bg-stone-300'}`}
                          aria-label="Alternar visibilidad de reconocimientos"
                        >
                          <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${showRec ? 'translate-x-5' : ''}`} />
                        </button>
                      </div>

                      <div>
                        <h4 className="text-xs font-semibold text-stone-500 mb-3">
                          Reconocimientos ganados ({buildRecognitions(linkedCompany, topIds).length})
                        </h4>
                        <RecognitionsGrid
                          items={buildRecognitions(linkedCompany, topIds)}
                          hiddenKinds={hiddenRecs}
                          onToggle={(kind) => {
                            const next = toggleRecognition(linkedCompany.slug, kind);
                            setHiddenRecs(next);
                          }}
                        />
                      </div>
                    </>
                  ) : (
                    <div className="rounded-xl bg-stone-50 border border-stone-200 p-4 text-xs text-stone-500 leading-relaxed">
                      Tus reconocimientos se activarán automáticamente cuando vinculemos tu vitrina pública.
                      Los trofeos se ganan con ventas, calificaciones y logros dentro de CropFind.
                    </div>
                  )}
                </div>
              )}

              {activeUtility === 'config' && (
                <div className="space-y-4 max-w-lg">
                  <div>
                    <label className="block text-xs font-semibold text-stone-500 mb-2">Email comercial</label>
                    <input
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      maxLength={80}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-500 mb-2">WhatsApp empresarial</label>
                    <input
                      value={profile.whatsapp}
                      onChange={(e) => setProfile({ ...profile, whatsapp: e.target.value })}
                      placeholder="+57 300 000 0000"
                      maxLength={20}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-stone-50 focus:bg-white focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"
                    />
                  </div>
                  <button
                    onClick={saveContact}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-700 hover:bg-green-600 text-white text-xs font-semibold transition-all"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Guardar contacto
                  </button>
                </div>
              )}

            </div>
          </div>
        )}

        {/* Modal de productos (crear o editar) */}
        {productModalOpen && (
          <AddProductModal
            onClose={() => setProductModalOpen(false)}
            onSave={editingProduct ? handleUpdateProduct : handleAddProduct}
            onDelete={editingProduct && userProducts.some((up) => up.id === editingProduct.id) ? handleDeleteProduct : undefined}
            product={editingProduct}
            companyName={user.empresa}
            companyId={user.id}
          />
        )}

        {/* Modal de edición de perfil */}
        {editProfileOpen && (
          <EditProfileModal
            user={user}
            profile={profile}
            media={media}
            onClose={() => setEditProfileOpen(false)}
            onSave={saveProfileChanges}
          />
        )}

        {evaluationApp && (
          <DealEvaluationBanner
            application={evaluationApp}
            onClose={() => setEvaluationApp(null)}
            onSubmit={(evaluation) => {
              saveEvaluation(evaluationApp.id, evaluation);
              setEvaluationApp(null);
            }}
          />
        )}

        {noDealApp && (
          <OperationForm
            type="no-deal"
            title="No hubo acuerdo"
            application={noDealApp}
            onClose={() => setNoDealApp(null)}
            onSubmit={(details) => {
              updateDetails(noDealApp.id, { resolution: 'no_acuerdo', resolutionReason: details.reason, resolutionComment: details.comment });
              updateStatus(noDealApp.id, 'finalizado', 'no_acuerdo');
              setNoDealApp(null);
            }}
          />
        )}

        {shippingApp && (
          <OperationForm
            type="shipping"
            title="Datos del despacho"
            application={shippingApp}
            onClose={() => setShippingApp(null)}
            onSubmit={(details) => {
              updateDetails(shippingApp.id, { shippingDetails: details, agreementDocument: true });
              updatePhase(shippingApp.id, 'enviado');
              setShippingApp(null);
            }}
          />
        )}

        {receiptApp && (
          <OperationForm
            type="receipt"
            title="Confirma tu recepción"
            application={receiptApp}
            onClose={() => setReceiptApp(null)}
            onSubmit={(details) => {
              updateDetails(receiptApp.id, { receiptDetails: details, resolution: details.receivedCorrectly ? 'recibido_correctamente' : 'incidencia' });
              if (details.receivedCorrectly) {
                updateStatus(receiptApp.id, 'finalizado', 'finalizado');
                saveEvaluation(receiptApp.id, { rating: details.rating, dealReached: true, comment: details.comment });
              } else {
                updateStatus(receiptApp.id, 'incidencia', 'incidencia');
              }
              setReceiptApp(null);
            }}
          />
        )}
      </div>
    </main>
  );
}

// ── STORE PAGE ─────────────────────────────────────────────
export default function StorePage() {
  const { slug } = useParams();
  const { isFollowing, toggleFollow } = useFollow();
  const { user, openAuth, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('about');

  // Empresas entre las mejores del mes → insignia "Destacada del mes".
  const topIds = useMemo(() => new Set(buildMonthlyRanking(companies).slice(0, 6).map((r) => r.company.id)), []);

  // Ranking mensual de productos: todas las empresas compiten cada mes.
  const productRanking = useMemo(() => buildProductMonthlyRanking(products, new Date(), companies), []);

  // Si no hay slug, mostramos el empty state de "Iniciar sesión"
  // o el dashboard de "Mi Local" si hay sesión iniciada.
  if (!slug) {
    if (user) {
      return (
        <MiLocalDashboard
          user={user}
          updateUser={updateUser}
        />
      );
    }

    return (
      <main className="pt-16 min-h-screen bg-stone-50 flex items-center justify-center p-4">
        <div className="bg-white max-w-lg w-full rounded-3xl shadow-xl border border-stone-100 p-8 text-center relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-green-50 to-transparent" />
          
          <div className="relative z-10">
            <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center mb-6 shadow-sm border border-green-200/50">
              <Store className="w-10 h-10 text-green-700" strokeWidth={1.5} />
            </div>
            
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-800 mb-3" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              ¿Deseas ser parte de CropFind?
            </h2>
            <p className="text-stone-500 text-sm mb-8 leading-relaxed px-4">
              Estás a un paso de llevar tu empresa al siguiente nivel. Crea tu local digital, presenta tus productos y conecta con cientos de empresas del sector agroindustrial.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => openAuth('login')}
                className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-green-700 hover:bg-green-600 text-white font-semibold text-sm transition-all shadow-lg shadow-green-900/20 active:scale-95"
              >
                <LogIn className="w-4 h-4" />
                Iniciar Sesión
              </button>
              <button
                onClick={() => openAuth('register')}
                className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl border-2 border-green-600 text-green-700 hover:bg-green-50 font-semibold text-sm transition-all active:scale-95"
              >
                Registrar Empresa
              </button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const company = companies.find(c => c.slug === slug);
  const companyProducts = company ? products.filter((p) => p.companyId === company.id) : [];

  // Productos de esta empresa que ganaron el ranking mensual → "destacados del mes".
  const featuredCompanyProducts = company
    ? productRanking.filter((r) => r.product.companyId === company.id).map((r) => r.product)
    : [];
  const featuredProductIds = new Set(featuredCompanyProducts.map((p) => p.id));
  const hasFeaturedProducts = featuredProductIds.size > 0;

  if (!company) {
    return <main className="pt-32 text-center text-stone-500 min-h-screen bg-stone-50">Empresa no encontrada.</main>;
  }

  const isFeatured = topIds.has(company.id);
  const showRecognitions = getShowRecognitions(company.slug);
  const visibleTabs = showRecognitions ? tabs : tabs.filter((t) => t.id !== 'recognitions');

  return (
    <main className="pt-16 min-h-screen bg-stone-50">
      {/* ── BANNER ── */}
      <div className={`relative h-52 sm:h-64 lg:h-72 bg-gradient-to-r ${company.coverColor} overflow-hidden`}>
        {/* Pattern overlay */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.3) 1px, transparent 1px)`,
            backgroundSize: '24px 24px',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

        {/* Removed Gestión Empresarial since this is a public view */}
      </div>

      {/* ── IDENTITY CARD ── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="-mt-16 relative z-10 mb-6">
          <div className="bg-white rounded-2xl shadow-xl border border-stone-100 p-5 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-start gap-5">
              {/* Logo */}
              <div
                className="w-24 h-24 -mt-12 sm:-mt-14 rounded-2xl border-4 shadow-xl overflow-hidden flex items-center justify-center flex-shrink-0 bg-white relative z-10"
                style={{ borderColor: company.logoColor }}
              >
                {typeof company.logo === 'string' && (company.logo.startsWith('http://') || company.logo.startsWith('https://')) ? (
                    <SafeImage src={company.logo} alt={company.name} className="w-full h-full object-cover" fallback="Empresa" />
                ) : (
                  <span className="text-5xl">{company.logo}</span>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-3 mb-1.5">
                  <h1 className="text-xl sm:text-2xl font-bold text-stone-900" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                    {company.name}
                  </h1>
                  <VerificationBadge status={company.verified ? 'verified' : 'unverified'} size="md" />
                  {isFeatured && <FeaturedBadge />}
                  {hasFeaturedProducts && (
                    <span
                      className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-100 text-orange-700 text-[10px] font-bold border border-orange-200"
                      title="Esta empresa tiene producto(s) destacado(s) del mes"
                    >
                      <Star className="w-3 h-3 fill-current" />
                      Producto del mes
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-4 text-sm text-stone-500 mb-4">
                  <span className="flex items-center gap-1.5">
                    <Tag className="w-4 h-4 text-green-500" />
                    {company.sector}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-amber-500" />
                    {company.location}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Package className="w-4 h-4 text-blue-500" />
                    {company.stats.products} productos
                  </span>
                </div>

                <p className="text-stone-500 text-sm leading-relaxed line-clamp-2 mb-4 max-w-2xl">
                  {company.description}
                </p>

                {/* ── ACTION BUTTONS ── */}
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => toggleFollow(company.name, company.slug)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm transition-all border-2 ${
                      isFollowing(company.slug)
                        ? 'border-green-100 bg-green-50 text-green-700 hover:bg-green-100'
                        : 'border-green-600 bg-white text-green-700 hover:bg-green-50'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isFollowing(company.slug) ? 'fill-current' : ''}`} />
                    {isFollowing(company.slug) ? 'Siguiendo' : 'Seguir'}
                  </button>
                  <button
                    onClick={() => {
                      if (!user) { openAuth('login'); return; }
                    }}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-700 hover:bg-green-600 text-white font-semibold text-sm transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg shadow-green-900/20"
                  >
                    <Package className="w-4 h-4" />
                    Contactar
                  </button>

                  <a
                    href={`https://wa.me/${company.whatsapp.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#20B555] text-white font-semibold text-sm transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg shadow-green-900/20"
                  >
                    <Phone className="w-4 h-4" />
                    WhatsApp Empresarial
                  </a>

                  <a
                    href={`mailto:${company.contactEmail}`}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 hover:border-green-300 text-stone-700 font-semibold text-sm transition-all duration-200 hover:scale-105"
                  >
                    <Mail className="w-4 h-4" />
                    Correo
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── TABS ── */}
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden mb-6">
          <div className="flex border-b border-stone-100 overflow-x-auto">
            {visibleTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-5 py-4 text-sm font-semibold whitespace-nowrap transition-all relative flex-shrink-0 ${
                  activeTab === tab.id
                    ? 'text-green-700 border-b-2 border-green-600 -mb-px bg-green-50/50'
                    : 'text-stone-500 hover:text-stone-700 hover:bg-stone-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="p-5 sm:p-6">
            {activeTab === 'about' && <AboutTab company={company} />}
            {activeTab === 'catalog' && <CatalogTab companyProducts={companyProducts} featuredProducts={featuredCompanyProducts} />}
            {activeTab === 'certifications' && <CertificationsTab company={company} />}
            {activeTab === 'recognitions' && showRecognitions && <RecognitionsTab company={company} />}
          </div>
        </div>
      </div>
    </main>
  );
}
