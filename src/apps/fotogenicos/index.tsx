import {
  Camera,
  Clapperboard,
  Grid3X3,
  ImagePlus,
  Images,
  UserPlus,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { platforms, routes } from '../../config/brand';
import { useSocial } from '../../context/SocialContext';
import { Composer, Filters, Stories } from '../../components/FeedTools';
import { PostCard } from '../../components/PostCard';
import { Dialog, Empty, Media, PersonLink } from '../../components/ui';

export default function Fotogenicos() {
  const { feed, visiblePeople, following, follow, signedIn, setToast } =
    useSocial();
  const [params] = useSearchParams();
  const id = params.get('publicacion');
  const [tab, setTab] = useState<'feed' | 'grid' | 'reels'>('feed');
  const [compose, setCompose] = useState(false);
  const all = feed('fotogenicos', '', !id);
  const posts = all.filter(
    (post) => (!id || post.id === id) && (id || tab !== 'reels' || post.reel),
  );
  const tabs = [
    { id: 'feed', name: 'Feed', icon: Images },
    { id: 'grid', name: 'Explorar', icon: Grid3X3 },
    { id: 'reels', name: 'Reels', icon: Clapperboard },
  ] as const;
  return (
    <div className="split-layout visual-layout">
      <div className="feed-column">
        <div className="page-title">
          <div>
            <span className="app-title-icon">
              <Camera size={23} />
            </span>
            <h1>{platforms.fotogenicos.name}</h1>
            <p>Chile a través de otros ojos.</p>
          </div>
          {id ? (
            <Link to={platforms.fotogenicos.path}>Volver al feed</Link>
          ) : (
            <button className="primary" onClick={() => setCompose(true)}>
              <ImagePlus size={17} /> Crear
            </button>
          )}
        </div>
        {!id && (
          <>
            <Stories />
            <div className="inline-tabs" aria-label="Vistas de Fotogénicos">
              {tabs.map(({ id: key, name, icon: Icon }) => (
                <button
                  key={key}
                  aria-pressed={tab === key}
                  className={tab === key ? 'active' : ''}
                  onClick={() => setTab(key)}
                >
                  <Icon size={17} />
                  {name}
                </button>
              ))}
            </div>
            <Filters />
          </>
        )}
        {tab === 'grid' && !id ? (
          <div className="photo-grid">
            {posts
              .filter((post) => post.image)
              .map((post) => (
                <div key={post.id}>
                  <Media image={post.image!} alt={post.alt || ''} />
                  <Link
                    className="grid-link"
                    aria-label={'Abrir publicación: ' + post.alt}
                    to={'?publicacion=' + post.id}
                  >
                    <Camera size={17} />
                  </Link>
                </div>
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
            <Composer stream="fotogenicos" />
          </Dialog>
        )}
      </div>
      <aside className="right-sidebar">
        <section className="panel widget suggestions">
          <div className="section-head">
            <h2>
              <Camera size={18} /> Creadores
            </h2>
          </div>
          <p className="widget-sub">Descubre miradas de distintas regiones.</p>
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
    </div>
  );
}
