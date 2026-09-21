import { X, Shield, FileCheck, Ban } from 'lucide-react';

export default function OpportunityTermsModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[180] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-stone-100 px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-stone-900" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            Términos y Condiciones
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          <p className="text-xs text-stone-500">
            Al publicar una oportunidad comercial en CropFind aceptas estos tres puntos clave.
          </p>

          <div className="rounded-2xl border border-stone-200 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-4 h-4 text-green-700" />
              <h3 className="text-sm font-bold text-stone-800">Deslinde de responsabilidad directa</h3>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              CropFind actúa como plataforma digital que conecta a las partes y no se hace responsable
              por incumplimientos de entrega o pagos directos entre las empresas, salvo que se use el
              servicio de Escrow/Garantía de la plataforma.
            </p>
          </div>

          <div className="rounded-2xl border border-stone-200 p-4">
            <div className="flex items-center gap-2 mb-2">
              <FileCheck className="w-4 h-4 text-blue-700" />
              <h3 className="text-sm font-bold text-stone-800">Veracidad de la ficha técnica</h3>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              La empresa publicadora es responsable legal por la veracidad de los datos de humedad,
              certificaciones, volúmenes, calidad e Incoterms indicados en la oportunidad.
            </p>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
            <div className="flex items-center gap-2 mb-2">
              <Ban className="w-4 h-4 text-amber-700" />
              <h3 className="text-sm font-bold text-stone-800">Penalización por spam o falsedad</h3>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              El mal uso de la publicación de oportunidades sin intención real de negocio o con datos
              falsos conllevará la suspensión inmediata de la cuenta y la pérdida de la insignia de Verificación.
            </p>
          </div>
        </div>

        <div className="px-6 pb-6">
          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-green-700 text-white text-sm font-bold hover:bg-green-600"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
