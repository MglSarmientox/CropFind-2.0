import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { createPortal } from 'react-dom';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ArrowRight,
  Check,
  Clock3,
  Eye,
  FileCheck2,
  FileText,
  Heart,
  Layers,
  MapPin,
  Menu,
  MessageSquare,
  Package,
  Plus,
  Send,
  Settings2,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Store,
  Upload,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFollow } from '../context/FollowContext';
import { companies } from '../data/mockData';
import SafeImage from '../components/ui/SafeImage';
import VerificationBadge from '../components/ui/VerificationBadge';

const DOCUMENT_TYPES = [
  'Cámara de Comercio (Vigente)',
  'RUT / NIT Actualizado',
  'Registro Invima / Fitosanitario ICA',
  'Certificado de Buenas Prácticas Agrícolas (BPA)',
  'Certificación Orgánica / Rainforest Alliance',
];

const MOCK_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Café Especial Geisha Huila',
    category: 'Café Especial',
    price: '$32.000 COP',
    unit: 'kg',
    availableQty: '1.200 kg',
    status: 'Disponible',
    image: 'https://images.unsplash.com/photo-1587734195503-904fca47e0e9?auto=format&fit=crop&w=600&q=80',
    views: 342,
    orders: 14,
  },
  {
    id: 'prod-2',
    name: 'Cacao Criollo en Grano Fermentado',
    category: 'Cacao',
    price: '$18.500 COP',
    unit: 'kg',
    availableQty: '4.500 kg',
    status: 'En Cosecha',
    image: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=600&q=80',
    views: 218,
    orders: 8,
  },
  {
    id: 'prod-3',
    name: 'Aguacate Hass Calibre Exportación',
    category: 'Frutas',
    price: '$7.800 COP',
    unit: 'kg',
    availableQty: '12.000 kg',
    status: 'Disponible',
    image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=600&q=80',
    views: 520,
    orders: 29,
  },
];

const MOCK_QUOTES = [
  {
    id: 'quote-1',
    company: 'Distribuidora Andina de Alimentos',
    buyer: 'Carlos Echeverri',
    product: 'Café Especial Geisha Huila',
    quantity: '500 kg',
    date: 'Hace 2 horas',
    status: 'Pendiente',
    location: 'Medellín, Antioquia',
    message: 'Requerimos muestra física y cotización para entrega mensual en bodega Guayabal.',
  },
  {
    id: 'quote-2',
    company: 'Chocolates Finos de Colombia S.A.S.',
    buyer: 'Valeria Gómez',
    product: 'Cacao Criollo en Grano Fermentado',
    quantity: '2.000 kg',
    date: 'Ayer',
    status: 'En negociación',
    location: 'Bogotá D.C.',
    message: 'Interesados en lote con perfil de fermentación superior al 85%. Condiciones de pago a 30 días.',
  },
];

function loadDocuments(userId) {
  try {
    const saved = JSON.parse(localStorage.getItem(`agrosync_docs_${userId}`));
    return saved && typeof saved === 'object'
      ? { sent: false, docs: [], status: null, correctionNote: null, ...saved }
      : { sent: false, docs: [], status: null, correctionNote: null };
  } catch {
    return { sent: false, docs: [], status: null, correctionNote: null };
  }
}

