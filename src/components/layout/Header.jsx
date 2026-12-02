import { useState, useEffect, useRef, useDeferredValue } from 'react';
import {
  Menu, X, Bell, Search, ChevronDown, ChevronUp,
  LogIn, UserPlus, Store, Home, Package, Newspaper,
  Bookmark, BookmarkCheck,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useFollow } from '../../context/FollowContext';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

import NotificationsPanel from '../ui/NotificationsPanel';
import CartDrawer from '../cart/CartDrawer';
import GlobalSearch from '../search/GlobalSearch';
import Logo from '../ui/Logo';

const navLinks = [
  { to: '/', label: 'Inicio', icon: Home },
  { to: '/empresas', label: 'Mercado', icon: Package },
  { to: '/noticias', label: 'Noticias', icon: Newspaper },
  { to: '/mi-local', label: 'Mi Local', icon: Store },
];

// Búsquedas guardadas por el usuario desde la lupa del Mercado. Se persisten en
// el navegador (localStorage) para que sigan disponibles entre visitas. Si el
// almacenamiento no está disponible, la lista funciona solo en memoria.
const SAVED_SEARCHES_KEY = 'cropfind:saved-searches';
const MAX_SAVED_SEARCHES = 8;

function readSavedSearches() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVED_SEARCHES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item) => typeof item === 'string' && item.trim())
      .slice(0, MAX_SAVED_SEARCHES);
  } catch {
    return [];
  }
}

function writeSavedSearches(list) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SAVED_SEARCHES_KEY, JSON.stringify(list));
  } catch {
    /* almacenamiento no disponible: la lista sigue viva en memoria */
  }
}

