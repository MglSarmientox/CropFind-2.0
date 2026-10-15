import { useMemo, useState } from 'react';
import {
  Award,
  Check,
  Gavel,
  Globe,
  Info,
  Package,
  SearchCheck,
  Tag,
  Truck,
  Upload,
  X,
} from 'lucide-react';
import AuctionLotCard from '../auctions/AuctionLotCard';

const CATEGORIES = ['Café', 'Cacao', 'Frutas', 'Granos', 'Hortalizas', 'Lácteos', 'Palma', 'Caña'];
const UNITS = ['kg', 'Toneladas', 'Sacos', 'Bultos', 'Litros'];
const CERTS = [
  'Rainforest Alliance',
  'USDA Organic',
  'Global G.A.P.',
  'Fair Trade',
  'UTZ Certified',
  '4C',
  'GRASP',
  'Registro de Exportación ICA',
  'Buenas Prácticas Agrícolas',
];
const SHIPPING = [
  { id: 'Nacional', label: 'Nacional', hint: 'Entrega dentro de Colombia' },
  { id: 'Nacional e internacional', label: 'Nacional e internacional', hint: 'Incluye exportación / FOB' },
];
const DELIVERY_PRESETS = [
  'Puesto en finca',
  'Puesto en bodega (EXW)',
  'FOB puerto',
  'Entregado en planta del comprador',
];
const PACKAGING_PRESETS = [
  'Sacos GrainPro de 70 kg',
  'Big Bags de 1 tonelada',
  'Cajas de cartón de 10 kg',
  'Granel en camión granelero',
];

const emptyForm = {
  crop: '',
  category: '',
  region: '',
  variety: '',
  cupScore: '',
  description: '',
  volume: '',
  weightKg: '',
  unit: 'kg',
  harvestWindow: '',
  basePrice: '',
  minIncrement: '',
  depositPercent: '',
  participationGuarantee: '',
  qualityTolerance: '',
  packaging: '',
  deliveryTerms: '',
  inspection: '',
  shipping: '',
  penalty: '',
  certifications: [],
  attachmentName: '',
  closesInHours: 72,
};

// Regla de negocio de la demo: ningún lote puede subastarse por menos de
// $1.000.000 COP (valor total de apertura).
const MIN_BASE_PRICE = 1000000;

