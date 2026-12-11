import {
  ArrowUpRight,
  Clapperboard,
  Grid3X3,
  ImagePlus,
  Images,
  UserPlus,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { regionName } from '../../config/regions';
import { platforms, routes } from '../../config/brand';
import { useSocial } from '../../context/SocialContext';
import { StoriesRail } from '../../components/Stories';
import { Composer, Filters } from '../../components/FeedTools';
import { PostCard } from '../../components/PostCard';
import { Dialog, Empty, Media, PersonLink } from '../../components/ui';
import { PlatformMark } from '../../components/PlatformMark';
import { photoView, type PhotoView } from './views';

export default function Fotogenicos() {
  const { feed, visiblePeople, following, follow, signedIn, setToast, person } =
    useSocial();
  const [params, setParams] = useSearchParams();
  const id = params.get('publicacion');
  const tab = photoView(params.get('vista'));
  function changeView(view: PhotoView) {
    setParams(view === 'grid' ? {} : { vista: view });
  }
  const [compose, setCompose] = useState(false);
  const all = feed('fotogenicos', '', !id);
  const posts = all.filter(
    (post) => (!id || post.id === id) && (id || tab !== 'reels' || post.reel),
  );
  const tabs = [
    { id: 'grid', name: 'Explorar', icon: Grid3X3 },
    { id: 'feed', name: 'Feed', icon: Images },
    { id: 'reels', name: 'Reels', icon: Clapperboard },
  ] as const;
  return (
    <div
      className={
        'visual-layout photo-edition' +
        (id || tab !== 'grid' ? ' photo-feed-view' : '')
      }
    >
      <header className="page-title photo-masthead">
        <div>
          <span className="app-title-icon">
            <PlatformMark symbol={platforms.fotogenicos.symbol} size={25} />
          </span>
          <h1>{platforms.fotogenicos.name}</h1>
        </div>
        {id ? (
          <Link
            to={
              platforms.fotogenicos.path +
              (tab === 'grid' ? '' : '?vista=' + tab)
            }
          >
            Volver a{' '}
            {tab === 'grid'
              ? 'la galería'
              : tab === 'feed'
                ? 'la vista Feed'
                : 'Reels'}
          </Link>
        ) : (
          <button className="primary" onClick={() => setCompose(true)}>
            <ImagePlus size={18} /> Crear
          </button>
        )}
      </header>
      {!id && (
        <div className="photo-toolbar">
          <div
            className="inline-tabs view-tabs"
            aria-label="Vistas de Fotogénicos"
          >
            {tabs.map(({ id: key, name, icon: Icon }) => (
              <button
                key={key}
                aria-pressed={tab === key}
                className={tab === key ? 'active' : ''}
                onClick={() => changeView(key)}
              >
                <Icon size={17} /> {name}
              </button>
            ))}
          </div>
          <Filters />
        </div>
      )}
      <div className="feed-column photo-content">
        {tab === 'grid' && !id ? (
          <div className="photo-mosaic" aria-label="Galería de publicaciones">
            {posts
              .filter((post) => post.image)
              .map((post) => (
                <article className="photo-piece" key={post.id}>
                  <div className="photo-frame">
                    <Media image={post.image!} alt={post.alt || ''} />
                  </div>
                  <Link
                    className="photo-caption"
                    aria-label={'Abrir publicación: ' + (post.alt || post.text)}
                    to={'?publicacion=' + post.id}
                  >
                    <div>
                      <strong>{post.alt || post.text}</strong>
                      <small>
                        {person(post.author).name} · {regionName(post.region)}
                      </small>
                    </div>
                    <ArrowUpRight size={18} />
                  </Link>
                </article>
              ))}
          </div>
        ) : (
          <div className={'post-list ' + (tab === 'reels' ? 'reel-feed' : '')}>
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
        {!posts.length && (
          <Empty>
            {id
              ? 'Esta publicación no está disponible.'
              : 'No hay publicaciones con estos filtros.'}
          </Empty>
        )}
        {compose && (
          <Dialog
            title="Nueva publicación visual"
            onClose={() => setCompose(false)}
          >
            <Composer
              stream="fotogenicos"
              onPublish={() => {
                setCompose(false);
                changeView('feed');
              }}
            />
          </Dialog>
        )}
      </div>
      {!id && (
        <aside className="photo-credits">
          <StoriesRail />
          <section className="panel widget suggestions">
            <div className="section-head">
              <h2>Creadores</h2>
            </div>
            {visiblePeople.slice(0, 6).map((person) => (
              <div key={person.id}>
                <PersonLink id={person.id} size={38} />
                <Link
                  className="person-name"
                  to={routes.profile + '/' + person.id}
                >
                  {person.name}
                  <small>{person.commune}</small>
                </Link>
                <button
                  className={
                    'icon-button ' +
                    (following.includes(person.id) ? 'selected' : '')
                  }
                  aria-pressed={following.includes(person.id)}
                  aria-label={
                    (following.includes(person.id)
                      ? 'Dejar de seguir a '
                      : 'Seguir a ') + person.name
                  }
                  onClick={() =>
                    signedIn
                      ? follow(person.id)
                      : setToast(
                          'Ingresa con la cuenta demo para seguir personas',
                        )
                  }
                >
                  <UserPlus size={17} />
                </button>
              </div>
            ))}
          </section>
        </aside>
      )}
    </div>
  );
}
