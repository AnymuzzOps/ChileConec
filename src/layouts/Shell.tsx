import {
  Suspense,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import {
  Bell,
  ChevronDown,
  MapPin,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Search,
  Settings,
  Sun,
  UserRound,
  X,
} from 'lucide-react';
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import {
  asset,
  brand,
  platformForPath,
  platforms,
  routes,
} from '../config/brand';
import { normalize, regions } from '../config/regions';
import { useSocial } from '../context/SocialContext';
import { notices } from '../data/demo';
import { Avatar } from '../components/ui';
import { isRegion } from '../services/demoState';
import { PlatformMark } from '../components/PlatformMark';
import { menu } from '../apps/gente/Sidebars';

const spaces = Object.values(platforms);

export default function Shell() {
  const social = useSocial();
  const {
    user,
    person,
    visiblePeople,
    read,
    theme,
    setTheme,
    selectedRegion,
    setSelectedRegion,
    signedIn,
  } = social;
  const location = useLocation();
  const navigate = useNavigate();
  const [panel, setPanel] = useState<
    'notifications' | 'search' | 'account' | 'platforms' | null
  >(null);
  const [search, setSearch] = useState('');
  const header = useRef<HTMLElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const query = normalize(search);
  const matches = query
    ? (signedIn ? [user, ...visiblePeople] : visiblePeople).filter((profile) =>
        normalize(
          profile.name + ' ' + profile.handle + ' ' + profile.commune,
        ).includes(query),
      )
    : [];
  const current = platformForPath(location.pathname);
  const exploreRegion =
    location.pathname === platforms.regiones.path
      ? new URLSearchParams(location.search).get('region')
      : null;
  useLayoutEffect(() => {
    if (exploreRegion && isRegion(exploreRegion))
      setSelectedRegion(exploreRegion);
  }, [exploreRegion, setSelectedRegion]);
  const unread =
    signedIn &&
    notices.filter(
      (notice) =>
        !read.includes(notice.id) && !social.blocked.includes(notice.who),
    ).length;

  useEffect(() => {
    function outside(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setPanel(null);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') setPanel(null);
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, []);
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);
  useLayoutEffect(() => {
    // The search stays usable while a lazy route finishes loading.
    if (document.activeElement === searchInput.current) return;
    setPanel(null);
    setSearch('');
  }, [location.key]);
  function changeRegion(id: string) {
    setSelectedRegion(id);
    if (location.pathname === platforms.regiones.path)
      navigate(platforms.regiones.path + (id ? '?region=' + id : ''));
  }
  const closePanels = () => {
    setPanel(null);
    setSearch('');
  };

  return (
    <div
      className="app"
      data-platform={current?.symbol ?? 'cuenta'}
      style={
        { '--platform-accent': current?.color ?? brand.blue } as CSSProperties
      }
    >
      <a
        className="skip"
        href="#contenido"
        onClick={(event) => {
          event.preventDefault();
          document.getElementById('contenido')?.focus();
        }}
      >
        Saltar al contenido
      </a>
      <header className="topbar" ref={header}>
        <div className="topline">
          <Link to="/" className="brand" onClick={closePanels}>
            <img src={asset('marca.svg')} alt="" width="38" height="38" />
            <span>
              Conectando<span>Chile</span>
            </span>
          </Link>
          <button
            className="icon-button mobile-menu"
            onClick={() => setPanel(panel === 'platforms' ? null : 'platforms')}
            aria-label="Abrir selector de plataforma"
            aria-expanded={panel === 'platforms'}
          >
            <Menu size={22} />
          </button>
          <div
            className={
              'global-search relative ' +
              (panel === 'search' ? 'search-open' : '')
            }
          >
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!search.trim()) return;
                navigate(
                  platforms.copucha.path +
                    '?tema=' +
                    encodeURIComponent(search.replace(/^#/, '')),
                );
                closePanels();
              }}
            >
              <Search size={18} />
              <input
                placeholder="Buscar personas, temas y regiones"
                ref={searchInput}
                aria-label="Buscador global"
                value={search}
                onFocus={() => setPanel('search')}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPanel('search');
                }}
              />
              {search && (
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Limpiar búsqueda"
                  onClick={() => setSearch('')}
                >
                  <X size={15} />
                </button>
              )}
            </form>
            {panel === 'search' && query && (
              <div className="popover search-results">
                {matches.map((profile) => (
                  <Link
                    to={routes.profile + '/' + profile.id}
                    key={profile.id}
                    onClick={closePanels}
                  >
                    <Avatar person={profile} size={32} />
                    <span>
                      <strong>{profile.name}</strong>
                      <small>
                        @{profile.handle} · {profile.commune}
                      </small>
                    </span>
                  </Link>
                ))}
                {regions
                  .filter((region) => normalize(region.name).includes(query))
                  .slice(0, 4)
                  .map((region) => (
                    <Link
                      key={region.id}
                      to={platforms.regiones.path + '?region=' + region.id}
                      onClick={closePanels}
                    >
                      <MapPin size={17} />
                      {region.name}
                    </Link>
                  ))}
                <Link
                  to={
                    platforms.copucha.path +
                    '?tema=' +
                    encodeURIComponent(search.replace(/^#/, ''))
                  }
                  onClick={closePanels}
                >
                  <Search size={17} /> Buscar «{search}» en{' '}
                  {platforms.copucha.name}
                </Link>
              </div>
            )}
          </div>
          <div className="header-actions">
            <label className="region-select">
              <MapPin size={17} />
              <span className="sr-only">Región del contenido</span>
              <select
                aria-label="Región del contenido"
                value={selectedRegion}
                onChange={(event) => changeRegion(event.target.value)}
              >
                <option value="">Todo Chile</option>
                {regions.map((region) => (
                  <option key={region.id} value={region.id}>
                    {region.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} />
            </label>
            <button
              className="icon-button header-icon mobile-search"
              aria-label="Abrir búsqueda"
              aria-expanded={panel === 'search'}
              onClick={() => {
                setPanel(panel === 'search' ? null : 'search');
                if (panel !== 'search')
                  requestAnimationFrame(() => searchInput.current?.focus());
              }}
            >
              <Search size={20} />
            </button>
            <div className="relative">
              <button
                className="icon-button header-icon"
                aria-label="Notificaciones"
                aria-expanded={panel === 'notifications'}
                onClick={() =>
                  setPanel(panel === 'notifications' ? null : 'notifications')
                }
              >
                <Bell size={20} />
                {Boolean(unread) && <i className="notification-dot" />}
              </button>
              {panel === 'notifications' && (
                <div className="popover notification-panel">
                  {!signedIn ? (
                    <Link to={routes.login} onClick={closePanels}>
                      Ingresa para ver tus notificaciones
                    </Link>
                  ) : (
                    <>
                      <div className="section-head">
                        <h2>Notificaciones</h2>
                        <button
                          className="text-button"
                          onClick={() =>
                            social.markRead(notices.map((item) => item.id))
                          }
                        >
                          Marcar leídas
                        </button>
                      </div>
                      {notices
                        .filter((item) => !social.blocked.includes(item.who))
                        .map((item) => (
                          <Link
                            key={item.id}
                            className={read.includes(item.id) ? '' : 'unread'}
                            to={item.path}
                            onClick={() => {
                              social.markRead([item.id]);
                              closePanels();
                            }}
                          >
                            <Avatar person={person(item.who)} size={35} />
                            <span>
                              <strong>{person(item.who).name}</strong>{' '}
                              {item.text}
                            </span>
                          </Link>
                        ))}
                    </>
                  )}
                </div>
              )}
            </div>
            <Link
              className="icon-button header-icon desktop-message"
              aria-label="Mensajes"
              to={platforms.alo.path}
              onClick={closePanels}
            >
              <MessageCircle size={20} />
            </Link>
            <div className="relative account-control">
              <button
                className="account-button"
                aria-label="Cuenta y configuración"
                aria-expanded={panel === 'account'}
                onClick={() => setPanel(panel === 'account' ? null : 'account')}
              >
                {signedIn ? (
                  <Avatar person={user} size={34} />
                ) : (
                  <span className="avatar">
                    <UserRound size={18} />
                  </span>
                )}
                <ChevronDown size={13} />
              </button>
              {panel === 'account' && (
                <div className="popover account-panel">
                  {signedIn ? (
                    <Link to={routes.profile + '/yo'} onClick={closePanels}>
                      <Avatar person={user} size={29} />
                      {user.name}
                    </Link>
                  ) : (
                    <Link to={routes.login} onClick={closePanels}>
                      Ingresar
                    </Link>
                  )}
                  <Link to={routes.settings} onClick={closePanels}>
                    <Settings size={17} /> Configuración
                  </Link>
                  <button
                    onClick={() => {
                      closePanels();
                      social.signOut();
                      navigate(routes.welcome, { replace: true });
                    }}
                  >
                    <LogOut size={17} /> Cerrar sesión
                  </button>
                  <button
                    onClick={() =>
                      setTheme(theme === 'light' ? 'dark' : 'light')
                    }
                  >
                    {theme === 'light' ? <Moon size={17} /> : <Sun size={17} />}{' '}
                    {theme === 'light' ? 'Modo oscuro' : 'Modo claro'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        {panel === 'platforms' && (
          <nav
            className="popover mobile-platforms"
            aria-label="Plataformas y región"
          >
            {spaces.map(({ name, path, symbol }) => (
              <NavLink
                end={path === '/'}
                key={path}
                to={path}
                onClick={closePanels}
              >
                <PlatformMark symbol={symbol} size={20} />
                {name}
              </NavLink>
            ))}
            <details>
              <summary>Secciones de {platforms.gente.name}</summary>
              {menu.slice(1).map(({ name, path, icon: Icon }) => (
                <NavLink key={path} to={path} onClick={closePanels}>
                  <Icon size={18} />
                  {name}
                </NavLink>
              ))}
            </details>
            <label>
              Región del contenido
              <select
                aria-label="Región del contenido"
                value={selectedRegion}
                onChange={(event) => {
                  changeRegion(event.target.value);
                  setPanel(null);
                }}
              >
                <option value="">Todo Chile</option>
                {regions.map((region) => (
                  <option key={region.id} value={region.id}>
                    {region.name}
                  </option>
                ))}
              </select>
            </label>
          </nav>
        )}
        <nav className="platform-nav" aria-label="Plataformas">
          {spaces.map(({ name, path, symbol }) => (
            <NavLink
              end={path === '/'}
              className={current?.path === path ? 'active' : undefined}
              key={path}
              to={path}
              onClick={closePanels}
            >
              <PlatformMark symbol={symbol} size={21} />
              <span>{name}</span>
            </NavLink>
          ))}
        </nav>
      </header>
      <main id="contenido" className="main-content" tabIndex={-1}>
        <Suspense
          fallback={
            <div className="route-loading" role="status">
              Cargando…
            </div>
          }
        >
          <Outlet key={location.pathname + ':' + signedIn} />
        </Suspense>
      </main>
      <nav className="bottom-nav" aria-label="Plataformas móviles">
        {spaces.map(({ name, path, symbol }) => (
          <NavLink
            end={path === '/'}
            className={current?.path === path ? 'active' : undefined}
            key={path}
            to={path}
            onClick={closePanels}
          >
            <PlatformMark symbol={symbol} size={22} />
            <span>{path === platforms.regiones.path ? 'Explora' : name}</span>
          </NavLink>
        ))}
      </nav>
      {social.storageError && (
        <div className="storage-alert" role="status">
          El navegador no pudo guardar los últimos cambios.
        </div>
      )}
      {social.toast && (
        <div className="toast" role="status">
          {social.toast}
        </div>
      )}
    </div>
  );
}
