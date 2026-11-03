import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './AuthContext';

const FollowContext = createContext();

const SEED_NOTIFICATIONS = [
  {
    id: 1,
    icon: '🎉',
    title: '¡Bienvenido a CropFind!',
    message: 'Completa tus datos y abre tu local digital para empezar a recibir pedidos.',
    time: 'Hace 1 día',
    read: true,
  },
  {
    id: 2,
    icon: '📦',
    title: 'Nuevos productos en el Marketplace',
    message: 'AgroVerde SAS publicó 3 productos nuevos de la cosecha de cacao.',
    time: 'Hace 3 horas',
    read: false,
  },
  {
    id: 3,
    icon: '🤝',
    title: 'Nueva oportunidad comercial',
    message: 'FrutiAndes Ltda. busca proveedor de cacao con certificación internacional.',
    time: 'Hace 5 horas',
    read: false,
  },
];

function loadFollowedSlugs(key) {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed)
      ? parsed.filter((s) => typeof s === 'string').slice(0, 500)
      : [];
  } catch {
    return [];
  }
}

export function FollowProvider({ children }) {
  const { user } = useAuth();
  const sessionId = user?.id ?? null;
  // Los follows son POR USUARIO: cada cuenta tiene su propia lista en
  // localStorage y, sin sesión activa, la lista es vacía (antes vivían en una
  // clave global compartida entre todas las cuentas e incluso invitados).
  const followsKey = user ? `cropfind_followed_${user.id}` : null;

  const [followedSlugs, setFollowedSlugs] = useState(() =>
    followsKey ? loadFollowedSlugs(followsKey) : []
  );

  // Cambio de sesión (login, logout o cambio de cuenta): se recarga la lista
  // del usuario activo. En el primer login se migra la lista global antigua
  // ("cropfind_followed") a la clave propia del usuario y se elimina.
  useEffect(() => {
    if (!followsKey) {
      setFollowedSlugs([]);
      return;
    }
    if (!localStorage.getItem(followsKey)) {
      const migrated = loadFollowedSlugs('cropfind_followed');
      if (migrated.length > 0) {
        try {
          localStorage.setItem(followsKey, JSON.stringify(migrated));
          localStorage.removeItem('cropfind_followed');
        } catch { /* quota */ }
        setFollowedSlugs(migrated);
        return;
      }
    }
    setFollowedSlugs(loadFollowedSlugs(followsKey));
  }, [followsKey]);

  useEffect(() => {
    if (!followsKey) return;
    try {
      localStorage.setItem(followsKey, JSON.stringify(followedSlugs));
    } catch { /* quota */ }
  }, [followedSlugs, followsKey]);

  // El feed de notificaciones pertenece a la sesión activa: se siembra al
  // entrar y se vacía al salir, para que un invitado (o la siguiente cuenta)
  // nunca herede el feed del usuario anterior.
  const [notifications, setNotifications] = useState(() =>
    sessionId != null ? SEED_NOTIFICATIONS : []
  );

  useEffect(() => {
    setNotifications(sessionId != null ? SEED_NOTIFICATIONS : []);
  }, [sessionId]);

  const toggleFollow = useCallback((companyName, slug) => {
    if (!followsKey) return; // Requiere sesión activa (la UI ya lo pide).

    const isUnfollowing = followedSlugs.includes(slug);

    setNotifications(prevNotifs => [{
      id: Date.now() + Math.random(), // Evitar IDs duplicados en renders rápidos
      icon: isUnfollowing ? '💔' : '❤️',
      title: isUnfollowing ? 'Dejaste de seguir' : 'Nueva empresa seguida',
      message: isUnfollowing
        ? `Ya no sigues a ${companyName}. Te avisaremos si algo cambia.`
        : `Ahora sigues a ${companyName}. Verás sus novedades aquí.`,
      time: 'Justo ahora',
      read: false,
    }, ...prevNotifs]);

    setFollowedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }, [followedSlugs, followsKey]);

  const markAllRead = useCallback(() => setNotifications(n => n.map(x => ({ ...x, read: true }))), []);

  const addNotification = useCallback((notif) => {
    setNotifications((prev) => [{
      id: Date.now() + Math.random(),
      icon: notif.icon || '🔔',
      title: notif.title || 'Notificación',
      message: notif.message || '',
      time: notif.time || 'Justo ahora',
      read: false,
    }, ...prev]);
  }, []);

  const unreadCount = useMemo(
    () => notifications.reduce((acc, n) => (n.read ? acc : acc + 1), 0),
    [notifications],
  );

  const isFollowing = useCallback((slug) => followedSlugs.includes(slug), [followedSlugs]);

  const value = useMemo(
    () => ({ followedSlugs, toggleFollow, isFollowing, notifications, markAllRead, addNotification, unreadCount }),
    [followedSlugs, toggleFollow, isFollowing, notifications, markAllRead, addNotification, unreadCount],
  );

  return <FollowContext.Provider value={value}>{children}</FollowContext.Provider>;
}

export function useFollow() {
  return useContext(FollowContext);
}
