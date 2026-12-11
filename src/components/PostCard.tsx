import { useEffect, useRef, useState } from 'react';
import {
  Ban,
  Bookmark,
  Ellipsis,
  Flag,
  Heart,
  Link2,
  MapPin,
  MessageCircle,
  Repeat2,
  Send,
  Share2,
  ThumbsUp,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { platforms, routes } from '../config/brand';
import { regionName } from '../config/regions';
import { useSocial } from '../context/SocialContext';
import type { Post } from '../types';
import { Avatar, Dialog, Media, PersonLink, relativeTime } from './ui';
import { ReelBadge } from './FeedTools';

export function PostCard({ post }: { post: Post }) {
  const social = useSocial();
  const { person, user, signedIn, saved, reactions, reports, setToast } =
    social;
  const profile = person(post.author);
  const [menu, setMenu] = useState(false);
  const [reactionsOpen, setReactionsOpen] = useState(false);
  const [dialog, setDialog] = useState<'share' | 'report' | 'block' | null>(
    null,
  );
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [text, setText] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);
  const hasReaction = Boolean(reactions[post.id]);
  const compact = post.stream === 'copucha';
  const isVisual = post.stream === 'fotogenicos';
  const LikeIcon = compact || isVisual ? Heart : ThumbsUp;
  const comments = post.comments.filter(
    (comment) => !social.blocked.includes(comment.author),
  );
  const permalink = new URL(window.location.href);
  permalink.hash = platforms[post.stream].path + '?publicacion=' + post.id;

  useEffect(() => {
    if (!menu) return;
    const close = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenu(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenu(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', escape);
    };
  }, [menu]);

  function asUser(action: () => void) {
    if (signedIn) action();
    else setToast('Ingresa con tu cuenta demo para interactuar');
  }

  function copyLink() {
    if (!navigator.clipboard) {
      setToast('Selecciona el enlace para copiarlo');
      return;
    }
    navigator.clipboard.writeText(permalink.href).then(
      () => setToast('Enlace copiado'),
      () => setToast('Selecciona el enlace para copiarlo'),
    );
  }

  return (
    <article
      className={'panel post ' + (compact ? 'post-compact' : '')}
      id={post.id}
    >
      <div className="post-head">
        <PersonLink id={post.author} size={42} />
        <div className="post-author">
          <Link to={routes.profile + '/' + post.author}>{profile.name}</Link>
          <div>
            {compact ? (
              '@' + profile.handle
            ) : (
              <>
                <MapPin size={12} />
                {regionName(post.region)}
              </>
            )}{' '}
            <span>·</span> {relativeTime(post.time)}
          </div>
        </div>
        <div className="relative" ref={menuRef}>
          <button
            className="icon-button"
            aria-label="Opciones de publicación"
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            <Ellipsis size={21} />
          </button>
          {menu && (
            <div className="popover post-menu">
              <button
                onClick={() => {
                  asUser(() => social.save(post.id));
                  setMenu(false);
                }}
              >
                <Bookmark size={16} />
                {saved.includes(post.id)
                  ? 'Quitar de guardados'
                  : 'Guardar publicación'}
              </button>
              <button
                onClick={() => {
                  asUser(() => setDialog('report'));
                  setMenu(false);
                }}
                disabled={reports.includes(post.id)}
              >
                <Flag size={16} />
                {reports.includes(post.id)
                  ? 'Denuncia registrada'
                  : 'Denunciar publicación'}
              </button>
              {post.author !== user.id && (
                <button
                  onClick={() => {
                    asUser(() => setDialog('block'));
                    setMenu(false);
                  }}
                >
                  <Ban size={16} /> Bloquear usuario
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      {post.original && (
        <p className="repost-label">
          <Repeat2 size={15} /> Republicación
        </p>
      )}
      <p className="post-text">
        {post.text.split(/(#[\p{L}\p{N}_]+)/gu).map((part, index) =>
          part.startsWith('#') ? (
            <Link
              key={index}
              to={
                platforms.copucha.path +
                '?tema=' +
                encodeURIComponent(part.slice(1))
              }
            >
              {part}
            </Link>
          ) : (
            part
          ),
        )}
      </p>
      {post.image && (
        <div className="post-photo">
          <Media
            image={post.image}
            alt={post.alt || 'Foto de la publicación'}
          />
          {post.reel && <ReelBadge />}
        </div>
      )}
      {!compact && (
        <div className="post-stats">
          <span>
            <span className="like-dot">
              <LikeIcon size={11} />
            </span>
            {post.likes + Number(hasReaction)} reacciones
          </span>
          <button onClick={() => setCommentsOpen(!commentsOpen)}>
            {comments.length}{' '}
            {comments.length === 1 ? 'comentario' : 'comentarios'}
          </button>
        </div>
      )}
      <div className="post-actions">
        <button
          className={hasReaction ? 'selected' : ''}
          aria-pressed={hasReaction}
          onClick={() =>
            asUser(() => social.react(post.id, reactions[post.id] || '👍'))
          }
          aria-label={hasReaction ? 'Quitar Me gusta' : 'Me gusta'}
        >
          {hasReaction ? (
            <span>{reactions[post.id]}</span>
          ) : (
            <LikeIcon size={18} />
          )}{' '}
          {compact ? post.likes + Number(hasReaction) : 'Me gusta'}
        </button>
        {!compact && !isVisual && (
          <button
            className="reaction-trigger"
            aria-label="Elegir reacción"
            aria-expanded={reactionsOpen}
            onClick={() => asUser(() => setReactionsOpen(!reactionsOpen))}
          >
            ⌄
          </button>
        )}
        <button
          aria-expanded={commentsOpen}
          onClick={() => setCommentsOpen(!commentsOpen)}
        >
          <MessageCircle size={18} />{' '}
          {compact ? comments.length : isVisual ? 'Comentar' : 'Comentar'}
        </button>
        <button
          onClick={() => setDialog('share')}
          aria-label={compact ? 'Republicar' : 'Compartir'}
        >
          {compact ? <Repeat2 size={19} /> : <Share2 size={17} />}{' '}
          {compact ? post.shares : 'Compartir'}
        </button>
        {(compact || isVisual) && (
          <button
            className={saved.includes(post.id) ? 'selected' : ''}
            aria-label="Guardar publicación"
            aria-pressed={saved.includes(post.id)}
            onClick={() => asUser(() => social.save(post.id))}
          >
            <Bookmark size={17} />
          </button>
        )}
      </div>
      {reactionsOpen && (
        <div className="emoji-row reaction-picker">
          {['👍', '❤️', '😂', '😮', '👏'].map((emoji) => (
            <button
              key={emoji}
              onClick={() => {
                social.react(post.id, emoji);
                setReactionsOpen(false);
              }}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
      {commentsOpen && (
        <section
          className="comments"
          aria-label={compact ? 'Respuestas' : 'Comentarios'}
        >
          {comments.length === 0 && (
            <small>
              Todavía no hay {compact ? 'respuestas' : 'comentarios'}.
            </small>
          )}
          {comments.map((comment) => (
            <div className="comment" key={comment.id}>
              <PersonLink id={comment.author} size={29} />
              <div>
                <Link to={routes.profile + '/' + comment.author}>
                  {person(comment.author).name}
                </Link>
                <p>{comment.text}</p>
              </div>
            </div>
          ))}
          {signedIn ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                social.comment(post.id, text);
                setText('');
              }}
            >
              <Avatar person={user} size={30} />
              <input
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder={
                  compact ? 'Escribe una respuesta…' : 'Escribe un comentario…'
                }
                aria-label={
                  compact ? 'Escribe una respuesta' : 'Escribe un comentario'
                }
                maxLength={500}
              />
              <button
                className="icon-button selected"
                disabled={!text.trim()}
                aria-label="Enviar comentario"
              >
                <Send size={17} />
              </button>
            </form>
          ) : (
            <Link to={routes.login}>Ingresa para responder</Link>
          )}
        </section>
      )}
      {dialog && (
        <Dialog
          title={
            dialog === 'share'
              ? compact
                ? 'Republicar'
                : 'Compartir publicación'
              : dialog === 'report'
                ? 'Denunciar publicación'
                : 'Bloquear usuario'
          }
          onClose={() => setDialog(null)}
        >
          {dialog === 'share' && (
            <div className="form-stack">
              <input
                aria-label="Enlace de la publicación"
                readOnly
                value={permalink.href}
                onFocus={(event) => event.currentTarget.select()}
              />
              <div className="wrap">
                <button className="secondary" onClick={copyLink}>
                  <Link2 size={17} /> Copiar enlace
                </button>
                <button
                  className="primary"
                  onClick={() =>
                    asUser(() => {
                      social.publish(
                        post.stream,
                        post.text,
                        post.image
                          ? {
                              image: post.image,
                              alt: post.alt || '',
                              reel: post.reel,
                            }
                          : undefined,
                        post.original || post.id,
                      );
                      setDialog(null);
                      setToast('Publicación compartida en tu perfil');
                    })
                  }
                >
                  <Repeat2 size={17} /> Compartir en mi perfil
                </button>
              </div>
            </div>
          )}
          {dialog === 'report' && (
            <div className="form-stack">
              <p>Se guardará una denuncia de demostración en este navegador.</p>
              <button
                className="primary"
                onClick={() => {
                  social.report(post.id);
                  setDialog(null);
                  setToast('Denuncia de demostración registrada');
                }}
              >
                Registrar denuncia
              </button>
            </div>
          )}
          {dialog === 'block' && (
            <div className="form-stack">
              <p>
                Ocultarás las publicaciones, perfiles y conversaciones de{' '}
                {profile.name} en esta demo.
              </p>
              <button
                className="danger"
                onClick={() => {
                  social.block(post.author);
                  setDialog(null);
                  setToast('Usuario bloqueado');
                }}
              >
                Bloquear a {profile.name}
              </button>
            </div>
          )}
        </Dialog>
      )}
    </article>
  );
}
