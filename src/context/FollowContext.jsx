import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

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

export function FollowProvider({ children }) {
  const [followedSlugs, setFollowedSlugs] = useState(() => {
    try {
      const saved = localStorage.getItem('cropfind_followed');
      if (!saved) return [];
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed)
        ? parsed.filter((s) => typeof s === 'string').slice(0, 500)
        : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('cropfind_followed', JSON.stringify(followedSlugs));
    } catch { /* quota */ }
  }, [followedSlugs]);

  const [notifications, setNotifications] = useState(SEED_NOTIFICATIONS);

  const toggleFollow = useCallback((companyName, slug) => {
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
  }, [followedSlugs]);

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
