import { createContext, useContext, useState, useEffect } from 'react';

const FollowContext = createContext();

export function FollowProvider({ children }) {
  const [followedSlugs, setFollowedSlugs] = useState(() => {
    try {
      const saved = localStorage.getItem('agrosync_followed');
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
    localStorage.setItem('agrosync_followed', JSON.stringify(followedSlugs));
  }, [followedSlugs]);

  const [notifications, setNotifications] = useState([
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
  ]);

  const toggleFollow = (companyName, slug) => {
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
  };

  const markAllRead = () => setNotifications(n => n.map(x => ({ ...x, read: true })));

  const addNotification = (notif) => {
    setNotifications((prev) => [{
      id: Date.now() + Math.random(),
      icon: notif.icon || '🔔',
      title: notif.title || 'Notificación',
      message: notif.message || '',
      time: notif.time || 'Justo ahora',
      read: false,
    }, ...prev]);
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const isFollowing = (slug) => followedSlugs.includes(slug);

  return (
    <FollowContext.Provider value={{ followedSlugs, toggleFollow, isFollowing, notifications, markAllRead, addNotification, unreadCount }}>
      {children}
    </FollowContext.Provider>
  );
}

export function useFollow() {
  return useContext(FollowContext);
}
