import { useMemo, useState } from 'react';
import {
  X, Landmark, Ship, PackagePlus, AlertTriangle, Info, Upload, FileText, Check,
} from 'lucide-react';
import OpportunityCard from '../home/OpportunityCard';
import OpportunityTermsModal from './OpportunityTermsModal';
import { OPP_KINDS, PRODUCT_CATEGORIES } from '../../context/OpportunityContext';

const UNITS = ['Toneladas', 'Quintales', 'Contenedores FCL', 'Kg', 'Sacos', 'Unidades'];
const INCOTERMS = ['', 'FOB', 'CIF', 'EXW', 'DDP'];
const PAYMENTS = [
  'Carta de Crédito',
  'Transferencia contra documentos',
  'Pago a 30 días',
  'Escrow/Garantía',
];
const CERTS = ['Orgánico', 'GlobalG.A.P.', 'Rainforest Alliance', 'Fitosanitario al día', 'Ninguna en específico'];

const KIND_UI = {
  nacional: {
    icon: Landmark,
    selected: 'border-green-600 bg-green-50 ring-2 ring-green-200',
    badge: 'bg-green-100 text-green-800',
  },
  exportacion: {
    icon: Ship,
    selected: 'border-blue-600 bg-blue-50 ring-2 ring-blue-200',
    badge: 'bg-blue-100 text-blue-800',
  },
  importacion: {
    icon: PackagePlus,
    selected: 'border-amber-600 bg-amber-50 ring-2 ring-amber-200',
    badge: 'bg-amber-100 text-amber-800',
  },
};

const TERMS = {
  exportacion: {
    tone: 'border-amber-300 bg-amber-50',
    iconTone: 'text-amber-600',
    title: 'Requisito de Declaración de Exportación',
    body: 'Al publicar un lote de exportación, declaras bajo la responsabilidad de tu empresa que el producto cuenta con las certificaciones origen/fitosanitarias requeridas y que tienes la capacidad legal para emitir facturación y trámites de despacho aduanero.',
    checkbox: 'He leído y acepto los Términos y Condiciones de Exportación Comercial de CropFind, confirmando que la información de volúmenes e Incoterms ofertados es verídica y verificable.',
  },
  importacion: {
    tone: 'border-amber-300 bg-emerald-50',
    iconTone: 'text-amber-600',
    title: 'Requisito de Solicitud de Importación (RFQ)',
    body: 'Al publicar una solicitud de compra internacional, confirmas que tu empresa tiene la capacidad operativa y de pago (ej. Carta de Crédito / Transferencia) para recibir mercancía en el puerto/país de destino especificado y asumir las obligaciones tributarias/aduaneras de importación.',
    checkbox: 'He leído y acepto los Términos y Condiciones de Solicitudes de Importación de CropFind, comprometiéndome a revisar y responder a las propuestas de los proveedores en los plazos estipulados.',
  },
  nacional: {
    tone: 'border-stone-300 bg-stone-50',
    iconTone: 'text-green-700',
    title: 'Requisito de Compra Local',
    body: 'Garantizas que la solicitud responde a una intención real de compra comercial y que la empresa responderá a las cotizaciones recibidas.',
    checkbox: 'Acepto los Términos de Negociación Comercial Nacional.',
  },
};

const emptyForm = {
  kind: '',
  title: '',
  category: '',
  location: '',
  qty: '',
  unit: 'Toneladas',
  frequency: '',
  incoterm: '',
  payment: '',
  description: '',
  certifications: [],
  attachmentName: '',
  deadline: '',
  deliveryDate: '',
  accepted: false,
};

