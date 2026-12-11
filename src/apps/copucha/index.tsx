import { ArrowUpDown, Hash, MessagesSquare, Search } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { platforms } from '../../config/brand';
import { useSocial } from '../../context/SocialContext';
import { Composer, Filters } from '../../components/FeedTools';
import { PostCard } from '../../components/PostCard';
import { Empty } from '../../components/ui';
import { topics } from '../../data/demo';
import { Trends } from '../gente/Sidebars';

export default function Copucha() {
  const { feed } = useSocial();
  const [params, setParams] = useSearchParams();
  const query = params.get('tema') || '';
  const id = params.get('publicacion');
  const posts = feed('copucha', query, !id).filter(
    (post) => !id || post.id === id,
  );
  return (
    <div className="split-layout copucha-layout">
      <div className="feed-column">
        <div className="page-title">
          <div>
            <span className="app-title-icon">
              <MessagesSquare size={23} />
            </span>
            <h1>{platforms.copucha.name}</h1>
            <p>La conversación va de norte a sur.</p>
          </div>
          {id && <Link to={platforms.copucha.path}>Volver al feed</Link>}
        </div>
        {!id && (
          <>
            <Composer stream="copucha" />
            <label className="local-search">
              <Search size={18} />
              <input
                aria-label="Buscar en Copucha"
                placeholder="Busca publicaciones y hashtags"
                value={query}
                onChange={(event) =>
                  setParams(
                    event.target.value ? { tema: event.target.value } : {},
                    { replace: true },
                  )
                }
              />
            </label>
            <Filters />
            <div className="section-head timeline-title">
              <h2>{query ? 'Resultados' : 'Conversación reciente'}</h2>
              <span>
                <ArrowUpDown size={14} /> Más recientes
              </span>
            </div>
          </>
        )}
        <div className="post-list compact-list">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
        {!posts.length && (
          <Empty>
            {id
              ? 'Esta publicación no está disponible.'
              : 'No hay conversaciones que coincidan con tu búsqueda.'}
          </Empty>
        )}
      </div>
      <aside className="right-sidebar">
        <Trends />
        <Trends regional />
        <section className="panel widget">
          <div className="section-head">
            <h2>
              <Hash size={18} /> Temas populares
            </h2>
          </div>
          <div className="topic-tabs">
            {topics.map((topic) => (
              <Link
                className="secondary"
                key={topic.tag}
                to={'?tema=' + topic.tag.slice(1)}
              >
                {topic.tag}
              </Link>
            ))}
          </div>
        </section>
      </aside>
    </div>
  );
}
