import { useState, useEffect } from 'react';
import {
  Menu, X, Bell, Search,
  LogIn, UserPlus, Store, Home, Package, TrendingUp, Newspaper,
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { useFollow } from '../../context/FollowContext';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { Cart } from 'reicon-react';
import NotificationsPanel from '../ui/NotificationsPanel';
import CartDrawer from '../cart/CartDrawer';
import GlobalSearch from '../search/GlobalSearch';
import Logo from '../ui/Logo';

const navLinks = [
  { to: '/', label: 'Inicio', icon: Home },
  { to: '/empresas', label: 'Mercado', icon: Package },
  { to: '/noticias', label: 'Noticias', icon: Newspaper },
  { to: '/oportunidades', label: 'Oportunidades', icon: TrendingUp },
  { to: '/mi-local', label: 'Mi Local', icon: Store },
];

export default function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const { notifications, unreadCount: notifUnread, markAllRead } = useFollow();
  const { user, openAuth, logout } = useAuth();
  const { count: cartCount, open: cartOpen, setOpen: setCartOpen } = useCart();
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
  }, [location.pathname, setCartOpen]);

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
  const isMarket = location.pathname.startsWith('/empresas');

  const visibleLinks = navLinks.filter((l) => {
    if (l.to === '/mi-local') return !!user;
    if (l.to === '/oportunidades') return isEmpresa;
    return true;
  });

  return (
    <>
      {/* ── HEADER ── */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-green-950/85 backdrop-blur-xl border-b border-white/10'
            : 'bg-green-950'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-18">

            {/* LOGO */}
            <Link to="/" onClick={() => window.scrollTo(0, 0)} className="flex items-center gap-2.5 group flex-shrink-0">
              <Logo className="h-9 w-9 rounded-xl shadow-lg group-hover:scale-105 transition-transform" />
              <div className="flex flex-col leading-none pt-0.5">
                <span className="text-stone-50 font-bold text-xl tracking-tight" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  Crop<span className="text-green-300">Find</span>
                </span>
                <span className="text-stone-400 text-[9px] font-medium tracking-[0.18em] uppercase mt-1">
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
                  className={`relative px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors duration-200 ${
                    isActive(to)
                      ? 'text-stone-50'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {label}
                  {isActive(to) && (
                    <motion.span
                      layoutId="header-active"
                      className="absolute inset-0 rounded-lg bg-white/[0.07] -z-10"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                </Link>
              ))}
            </nav>

            {/* RIGHT ACTIONS — Desktop */}
            <div className="hidden lg:flex items-center gap-2">
              {user && (
                <button
                  onClick={() => setSearchOpen(!searchOpen)}
                  className="p-2 rounded-lg text-stone-400 hover:text-stone-100 hover:bg-white/[0.06] transition-all"
                  aria-label="Buscar"
                >
                  <Search className="w-5 h-5" />
                </button>
              )}

              {/* Carrito */}
              {!isMarket && (
                <button
                  onClick={() => setCartOpen(true)}
                  className="relative p-2 rounded-lg text-stone-400 hover:text-stone-100 hover:bg-white/[0.06] transition-all"
                  aria-label="Abrir carrito"
                >
                  <Cart size={20} />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-300 text-green-950 text-[10px] font-bold flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </button>
              )}

              {/* Notificaciones */}
              {user && (
                <button
                  onClick={handleNotifClick}
                  className="relative p-2 rounded-lg text-stone-400 hover:text-stone-100 hover:bg-white/[0.06] transition-all"
                  aria-label="Notificaciones"
                >
                  <Bell className="w-5 h-5" />
                  {notifUnread > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-300 rounded-full pulse-green" />
                  )}
                </button>
              )}

              {user && <div className="w-px h-6 bg-white/10 mx-1" />}

              {/* Auth CTA */}
              {user ? (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2 pl-1 pr-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10">
                    <div className="w-7 h-7 rounded-lg bg-green-600 flex items-center justify-center text-stone-50 text-xs font-bold">
                      {user.empresa[0]?.toUpperCase()}
                    </div>
                    <span className="text-stone-200 text-xs font-semibold max-w-[120px] truncate">{user.empresa}</span>
                  </div>
                  <button
                    onClick={logout}
                    className="px-3 py-2 rounded-xl border border-white/10 text-stone-400 text-xs font-semibold hover:bg-white/[0.06] hover:text-stone-200 transition-all"
                    title="Cerrar sesión"
                  >
                    Salir
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <motion.button
                    onClick={() => openAuth('login')}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-600 hover:bg-green-500 text-stone-50 text-sm font-semibold transition-colors duration-200"
                  >
                    <LogIn className="w-4 h-4" />
                    Iniciar Sesión
                  </motion.button>
                  <motion.button
                    onClick={() => openAuth('register')}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/15 text-stone-200 hover:bg-white/[0.08] text-sm font-semibold transition-colors duration-200"
                  >
                    <UserPlus className="w-4 h-4" />
                    Crear cuenta
                  </motion.button>
                </div>
              )}
            </div>

            {/* MOBILE ACTIONS */}
            <div className="flex lg:hidden items-center gap-2">
              {!isMarket && (
                <button
                  onClick={() => setCartOpen(true)}
                  className="relative p-2 rounded-lg text-stone-400 hover:text-stone-100 transition-all"
                  aria-label="Abrir carrito"
                >
                  <Cart size={22} />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-300 text-green-950 text-[10px] font-bold flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </button>
              )}
              {user && (
                <button
                  onClick={handleNotifClick}
                  className="relative p-2 rounded-lg text-stone-400 hover:text-stone-100 transition-all"
                  aria-label="Notificaciones"
                >
                  <Bell className="w-5 h-5" />
                  {notifUnread > 0 && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-300 rounded-full pulse-green" />
                  )}
                </button>
              )}
              <button
                onClick={() => setDrawerOpen(true)}
                className="p-2 rounded-lg text-stone-300 hover:bg-white/[0.06] transition-all"
                aria-label="Abrir menú"
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* SEARCH BAR — Desktop */}
          {user && searchOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="relative pb-3"
            >
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar productos, empresas, oportunidades..."
                  className="w-full pl-12 pr-4 py-3 rounded-xl bg-white/[0.05] border border-white/10 text-stone-100 placeholder-stone-500 text-sm focus:outline-none focus:border-green-400/60 focus:ring-1 focus:ring-green-400/20 transition-all"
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
            </motion.div>
          )}
        </div>
      </header>

      {/* ── MOBILE DRAWER BACKDROP ── */}
      <motion.div
        onClick={() => setDrawerOpen(false)}
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
        initial={false}
        animate={{ opacity: drawerOpen ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        style={{ pointerEvents: drawerOpen ? 'auto' : 'none' }}
      />

      {/* ── MOBILE DRAWER ── */}
      <motion.div
        className="fixed top-0 right-0 h-full w-72 z-50 bg-green-950 border-l border-white/10 lg:hidden flex flex-col"
        initial={false}
        animate={{ x: drawerOpen ? 0 : '100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 34 }}
        style={{ pointerEvents: drawerOpen ? 'auto' : 'none' }}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <Logo className="h-8 w-8 rounded-lg" />
            <span className="text-stone-50 font-bold text-lg" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
              Crop<span className="text-green-300">Find</span>
            </span>
          </div>
          <button
            onClick={() => setDrawerOpen(false)}
            className="p-2 rounded-lg text-stone-400 hover:bg-white/[0.06] transition-all"
            aria-label="Cerrar menú"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search — solo usuarios registrados */}
        {user && (
          <div className="px-4 py-4 border-b border-white/10">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar en CropFind..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white/[0.05] border border-white/10 text-stone-100 placeholder-stone-500 text-sm focus:outline-none focus:border-green-400/60 transition-all"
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
        )}

        {/* Nav links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {visibleLinks.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                isActive(to)
                  ? 'text-stone-50 bg-white/[0.07]'
                  : 'text-stone-400 hover:text-stone-200 hover:bg-white/[0.04]'
              }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </Link>
          ))}
        </nav>

        {/* Bottom CTA */}
        <div className="px-4 py-5 border-t border-white/10 space-y-3">
          {user ? (
            <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-white/[0.05] border border-white/10">
              <div className="w-9 h-9 rounded-lg bg-green-600 flex items-center justify-center text-stone-50 text-sm font-bold">
                {user.empresa[0]?.toUpperCase()}
              </div>
              <span className="text-stone-200 text-sm font-semibold truncate flex-1">{user.empresa}</span>
              <button
                onClick={logout}
                className="text-stone-400 hover:text-stone-200 text-xs font-semibold transition-colors"
              >
                Salir
              </button>
            </div>
          ) : (
            <>
              <motion.button
                onClick={() => openAuth('login')}
                whileTap={{ scale: 0.98 }}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-green-600 hover:bg-green-500 text-stone-50 font-semibold text-sm transition-colors"
              >
                <LogIn className="w-4 h-4" />
                Iniciar Sesión
              </motion.button>
              <button
                onClick={() => openAuth('register')}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-white/10 text-stone-300 hover:bg-white/[0.06] font-medium text-sm transition-all"
              >
                Crear cuenta empresarial
              </button>
            </>
          )}
        </div>
      </motion.div>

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