function FieldLabel({ children, required }) {
  return (
    <label className="block text-xs font-bold text-stone-600 mb-1.5">
      {children}
      {required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
  );
}

const inputCls =
  'w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-500';

export default function PublishAuctionModal({ open, onClose, onPublish, company }) {
  const [form, setForm] = useState(emptyForm);
  const [done, setDone] = useState(null);
  const [now] = useState(() => Date.now());

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const toggleCert = (cert) =>
    setForm((f) => {
      const next = f.certifications.includes(cert)
        ? f.certifications.filter((c) => c !== cert)
        : [...f.certifications, cert];
      return { ...f, certifications: next };
    });

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setForm((f) => ({ ...f, attachmentName: file.name }));
  };

  const requiredOk = Boolean(
    form.crop.trim()
      && form.category
      && form.region.trim()
      && form.volume
      && Number(form.volume) > 0
      && form.weightKg
      && Number(form.weightKg) > 0
      && form.unit
      && form.harvestWindow.trim()
      && form.basePrice
      && Number(form.basePrice) >= MIN_BASE_PRICE
      && form.minIncrement
      && Number(form.minIncrement) > 0
      && form.depositPercent
      && Number(form.depositPercent) > 0
      && form.participationGuarantee.trim()
      && form.qualityTolerance.trim()
      && form.packaging.trim()
      && form.deliveryTerms.trim()
      && form.inspection.trim()
      && form.shipping
      && form.penalty.trim()
      && form.description.trim()
      && form.certifications.length > 0
  );

  const previewLot = useMemo(() => {
    const num = (v) => Number(v) || 0;
    const unitLabel = form.unit === 'Toneladas' ? 'Ton' : form.unit;
    const volumeNum = Number(form.volume) || 0;
    const weightKg = form.unit === 'Toneladas' ? volumeNum * 1000 : volumeNum;
    return {
      id: 'preview',
      crop: form.crop.trim() || 'Nombre del lote de cosecha',
      category: form.category || 'Categoría',
      region: form.region.trim() || 'Región de origen',
      volume: form.volume ? `${volumeNum.toLocaleString('es-CO')} ${unitLabel}` : 'Volumen',
      weightKg: weightKg || undefined,
      harvestWindow: form.harvestWindow.trim() || 'Ventana de cosecha',
      unit: 'kg',
      basePrice: num(form.basePrice),
      currentBid: null,
      bids: 0,
      status: 'programada',
      opensInHours: 0,
      closesInHours: Number(form.closesInHours) || 72,
      image: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=80',
    };
  }, [form]);

  const handleClose = () => {
    setForm(emptyForm);
    setDone(null);
    onClose();
  };

  const handlePublish = () => {
    if (!requiredOk) return;
    const result = onPublish(form);
    if (result?.ok) setDone(result);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[170] flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      onClick={handleClose}
    >
      <div
        className="flex max-h-[96vh] w-full max-w-6xl flex-col overflow-hidden bg-white shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex-shrink-0 bg-gradient-to-r from-green-950 via-green-800 to-emerald-800 px-5 py-6 text-white sm:px-8">
          <button
            onClick={handleClose}
            className="absolute right-3 top-3 rounded-xl bg-white/15 p-2.5 hover:bg-white/25"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
          <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-green-200/80">
            Subastas de cosecha futura
          </p>
          <h2 className="pr-10 text-xl font-bold sm:text-2xl" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            Publicar Lote de Subasta
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-green-100/80">
            Publica tu próxima cosecha con ficha técnica, logística y garantías. Cuanto más completa la información,
            más grandes compradores confiarán en tu lote.
          </p>
        </div>

        {done ? (
          <div className="overflow-y-auto p-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-100 text-green-700">
              <Check className="h-7 w-7" />
            </div>
            <h3 className="mb-2 text-lg font-bold text-stone-900">Lote publicado</h3>
            <p className="mx-auto mb-4 max-w-md text-sm text-stone-500">
              Tu lote de subasta ya está activo y visible para empresas verificadas. Los compradores con línea de
              crédito o garantía podrán pujar cuando abra la subasta.
            </p>
            <button
              onClick={handleClose}
              className="rounded-xl bg-green-700 px-6 py-3 text-sm font-bold text-white hover:bg-green-600"
            >
              Ver mis lotes
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-1 gap-0 lg:grid-cols-[1fr_320px]">
              <div className="space-y-8 p-5 sm:p-8">
                <section>
                  <h3 className="mb-4 text-sm font-bold text-stone-800">A. Identificación del lote</h3>
                  <div className="space-y-4">
                    <div>
                      <FieldLabel required>Nombre del lote</FieldLabel>
                      <input
                        className={inputCls}
                        value={form.crop}
                        onChange={set('crop')}
                        maxLength={120}
                        placeholder='Ej. "Café Geisha Natural - Lote Corporativo 5 Ton"'
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <FieldLabel required>Categoría</FieldLabel>
                        <select className={inputCls} value={form.category} onChange={set('category')}>
                          <option value="">Selecciona un producto</option>
                          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                      <div>
                        <FieldLabel required>Región de origen</FieldLabel>
                        <input
                          className={inputCls}
                          value={form.region}
                          onChange={set('region')}
                          placeholder="Ej. Pitalito, Huila"
                        />
                      </div>
                    </div>
                    <div>
                      <FieldLabel required>Descripción detallada del lote</FieldLabel>
                      <textarea
                        className={`${inputCls} min-h-[110px] resize-y`}
                        value={form.description}
                        onChange={set('description')}
                        placeholder="Altura, proceso de beneficio, perfil de taza, condiciones de secado y cualquier detalle que ayude al comprador a valorar tu lote…"
                      />
                    </div>
                  </div>
                </section>

                <section>
                  <h3 className="inline-flex items-center gap-2 text-sm font-bold text-stone-800">
                    <Tag className="h-4 w-4 text-green-700" />
                    B. Datos técnicos y de calidad
                  </h3>
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <FieldLabel required>Variedad / genética</FieldLabel>
                      <input
                        className={inputCls}
                        value={form.variety}
                        onChange={set('variety')}
                        placeholder="Ej. Castillo, Caturra, Trinitario, Hass…"
                      />
                    </div>
                    <div>
                      <FieldLabel required>Puntaje de taza / calidad</FieldLabel>
                      <input
                        className={inputCls}
                        value={form.cupScore}
                        onChange={set('cupScore')}
                        placeholder="Ej. SCA 87+ · humedad 10–12% · fermentación 95%"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <FieldLabel required>Tolerancia de calidad (condiciones de entrega)</FieldLabel>
                      <input
                        className={inputCls}
                        value={form.qualityTolerance}
                        onChange={set('qualityTolerance')}
                        placeholder="Ej. Humedad ≤ 12%, defectos primarios < 5%, sin moho"
                      />
                    </div>
                  </div>
                </section>

                <section>
                  <h3 className="mb-1 text-sm font-bold text-stone-800">C. Volumen y precio base</h3>
                  <p className="mb-4 text-[11px] text-stone-500">
                    El precio base es el <span className="font-semibold text-stone-700">valor total del lote</span> y debe
                    ser de <span className="font-semibold text-green-700">$1.000.000 COP o más</span>. No se permiten
                    subastas por menos valor.
                  </p>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <FieldLabel required>Cantidad ofertada</FieldLabel>
                      <input className={inputCls} type="number" min="0" step="any" value={form.volume} onChange={set('volume')} placeholder="5000" />
                    </div>
                    <div>
                      <FieldLabel required>Unidad</FieldLabel>
                      <select className={inputCls} value={form.unit} onChange={set('unit')}>
                        {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                      </select>
                    </div>
                    <div>
                      <FieldLabel required>Peso total del lote (kg)</FieldLabel>
                      <input className={inputCls} type="number" min="0" step="any" value={form.weightKg} onChange={set('weightKg')} placeholder="5000" />
                    </div>
                    <div>
                      <FieldLabel required>Precio base de apertura (COP total · mín. $1.000.000)</FieldLabel>
                      <input className={inputCls} type="number" min="1000000" step="any" value={form.basePrice} onChange={set('basePrice')} placeholder="15000000" />
                      {form.basePrice && Number(form.basePrice) > 0 && Number(form.basePrice) < MIN_BASE_PRICE && (
                        <p className="mt-1 text-[11px] font-semibold text-red-600">
                          El precio base mínimo es $1.000.000 COP.
                        </p>
                      )}
                    </div>
                    <div>
                      <FieldLabel required>Incremento mínimo por puja (COP)</FieldLabel>
                      <input className={inputCls} type="number" min="0" step="any" value={form.minIncrement} onChange={set('minIncrement')} placeholder="250000" />
                    </div>
                    <div>
                      <FieldLabel required>Anticipo al adjudicar (%)</FieldLabel>
                      <input className={inputCls} type="number" min="0" max="100" step="any" value={form.depositPercent} onChange={set('depositPercent')} placeholder="20" />
                    </div>
                    <div>
                      <FieldLabel required>Ventana de cosecha</FieldLabel>
                      <input className={inputCls} value={form.harvestWindow} onChange={set('harvestWindow')} placeholder="Ej. Nov 2026 – Ene 2027" />
                    </div>
                    <div className="sm:col-span-2">
                      <FieldLabel required>Duración de la subasta (horas desde la publicación)</FieldLabel>
                      <input className={inputCls} type="number" min="1" step="1" value={form.closesInHours} onChange={set('closesInHours')} placeholder="72" />
                    </div>
                  </div>
                </section>

                <section>
                  <h3 className="inline-flex items-center gap-2 text-sm font-bold text-stone-800">
                    <Package className="h-4 w-4 text-green-700" />
                    D. Logística, empaque y entrega
                  </h3>
                  <div className="mt-4 space-y-4">
                    <div>
                      <FieldLabel required>Tipo de empaque</FieldLabel>
                      <input
                        className={inputCls}
                        value={form.packaging}
                        onChange={set('packaging')}
                        placeholder="Ej. Sacos GrainPro de 70 kg, Big Bags de 1 tonelada, cajas de 10 kg…"
                      />
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {PACKAGING_PRESETS.map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setForm((f) => ({ ...f, packaging: p }))}
                            className="rounded-full border border-stone-200 px-2.5 py-1 text-[10px] font-semibold text-stone-500 hover:border-green-400 hover:text-green-700"
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <FieldLabel required>Términos de entrega (Incoterm / punto de salida)</FieldLabel>
                      <input
                        className={inputCls}
                        value={form.deliveryTerms}
                        onChange={set('deliveryTerms')}
                        placeholder="Ej. Puesto en finca / FOB Buenaventura / EXW bodega"
                      />
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {DELIVERY_PRESETS.map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setForm((f) => ({ ...f, deliveryTerms: p }))}
                            className="rounded-full border border-stone-200 px-2.5 py-1 text-[10px] font-semibold text-stone-500 hover:border-green-400 hover:text-green-700"
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <FieldLabel required>Cobertura de envío</FieldLabel>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {SHIPPING.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setForm((f) => ({ ...f, shipping: opt.id }))}
                            className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold ${
                              form.shipping === opt.id
                                ? 'border-green-600 bg-green-50 text-green-800'
                                : 'border-stone-200 text-stone-600'
                            }`}
                          >
                            <span className="flex items-center gap-1.5">
                              {opt.id === 'Nacional' ? <Truck className="h-3.5 w-3.5" /> : <Globe className="h-3.5 w-3.5" />}
                              {opt.label}
                            </span>
                            <span className="mt-0.5 block text-[10px] font-normal text-stone-400">{opt.hint}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <FieldLabel required>Disponibilidad para inspección / muestra</FieldLabel>
                      <input
                        className={inputCls}
                        value={form.inspection}
                        onChange={set('inspection')}
                        placeholder="Ej. Muestra física disponible y visita al predio con cita previa"
                      />
                    </div>
                  </div>
                </section>

                <section>
                  <h3 className="inline-flex items-center gap-2 text-sm font-bold text-stone-800">
                    <SearchCheck className="h-4 w-4 text-green-700" />
                    E. Garantías y condiciones de la subasta
                  </h3>
                  <div className="mt-4 space-y-4">
                    <div>
                      <FieldLabel required>Garantía de participación</FieldLabel>
                      <textarea
                        className={`${inputCls} min-h-[80px] resize-y`}
                        value={form.participationGuarantee}
                        onChange={set('participationGuarantee')}
                        placeholder="Ej. Puja habilitada con línea de crédito aprobada o depósito del 5% reembolsable a los no adjudicados…"
                      />
                    </div>
                    <div>
                      <FieldLabel required>Penalidad por incumplimiento</FieldLabel>
                      <textarea
                        className={`${inputCls} min-h-[80px] resize-y`}
                        value={form.penalty}
                        onChange={set('penalty')}
                        placeholder="Ej. Devolución del anticipo más el 10% del valor acordado…"
                      />
                    </div>
                  </div>
                </section>

                <section>
                  <h3 className="inline-flex items-center gap-2 text-sm font-bold text-stone-800">
                    <Award className="h-4 w-4 text-green-700" />
                    F. Certificaciones del lote
                  </h3>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {CERTS.map((c) => {
                      const on = form.certifications.includes(c);
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => toggleCert(c)}
                          className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                            on ? 'border-green-700 bg-green-700 text-white' : 'border-stone-200 text-stone-600'
                          }`}
                        >
                          {c}
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-4">
                    <FieldLabel>Adjuntar ficha técnica (PDF)</FieldLabel>
                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-stone-300 px-4 py-3 hover:border-green-400 hover:bg-green-50/40">
                      <Upload className="h-4 w-4 text-stone-400" />
                      <span className="text-xs text-stone-500">
                        {form.attachmentName || 'Sube un PDF con análisis de laboratorio, catación o certificados'}
                      </span>
                      <input type="file" accept="application/pdf" className="hidden" onChange={handleFile} />
                    </label>
                  </div>
                </section>

                <div className="flex items-start gap-2.5 rounded-2xl border border-stone-300 bg-stone-50 p-4">
                  <Info className="mt-0.5 h-5 w-5 flex-shrink-0 text-green-700" />
                  <div>
                    <div className="text-xs font-bold text-stone-800">Requisito de publicación</div>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      Solo empresas verificadas pueden publicar lotes y pujar. La información técnica, logística y de
                      garantías es obligatoria para dar transparencia a la negociación de grandes volúmenes.
                    </p>
                  </div>
                </div>
              </div>

              <aside className="border-t border-stone-100 bg-stone-50 p-5 sm:p-6 lg:border-l lg:border-t-0">
                <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-stone-400">Vista previa de la tarjeta</h3>
                <p className="mb-4 text-[11px] text-stone-500">Así se verá tu lote en Subastas.</p>
                <div className="pointer-events-none">
                  <AuctionLotCard lot={previewLot} company={company} now={now} onSelect={() => {}} />
                </div>
              </aside>
            </div>
          </div>
        )}

        {!done && (
          <div className="flex flex-shrink-0 flex-col items-stretch justify-between gap-3 border-t border-stone-100 bg-white px-5 py-4 sm:flex-row sm:items-center sm:px-8">
            <p className="inline-flex items-center gap-1.5 text-[11px] text-stone-400">
              <Gavel className="h-3.5 w-3.5" />
              Completa la ficha técnica, logística y garantías para habilitar la publicación.
            </p>
            <button
              type="button"
              disabled={!requiredOk}
              onClick={handlePublish}
              className={`rounded-xl px-6 py-3 text-sm font-bold transition-all ${
                requiredOk
                  ? 'bg-green-700 text-white shadow-lg shadow-green-900/20 hover:bg-green-600'
                  : 'cursor-not-allowed bg-stone-200 text-stone-400'
              }`}
            >
              Publicar Lote de Subasta
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
