import { ArrowUpDown, Hash, Search } from 'lucide-react';
import { useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { platforms } from '../../config/brand';
import { useSocial } from '../../context/SocialContext';
import { Composer, Filters } from '../../components/FeedTools';
import { PostCard } from '../../components/PostCard';
import { Empty } from '../../components/ui';
import { topics } from '../../data/demo';
import { PlatformMark } from '../../components/PlatformMark';
import { Trends } from '../gente/Sidebars';

export default function Copucha() {
  const { feed } = useSocial();
  const trends = useRef<HTMLElement>(null);
  const [params, setParams] = useSearchParams();
  const query = params.get('tema') || '';
  const id = params.get('publicacion');
  const posts = feed('copucha', query, !id).filter(
    (post) => !id || post.id === id,
  );
  return (
    <div className="copucha-layout editorial-layout">
      <header className="editorial-masthead">
        <div>
          <span className="editorial-mark">
            <PlatformMark symbol={platforms.copucha.symbol} size={28} />
          </span>
          <h1>{platforms.copucha.name}</h1>
        </div>
        {!id && (
          <button
            className="trends-jump"
            onClick={() => {
              trends.current?.focus({ preventScroll: true });
              trends.current?.scrollIntoView({ block: 'start' });
            }}
          >
            <Hash size={15} /> Tendencias
          </button>
        )}
        {id ? (
          <Link to={platforms.copucha.path}>Volver al feed</Link>
        ) : (
          <label className="local-search">
            <Search size={18} />
            <input
              aria-label="Buscar en Copucha"
              placeholder="Buscar conversaciones o hashtags"
              value={query}
              onChange={(event) =>
                setParams(
                  event.target.value ? { tema: event.target.value } : {},
                  { replace: true },
                )
              }
            />
          </label>
        )}
      </header>
      <div className="feed-column editorial-feed">
        {!id && (
          <>
            <div className="section-head timeline-title">
              <h2>{query ? 'Resultados' : 'Conversación reciente'}</h2>
              <span>
                <ArrowUpDown size={14} /> Más recientes
              </span>
            </div>
            <Filters />
            <Composer stream="copucha" />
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
      <aside
        className="right-sidebar"
        ref={trends}
        tabIndex={-1}
        aria-label="Tendencias de Copucha"
      >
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
