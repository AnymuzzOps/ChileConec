import {
  ArrowRight,
  CalendarDays,
  MapPin,
  Store,
  UsersRound,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { platforms, routes } from '../../config/brand';
import { useSocial } from '../../context/SocialContext';
import { communities, events } from '../../data/demo';
import { LeftSidebar, RightSidebar, menu } from './Sidebars';
import { Empty, PersonLink } from '../../components/ui';
import { PostCard } from '../../components/PostCard';

export default function Directory() {
  const { section } = useParams();
  const {
    feed,
    saved,
    visiblePeople,
    following,
    follow,
    selectedRegion,
    joined,
    join,
    signedIn,
    setToast,
  } = useSocial();
  const title =
    menu.find((item) => item.path.endsWith('/' + section))?.name || 'Gente';
  const eventItems = events.filter(
    (event) => !selectedRegion || event.region === selectedRegion,
  );
  const communityItems = communities.filter(
    (item) => !selectedRegion || item.region === selectedRegion,
  );
  const activity = (name: string) =>
    signedIn
      ? join(name)
      : setToast('Ingresa con la cuenta demo para participar');
  return (
    <div className="three-column">
      <LeftSidebar />
      <section className="feed-column">
        <div className="page-title">
          <h1>{title}</h1>
          <Link to="/">
            {platforms.gente.name} <ArrowRight size={16} />
          </Link>
        </div>
        {section === 'amigos' && (
          <div className="panel directory-list">
            {visiblePeople.map((person) => (
              <div key={person.id}>
                <PersonLink id={person.id} />
                <Link
                  className="directory-name"
                  to={routes.profile + '/' + person.id}
                >
                  {person.name}
                  <small>{person.commune}</small>
                </Link>
                <button
                  className="secondary"
                  onClick={() =>
                    signedIn
                      ? follow(person.id)
                      : setToast('Ingresa para seguir personas')
                  }
                >
                  {following.includes(person.id) ? 'Siguiendo' : 'Seguir'}
                </button>
              </div>
            ))}
          </div>
        )}
        {section === 'guardados' && (
          <div className="post-list">
            {feed(undefined, '', false)
              .filter((post) => saved.includes(post.id))
              .map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            {!feed(undefined, '', false).some((post) =>
              saved.includes(post.id),
            ) && (
              <Empty>
                Guarda publicaciones desde su menú para encontrarlas aquí.
              </Empty>
            )}
          </div>
        )}
        {(section === 'grupos' || section === 'comunidades') && (
          <div className="panel directory-list">
            {communityItems.map((item) => (
              <div key={item.name}>
                <span className="directory-icon">
                  <UsersRound size={21} />
                </span>
                <div className="directory-name">
                  {item.name}
                  <small>
                    {item.place} · {item.detail}
                  </small>
                </div>
                <button
                  className="secondary"
                  onClick={() => activity(item.name)}
                >
                  {joined.includes(item.name) ? 'Salir' : 'Unirme'}
                </button>
              </div>
            ))}
            {!communityItems.length && (
              <Empty>Aún no hay comunidades de ejemplo en esta región.</Empty>
            )}
          </div>
        )}
        {section === 'eventos' && (
          <div className="panel directory-list">
            {eventItems.map((item) => (
              <div key={item.title}>
                <span className="directory-icon">
                  <CalendarDays size={21} />
                </span>
                <div className="directory-name">
                  {item.title}
                  <small>
                    {item.date} · {item.place}
                  </small>
                  <p>{item.detail}</p>
                </div>
                <button
                  className="secondary"
                  onClick={() => activity(item.title)}
                >
                  {joined.includes(item.title)
                    ? 'Me interesa ✓'
                    : 'Me interesa'}
                </button>
              </div>
            ))}
            {!eventItems.length && (
              <Empty>Aún no hay eventos de ejemplo en esta región.</Empty>
            )}
          </div>
        )}
        {section === 'marketplace' && (
          <div className="panel feature-note">
            <Store size={28} />
            <h2>Próximamente</h2>
            <p>
              La compraventa se incorporará en una fase posterior. Ya puedes
              descubrir emprendimientos ficticios en Explora Chile.
            </p>
            <Link className="secondary" to={platforms.regiones.path}>
              <MapPin size={16} /> Explorar emprendimientos
            </Link>
          </div>
        )}
      </section>
      <RightSidebar />
    </div>
  );
}
