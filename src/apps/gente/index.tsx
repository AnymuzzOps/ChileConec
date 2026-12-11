import { ArrowRight, Compass, MapPin } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { brand, platforms } from '../../config/brand';
import { useSocial } from '../../context/SocialContext';
import { Composer, Filters, Stories } from '../../components/FeedTools';
import { PostCard } from '../../components/PostCard';
import { Empty, Media } from '../../components/ui';
import { LeftSidebar, RightSidebar } from './Sidebars';

export default function Gente() {
  const { feed } = useSocial();
  const [params] = useSearchParams();
  const id = params.get('publicacion');
  const posts = feed('gente', '', !id).filter((post) => !id || post.id === id);
  return (
    <div className="three-column">
      <LeftSidebar />
      <div className="feed-column">
        {!id && (
          <>
            <section className="community-hero">
              <Media
                image="hero"
                alt="Vista de un valle de la Patagonia chilena"
                eager
              />
              <div className="hero-content">
                <span className="hero-location">
                  <MapPin size={14} /> CHILE, DE NORTE A SUR
                </span>
                <h1>
                  {brand.slogan.split('. ')[0]}.<br />
                  {brand.slogan.split('. ')[1]}
                </h1>
                <Link to={platforms.regiones.path}>
                  <Compass size={16} /> {platforms.regiones.name}
                  <ArrowRight size={15} />
                </Link>
              </div>
              <span className="sr-only">{brand.name}</span>
            </section>
            <Stories />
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