function SectionHeading({ title, description, action }) {
  return (
    <div className="mb-7 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
      <div>
        <h2 className="font-display text-2xl font-bold text-stone-900 sm:text-3xl">{title}</h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-stone-500">{description}</p>
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

// ─────────────────────────────────────────────
// Pestaña: Mis Productos / Catálogo
// ─────────────────────────────────────────────
function ProductsPanel({ navigate }) {
  return (
    <section>
      <SectionHeading
        eyebrow="Catálogo Agroindustrial"
        title="Mis Productos y Lotes"
        description="Gestiona los productos disponibles para compradores mayoristas y distribuidores B2B."
        icon={Package}
        action={
          <button
            onClick={() => navigate('/mi-local/tienda')}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-600"
          >
            <Plus className="h-4 w-4" /> Publicar nuevo producto
          </button>
        }
      />

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {MOCK_PRODUCTS.map((prod, index) => (
          <motion.article
            key={prod.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.3 }}
            className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all hover:border-emerald-300 hover:shadow-lg"
          >
            <div className="relative aspect-[16/10] overflow-hidden bg-stone-100">
              <img
                src={prod.image}
                alt={prod.name}
                width={800}
                height={500}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-md ${
                prod.status === 'Disponible'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-amber-500 text-white'
              }`}>
                {prod.status}
              </span>
              <span className="absolute bottom-3 right-3 rounded-xl bg-stone-900/80 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-md">
                {prod.price} <span className="text-[10px] font-normal text-stone-300">/ {prod.unit}</span>
              </span>
            </div>

            <div className="p-5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                {prod.category}
              </span>
              <h3 className="mt-1 font-bold text-stone-900 group-hover:text-emerald-800 transition-colors">
                {prod.name}
              </h3>

              <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-stone-500">
                <span className="flex items-center gap-1.5">
                  <Layers className="h-3.5 w-3.5 text-stone-400" />
                  Stock: <b className="text-stone-700">{prod.availableQty}</b>
                </span>
                <span className="flex items-center gap-1.5">
                  <Eye className="h-3.5 w-3.5 text-stone-400" />
                  {prod.views} vistas
                </span>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  onClick={() => navigate('/mi-local/tienda')}
                  className="flex-1 rounded-xl border border-stone-200 bg-stone-50 py-2 text-center text-xs font-semibold text-stone-700 transition hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-200"
                >
                  Editar Lote
                </button>
                <button
                  onClick={() => toast.info('Enlace copiado al portapapeles')}
                  className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-stone-600 transition hover:bg-stone-100"
                  title="Compartir ficha técnica"
                >
                  <Share2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────
// Pestaña: Cotizaciones & Negociaciones B2B
// ─────────────────────────────────────────────
function QuotesPanel() {
  return (
    <section>
      <SectionHeading
        eyebrow="Relaciones Comerciales"
        title="Cotizaciones y Solicitudes B2B"
        description="Atiende requerimientos de compra enviados directamente por empresas del agro."
        icon={MessageSquare}
      />

      <div className="space-y-4">
        {MOCK_QUOTES.map((quote, idx) => (
          <motion.div
            key={quote.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05, duration: 0.3 }}
            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-emerald-200 hover:shadow-md sm:p-6"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800 font-bold text-base">
                  {quote.company.charAt(0)}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-stone-900">{quote.company}</h3>
                    <span className="text-xs text-stone-400">· {quote.buyer}</span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      quote.status === 'Pendiente' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {quote.status}
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-500">
                    <MapPin className="h-3 w-3" /> {quote.location} · <Clock3 className="h-3 w-3 ml-1" /> {quote.date}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toast.success(`Abriendo chat con ${quote.company}`)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-600"
                >
                  <Send className="h-3.5 w-3.5" /> Responder Cotización
                </button>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-stone-50 p-4 border border-stone-100">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-stone-700">
                  Producto solicitado: <span className="text-emerald-800 font-bold">{quote.product}</span>
                </span>
                <span className="rounded-md bg-stone-200/80 px-2 py-0.5 font-bold text-stone-700">
                  Volumen: {quote.quantity}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-stone-600 italic">
                "{quote.message}"
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────
// Pestaña: Empresas que Sigues (Following)
// ─────────────────────────────────────────────
function FollowingPanel({ followedCompanies, onOpenCompany, onUnfollow, onBrowse }) {
  return (
    <section>
      <SectionHeading
        eyebrow="Tu Red Comercial"
        title="Empresas y Aliados que Sigues"
        description="Mantén contacto cercano con productores, distribuidores y aliados de tu sector."
        icon={Heart}
      />
      {followedCompanies.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {followedCompanies.map((company, index) => (
            <motion.article
              key={company.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04, duration: 0.3 }}
              className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition-all hover:border-emerald-300 hover:shadow-lg"
            >
              <button onClick={() => onOpenCompany(company)} className="block w-full text-left">
                <div className={`h-20 bg-gradient-to-r ${company.coverColor}`} />
                <div className="px-5 pb-5">
                  <div className="-mt-7 flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border-4 bg-white shadow-sm" style={{ borderColor: company.logoColor }}>
                    {company.logo?.startsWith('http') ? (
                      <SafeImage src={company.logo} alt="" width={56} height={56} loading="lazy" decoding="async" className="h-full w-full object-cover" fallback="Empresa" />
                    ) : <span className="text-2xl">{company.logo}</span>}
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <h3 className="truncate font-bold text-stone-800 group-hover:text-emerald-800 transition-colors">{company.name}</h3>
                    {company.verified && <VerificationBadge status="verified" size="xs" />}
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-500">
                    <MapPin className="h-3.5 w-3.5" /> {company.location}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs">
                    <span className="rounded-full bg-stone-100 px-2.5 py-1 font-medium text-stone-600">{company.sector}</span>
                    <span className="text-stone-500">{company.stats?.products ?? 0} productos</span>
                  </div>
                </div>
              </button>
              <div className="px-5 pb-4 flex justify-between items-center border-t border-stone-50 pt-3">
                <button
                  onClick={() => onOpenCompany(company)}
                  className="text-xs font-bold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
                >
                  Ver Catálogo <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button onClick={() => onUnfollow(company)} className="text-xs font-medium text-stone-400 transition-colors hover:text-red-600">
                  Dejar de seguir
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <Heart className="h-8 w-8" />
          </span>
          <h3 className="mt-4 font-display text-xl font-bold text-stone-900">Tu red comercial empieza aquí</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-stone-500">
            Explora el directorio agroindustrial, sigue a productores certificados y recibe alertas cuando publiquen nuevos lotes.
          </p>
          <button
            onClick={onBrowse}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700"
          >
            Explorar empresas <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </section>
  );
}

// ─────────────────────────────────────────────
// Pestaña: Documentación y Verificación
// ─────────────────────────────────────────────
function DocumentsPanel({ user, documents, onSave }) {
  const [documentType, setDocumentType] = useState('');
  const [fileName, setFileName] = useState('');
  const [nit, setNit] = useState(documents?.nit || '');
  const needsCorrection = documents?.status === 'correction';
  const isPending = documents?.sent && !needsCorrection && !user?.verified;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!documentType || !fileName.trim() || !nit.trim()) return;

    onSave({
      sent: true,
      status: 'pending',
      correctionNote: null,
      nit: nit.trim(),
      docs: [...(documents?.docs || []), {
        type: documentType,
        file: fileName.trim(),
        at: new Date().toISOString(),
      }],
    });
    setDocumentType('');
    setFileName('');
  };

  return (
    <section>
      <SectionHeading
        eyebrow="Auditoría y Confianza"
        title="Documentación y Certificados"
        description="Valida la legalidad de tu empresa ante el comité de CropFind para habilitar ventas seguras."
        icon={FileCheck2}
      />

      <div className={`rounded-3xl border bg-white p-6 shadow-sm sm:p-8 ${
        user?.verified ? 'border-emerald-200' : isPending ? 'border-amber-200' : 'border-stone-200'
      }`}>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${
            user?.verified ? 'bg-emerald-100 text-emerald-800' : isPending ? 'bg-amber-100 text-amber-800' : 'bg-stone-100 text-stone-600'
          }`}>
            {user?.verified ? <ShieldCheck className="h-7 w-7" /> : isPending ? <Clock3 className="h-7 w-7" /> : <FileText className="h-7 w-7" />}
          </span>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-xl font-bold text-stone-900">
                {user?.verified ? 'Cuenta Verificada Oficialmente' : isPending ? 'Documentos en Revisión Técnica' : needsCorrection ? 'Se Requieren Correcciones' : 'Inicia la Verificación de tu Negocio'}
              </h3>
              {user?.verified && <VerificationBadge status="verified" size="sm" />}
            </div>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-stone-600">
              {user?.verified
                ? 'Tu empresa cuenta con el sello verde de verificación. Tus productos aparecen destacados con mayor visibilidad en el marketplace.'
                : isPending
                  ? 'Hemos recibido tus documentos. Nuestro equipo de cumplimiento normativo los está revisando en un plazo estimado de 24 a 48 horas.'
                  : needsCorrection
                    ? documents.correctionNote || 'Por favor vuelve a cargar los documentos señalados para continuar.'
                    : 'Carga los certificados de tu empresa para desbloquear ventas B2B, generar cotizaciones con firma y activar la logística integrada.'}
            </p>
          </div>
        </div>

        {documents?.docs?.length > 0 && (
          <div className="mt-8 space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500">Documentos Cargados</h4>
            {documents.docs.map((document, index) => (
              <div key={`${document.type}-${document.at}-${index}`} className="flex items-center gap-3 rounded-xl border border-stone-200 bg-stone-50/80 px-4 py-3.5">
                <FileText className="h-5 w-5 shrink-0 text-emerald-600" />
                <div className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-stone-800">{document.file}</span>
                  <span className="text-xs text-stone-400">{document.type}</span>
                </div>
                <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                  user?.verified ? 'bg-emerald-100 text-emerald-800' : isPending ? 'bg-amber-100 text-amber-800' : 'bg-stone-200 text-stone-700'
                }`}>
                  {user?.verified ? 'Aprobado' : isPending ? 'En revisión' : 'Actualizar'}
                </span>
              </div>
            ))}
          </div>
        )}

        {!user?.verified && !isPending && (
          <form onSubmit={handleSubmit} className="mt-8 grid gap-5 border-t border-stone-100 pt-6 sm:grid-cols-2">
            <label className="text-xs font-bold text-stone-700">
              NIT / Identificación de la Empresa
              <input
                value={nit}
                onChange={(event) => setNit(event.target.value)}
                required
                maxLength={30}
                placeholder="Ej. 901.458.789-1"
                className="mt-2 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-3 text-sm text-stone-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
              />
            </label>
            <label className="text-xs font-bold text-stone-700">
              Tipo de Certificado / Documento
              <select
                value={documentType}
                onChange={(event) => setDocumentType(event.target.value)}
                required
                className="mt-2 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-3 text-sm text-stone-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
              >
                <option value="">Selecciona un tipo</option>
                {DOCUMENT_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </label>
            <label className="text-xs font-bold text-stone-700 sm:col-span-2">
              Adjuntar Archivo Digital (PDF / Imagen)
              <span className="mt-2 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-stone-300 p-4 text-sm text-stone-600 transition hover:border-emerald-500 hover:bg-emerald-50/30">
                <Upload className="h-5 w-5 text-emerald-600 shrink-0" />
                <span className="truncate">{fileName || 'Haga clic para seleccionar archivo (PDF, JPG, PNG)'}</span>
                <input
                  type="file"
                  accept=".pdf,image/*"
                  className="sr-only"
                  onChange={(event) => {
                    setFileName(event.target.files?.[0]?.name || '');
                    event.target.value = '';
                  }}
                />
              </span>
            </label>
            <button
              type="submit"
              disabled={!documentType || !fileName.trim() || !nit.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40 sm:col-span-2 sm:justify-self-start"
            >
              Enviar para Revisión <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

// ─────────────────────────────────────────────
// Pestaña: Configuración y Datos del Perfil
// ─────────────────────────────────────────────
function SettingsPanel({ user, onSave }) {
  const [form, setForm] = useState(() => ({
    empresa: user?.empresa || '',
    sector: user?.sector || '',
    location: user?.location || '',
    phone: user?.phone || '',
    capacity: user?.capacity || '',
  }));

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  const handleSubmit = (event) => {
    event.preventDefault();
    onSave(form);
  };

  return (
    <section>
      <SectionHeading
        eyebrow="Datos del Perfil"
        title="Configuración de tu Empresa"
        description="Mantén al día la información operativa, capacidad de producción y datos de contacto."
        icon={Settings2}
      />
      <form onSubmit={handleSubmit} className="max-w-3xl rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="text-xs font-bold text-stone-700 sm:col-span-2">
            {user?.tipo === 'persona' ? 'Nombre del Productor' : 'Razón Social o Nombre Comercial'}
            <input
              value={form.empresa}
              onChange={update('empresa')}
              required
              maxLength={70}
              className="mt-2 w-full rounded-xl border border-stone-200 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            />
          </label>
          <label className="text-xs font-bold text-stone-700">
            Sector Agroindustrial Principal
            <input
              value={form.sector}
              onChange={update('sector')}
              placeholder="Ej. Café, Cacao, Frutas, Lácteos"
              className="mt-2 w-full rounded-xl border border-stone-200 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            />
          </label>
          <label className="text-xs font-bold text-stone-700">
            Ubicación (Municipio / Departamento)
            <input
              value={form.location}
              onChange={update('location')}
              placeholder="Ej. Pitalito, Huila"
              className="mt-2 w-full rounded-xl border border-stone-200 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            />
          </label>
          <label className="text-xs font-bold text-stone-700">
            Teléfono de Contacto / WhatsApp Comercial
            <input
              value={form.phone}
              onChange={update('phone')}
              placeholder="+57 300 000 0000"
              className="mt-2 w-full rounded-xl border border-stone-200 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            />
          </label>
          <label className="text-xs font-bold text-stone-700">
            Capacidad de Despacho Estimada
            <input
              value={form.capacity}
              onChange={update('capacity')}
              placeholder="Ej. 20 Toneladas / Mes"
              className="mt-2 w-full rounded-xl border border-stone-200 px-4 py-3 text-sm text-stone-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
            />
          </label>
          <div className="sm:col-span-2">
            <p className="text-xs font-bold text-stone-700">Correo Electrónico de la Cuenta</p>
            <p className="mt-2 rounded-xl bg-stone-50 px-4 py-3 text-sm text-stone-600 font-mono">{user?.email}</p>
          </div>
        </div>
        <button
          type="submit"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700"
        >
          <Check className="h-4 w-4" /> Guardar Cambios
        </button>
      </form>
    </section>
  );
}

// ─────────────────────────────────────────────
// COMPONENTE PRINCIPAL
// ─────────────────────────────────────────────
const SECTIONS = ['overview', 'products', 'quotes', 'following', 'documents', 'settings'];

// Resuelve la pestaña activa a partir de la URL (?utility=documentacion o ?tab=).
const sectionFromParams = (params) => {
  if (params.get('utility') === 'documentacion') return 'documents';
  const tab = params.get('tab');
  return SECTIONS.includes(tab) ? tab : 'overview';
};

export default function MyLocalPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, openAuth, updateUser } = useAuth();
  const { followedSlugs, toggleFollow } = useFollow();
  const userId = user?.id;
  const [activeSection, setActiveSection] = useState(() => sectionFromParams(searchParams));
  const [menuOpen, setMenuOpen] = useState(false);
  const [documents, setDocuments] = useState(() => user ? loadDocuments(user.id) : null);
  const menuRef = useRef(null);

  // Si el usuario entra después de montar la página, recarga su documentación.
  useEffect(() => {
    setDocuments(userId ? loadDocuments(userId) : null);
  }, [userId]);

  // Si la URL cambia estando ya en la página (p. ej. desde Mi Local / tienda),
  // sincroniza la pestaña activa con ?utility= o ?tab=.
  useEffect(() => {
    setActiveSection(sectionFromParams(searchParams));
  }, [searchParams]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const closeMenu = (event) => {
      if (event.type === 'keydown' && event.key === 'Escape') {
        setMenuOpen(false);
      } else if (event.type === 'pointerdown' && !menuRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('keydown', closeMenu);
    document.addEventListener('pointerdown', closeMenu);
    return () => {
      document.removeEventListener('keydown', closeMenu);
      document.removeEventListener('pointerdown', closeMenu);
    };
  }, [menuOpen]);

  const followedCompanies = useMemo(
    () => companies.filter((company) => followedSlugs.includes(company.slug)),
    [followedSlugs],
  );

  const saveDocuments = (next) => {
    try {
      localStorage.setItem(`agrosync_docs_${user.id}`, JSON.stringify(next));
      setDocuments(next);
      toast.success('Documentación guardada', { description: 'El estado de revisión se guardó correctamente.' });
    } catch {
      toast.error('Error al guardar documentos');
    }
  };

  const saveSettings = (form) => {
    updateUser({
      empresa: form.empresa.trim(),
      sector: form.sector.trim(),
      location: form.location.trim(),
      phone: form.phone.trim(),
      capacity: form.capacity.trim(),
    });
    toast.success('Perfil actualizado correctamente');
  };

  const selectSection = (section) => {
    setActiveSection(section);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!user) {
    return (
      <main className="flex min-h-[calc(100dvh_-_var(--header-h))] items-center justify-center bg-stone-50 px-4 py-20">
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-lg rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-xl shadow-stone-900/5"
        >
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800">
            <Store className="h-8 w-8" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-bold text-stone-900">Tu Local en CropFind</h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-stone-500">
            Inicia sesión o regístrate para gestionar tu catálogo agroindustrial, consultar cotizaciones y verificar tu empresa.
          </p>
          <button
            onClick={() => openAuth('login')}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-emerald-700"
          >
            Iniciar sesión <ArrowRight className="h-4 w-4" />
          </button>
        </motion.section>
      </main>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Resumen', icon: Layers },
    { id: 'products', label: 'Mis Productos', icon: Package, badge: MOCK_PRODUCTS.length },
    { id: 'quotes', label: 'Cotizaciones B2B', icon: MessageSquare, badge: MOCK_QUOTES.length },
    { id: 'following', label: 'Red Comercial', icon: Heart, badge: followedCompanies.length },
    { id: 'documents', label: 'Verificación', icon: FileCheck2 },
    { id: 'settings', label: 'Configuración', icon: Settings2 },
  ];

  return (
    <main className="min-h-screen bg-[#f8faf7] pt-[calc(var(--header-h)_+_1.75rem)] sm:pt-[calc(var(--header-h)_+_2.25rem)] pb-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* ─── Header Principal Agro-Tech ─── */}
        <motion.header
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-stone-900 via-stone-900 to-emerald-950 p-6 text-white shadow-xl sm:p-9"
        >
          {/* Luces de ambientación */}
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 left-1/3 h-64 w-64 rounded-full bg-green-500/10 blur-3xl" />

          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-950/60 px-3.5 py-1 text-xs font-semibold text-emerald-300 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
                <span>Panel de Administración Comercial</span>
              </div>

              <h1 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                {user.empresa || 'Mi Local Agroindustrial'}
              </h1>
              <p className="mt-2 text-sm sm:text-base leading-relaxed text-stone-300">
                Gestiona tu catálogo de productos, monitorea las solicitudes de compra y acelera tus acuerdos comerciales.
              </p>

              {/* Chips de estado */}
              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-700 bg-stone-800/80 px-3 py-1 text-xs font-semibold text-stone-200">
                  <Store className="h-3.5 w-3.5 text-emerald-400" />
                  {user.tipo === 'persona' ? 'Productor Individual' : 'Empresa Agroindustrial'}
                </span>

                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                  user.verified ? 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300' : 'bg-amber-500/20 border border-amber-400/40 text-amber-300'
                }`}>
                  {user.verified ? <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> : <Clock3 className="h-3.5 w-3.5 text-amber-400" />}
                  {user.verified ? 'Empresa Verificada' : documents?.sent ? 'Documentos en Revisión' : 'Verificación Pendiente'}
                </span>

                {user.location && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-700 bg-stone-800/80 px-3 py-1 text-xs text-stone-300">
                    <MapPin className="h-3.5 w-3.5 text-stone-400" /> {user.location}
                  </span>
                )}
              </div>
            </div>

            {/* Acciones Rápidas del Header */}
            <div className="flex flex-wrap lg:flex-col gap-3 shrink-0">
              <button
                onClick={() => navigate('/mi-local/tienda')}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-950/40 transition-all hover:from-emerald-500 hover:to-green-500 active:scale-98"
              >
                <Package className="h-4 w-4" /> Administrar Tienda <ArrowRight className="h-4 w-4" />
              </button>
              <button
                onClick={() => selectSection('documents')}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-700 bg-stone-800/80 px-5 py-3 text-sm font-semibold text-stone-200 transition hover:bg-stone-700/80 hover:text-white"
              >
                <FileCheck2 className="h-4 w-4" /> Estado de Validación
              </button>
            </div>
          </div>

          {/* ─── Navegación por pestañas ─── */}
          <div className="mt-8 flex gap-2 overflow-x-auto border-t border-stone-800 pt-5 no-scrollbar">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => selectSection(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'bg-stone-800/60 text-stone-300 hover:bg-stone-800 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                  {typeof tab.badge === 'number' && (
                    <span className={`ml-1 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                      isActive ? 'bg-white text-emerald-900' : 'bg-stone-700 text-stone-300'
                    }`}>
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </motion.header>

        {/* ─── Contenido Principal con Animación de Transición ─── */}
        <section className="mt-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              {activeSection === 'overview' && (
                <div className="space-y-8">
                  {/* Grid de Métricas Clave */}
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <motion.div
                      whileHover={{ y: -3 }}
                      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Visitas a tu Local</span>
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                          <Eye className="h-4 w-4" />
                        </span>
                      </div>
                      <div className="mt-3 flex items-baseline gap-2">
                        <span className="font-display text-3xl font-extrabold text-stone-900">1.080</span>
                        <span className="text-xs font-bold text-emerald-600">+18% este mes</span>
                      </div>
                    </motion.div>

                    <motion.div
                      whileHover={{ y: -3 }}
                      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Cotizaciones B2B</span>
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                          <MessageSquare className="h-4 w-4" />
                        </span>
                      </div>
                      <div className="mt-3 flex items-baseline gap-2">
                        <span className="font-display text-3xl font-extrabold text-stone-900">{MOCK_QUOTES.length}</span>
                        <span className="text-xs font-semibold text-stone-500">2 pendientes</span>
                      </div>
                    </motion.div>

                    <motion.div
                      whileHover={{ y: -3 }}
                      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Lotes Publicados</span>
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                          <Package className="h-4 w-4" />
                        </span>
                      </div>
                      <div className="mt-3 flex items-baseline gap-2">
                        <span className="font-display text-3xl font-extrabold text-stone-900">{MOCK_PRODUCTS.length}</span>
                        <span className="text-xs font-semibold text-emerald-600">3 activos</span>
                      </div>
                    </motion.div>

                    <motion.div
                      whileHover={{ y: -3 }}
                      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Tu Red Comercial</span>
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-700">
                          <Heart className="h-4 w-4" />
                        </span>
                      </div>
                      <div className="mt-3 flex items-baseline gap-2">
                        <span className="font-display text-3xl font-extrabold text-stone-900">{followedCompanies.length}</span>
                        <span className="text-xs font-semibold text-stone-500">empresas seguidas</span>
                      </div>
                    </motion.div>
                  </div>

                  {/* Banner de Verificación si falta */}
                  {!user.verified && (
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50/80 p-5 sm:px-6">
                      <div className="flex items-start gap-3.5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                          <ShieldAlert className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-stone-900">
                            {documents?.sent ? 'Tu documentación está siendo auditada' : 'Acredita tu negocio con el Sello Verde'}
                          </h3>
                          <p className="mt-0.5 text-xs text-stone-600">
                            {documents?.sent
                              ? 'Pronto recibirás la confirmación técnica para habilitar transacciones directas.'
                              : 'Adjunta el RUT y Cámara de Comercio para generar confianza ante compradores internacionales y nacionales.'}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => selectSection('documents')}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-800 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-amber-700"
                      >
                        {documents?.sent ? 'Ver Estado' : 'Subir Documentos'} <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Secciones rápidas: Productos Recientes + Cotizaciones */}
                  <div className="grid gap-8 lg:grid-cols-2">
                    {/* Productos */}
                    <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
                      <div className="flex items-center justify-between mb-5">
                        <div>
                          <h3 className="font-display text-lg font-bold text-stone-900">Lotes en Venta</h3>
                          <p className="text-xs text-stone-500">Tus productos más consultados</p>
                        </div>
                        <button
                          onClick={() => selectSection('products')}
                          className="text-xs font-bold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
                        >
                          Ver todos <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="space-y-3">
                        {MOCK_PRODUCTS.slice(0, 2).map((prod) => (
                          <div
                            key={prod.id}
                            className="flex items-center gap-3.5 rounded-2xl border border-stone-100 p-3 transition hover:border-emerald-200 hover:bg-emerald-50/30"
                          >
                            <img src={prod.image} alt={prod.name} width={56} height={56} loading="lazy" decoding="async" className="h-14 w-14 rounded-xl object-cover" />
                            <div className="min-w-0 flex-1">
                              <h4 className="truncate font-bold text-sm text-stone-900">{prod.name}</h4>
                              <p className="text-xs text-stone-500">{prod.availableQty} disponibles · {prod.price}</p>
                            </div>
                            <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-800">
                              {prod.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Solicitudes de Cotización */}
                    <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
                      <div className="flex items-center justify-between mb-5">
                        <div>
                          <h3 className="font-display text-lg font-bold text-stone-900">Cotizaciones Recientes</h3>
                          <p className="text-xs text-stone-500">Solicitudes B2B por responder</p>
                        </div>
                        <button
                          onClick={() => selectSection('quotes')}
                          className="text-xs font-bold text-emerald-700 hover:text-emerald-800 inline-flex items-center gap-1"
                        >
                          Ver todas <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="space-y-3">
                        {MOCK_QUOTES.map((q) => (
                          <div
                            key={q.id}
                            className="rounded-2xl border border-stone-100 p-3.5 transition hover:border-emerald-200 hover:bg-emerald-50/30"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs text-stone-900">{q.company}</span>
                              <span className="text-[10px] text-stone-400">{q.date}</span>
                            </div>
                            <p className="mt-1 text-xs text-stone-600">
                              Interés en: <b className="text-emerald-800">{q.product}</b> ({q.quantity})
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeSection === 'products' && <ProductsPanel navigate={navigate} />}
              {activeSection === 'quotes' && <QuotesPanel />}
              {activeSection === 'following' && (
                <FollowingPanel
                  followedCompanies={followedCompanies}
                  onOpenCompany={(company) => navigate(`/empresa/${company.slug}`)}
                  onUnfollow={(company) => toggleFollow(company.name, company.slug)}
                  onBrowse={() => navigate('/empresas')}
                />
              )}
              {activeSection === 'documents' && (
                <DocumentsPanel user={user} documents={documents} onSave={saveDocuments} />
              )}
              {activeSection === 'settings' && (
                <SettingsPanel user={user} onSave={saveSettings} />
              )}
            </motion.div>
          </AnimatePresence>
        </section>
      </div>

      {/* ─── Botón Flotante de Acceso Rápido ─── */}
      {createPortal(
        <div
          ref={menuRef}
          className="fixed flex flex-col items-end gap-3"
          style={{ position: 'fixed', right: 24, bottom: 24, zIndex: 120, width: 'min(20rem, calc(100vw - 2rem))' }}
        >
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                id="mi-local-quick-menu"
                role="menu"
                initial={{ opacity: 0, y: 14, scale: 0.96, transformOrigin: 'bottom right' }}
                animate={{ opacity: 1, y: 0, scale: 1, transformOrigin: 'bottom right' }}
                exit={{ opacity: 0, y: 10, scale: 0.97, transformOrigin: 'bottom right' }}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                className="max-h-[min(27rem,calc(100dvh-8rem))] w-full overflow-y-auto overscroll-contain rounded-[1.5rem] border border-stone-200 bg-white p-2.5 shadow-2xl"
              >
                <div className="mb-1.5 flex items-center justify-between rounded-2xl bg-gradient-to-r from-stone-900 to-emerald-950 px-4 py-3 text-white">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white">Navegación Mi Local</p>
                    <p className="mt-0.5 truncate text-[11px] text-emerald-300">{user.email}</p>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                    <Store className="h-4 w-4" />
                  </span>
                </div>

                {tabs.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    role="menuitem"
                    onClick={() => selectSection(id)}
                    className={`mt-1 flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition ${
                      activeSection === id ? 'bg-emerald-50 text-emerald-900 font-extrabold' : 'text-stone-700 hover:bg-stone-50'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${activeSection === id ? 'text-emerald-700' : 'text-stone-400'}`} />
                    <span className="flex-1">{label}</span>
                    {activeSection === id && <Check className="h-3.5 w-3.5 text-emerald-700" />}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            aria-label="Menú rápido"
            className="inline-flex h-14 items-center gap-2.5 rounded-full bg-gradient-to-r from-emerald-800 to-green-700 px-5 text-white shadow-xl shadow-emerald-950/30 transition hover:from-emerald-700 hover:to-green-600"
          >
            <AnimatePresence mode="wait" initial={false}>
              {menuOpen ? (
                <motion.span key="close" initial={{ rotate: -45, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 45, opacity: 0 }}>
                  <X className="h-5 w-5" />
                </motion.span>
              ) : (
                <motion.span key="menu" initial={{ rotate: 45, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -45, opacity: 0 }}>
                  <Menu className="h-5 w-5" />
                </motion.span>
              )}
            </AnimatePresence>
            <span className="text-sm font-bold">Mi Local</span>
          </motion.button>
        </div>,
        document.body,
      )}
    </main>
  );
}
