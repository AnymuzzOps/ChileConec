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
  CircleHelp,
  Images,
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
  activePlatforms,
  asset,
  brand,
  platformForPath,
  platforms,
  routes,
} from '../config/brand';
import { normalize, regions } from '../config/regions';
import { useSocial } from '../context/SocialContext';
import { notices } from '../data/demo';
import { Avatar, GroupAvatar } from '../components/ui';
import { AppWelcome } from '../components/AppWelcome';
import { ChatPanel } from '../components/ChatPanel';
import { StoriesDialog } from '../components/Stories';
import {
  WorkspacePanels,
  type WorkspacePanel,
} from '../context/WorkspacePanels';
import { useLocalState } from '../hooks/useLocalState';
import { loadWelcomePreferences, welcomeKey } from '../services/storage';
import { conversationReadKey } from '../services/messaging';
import { PlatformMark } from '../components/PlatformMark';
import { menu } from '../apps/gente/Sidebars';

const spaces = activePlatforms;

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
    unreadChats,
  } = social;
  const location = useLocation();
  const navigate = useNavigate();
  const [panel, setPanel] = useState<
    'notifications' | 'search' | 'account' | 'platforms' | null
  >(null);
  const [search, setSearch] = useState('');
  const [workspacePanel, openPanel] = useState<WorkspacePanel | null>(null);
  const [welcomePreferences, setWelcomePreferences, preferenceError] =
    useLocalState(welcomeKey, loadWelcomePreferences);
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
  const overlay =
    workspacePanel ??
    (current && !welcomePreferences[current.symbol]
      ? { kind: 'welcome' as const, platform: current.symbol }
      : null);
  const visibleNotices = notices.filter(
    (item) =>
      !item.path.startsWith(platforms.alo.path + '?') &&
      !social.blocked.includes(item.who),
  );
  const unread =
    signedIn &&
    unreadChats.length +
      visibleNotices.filter((notice) => !read.includes(notice.id)).length;

  useEffect(() => {
    function outside(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) setPanel(null);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented) setPanel(null);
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
    openPanel(null);
  }, [location.pathname]);
  useLayoutEffect(() => {
    // The search stays usable while a lazy route finishes loading.
    if (document.activeElement === searchInput.current) return;
    setPanel(null);
    setSearch('');
  }, [location.pathname]);
  function changeRegion(id: string) {
    setSelectedRegion(id);
  }
  const closePanels = () => {
    setPanel(null);
    setSearch('');
  };

  return (
    <WorkspacePanels.Provider value={openPanel}>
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
              onClick={() =>
                setPanel(panel === 'platforms' ? null : 'platforms')
              }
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
                  placeholder="Buscar personas y temas"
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
                              social.markRead([
                                ...visibleNotices.map((item) => item.id),
                                ...unreadChats.map(({ id }) =>
                                  conversationReadKey(id),
                                ),
                              ])
                            }
                          >
                            Marcar leídas
                          </button>
                        </div>
                        {unreadChats.map((chat) => (
                          <button
                            key={chat.id}
                            className="unread"
                            onClick={() => {
                              closePanels();
                              openPanel({
                                kind: 'chat',
                                conversation: chat.id,
                              });
                            }}
                          >
                            {chat.group ? (
                              <GroupAvatar />
                            ) : (
                              <Avatar person={person(chat.id)} size={35} />
                            )}
                            <span>
                              <strong>{chat.name}</strong> · Mensaje sin leer
                            </span>
                          </button>
                        ))}
                        {visibleNotices.map((item) => (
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
              <div className="relative account-control">
                <button
                  className="account-button"
                  aria-label="Cuenta y configuración"
                  aria-expanded={panel === 'account'}
                  onClick={() =>
                    setPanel(panel === 'account' ? null : 'account')
                  }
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
                      {theme === 'light' ? (
                        <Moon size={17} />
                      ) : (
                        <Sun size={17} />
                      )}{' '}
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
          <div
            className="workspace-actions"
            aria-label="Accesos del ecosistema"
          >
            <button onClick={() => openPanel({ kind: 'stories' })}>
              <Images size={18} /> Historias
            </button>
            <button
              aria-label="Chat universal"
              aria-describedby={
                unreadChats.length > 0 ? 'unread-chat-count' : undefined
              }
              onClick={() =>
                openPanel({
                  kind: 'chat',
                  conversation: social.activeChat || undefined,
                })
              }
            >
              <MessageCircle size={18} />
              <span className="workspace-chat-long">Chat universal</span>
              <span className="workspace-chat-short">Chat</span>
              {unreadChats.length > 0 && (
                <>
                  <span className="workspace-unread" aria-hidden="true">
                    {unreadChats.length}
                  </span>
                  <span className="sr-only" id="unread-chat-count">
                    {unreadChats.length} conversaciones sin leer
                  </span>
                </>
              )}
            </button>
            {current && (
              <button
                onClick={() =>
                  openPanel({ kind: 'welcome', platform: current.symbol })
                }
              >
                <CircleHelp size={18} />
                <span>
                  Acerca de{' '}
                  <span className="workspace-app-name">{current.name}</span>
                </span>
              </button>
            )}
          </div>
          <Suspense
            fallback={
              <div className="route-loading" role="status">
                Cargando…
              </div>
            }
          >
            <Outlet />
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
              <span>{name}</span>
            </NavLink>
          ))}
        </nav>
        {overlay?.kind === 'welcome' && (
          <AppWelcome
            platform={overlay.platform}
            finish={(choice) => {
              setWelcomePreferences((all) => ({
                ...all,
                [overlay.platform]:
                  all[overlay.platform] === 'hidden' ? 'hidden' : choice,
              }));
              openPanel(null);
            }}
          />
        )}
        {overlay?.kind === 'chat' && (
          <ChatPanel
            initial={overlay.conversation}
            close={() => openPanel(null)}
          />
        )}
        {overlay?.kind === 'stories' && (
          <StoriesDialog
            initial={overlay.story}
            compose={overlay.publish}
            close={() => openPanel(null)}
          />
        )}
        {(social.storageError || preferenceError) && (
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
    </WorkspacePanels.Provider>
  );
}
