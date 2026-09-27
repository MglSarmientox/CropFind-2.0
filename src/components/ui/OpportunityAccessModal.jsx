import { createPortal } from 'react-dom';
import { X, Lock, ShieldCheck, Clock, UserPlus, LogIn } from 'lucide-react';

// Modal de acceso al tablón de oportunidades:
// - 'login'   → el visitante no ha iniciado sesión.
// - 'pending' → la empresa está en proceso de verificación por CropFind.
// Se renderiza en un portal sobre el body para que quede SIEMPRE por encima
// de cualquier otro modal (detalle, auth) y cierre correctamente.
export default function OpportunityAccessModal({ reason, onClose, onLogin, onRegister }) {
  if (!reason) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-scale-in relative"
        onClick={(e) => e.stopPropagation()}
      >
        {reason === 'login' ? (
          <>
            <div className="relative bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 px-6 py-8 text-center">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(120,133,122,0.2)_0%,transparent_70%)]" />
              <div className="relative">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center mb-4">
                  <Lock className="w-7 h-7 text-green-300" />
                </div>
                <h3 className="text-white text-lg font-bold" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  ¡Un momento!
                </h3>
                <p className="text-green-200/80 text-sm mt-1">Aún no has iniciado sesión en CropFind</p>
              </div>
            </div>
            <div className="p-6">
              <p className="text-stone-600 text-sm leading-relaxed mb-6">
                Para <b>ver todas las oportunidades</b> de negocio nacionales, internacionales e importaciones,
                debes <b>registrarte o iniciar sesión</b> con una cuenta empresarial. Luego nuestro equipo validará
                tu empresa antes de habilitarte el acceso.
              </p>
              <div className="flex flex-col gap-2.5">
                <button
                  onClick={onLogin}
                  className="flex items-center justify-center gap-2 py-3 rounded-xl bg-green-700 hover:bg-green-600 text-white font-bold text-sm transition-all active:scale-95 shadow-lg shadow-green-900/20"
                >
                  <LogIn className="w-4 h-4" />
                  Iniciar sesión
                </button>
                <button
                  onClick={onRegister}
                  className="flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-green-600 text-green-700 font-bold text-sm hover:bg-green-50 transition-all active:scale-95"
                >
                  <UserPlus className="w-4 h-4" />
                  Registrarme
                </button>
                <button
                  onClick={onClose}
                  className="text-xs text-stone-400 hover:text-stone-600 font-medium py-1 mt-1 transition-colors"
                >
                  Seguir explorando sin cuenta
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="relative bg-gradient-to-br from-amber-500 via-amber-400 to-yellow-400 px-6 py-8 text-center">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,rgba(255,255,255,0.25)_0%,transparent_70%)]" />
              <div className="relative">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-white/70 flex items-center justify-center mb-4">
                  <Clock className="w-7 h-7 text-amber-700" />
                </div>
                <h3 className="text-amber-950 text-lg font-bold" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  Tu empresa está en validación
                </h3>
                <p className="text-amber-900/80 text-sm mt-1">El equipo de CropFind la está revisando</p>
              </div>
            </div>
            <div className="p-6">
              <p className="text-stone-600 text-sm leading-relaxed mb-6">
                El tablón de oportunidades <b>solo está disponible para empresas verificadas y autorizadas por CropFind</b>.
                En cuanto validemos tus datos, podrás ver todas las oportunidades de negocio nacionales, internacionales e importaciones.
              </p>
              <div className="flex items-center gap-2 justify-center bg-green-50 border border-green-100 rounded-xl px-4 py-3 mb-5">
                <ShieldCheck className="w-5 h-5 text-green-600 flex-shrink-0" />
                <p className="text-green-700 text-xs font-medium">
                  Mientras tanto puedes seguir explorando el Marketplace y las empresas.
                </p>
              </div>
              <button
                onClick={onClose}
                className="w-full py-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-sm transition-all active:scale-95"
              >
                Entendido
              </button>
            </div>
          </>
        )}
        <button
          onClick={onClose}
          className="absolute top-2 right-2 p-3 rounded-xl bg-black/10 text-white/90 hover:bg-black/20 hover:scale-105 active:scale-95 transition-all duration-150 shadow-lg"
          aria-label="Cerrar"
          style={{ zIndex: 10 }}
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>,
    document.body
  );
}