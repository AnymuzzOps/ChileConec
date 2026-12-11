import {
  ArrowDownRight,
  ArrowRight,
  Bookmark,
  CalendarDays,
  Clock3,
  Compass,
  House,
  MapPin,
  Store,
  TrendingUp,
  UserPlus,
  UserRound,
  Users,
  UsersRound,
} from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { platforms, routes } from '../../config/brand';
import { regionName } from '../../config/regions';
import { useSocial } from '../../context/SocialContext';
import { communities, events, topics } from '../../data/demo';
import { Avatar, PersonLink } from '../../components/ui';

export const menu = [
  { name: 'Inicio', path: '/', icon: House },
  { name: 'Amigos', path: routes.directory + '/amigos', icon: Users },
  { name: 'Grupos', path: routes.directory + '/grupos', icon: UsersRound },
  {
    name: 'Comunidades',
    path: routes.directory + '/comunidades',
    icon: UserRound,
  },
  { name: 'Marketplace', path: routes.directory + '/marketplace', icon: Store },
  { name: 'Eventos', path: routes.directory + '/eventos', icon: CalendarDays },
  { name: 'Guardados', path: routes.directory + '/guardados', icon: Bookmark },
];

export function LeftSidebar() {
  const { user, signedIn } = useSocial();
  return (
    <aside className="left-sidebar">
      <Link
        className="sidebar-user"
        to={signedIn ? routes.profile + '/yo' : routes.login}
      >
        <Avatar person={signedIn ? user : { name: 'Cuenta demo' }} size={44} />
        <span>
          <strong>{signedIn ? user.name : 'Cuenta demo'}</strong>
          <small>{signedIn ? 'Ver mi perfil' : 'Ingresar'}</small>
        </span>
        <ArrowDownRight size={16} />
      </Link>
      <nav className="side-nav" aria-label="Navegación de Gente">
        {menu.map(({ name, path, icon: Icon }) => (
          <NavLink key={name} end={path === '/'} to={path}>
            <Icon size={19} />
            {name}
          </NavLink>
        ))}
      </nav>
      <div className="explore-side">
        <Compass size={22} />
        <h2>{platforms.regiones.name}</h2>
        <p>Descubre personas e historias de las 16 regiones.</p>
        <Link to={platforms.regiones.path}>
          Explorar regiones <ArrowRight size={16} />
        </Link>
      </div>
      <footer className="site-footer">
        <div>
          <Link to={routes.privacy}>Privacidad</Link>
          <Link to={routes.settings}>Preferencias</Link>
          <Link to={platforms.regiones.path}>
            <Compass size={13} /> Explora
          </Link>
        </div>
        <small>© 2026 ConectandoChile</small>
      </footer>
    </aside>
  );
}

export function Trends({ regional = false }: { regional?: boolean }) {
  const { selectedRegion, signedIn, user } = useSocial();
  const actualRegion =
    selectedRegion || (regional && signedIn ? user.region : '');
  const list = actualRegion
    ? topics.filter((topic) => !topic.region || topic.region === actualRegion)
    : topics;
  return (
    <section className="panel widget trends">
      <div className="section-head">
        <h2>
          <TrendingUp size={19} /> Tendencias
        </h2>
        <Link
          aria-label="Ver tendencias en Copucha"
          to={platforms.copucha.path}
        >
          <ArrowRight size={18} />
        </Link>
      </div>
      <p className="widget-sub">
        {actualRegion
          ? regionName(actualRegion)
          : 'Lo que se conversa en Chile'}
      </p>
      {list.slice(0, regional ? 4 : 3).map((topic) => (
        <Link
          className="topic"
          key={topic.tag}
          to={platforms.copucha.path + '?tema=' + topic.tag.slice(1)}
        >
          <div>
            <strong>{topic.tag}</strong>
            <small>{topic.detail}</small>
          </div>
          <span>{topic.count.split(' publicaciones')[0]}</span>
        </Link>
      ))}
    </section>
  );
}

export function RightSidebar() {
  const {
    visiblePeople,
    user,
    selectedRegion,
    signedIn,
    following,
    follow,
    setToast,
  } = useSocial();
  const suggestions = visiblePeople
    .filter((person) => !following.includes(person.id))
    .slice(1, 3);
  const actualRegion = selectedRegion || (signedIn ? user.region : '');
  const nearby = events.filter((event) => event.region === actualRegion);
  const localEvent = nearby[0] || events[0];
  return (
    <aside className="right-sidebar community-rail">
      <section className="neighborhood">
        <div className="neighborhood-icon">
          <MapPin size={22} />
        </div>
        <div>
          <h2>{actualRegion ? regionName(actualRegion) : 'Todo Chile'}</h2>
          <Link
            to={
              platforms.regiones.path +
              (actualRegion ? '?region=' + actualRegion : '')
            }
          >
            Explorar territorio <ArrowRight size={15} />
          </Link>
        </div>
      </section>
      <Trends />
      <section className="panel widget contacts">
        <div className="section-head">
          <h2>
            <span className="online-dot" /> En línea
          </h2>
          <Link aria-label="Ver conversaciones" to={platforms.alo.path}>
            <ArrowRight size={18} />
          </Link>
        </div>
        {visiblePeople
          .filter((person) => person.online)
          .slice(1, 5)
          .map((person) => (
            <Link
              key={person.id}
              to={platforms.alo.path + '?chat=' + person.id}
            >
              <Avatar person={person} size={34} online />
              <span>
                {person.name}
                <small>{person.commune}</small>
              </span>
            </Link>
          ))}
      </section>
      <section className="panel widget suggestions">
        <div className="section-head">
          <h2>
            <UserPlus size={18} /> Conoce a más gente
          </h2>
        </div>
        {suggestions.map((person) => (
          <div key={person.id}>
            <PersonLink id={person.id} size={34} />
            <Link className="person-name" to={routes.profile + '/' + person.id}>
              {person.name}
              <small>{person.commune}</small>
            </Link>
            <button
              className="icon-button"
              aria-label={'Seguir a ' + person.name}
              onClick={() =>
                signedIn
                  ? follow(person.id)
                  : setToast('Ingresa para seguir personas')
              }
            >
              <UserPlus size={17} />
            </button>
          </div>
        ))}
        {!suggestions.length && (
          <p className="widget-sub">Ya sigues a las personas sugeridas.</p>
        )}
      </section>
      <section className="panel widget near-event">
        <div className="section-head">
          <h2>
            <CalendarDays size={18} />{' '}
            {nearby.length ? 'Cerca de ti' : 'Próximos eventos'}
          </h2>
        </div>
        <Link to={routes.directory + '/eventos'}>
          <strong>{localEvent.title}</strong>
          <small>
            <Clock3 size={13} /> {localEvent.date}
          </small>
          <small>
            <MapPin size={13} /> {localEvent.place}
          </small>
        </Link>
      </section>
      <section className="panel widget near-event">
        <div className="section-head">
          <h2>
            <UsersRound size={18} /> Comunidades
          </h2>
        </div>
        {communities.slice(0, 2).map((item) => (
          <Link key={item.name} to={routes.directory + '/comunidades'}>
            <strong>{item.name}</strong>
            <small>{item.place}</small>
          </Link>
        ))}
      </section>
    </aside>
  );
}