export default function Header() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  // Diferimos la query hacia GlobalSearch: el input responde de inmediato
  // mientras la búsqueda (bucles sobre productos/empresas/usuarios) espera.
  const deferredSearchQuery = useDeferredValue(searchQuery);
  const [notifOpen, setNotifOpen] = useState(false);
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [navPinned, setNavPinned] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [savedSearches, setSavedSearches] = useState(readSavedSearches);
  const lastY = useRef(0);
  const searchButtonRef = useRef(null);
  const searchPanelRef = useRef(null);
  const searchInputRef = useRef(null);
  const { notifications, unreadCount: notifUnread, markAllRead } = useFollow();
  const { user, openAuth, logout } = useAuth();
  const { open: cartOpen, setOpen: setCartOpen } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const isMarket = location.pathname.startsWith('/empresas') || location.pathname.startsWith('/fincas');
  // Identidad de la sesión: al abrir, cerrar o cambiar de cuenta se resetea la
  // UI transitoria (panel de notificaciones, drawer móvil, carrito y nav) para
  // que ningún panel quede flotando "como si la sesión siguiera abierta".
  const sessionId = user?.id ?? null;

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 20);

      // El header solo se auto-colapsa en el Mercado.
      if (!isMarket) {
        setNavCollapsed(false);
        lastY.current = y;
        return;
      }

      if (y <= 16) {
        // De vuelta al inicio: aparece automáticamente.
        setNavCollapsed(false);
        setNavPinned(false);
      } else if (!navPinned && y > 180 && y > lastY.current) {
        // Bajando: se oculta dejando logo + flechita.
        setNavCollapsed(true);
      }

      lastY.current = y;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isMarket, navPinned]);

  useEffect(() => {
    setDrawerOpen(false);
    setNotifOpen(false);
    setCartOpen(false);
    setNavCollapsed(false);
    setNavPinned(false);
    setSearchOpen(false);
  }, [location.pathname, sessionId, setCartOpen]);

  // La lupa del Mercado abre un panel de búsqueda flotante. Se cierra con
  // Escape o al hacer clic fuera de él (sin interferir con los demás paneles).
  useEffect(() => {
    if (!searchOpen) return;

    const handlePointerDown = (event) => {
      const insidePanel = searchPanelRef.current?.contains(event.target);
      const insideToggle = searchButtonRef.current?.contains(event.target);
      if (!insidePanel && !insideToggle) setSearchOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setSearchOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [searchOpen]);

  const handleNotifClick = () => {
    setNotifOpen((prev) => !prev);
  };

  // Al cerrar el panel se marcan todas como leídas: así el badge sigue
  // mostrando las novedades mientras se revisan y el botón "Leídas" del
  // panel conserva su función (antes se marcaban al abrir y era inútil).
  const handleNotifClose = () => {
    setNotifOpen(false);
    markAllRead();
  };

  const isActive = (to) =>
    to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

  const visibleLinks = navLinks.filter((l) => {
    if (l.to === '/mi-local') return !!user;
    return true;
  });

  const saveSearch = (rawTerm) => {
    const term = String(rawTerm ?? '').trim();
    if (!term) return;
    setSavedSearches((prev) => {
      const next = [term, ...prev.filter((item) => item.toLowerCase() !== term.toLowerCase())].slice(
        0,
        MAX_SAVED_SEARCHES,
      );
      writeSavedSearches(next);
      return next;
    });
  };

  const removeSavedSearch = (term) => {
    setSavedSearches((prev) => {
      const next = prev.filter((item) => item !== term);
      writeSavedSearches(next);
      return next;
    });
  };

  const toggleSearch = () => {
    if (searchOpen) {
      setSearchOpen(false);
    } else {
      setSearchOpen(true);
      // El panel se monta con autoFocus; este ref es solo un respaldo.
      window.requestAnimationFrame(() => searchInputRef.current?.focus());
    }
  };

  // Enviar con Enter guarda la búsqueda y lleva al mercado con el término.
  const submitSearch = (event) => {
    event?.preventDefault();
    const term = searchQuery.trim();
    if (!term) return;
    saveSearch(term);
    setSearchQuery('');
    setSearchOpen(false);
    navigate(`/empresas?tab=fincas&search=${encodeURIComponent(term)}`);
  };

  const trimmedQuery = searchQuery.trim();
  const isCurrentSaved =
    trimmedQuery.length > 0 &&
    savedSearches.some((item) => item.toLowerCase() === trimmedQuery.toLowerCase());

  return (
    <>
      {/* ── HEADER — CÁPSULA FLOTANTE EN GLASSMORPHISM ── */}
      <header
        className="fixed top-0 left-0 right-0 z-50 px-[3.2%] sm:px-6 pt-[var(--header-top)] pointer-events-none transition-all duration-300"
      >
        <div className="max-w-7xl mx-auto pointer-events-auto">
          <div
            className={`relative flex items-center justify-between h-[var(--header-capsule)] px-[3%] sm:px-6 rounded-full transition-all duration-500 ${
              navCollapsed ? 'max-w-[252px]' : 'max-w-[1600px]'
            } ${
              scrolled
                ? 'bg-green-950/85 backdrop-blur-xl border border-white/15 shadow-2xl shadow-black/50'
                : 'bg-green-950/65 backdrop-blur-xl border border-white/10 shadow-xl shadow-black/35'
            }`}
          >
            {/* LOGO */}
            <Link to="/" onClick={() => window.scrollTo(0, 0)} className="flex items-center gap-2.5 group flex-shrink-0">
              <Logo className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl shadow-lg group-hover:scale-105 transition-transform" />
              <div className="flex flex-col leading-none pt-0.5">
                <span className="text-stone-50 font-bold text-lg sm:text-xl tracking-tight whitespace-nowrap" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
                  Crop<span className="text-green-300">Find</span>
                </span>
                <span className={`text-stone-400 text-[8px] sm:text-[9px] font-medium tracking-[0.18em] uppercase overflow-hidden whitespace-nowrap transition-all duration-300 ${navCollapsed ? 'max-h-0 opacity-0' : 'max-h-4 mt-0.5 opacity-100'}`}>
                  Ecosistema B2B
                </span>
              </div>
            </Link>

            {/* NAV LINKS — centrados en la barra */}
            <nav className={`absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 items-center gap-1 lg:flex transition-all duration-300 ease-out ${navCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[640px] opacity-100'}`}>
              {visibleLinks.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  className={`relative px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide whitespace-nowrap transition-colors duration-200 ${
                    isActive(to)
                      ? 'text-white'
                      : 'text-stone-300/80 hover:text-white'
                  }`}
                >
                  {label}
                  {isActive(to) && (
                    <span className="absolute inset-0 rounded-full bg-white/[0.12] border border-white/15 -z-10 shadow-sm" />
                  )}
                </Link>
              ))}
            </nav>

            {/* ACCIONES + botón — a la derecha */}
            <div className={`flex items-center transition-all duration-300 ease-out ${navCollapsed ? 'gap-0' : 'gap-2'}`}>
            {/* RIGHT ACTIONS — Desktop */}
            <div className={`hidden lg:flex items-center gap-2 min-w-0 transition-all duration-300 ease-out ${navCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[460px] opacity-100'}`}>
              {/* Notificaciones */}
              {user && (
                <button
                  onClick={handleNotifClick}
                  className={`relative flex h-9 w-9 items-center justify-center rounded-full text-stone-300 ring-1 ring-inset transition-all ${
                    notifOpen
                      ? 'bg-white/[0.12] text-white ring-white/20'
                      : 'bg-white/[0.05] ring-white/10 hover:bg-white/[0.1] hover:text-white'
                  }`}
                  aria-label={notifUnread > 0 ? `Notificaciones, ${notifUnread} sin leer` : 'Notificaciones'}
                  aria-expanded={notifOpen}
                >
                  <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  {notifUnread > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-amber-300 px-1 text-[10px] font-black text-green-950 shadow-sm">
                      {notifUnread}
                    </span>
                  )}
                </button>
              )}

              {user && <div className="w-px h-5 bg-white/15 mx-1" />}

              {/* Auth CTA */}
              {user ? (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2 pl-1 pr-3 py-1 rounded-full bg-white/[0.08] border border-white/10 backdrop-blur-md">
                    <div className="w-6 h-6 rounded-full bg-emerald-600 flex items-center justify-center text-stone-50 text-[11px] font-bold">
                      {user.empresa?.[0]?.toUpperCase()}
                    </div>
                    <span className="text-stone-200 text-xs font-semibold max-w-[110px] truncate">{user.empresa}</span>
                  </div>
                  <button
                    onClick={logout}
                    className="px-3 py-1.5 rounded-full border border-white/15 text-stone-300 text-xs font-medium hover:bg-white/[0.08] hover:text-white transition-all"
                    title="Cerrar sesión"
                  >
                    Salir
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openAuth('login')}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-stone-50 text-xs font-semibold shadow-md shadow-emerald-950/30 transition-all hover:scale-[1.03] active:scale-[0.97]"
                  >
                    <LogIn className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Iniciar Sesión</span>
                  </button>
                  <button
                    onClick={() => openAuth('register')}
                    className="flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-white/15 bg-white/[0.06] hover:bg-white/[0.12] text-stone-200 text-xs font-semibold backdrop-blur-md transition-all hover:scale-[1.03] active:scale-[0.97]"
                  >
                    <UserPlus className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Crear cuenta</span>
                  </button>
                </div>
              )}
            </div>

            {/* MOBILE ACTIONS */}
            <div className={`flex lg:hidden items-center gap-1.5 min-w-0 transition-all duration-300 ease-out ${navCollapsed ? 'max-w-0 opacity-0 pointer-events-none' : 'max-w-[170px] opacity-100'}`}>
              {user && (
                <button
                  onClick={handleNotifClick}
                  className={`relative flex h-9 w-9 items-center justify-center rounded-full text-stone-300 transition-all ${
                    notifOpen ? 'bg-white/[0.12] text-white' : 'hover:bg-white/[0.08] hover:text-white'
                  }`}
                  aria-label={notifUnread > 0 ? `Notificaciones, ${notifUnread} sin leer` : 'Notificaciones'}
                  aria-expanded={notifOpen}
                >
                  <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  {notifUnread > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-amber-300 px-1 text-[10px] font-black text-green-950">
                      {notifUnread}
                    </span>
                  )}
                </button>
              )}
              <button
                onClick={() => setDrawerOpen(true)}
                className="p-2 rounded-full text-stone-200 hover:bg-white/[0.1] transition-all"
                aria-label="Abrir menú"
              >
                <Menu className="w-5 h-5" strokeWidth={1.75} />
              </button>
            </div>

            {/* Lupa — aparece junto a la flechita cuando la barra está oculta en Mercado */}
            {isMarket && navCollapsed && (
              <button
                ref={searchButtonRef}
                type="button"
                onClick={toggleSearch}
                aria-label="Abrir búsqueda"
                aria-expanded={searchOpen}
                aria-controls="market-search-panel"
                className={`mr-1 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border transition-all duration-300 ease-out ${
                  searchOpen
                    ? 'border-green-400/40 bg-green-400/20 text-white'
                    : 'border-white/15 bg-white/[0.08] text-stone-200 hover:bg-white/[0.16] hover:text-white'
                }`}
              >
                <Search className="w-4 h-4" strokeWidth={2} />
              </button>
            )}

            {/* Botón ocultar/mostrar la barra (solo Mercado) */}
            {isMarket && (
              <button
                type="button"
                onClick={() => {
                  if (navCollapsed) {
                    setNavCollapsed(false);
                    setNavPinned(true);
                  } else {
                    setNavCollapsed(true);
                    setNavPinned(false);
                  }
                }}
                aria-label={navCollapsed ? 'Mostrar navegación' : 'Ocultar navegación'}
                aria-expanded={!navCollapsed}
                className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.08] text-stone-200 transition-all duration-300 ease-out hover:bg-white/[0.16] hover:text-white"
              >
                {navCollapsed
                  ? <ChevronDown className="w-4 h-4" strokeWidth={2} />
                  : <ChevronUp className="w-4 h-4" strokeWidth={2} />}
              </button>
            )}
            </div>
          </div>

          {/* ── PANEL DE BÚSQUEDA DEL MERCADO (se abre desde la lupa) ── */}
          {searchOpen && isMarket && (
            <div
              id="market-search-panel"
              ref={searchPanelRef}
              className="mt-2 w-full overflow-hidden rounded-3xl border border-white/15 bg-green-950/95 p-3 shadow-2xl shadow-black/50 backdrop-blur-xl animate-scale-in origin-top sm:max-w-2xl"
            >
              <form onSubmit={submitSearch} className="flex items-center gap-2" role="search">
                <div className="relative min-w-0 flex-1">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
                    strokeWidth={1.75}
                  />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar fincas, empresas o productos..."
                    autoFocus
                    aria-label="Buscar en el mercado"
                    className="w-full rounded-full border border-white/10 bg-white/[0.06] py-2.5 pl-10 pr-10 text-sm text-stone-100 placeholder-stone-500 transition-all focus:border-green-400/60 focus:bg-white/[0.08] focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Limpiar búsqueda"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-stone-400 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => saveSearch(searchQuery)}
                  disabled={!trimmedQuery}
                  title={isCurrentSaved ? 'Búsqueda guardada' : 'Guardar búsqueda'}
                  aria-label={isCurrentSaved ? 'Búsqueda guardada' : 'Guardar búsqueda'}
                  className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border transition-all ${
                    !trimmedQuery
                      ? 'cursor-not-allowed border-white/10 bg-white/[0.04] text-stone-600'
                      : isCurrentSaved
                        ? 'border-green-400/40 bg-green-400/15 text-green-300'
                        : 'border-white/15 bg-white/[0.08] text-stone-200 hover:bg-white/[0.16] hover:text-white'
                  }`}
                >
                  {isCurrentSaved
                    ? <BookmarkCheck className="h-4 w-4" strokeWidth={2} />
                    : <Bookmark className="h-4 w-4" strokeWidth={2} />}
                </button>

                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Cerrar búsqueda"
                  className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.08] text-stone-200 transition-all hover:bg-white/[0.16] hover:text-white"
                >
                  <X className="h-4 w-4" strokeWidth={2} />
                </button>
              </form>

              {/* Búsquedas guardadas */}
              {savedSearches.length > 0 && (
                <div className="mt-3 border-t border-white/10 pt-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    <BookmarkCheck className="h-3 w-3 text-green-300" strokeWidth={2} />
                    Búsquedas guardadas
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {savedSearches.map((term) => (
                      <span
                        key={term}
                        className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.06] py-1 pl-3 pr-1 text-xs text-stone-200"
                      >
                        <button
                          type="button"
                          onClick={() => setSearchQuery(term)}
                          className="max-w-[160px] truncate font-medium transition-colors hover:text-white"
                          title={`Buscar "${term}"`}
                        >
                          {term}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeSavedSearch(term)}
                          aria-label={`Eliminar búsqueda ${term}`}
                          className="rounded-full p-1 text-stone-500 transition-colors hover:bg-white/10 hover:text-white"
                        >
                          <X className="h-3 w-3" strokeWidth={2} />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Resultados en vivo */}
              {deferredSearchQuery.trim() ? (
                <div className="mt-3">
                  <GlobalSearch
                    query={deferredSearchQuery}
                    onNavigate={() => {
                      setSearchQuery('');
                      setSearchOpen(false);
                    }}
                    maxItems={5}
                    compact
                  />
                </div>
              ) : (
                savedSearches.length === 0 && (
                  <p className="mt-3 border-t border-white/10 pt-3 text-xs text-stone-400">
                    Escribe para buscar en fincas, empresas y productos. Usa el marcador para guardar la búsqueda.
                  </p>
                )
              )}
            </div>
          )}

        </div>
      </header>

      {/* ── MOBILE DRAWER BACKDROP ── */}
      <div
        onClick={() => setDrawerOpen(false)}
        className={`fixed inset-0 z-40 bg-black/50 lg:hidden transition-opacity duration-300 ${drawerOpen ? 'opacity-100' : 'opacity-0'}`}
        style={{ pointerEvents: drawerOpen ? 'auto' : 'none' }}
      />

      {/* ── MOBILE DRAWER ── */}
      <div
        className={`fixed top-0 right-0 h-full w-72 z-50 bg-green-950 border-l border-white/10 lg:hidden flex flex-col transition-transform duration-300 ease-out ${drawerOpen ? 'translate-x-0' : 'translate-x-full'}`}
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
            {deferredSearchQuery.trim() && (
              <div className="mt-2">
                <GlobalSearch
                  query={deferredSearchQuery}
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
                {user.empresa?.[0]?.toUpperCase()}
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
              <button
                onClick={() => openAuth('login')}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-green-600 hover:bg-green-500 text-stone-50 font-semibold text-sm transition-all active:scale-[0.98]"
              >
                <LogIn className="w-4 h-4" />
                Iniciar Sesión
              </button>
              <button
                onClick={() => openAuth('register')}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-white/10 text-stone-300 hover:bg-white/[0.06] font-medium text-sm transition-all"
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
        onClose={handleNotifClose}
        onMarkAllRead={markAllRead}
      />

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
