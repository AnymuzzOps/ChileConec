import { ArrowRight } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { brand, platforms, routes } from '../../config/brand';
import { useSocial } from '../../context/SocialContext';
import { StoriesRail } from '../../components/Stories';
import { Composer, Filters } from '../../components/FeedTools';
import { PostCard } from '../../components/PostCard';
import { Empty, Media } from '../../components/ui';
import { PlatformMark } from '../../components/PlatformMark';
import { LeftSidebar, RightSidebar } from './Sidebars';

export default function Gente() {
  const { feed } = useSocial();
  const [params] = useSearchParams();
  const id = params.get('publicacion');
  const posts = feed('gente', '', !id).filter((post) => !id || post.id === id);
  return (
    <div className="three-column gente-home">
      <LeftSidebar />
      <div className="feed-column">
        {!id && (
          <>
            <section className="community-hero">
              <div className="hero-content">
                <div className="hero-platform">
                  <PlatformMark symbol={platforms.gente.symbol} size={21} />
                  {platforms.gente.name}
                </div>
                <h1>
                  {brand.slogan.split('. ')[0]}.<br />
                  {brand.slogan.split('. ')[1]}
                </h1>
                <Link to={routes.directory + '/comunidades'}>
                  Ver comunidades
                  <ArrowRight size={17} />
                </Link>
              </div>
              <figure className="hero-image">
                <Media
                  image="hero"
                  alt="Valle y cordillera de la Patagonia chilena al atardecer"
                  eager
                />
                <figcaption>Patagonia chilena</figcaption>
              </figure>
            </section>
            <StoriesRail />
            <Composer stream="gente" />
            <div className="feed-heading">
              <h2>Tu inicio</h2>
              <Filters />
            </div>
          </>
        )}
        {id && (
          <div className="section-head">
            <h1>Publicación</h1>
            <Link to="/">Volver al inicio</Link>
          </div>
        )}
        <div className="post-list">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
        {!posts.length && (
          <Empty>
            {id
              ? 'Esta publicación no está disponible.'
              : 'Aún no hay publicaciones con estos filtros.'}
          </Empty>
        )}
      </div>
      <RightSidebar />
    </div>
  );
}