function FieldLabel({ children, required }) {
  return (
    <label className="block text-xs font-bold text-stone-600 mb-1.5">
      {children}
      {required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
  );
}

const inputCls = 'w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-green-500/30 focus:border-green-500';

export default function PublishOpportunityModal({ open, onClose, onPublish, companyName, verified }) {
  const [form, setForm] = useState(emptyForm);
  const [termsOpen, setTermsOpen] = useState(false);
  const [done, setDone] = useState(null);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value, ...(key === 'kind' ? { accepted: false } : {}) }));

  const toggleCert = (cert) => {
    setForm((f) => {
      if (cert === 'Ninguna en específico') {
        return { ...f, certifications: f.certifications.includes(cert) ? [] : [cert] };
      }
      const withoutNone = f.certifications.filter((c) => c !== 'Ninguna en específico');
      const next = withoutNone.includes(cert)
        ? withoutNone.filter((c) => c !== cert)
        : [...withoutNone, cert];
      return { ...f, certifications: next };
    });
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setForm((f) => ({ ...f, attachmentName: file.name }));
  };

  const isIntl = form.kind === 'exportacion' || form.kind === 'importacion';
  const kindMeta = OPP_KINDS[form.kind];
  const terms = TERMS[form.kind];

  const requiredOk = Boolean(
    form.kind
    && form.title.trim()
    && form.category
    && form.location.trim()
    && form.qty
    && Number(form.qty) > 0
    && form.unit
    && form.frequency
    && form.payment
    && form.description.trim()
    && form.certifications.length > 0
    && form.deadline
    && form.deliveryDate
    && form.accepted
  );

  const previewOpp = useMemo(() => {
    const kind = OPP_KINDS[form.kind] || OPP_KINDS.nacional;
    const cat = PRODUCT_CATEGORIES.find((c) => c.id === form.category);
    const freqLabel = form.frequency === 'recurrente' ? ' · Recurrente' : form.frequency === 'unica' ? ' · Lote puntual' : '';
    return {
      id: 'preview',
      type: kind.type,
      typeColor: kind.typeColor,
      scope: kind.scope,
      company: companyName || 'Tu empresa',
      companyVerified: !!verified,
      title: form.title.trim() || 'Título de la oportunidad',
      description: form.description.trim() || 'La descripción y ficha técnica aparecerán aquí.',
      quantity: form.qty ? `${form.qty} ${form.unit}${freqLabel}` : 'Cantidad por definir',
      location: form.location.trim() || 'País / ciudad de destino',
      postedDays: 0,
      category: cat?.label || '',
    };
  }, [form, companyName, verified]);

  const handlePublish = () => {
    if (!requiredOk) return;
    const result = onPublish(form);
    if (result?.ok) {
      setDone(result);
    }
  };

  const handleClose = () => {
    setForm(emptyForm);
    setDone(null);
    onClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[170] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm" onClick={handleClose}>
      <div
        className="bg-white w-full sm:rounded-3xl shadow-2xl max-w-6xl max-h-[96vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-gradient-to-r from-green-950 via-green-800 to-emerald-800 px-5 sm:px-8 py-6 text-white flex-shrink-0">
          <button
            onClick={handleClose}
            className="absolute top-3 right-3 p-2.5 rounded-xl bg-white/15 hover:bg-white/25"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
          <p className="text-[10px] font-bold uppercase tracking-widest text-green-200/80 mb-1">Oportunidades de negocio</p>
          <h2 className="text-xl sm:text-2xl font-bold pr-10" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            Publicar Oportunidad Comercial / Solicitud de Compra
          </h2>
          <p className="text-green-100/80 text-sm mt-2 max-w-2xl">
            Especifica lo que tu empresa necesita adquirir para recibir cotizaciones y propuestas de proveedores calificados.
          </p>
        </div>

        {done ? (
          <div className="p-8 text-center overflow-y-auto">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-green-100 text-green-700 flex items-center justify-center mb-4">
              <Check className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-stone-900 mb-2">Oportunidad publicada</h3>
            <p className="text-sm text-stone-500 max-w-md mx-auto mb-4">
              Ya está activa en el feed general y en Importaciones/Oportunidades.
              {done.notified?.length > 0
                ? ` Se notificó por correo y en bandeja interna a ${done.notified.length} empresa${done.notified.length === 1 ? '' : 's'} de esta categoría.`
                : ' No hay empresas coincidentes registradas en esa categoría todavía.'}
            </p>
            {done.notified?.length > 0 && (
              <p className="text-xs text-stone-400 mb-6">{done.notified.map((c) => c.name).join(' · ')}</p>
            )}
            <button onClick={handleClose} className="px-6 py-3 rounded-xl bg-green-700 text-white text-sm font-bold hover:bg-green-600">
              Ver en el tablón
            </button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-0">
              <div className="p-5 sm:p-8 space-y-8">
                <section>
                  <h3 className="text-sm font-bold text-stone-800 mb-3">Tipo de oportunidad</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {Object.values(OPP_KINDS).map((k) => {
                      const ui = KIND_UI[k.id];
                      const Icon = ui.icon;
                      const selected = form.kind === k.id;
                      return (
                        <button
                          key={k.id}
                          type="button"
                          onClick={() => setForm((f) => ({ ...f, kind: k.id, accepted: false }))}
                          className={`text-left rounded-2xl border p-4 transition-all ${
                            selected ? ui.selected : 'border-stone-200 hover:border-stone-300 bg-white'
                          }`}
                        >
                          <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full mb-2 ${ui.badge}`}>
                            <Icon className="w-3 h-3" />
                            {k.id === 'nacional' ? 'Nacional' : k.id === 'exportacion' ? 'Exportación' : 'Importación'}
                          </span>
                          <div className="text-sm font-bold text-stone-800 leading-snug">{k.label}</div>
                          <p className="text-[11px] text-stone-500 mt-1 leading-relaxed">{k.hint}</p>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {form.kind && terms && (
                  <div className={`rounded-2xl border p-4 ${terms.tone}`}>
                    <div className="flex items-start gap-2.5">
                      {form.kind === 'nacional'
                        ? <Info className={`w-5 h-5 flex-shrink-0 mt-0.5 ${terms.iconTone}`} />
                        : <AlertTriangle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${terms.iconTone}`} />}
                      <div>
                        <div className="text-xs font-bold text-stone-800">⚠️ {terms.title}</div>
                        <p className="text-xs text-stone-600 mt-1 leading-relaxed">{terms.body}</p>
                        <label className="mt-3 flex items-start gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={form.accepted}
                            onChange={(e) => setForm((f) => ({ ...f, accepted: e.target.checked }))}
                            className="mt-0.5 rounded border-stone-300 text-green-700 focus:ring-green-600"
                          />
                          <span className="text-xs text-stone-700 leading-relaxed">{terms.checkbox}</span>
                        </label>
                        <button
                          type="button"
                          onClick={() => setTermsOpen(true)}
                          className="mt-2 text-xs font-semibold text-green-700 hover:underline"
                        >
                          Ver Términos y Condiciones completos
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {form.kind && form.accepted && (
                  <>
                    <section>
                      <h3 className="text-sm font-bold text-stone-800 mb-4">A. Información básica del requerimiento</h3>
                      <div className="space-y-4">
                        <div>
                          <FieldLabel required>Título de la oportunidad</FieldLabel>
                          <input
                            className={inputCls}
                            value={form.title}
                            onChange={set('title')}
                            maxLength={120}
                            placeholder='Ej. "Requerimos 20 toneladas de Cacao Fino de Aroma"'
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <FieldLabel required>Categoría del producto</FieldLabel>
                            <select className={inputCls} value={form.category} onChange={set('category')}>
                              <option value="">Selecciona un sector</option>
                              {PRODUCT_CATEGORIES.map((c) => (
                                <option key={c.id} value={c.id}>{c.label}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <FieldLabel required>País / ciudad de destino</FieldLabel>
                            <input
                              className={inputCls}
                              value={form.location}
                              onChange={set('location')}
                              placeholder="Ej. Veracruz, México o Bucaramanga, Colombia"
                            />
                          </div>
                        </div>
                      </div>
                    </section>

                    <section>
                      <h3 className="text-sm font-bold text-stone-800 mb-4">B. Volumen y condiciones comerciales</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <FieldLabel required>Cantidad requerida</FieldLabel>
                          <input className={inputCls} type="number" min="0" step="any" value={form.qty} onChange={set('qty')} placeholder="20" />
                        </div>
                        <div>
                          <FieldLabel required>Unidad de medida</FieldLabel>
                          <select className={inputCls} value={form.unit} onChange={set('unit')}>
                            {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <FieldLabel required>Frecuencia de compra</FieldLabel>
                          <div className="flex flex-col sm:flex-row gap-2">
                            {[
                              { id: 'unica', label: 'Compra única (Lote puntual)' },
                              { id: 'recurrente', label: 'Recurrente (Mensual / Trimestral)' },
                            ].map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setForm((f) => ({ ...f, frequency: opt.id }))}
                                className={`flex-1 rounded-xl border px-3 py-2.5 text-xs font-semibold ${
                                  form.frequency === opt.id
                                    ? 'border-green-600 bg-green-50 text-green-800'
                                    : 'border-stone-200 text-stone-600'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                        {isIntl && (
                          <div>
                            <FieldLabel>Incoterm preferido</FieldLabel>
                            <select className={inputCls} value={form.incoterm} onChange={set('incoterm')}>
                              <option value="">Opcional</option>
                              {INCOTERMS.filter(Boolean).map((i) => <option key={i} value={i}>{i}</option>)}
                            </select>
                          </div>
                        )}
                        <div className={isIntl ? '' : 'sm:col-span-2'}>
                          <FieldLabel required>Forma de pago propuesta</FieldLabel>
                          <select className={inputCls} value={form.payment} onChange={set('payment')}>
                            <option value="">Selecciona</option>
                            {PAYMENTS.map((p) => <option key={p} value={p}>{p}</option>)}
                          </select>
                        </div>
                      </div>
                    </section>

                    <section>
                      <h3 className="text-sm font-bold text-stone-800 mb-4">C. Especificaciones técnicas y certificaciones</h3>
                      <div className="space-y-4">
                        <div>
                          <FieldLabel required>Descripción detallada / ficha técnica</FieldLabel>
                          <textarea
                            className={`${inputCls} min-h-[110px] resize-y`}
                            value={form.description}
                            onChange={set('description')}
                            placeholder="Porcentaje de humedad máximo, grado de fermentación, calibre, variedad específica…"
                          />
                        </div>
                        <div>
                          <FieldLabel required>Certificaciones obligatorias</FieldLabel>
                          <div className="flex flex-wrap gap-2">
                            {CERTS.map((c) => {
                              const on = form.certifications.includes(c);
                              return (
                                <button
                                  key={c}
                                  type="button"
                                  onClick={() => toggleCert(c)}
                                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${
                                    on ? 'bg-green-700 text-white border-green-700' : 'border-stone-200 text-stone-600'
                                  }`}
                                >
                                  {c}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                        <div>
                          <FieldLabel>Adjuntar archivos</FieldLabel>
                          <label className="flex items-center gap-3 rounded-xl border border-dashed border-stone-300 px-4 py-3 cursor-pointer hover:border-green-400 hover:bg-green-50/40">
                            <Upload className="w-4 h-4 text-stone-400" />
                            <span className="text-xs text-stone-500">
                              {form.attachmentName || 'Sube un PDF con la ficha técnica o especificaciones de la licitación'}
                            </span>
                            <input type="file" accept="application/pdf" className="hidden" onChange={handleFile} />
                          </label>
                        </div>
                      </div>
                    </section>

                    <section>
                      <h3 className="text-sm font-bold text-stone-800 mb-4">D. Plazos de recepción de cotizaciones</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <FieldLabel required>Fecha límite de recepción</FieldLabel>
                          <input className={inputCls} type="date" value={form.deadline} onChange={set('deadline')} />
                        </div>
                        <div>
                          <FieldLabel required>Fecha estimada de entrega requerida</FieldLabel>
                          <input className={inputCls} type="date" value={form.deliveryDate} onChange={set('deliveryDate')} />
                        </div>
                      </div>
                    </section>
                  </>
                )}
              </div>

              <aside className="bg-stone-50 border-t lg:border-t-0 lg:border-l border-stone-100 p-5 sm:p-6">
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-3">Vista previa de la tarjeta</h3>
                <p className="text-[11px] text-stone-500 mb-4">Así se verá en Inicio y en Oportunidades.</p>
                <div className="pointer-events-none">
                  <OpportunityCard opp={previewOpp} onSelect={() => {}} />
                </div>
                {form.attachmentName && (
                  <p className="mt-3 flex items-center gap-1.5 text-[11px] text-stone-500">
                    <FileText className="w-3.5 h-3.5" />
                    {form.attachmentName}
                  </p>
                )}
              </aside>
            </div>
          </div>
        )}

        {!done && (
          <div className="flex-shrink-0 border-t border-stone-100 px-5 sm:px-8 py-4 bg-white flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <p className="text-[11px] text-stone-400">
              El botón se habilita al completar la ficha técnica y aceptar los términos.
            </p>
            <button
              type="button"
              disabled={!requiredOk}
              onClick={handlePublish}
              className={`px-6 py-3 rounded-xl text-sm font-bold transition-all ${
                requiredOk
                  ? 'bg-green-700 text-white hover:bg-green-600 shadow-lg shadow-green-900/20'
                  : 'bg-stone-200 text-stone-400 cursor-not-allowed'
              }`}
            >
              Publicar Oportunidad
            </button>
          </div>
        )}
      </div>

      <OpportunityTermsModal open={termsOpen} onClose={() => setTermsOpen(false)} />
    </div>
  );
}
