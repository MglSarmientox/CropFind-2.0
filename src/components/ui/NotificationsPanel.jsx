import { createPortal } from 'react-dom';
import { Bell, CheckCheck, X } from 'lucide-react';

export default function NotificationsPanel({ open, notifications, onClose, onMarkAllRead }) {
  if (!open) return null;

  const unread = notifications.filter((n) => !n.read).length;

  return createPortal(
    <>
      {/* Backdrop: cierra al tocar cualquier pantalla */}
      <div className="fixed inset-0 z-[45] bg-black/10 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />

      <div
        className="fixed z-[46] inset-x-3 bottom-0 sm:mx-auto sm:max-w-md flex flex-col max-h-[80vh] bg-white rounded-t-3xl shadow-2xl border border-stone-100 overflow-hidden animate-fade-in-up
                   lg:inset-x-auto lg:right-4 lg:top-[76px] lg:bottom-auto lg:w-96 lg:max-h-[70vh] lg:rounded-2xl lg:animate-scale-in lg:origin-top-right"
        role="dialog"
        aria-label="Notificaciones"
      >
        {/* Encabezado */}
        <div className="relative px-5 py-4 bg-gradient-to-r from-green-950 via-green-800 to-green-700 text-white flex items-center gap-3 flex-shrink-0">
          <div className="absolute inset-0 opacity-30 bg-[radial-gradient(ellipse_at_top_right,rgba(155,163,152,0.4)_0%,transparent_60%)]" />
          <div className="relative w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center flex-shrink-0">
            <Bell className="w-5 h-5" />
            {unread > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-amber-400 rounded-full flex items-center justify-center text-[9px] font-bold text-amber-900 border border-green-950">
                {unread}
              </span>
            )}
          </div>
          <div className="relative min-w-0 flex-1">
            <h3 className="font-bold text-sm" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>Notificaciones</h3>
            <p className="text-green-200/70 text-[10px]">Últimas novedades del ecosistema</p>
          </div>
          {unread > 0 && (
            <button
              onClick={onMarkAllRead}
              className="relative flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 border border-white/20 text-[10px] font-semibold hover:bg-white/20 transition-colors"
              aria-label="Marcar todas como leídas"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Leídas
            </button>
          )}
          <button
            onClick={onClose}
            className="relative p-1.5 rounded-lg hover:bg-white/10 transition-colors"
            aria-label="Cerrar notificaciones"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Lista */}
        <div className="flex-1 overflow-y-auto">
          {notifications.length > 0 ? (
            <div className="flex flex-col">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`flex items-start gap-3 px-4 py-3 border-b border-stone-50 transition-colors ${
                    notif.read ? 'opacity-60' : 'bg-green-50/40'
                  }`}
                >
                  <span className="w-10 h-10 rounded-xl bg-white border border-stone-100 shadow-sm flex items-center justify-center text-lg flex-shrink-0">
                    {notif.icon || '🔔'}
                  </span>
                  <div className="min-w-0 flex-1 pt-0.5">
                    <p className="flex items-center gap-2 text-sm font-semibold text-stone-800 leading-snug">
                      <span className="truncate">{notif.title}</span>
                      {!notif.read && <span className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />}
                    </p>
                    <p className="text-xs text-stone-500 leading-snug mt-0.5">{notif.message}</p>
                    <span className="text-[10px] text-stone-400 mt-1 inline-block">{notif.time}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <span className="w-16 h-16 rounded-2xl bg-stone-100 flex items-center justify-center text-3xl mb-3">🔕</span>
              <p className="text-sm font-semibold text-stone-700">No tienes notificaciones</p>
              <p className="text-xs text-stone-400 mt-1">Sigue empresas para no perderte sus novedades.</p>
            </div>
          )}
        </div>

        {/* Pie */}
        <div className="px-5 py-2.5 border-t border-stone-100 bg-stone-50/70 text-center text-[10px] text-stone-400 flex-shrink-0">
          CropFind te mantiene al día con la agroindustria colombiana 🌱
        </div>
      </div>
    </>,
    document.body
  );
}