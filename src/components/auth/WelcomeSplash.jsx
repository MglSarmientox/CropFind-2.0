import { useState } from 'react';
import { Leaf, Sparkles, Lightbulb, ArrowRight, X, Info } from 'lucide-react';
import { randomAgroTip, timeGreeting } from '../../data/agroTips';

export default function WelcomeSplash({ user, isNew = false, onContinue }) {
  const [tip] = useState(() => randomAgroTip());
  const greeting = timeGreeting();
  const isTip = tip.kind === 'tip';

  return (
    <div className="fixed inset-0 z-[500] text-left bg-gradient-to-br from-green-950 via-green-900 to-emerald-900 animate-fade-in overflow-y-auto" style={{ animationDuration: '0.6s' }}>
      <button
        onClick={onContinue}
        className="absolute top-4 right-4 z-20 p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
        aria-label="Cerrar aviso de bienvenida"
      >
        <X className="w-5 h-5" />
      </button>
      <div className="absolute -top-20 -left-20 w-96 h-96 rounded-full bg-green-500/15 blur-3xl animate-blob" />
      <div className="absolute -bottom-24 -right-16 w-96 h-96 rounded-full bg-amber-400/10 blur-3xl animate-blob" style={{ animationDelay: '-6s' }} />

      <div className="relative z-10 w-full min-h-full flex flex-col items-center justify-center text-center px-6 py-10">
        <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center shadow-2xl shadow-black/30 mb-5 animate-float">
          <Leaf className="w-8 h-8 text-white" strokeWidth={2.5} />
        </div>

        <div className="flex items-center gap-2 text-amber-300 text-xs font-semibold uppercase tracking-[0.2em] mb-3">
          <Sparkles className="w-4 h-4" />
          {isNew ? 'Tu local ha nacido' : 'Hola de nuevo'}
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
          {greeting}
        </h1>
        <p className="text-green-300 font-semibold text-2xl sm:text-3xl pb-1 border-b-2 border-green-500/40 mb-4 px-4">
          {user?.empresa}
        </p>

        <div className="max-w-md mx-auto mb-6 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md px-5 py-4 text-left flex items-start gap-3">
          {isTip ? (
            <Lightbulb className="w-5 h-5 text-amber-300 flex-shrink-0 mt-0.5" />
          ) : (
            <Info className="w-5 h-5 text-sky-300 flex-shrink-0 mt-0.5" />
          )}
          <div>
            <div className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${isTip ? 'text-amber-300' : 'text-sky-300'}`}>
              {isTip ? 'Tip del agro' : '¿Sabías que...?'}
            </div>
            <p className="text-green-50 text-xs sm:text-sm leading-relaxed">{tip.text}</p>
          </div>
        </div>

        <p className="text-green-200/60 text-sm max-w-sm mb-8">
          {isNew
            ? 'Completa los pasos de tu local para salir a la vitrina del campo colombiano.'
            : 'Qué bueno verte de nuevo en AgroSync. Revisa tu local, tus mensajes y las novedades del marketplace.'}
        </p>

        <button
          onClick={onContinue}
          className="flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md text-green-100 text-sm font-semibold hover:bg-white/15 transition-colors animate-float"
          style={{ animationDelay: '-1.5s' }}
        >
          {isNew ? 'Ir a Mi Local' : 'Continuar a la plataforma'}
          <ArrowRight className="w-4 h-4 text-green-300" />
        </button>
      </div>
    </div>
  );
}