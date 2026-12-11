import {
  CalendarDays,
  Compass,
  Hash,
  Image,
  MapPin,
  MessageCircle,
  Store,
  Users,
  UsersRound,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { platforms, routes } from '../../config/brand';
import { regions, regionName } from '../../config/regions';
import { useSocial } from '../../context/SocialContext';
import { Filters } from '../../components/FeedTools';
import { PlatformMark } from '../../components/PlatformMark';
import { Media, PersonLink } from '../../components/ui';
import paths from '../../data/map-paths.json';
import { regionalDemo } from '../../data/regional';

const map = paths as Record<string, string>;

export default function Explora() {
  const [params, setParams] = useSearchParams();
  const social = useSocial();
  const active = regions.find(
    (region) =>
      region.id === params.get('region') ||
      (!params.has('region') &&
        region.id ===
          (social.selectedRegion ||
            (social.scope === 'Mi región' || social.scope === 'Mi comuna'
              ? social.user.region
              : ''))),
  );
  const [tab, setTab] = useState('Todo');
  const content = useRef<HTMLElement>(null);
  const data = active ? regionalDemo(active.id) : null;
  const regionPosts = active
    ? social.feed().filter((post) => post.region === active.id)
    : [];
  const profiles = active
    ? social.visiblePeople.filter(
        (person) =>
          person.region === active.id &&
          (social.scope !== 'Mi comuna' ||
            person.commune === social.user.commune) &&
          (social.scope !== 'Siguiendo' ||
            social.following.includes(person.id)),
      )
    : [];

  function select(id: string) {
    social.setSelectedRegion(id);
    setParams(id ? { region: id } : {});
    setTab('Todo');
    if (id && window.matchMedia('(max-width: 720px)').matches) {
      requestAnimationFrame(() =>
        content.current?.scrollIntoView({ block: 'start' }),
      );
    }
  }

  const categories =
    data && active
      ? [
          {
            label: 'Personas',
            icon: Users,
            label2: profiles.length
              ? profiles.map((profile) => profile.name).join(', ')
              : 'Personas interesadas en ' + data.craft,
            detail: profiles.length
              ? 'Perfiles de la demo disponibles'
              : 'Ejemplo de la comunidad local',
            path: routes.directory + '/amigos',
          },
          {
            label: 'Publicaciones',
            icon: MessageCircle,
            label2: regionPosts.length
              ? regionPosts[0].text
              : '¿Qué rincones de ' + data.place + ' recomiendas visitar?',
            detail: 'Conversación de ejemplo',
            path: regionPosts.length
              ? platforms[regionPosts[0].stream].path +
                '?publicacion=' +
                regionPosts[0].id
              : '/',
          },
          {
            label: 'Fotografías',
            icon: Image,
            label2: 'Miradas de ' + active.name,
            detail: 'Galería regional',
            path: platforms.fotogenicos.path,
          },
          {
            label: 'Comunidades',
            icon: UsersRound,
            label2: 'Comunidad de ' + data.craft,
            detail: 'Personas que comparten datos y experiencias',
            path: routes.directory + '/comunidades',
          },
          {
            label: 'Tendencias',
            icon: Hash,
            label2: '#HechoEnRegiones',
            detail: 'Descubre lo que pasa fuera de tu comuna',
            path: platforms.copucha.path + '?tema=HechoEnRegiones',
          },
          {
            label: 'Eventos',
            icon: CalendarDays,
            label2: data.event,
            detail: data.place + ' · Evento de ejemplo',
            path: routes.directory + '/eventos',
          },
          {
            label: 'Emprendimientos',
            icon: Store,
            label2: 'Hecho en ' + data.place,
            detail: 'Proyecto ficticio de ' + data.craft,
          },
          {
            label: 'Grupos',
            icon: UsersRound,
            label2: 'Datos y panoramas de ' + data.place,
            detail: 'Grupo regional de ejemplo',
            path: routes.directory + '/grupos',
          },
        ]
      : [];

  return (
    <div className="explore-page">
      <div className="page-title atlas-masthead">
        <div>
          <span className="app-title-icon">
            <PlatformMark symbol={platforms.regiones.symbol} size={26} />
          </span>
          <h1>{platforms.regiones.name}</h1>
          <p>16 regiones y 346 comunas por descubrir.</p>
        </div>
        <Link className="secondary" to={routes.settings}>
          <MapPin size={16} /> Mi región y comuna
        </Link>
      </div>
      <Filters
        onChange={() => {
          setParams({});
          setTab('Todo');
        }}
      />
      <div className="explore-layout">
        <section className="panel map-panel">
          <div className="section-head">
            <h2>Mapa de Chile</h2>
            {active && (
              <button className="text-button" onClick={() => select('')}>
                Ver todo
              </button>
            )}
          </div>
          <div className="map-controls">
            <svg
              className="chile-map"
              viewBox="10 6 205 505"
              aria-label="Mapa interactivo de las 16 regiones de Chile"
            >
              <rect
                x="16"
                y="165"
                width="54"
                height="52"
                rx="5"
                className="inset-frame"
              />
              <rect
                x="16"
                y="246"
                width="54"
                height="52"
                rx="5"
                className="inset-frame"
              />
              <text x="22" y="178">
                Rapa Nui
              </text>
              <text x="21" y="259">
                J. Fernández
              </text>
              {regions.map((region, index) => (
                <path
                  key={region.id}
                  d={map[region.id]}
                  fillRule="evenodd"
                  role="button"
                  tabIndex={0}
                  aria-label={region.name}
                  aria-pressed={active?.id === region.id}
                  className={
                    (active?.id === region.id ? 'active' : '') +
                    (index % 2 ? ' alternate' : '')
                  }
                  onClick={() => select(region.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      select(region.id);
                    }
                  }}
                >
                  <title>{region.name}</title>
                </path>
              ))}
            </svg>
            <div className="region-list" aria-label="Regiones de Chile">
              {regions.map((region) => (
                <button
                  key={region.id}
                  aria-pressed={active?.id === region.id}
                  className={active?.id === region.id ? 'active' : ''}
                  onClick={() => select(region.id)}
                >
                  {region.name}
                </button>
              ))}
            </div>
          </div>
          <small>Cartografía referencial · Natural Earth</small>
        </section>
        <section
          className="regional-content"
          aria-label="Contenido regional"
          ref={content}
        >
          {active && data ? (
            <>
              <div className="regional-hero panel">
                <Media
                  image={data.photo}
                  alt={'Escena representativa de ' + active.name}
                />
                <div>
                  <span>
                    <MapPin size={15} /> {data.place}
                  </span>
                  <h2>{regionName(active.id)}</h2>
                  <p>
                    {active.communes.length} comunas · Contenido de demostración
                  </p>
                </div>
              </div>
              <div className="topic-tabs">
                <button
                  aria-pressed={tab === 'Todo'}
                  className={'secondary ' + (tab === 'Todo' ? 'selected' : '')}
                  onClick={() => setTab('Todo')}
                >
                  Todo
                </button>
                {categories.map((item) => (
                  <button
                    className={
                      'secondary ' + (tab === item.label ? 'selected' : '')
                    }
                    aria-pressed={tab === item.label}
                    key={item.label}
                    onClick={() => setTab(item.label)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="regional-grid">
                {categories
                  .filter((item) => tab === 'Todo' || item.label === tab)
                  .map(({ label, icon: Icon, label2, detail, path }) => (
                    <article className="panel regional-card" key={label}>
                      <h3>
                        <Icon size={17} />
                        {label}
                      </h3>
                      <strong>{label2}</strong>
                      <p>{detail}</p>
                      {label === 'Personas' && profiles.length > 0 && (
                        <div className="wrap">
                          {profiles.map((profile) => (
                            <PersonLink
                              key={profile.id}
                              id={profile.id}
                              size={32}
                            />
                          ))}
                        </div>
                      )}
                      {path && (
                        <Link to={path}>Abrir {label.toLowerCase()} →</Link>
                      )}
                    </article>
                  ))}
              </div>
            </>
          ) : (
            <div className="atlas-intro">
              <Compass size={36} />
              <h2>Elige una región</h2>
              <p>
                Explora el mapa o selecciona una región en la lista para ver sus
                fotografías, comunidades, eventos y emprendimientos de ejemplo.
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
