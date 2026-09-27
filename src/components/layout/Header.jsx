import { useState, useEffect } from 'react';
import {
  Menu, X, Bell, Search,
  LogIn, Store, Home, Package, Heart, TrendingUp, Newspaper,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useFollow } from '../../context/FollowContext';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { Cart } from 'reicon-react';
import NotificationsPanel from '../ui/NotificationsPanel';
import CartDrawer from '../cart/CartDrawer';
import GlobalSearch from '../search/GlobalSearch';

const navLinks = [
  { to: '/', label: 'Inicio', icon: Home },
  { to: '/empresas', label: 'Mercado', icon: Package },
  { to: '/noticias', label: 'Noticias', icon: Newspaper },
  { to: '/oportunidades', label: 'Oportunidades', icon: TrendingUp },
  { to: '/siguiendo', label: 'Siguiendo', icon: Heart },
  { to: '/mi-local', label: 'Mi Local', icon: Store },
];

export default function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const { notifications, unreadCount: notifUnread, markAllRead } = useFollow();
  const { user, openAuth, logout } = useAuth();
  const { count: cartCount } = useCart();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
    setSearchOpen(false);
    setNotifOpen(false);
    setCartOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!notifOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [notifOpen]);

  const handleNotifClick = () => {
    setNotifOpen((prev) => {
      const next = !prev;
      if (next && notifUnread > 0) markAllRead();
      return next;
    });
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setSearchQuery('');
  };

  const isActive = (to) =>
    to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

  const isEmpresa = user?.tipo === 'empresa';

  const visibleLinks = navLinks.filter((l) => {
    if (l.to === '/siguiendo' || l.to === '/mi-local') return !!user;
    if (l.to === '/oportunidades') return isEmpresa;
    return true;
  });

  return (
    <>
      {/* ── HEADER ── */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-green-950/95 backdrop-blur-xl shadow-2xl shadow-black/20 border-b border-green-800/30'
            : 'bg-green-950'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-18">

            {/* LOGO */}
            <Link to="/" onClick={() => window.scrollTo(0, 0)} className="flex items-center gap-2.5 group flex-shrink-0">
              <img
                src="/CropFind%20Logo.png"
                alt="CropFind"
                className="w-9 h-9 rounded-xl object-cover shadow-lg group-hover:scale-105 transition-transform"
              />
              <div className="flex flex-col leading-none pt-0.5">
                <span className="text-white font-bold text-xl tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  Crop<span className="text-green-400">Find</span>
                </span>
                <span className="text-green-500 text-[9px] font-medium tracking-[0.18em] uppercase mt-1">
                  Ecosistema B2B del agro
                </span>
              </div>
            </Link>

            {/* NAV LINKS — Desktop */}
            <nav className="hidden lg:flex items-center gap-1">
              {visibleLinks.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  className={`px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                    isActive(to)
                      ? 'text-green-300 bg-green-900/60'
                      : 'text-green-100/70 hover:text-green-200 hover:bg-green-900/40'
                  }`}
                >
                  {label}
                </Link>
              ))}
            </nav>

            {/* RIGHT ACTIONS — Desktop */}
            <div className="hidden lg:flex items-center gap-3">
              {/* Search icon */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 rounded-lg text-green-300/70 hover:text-green-300 hover:bg-green-900/50 transition-all"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Carrito */}
              <button
                onClick={() => setCartOpen(true)}
                className="relative p-2 rounded-lg text-green-300/70 hover:text-green-300 hover:bg-green-900/50 transition-all"
                aria-label="Abrir carrito"
              >
                <Cart size={20} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-400 text-green-950 text-[10px] font-bold flex items-center justify-center shadow">
                    {cartCount}
                  </span>
                )}
              </button>

              {/* Notifications (solo usuarios registrados) */}
              {user && (
                <div className="relative">
                  <button
                    onClick={handleNotifClick}
                    className="relative p-2 rounded-lg text-green-300/70 hover:text-green-300 hover:bg-green-900/50 transition-all"
                  >
                    <Bell className="w-5 h-5" />
                    {notifUnread > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-400 rounded-full pulse-green" />
                    )}
                  </button>
                </div>
              )}

              {user && <div className="w-px h-6 bg-green-800" />}

              {/* Auth CTA */}
              {user ? (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2 pl-1 pr-3 py-1.5 rounded-xl bg-green-900/60 border border-green-800/60">
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-xs font-bold">
                      {user.empresa[0]?.toUpperCase()}
                    </div>
                    <span className="text-green-100 text-xs font-semibold max-w-[120px] truncate">{user.empresa}</span>
                  </div>
                  <button
                    onClick={logout}
                    className="px-3 py-2 rounded-xl border border-green-800 text-green-300/80 text-xs font-semibold hover:bg-green-900/60 hover:text-green-200 transition-all"
                    title="Cerrar sesión"
                  >
                    Salir
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => openAuth('login')}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-600 hover:bg-green-500 text-white text-sm font-semibold transition-all duration-200 shadow-lg shadow-green-900/40 hover:shadow-green-600/30 hover:scale-105 active:scale-95"
                >
                  <LogIn className="w-4 h-4" />
                  Iniciar Sesión
                </button>
              )}
            </div>

            {/* MOBILE ACTIONS */}
            <div className="flex lg:hidden items-center gap-2">
              <button
                onClick={() => setCartOpen(true)}
                className="relative p-2 rounded-lg text-green-300/70 hover:text-green-300 transition-all"
                aria-label="Abrir carrito"
              >
                <Cart size={22} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-400 text-green-950 text-[10px] font-bold flex items-center justify-center shadow">
                    {cartCount}
                  </span>
                )}
              </button>
              {user && (
                <div className="relative">
                  <button
                    onClick={handleNotifClick}
                    className="relative p-2 rounded-lg text-green-300/70 hover:text-green-300 transition-all"
                    aria-label="Notificaciones"
                  >
                    <Bell className="w-5 h-5" />
                    {notifUnread > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-400 rounded-full pulse-green" />
                    )}
                  </button>
                </div>
              )}
              <button
                onClick={() => setDrawerOpen(true)}
                className="p-2 rounded-lg text-green-200 hover:bg-green-900/50 transition-all"
                aria-label="Abrir menú"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* SEARCH BAR — Desktop */}
          {searchOpen && (
            <div className="relative pb-3 animate-fade-in">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-green-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar productos, empresas, oportunidades..."
                  className="w-full pl-12 pr-4 py-3 rounded-xl bg-green-900/60 border border-green-700/50 text-green-100 placeholder-green-500 text-sm focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500/30 transition-all"
                  autoFocus
                />
              </div>
              {searchQuery.trim() && (
                <div className="absolute top-full left-0 w-full sm:max-w-2xl z-40 mt-1">
                  <GlobalSearch
                    query={searchQuery}
                    onNavigate={closeSearch}
                    maxItems={4}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* ── MOBILE DRAWER BACKDROP ── */}
      <div
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          drawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setDrawerOpen(false)}
      />

      {/* ── MOBILE DRAWER ── */}
      <div
        className={`fixed top-0 right-0 h-full w-72 z-50 bg-green-950 shadow-2xl transition-transform duration-300 ease-in-out lg:hidden flex flex-col ${
          drawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-green-800/50">
          <div className="flex items-center gap-2.5">
            <img
              src="/CropFind%20Logo.png"
              alt="CropFind"
              className="w-8 h-8 rounded-xl object-cover"
            />
            <span className="text-white font-bold text-lg" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Crop<span className="text-green-400">Find</span>
            </span>
          </div>
          <button
            onClick={() => setDrawerOpen(false)}
            className="p-2 rounded-lg text-green-400 hover:bg-green-900/50 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="px-4 py-4 border-b border-green-800/30">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar en CropFind..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-green-900/60 border border-green-700/50 text-green-100 placeholder-green-500 text-sm focus:outline-none focus:border-green-500 transition-all"
            />
          </div>
          {searchQuery.trim() && (
            <div className="mt-2">
              <GlobalSearch
                query={searchQuery}
                onNavigate={() => { setSearchQuery(''); setDrawerOpen(false); }}
                maxItems={3}
                compact
              />
            </div>
          )}
        </div>

        {/* Nav links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {visibleLinks.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                isActive(to)
                  ? 'text-green-300 bg-green-900/60 border border-green-700/40'
                  : 'text-green-100/70 hover:text-green-200 hover:bg-green-900/30'
              }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </Link>
          ))}
        </nav>

        {/* Bottom CTA */}
        <div className="px-4 py-5 border-t border-green-800/40 space-y-3">
          {user ? (
            <>
              <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-green-900/60 border border-green-800/60">
                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-sm font-bold">
                  {user.empresa[0]?.toUpperCase()}
                </div>
                <span className="text-green-100 text-sm font-semibold truncate flex-1">{user.empresa}</span>
                <button
                  onClick={logout}
                  className="text-green-400 hover:text-green-200 text-xs font-semibold transition-colors"
                >
                  Salir
                </button>
              </div>
            </>
          ) : (
            <>
              <button
                onClick={() => openAuth('login')}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-green-600 hover:bg-green-500 text-white font-semibold text-sm transition-all shadow-lg"
              >
                <LogIn className="w-4 h-4" />
                Iniciar Sesión
              </button>
              <button
                onClick={() => openAuth('register')}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-green-700 text-green-300 hover:bg-green-900/50 font-medium text-sm transition-all"
              >
                Crear cuenta empresarial
              </button>
            </>
          )}
        </div>
      </div>

      <NotificationsPanel
        open={notifOpen}
        notifications={notifications}
        onClose={() => setNotifOpen(false)}
        onMarkAllRead={markAllRead}
      />

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
