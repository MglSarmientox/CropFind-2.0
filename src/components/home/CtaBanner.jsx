import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  LogIn,
  PackagePlus,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

// CTA de cierre del home. Es el último empujón de conversión y cambia según la
// sesión: a un visitante lo lleva a crear cuenta y a un usuario con sesión lo
// manda a publicar o administrar su tienda. Todo son acciones reales.
const GUEST_BENEFITS = [
  { icon: Sparkles, text: 'Registro gratis en menos de 2 minutos' },
  { icon: ShieldCheck, text: 'Compra y vende solo con empresas verificadas' },
  { icon: Truck, text: 'Logística y transporte integrados al acuerdo' },
];

const USER_BENEFITS = [
  { icon: PackagePlus, text: 'Publica un lote y recibe cotizaciones el mismo día' },
  { icon: ShieldCheck, text: 'Tu sello de verificación genera más confianza' },
  { icon: Truck, text: 'Coordina el despacho con transportadores certificados' },
];

export default function CtaBanner() {
  const navigate = useNavigate();
  const { user, openAuth } = useAuth();
  const isLogged = Boolean(user);
  const benefits = isLogged ? USER_BENEFITS : GUEST_BENEFITS;

  return (
    <section
      id="cta"
      aria-labelledby="cta-title"
      className="relative overflow-hidden bg-gradient-to-br from-green-950 via-emerald-950 to-green-900 py-16 sm:py-20"
    >
      {/* Textura + luces de ambiente */}
      <div className="absolute inset-0 bg-[radial-gradient(#86ce96_0.7px,transparent_0.7px)] [background-size:26px_26px] opacity-[0.08]" />
      <div className="pointer-events-none absolute -left-20 top-0 h-80 w-80 rounded-full bg-lime-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -right-12 bottom-0 h-80 w-80 rounded-full bg-amber-300/15 blur-3xl" />

      <div className="relative mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
          {/* Mensaje */}
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-lime-300/30 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-lime-200 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5" />
              {isLogged ? 'Sesión activa' : 'Empieza gratis'}
            </span>

            <h2
              id="cta-title"
              className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-[-0.02em] text-white sm:text-4xl lg:text-5xl"
            >
              {isLogged
                ? 'Tu próximo acuerdo empieza hoy'
                : 'Todo el agro colombiano, en una sola plataforma'}
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone-300 sm:text-base">
              {isLogged
                ? `Publica un lote desde ${user.empresa || 'tu tienda'}, responde cotizaciones y cierra negocios con compradores de todo el país sin intermediarios.`
                : 'Crea tu cuenta, publica tu catálogo y negocia directo con productores y compradores verificados. Del campo al mercado, sin intermediarios.'}
            </p>

            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              {benefits.map(({ icon: Icon, text }) => (
                <div
                  key={text}
                  className="flex items-start gap-2.5 rounded-2xl border border-white/10 bg-white/[0.05] p-3.5 backdrop-blur-md"
                >
                  <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-lime-300" />
                  <span className="text-xs leading-snug text-stone-200">{text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Tarjeta de acción */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="rounded-3xl border border-white/15 bg-white/[0.07] p-6 shadow-2xl shadow-black/30 backdrop-blur-xl sm:p-8"
            >
              <h3 className="font-display text-xl font-bold text-white">
                {isLogged ? '¿Qué quieres hacer ahora?' : 'Crea tu cuenta gratis'}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-300">
                {isLogged
                  ? 'Continúa donde lo dejaste o pon tu catálogo a trabajar.'
                  : 'Únete a las empresas que ya están negociando dentro de CropFind.'}
              </p>

              <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-5">
                {benefits.map(({ text }) => (
                  <li key={text} className="flex items-start gap-2.5 text-xs text-stone-200">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-lime-300" />
                    <span className="leading-snug">{text}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 space-y-2.5">
                {isLogged ? (
                  <>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => navigate('/mi-local/tienda')}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-lime-400 px-6 py-3.5 text-sm font-bold text-green-950 shadow-lg shadow-lime-400/25 transition-colors hover:bg-lime-300"
                    >
                      <PackagePlus className="h-4 w-4" />
                      Publicar un lote
                    </motion.button>
                    <button
                      onClick={() => navigate('/mi-local')}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
                    >
                      <Store className="h-4 w-4" />
                      Administrar mi tienda
                    </button>
                  </>
                ) : (
                  <>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => openAuth('register')}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-lime-400 px-6 py-3.5 text-sm font-bold text-green-950 shadow-lg shadow-lime-400/25 transition-colors hover:bg-lime-300"
                    >
                      Crear cuenta gratis
                      <ArrowRight className="h-4 w-4" />
                    </motion.button>
                    <button
                      onClick={() => navigate('/empresas')}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10"
                    >
                      Explorar el mercado primero
                    </button>
                  </>
                )}
              </div>

              {!isLogged && (
                <button
                  onClick={() => openAuth('login')}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-stone-300 transition-colors hover:text-white"
                >
                  <LogIn className="h-3.5 w-3.5" />
                  ¿Ya tienes cuenta? Inicia sesión
                </button>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}