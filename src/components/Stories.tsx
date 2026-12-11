import { ArrowLeft, ArrowRight, Plus, Send, Trash2 } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { photo } from '../config/brand';
import { mediaChoices } from '../config/media';
import { useSocial } from '../context/SocialContext';
import { useOpenPanel } from '../context/WorkspacePanels';
import { storyAudiences, storyLifetime } from '../services/stories';
import type { StoryAudience } from '../types';
import { Avatar, Dialog, Media } from './ui';

export function StoriesRail() {
  const { user, visibleStories, person, dataSaver } = useSocial();
  const openPanel = useOpenPanel();
  const own = visibleStories.find(({ author }) => author === user.id);
  return (
    <section className="stories-block" aria-label="Historias de la comunidad">
      <div className="section-head">
        <h2>Historias</h2>
        <button
          className="text-button"
          onClick={() => openPanel({ kind: 'stories' })}
        >
          Ver historias <ArrowRight size={16} />
        </button>
      </div>
      <div className="stories">
        <button
          className="story add-story"
          onClick={() =>
            openPanel(
              own
                ? { kind: 'stories', story: own.id }
                : { kind: 'stories', publish: true },
            )
          }
        >
          <span className="story-avatar">
            <Avatar person={user} size={43} />
            {!own && <Plus size={15} />}
          </span>
          <span>Tu historia</span>
        </button>
        {visibleStories
          .filter(({ author }) => author !== user.id)
          .map((story) => (
            <button
              className={
                'story story-photo' +
                (!story.image || dataSaver ? ' story-text-only' : '') +
                (story.viewedBy.includes(user.id) ? ' story-viewed' : '')
              }
              key={story.id}
              aria-label={
                'Historia de ' +
                person(story.author).name +
                (story.viewedBy.includes(user.id) ? ', vista' : ', sin ver')
              }
              onClick={() => openPanel({ kind: 'stories', story: story.id })}
            >
              {story.image && !dataSaver && (
                <img
                  className="media"
                  src={photo(story.image)}
                  alt=""
                  loading="lazy"
                />
              )}
              <span className="story-person">
                <Avatar person={person(story.author)} size={28} />
              </span>
              <span>{person(story.author).name.split(' ')[0]}</span>
            </button>
          ))}
      </div>
    </section>
  );
}

export function StoriesDialog({
  initial,
  compose,
  close,
}: {
  initial?: string;
  compose?: boolean;
  close: () => void;
}) {
  const social = useSocial();
  const { user, visibleStories, person, viewStory } = social;
  const openPanel = useOpenPanel();
  const [selected, select] = useState(initial);
  const [publishing, setPublishing] = useState(Boolean(compose));
  const [reply, setReply] = useState('');
  const [feedback, setFeedback] = useState('');
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [audience, setAudience] = useState<StoryAudience>('comunidad');
  const index = visibleStories.findIndex(({ id }) => id === selected);
  const story = index >= 0 ? visibleStories[index] : undefined;
  const own = story?.author === user.id;

  useEffect(() => {
    if (story && !publishing) viewStory(story.id);
  }, [story, publishing, viewStory]);

  function choose(id?: string) {
    select(id);
    setPublishing(false);
    setReply('');
    setFeedback('');
  }

  function publish(event: FormEvent) {
    event.preventDefault();
    const id = social.publishStory(text, image || undefined, audience);
    if (id) {
      choose(id);
      setText('');
      setImage('');
    }
  }

  function sendReply(event: FormEvent) {
    event.preventDefault();
    if (!story || !social.replyToStory(story.id, reply)) return;
    setReply('');
    setFeedback('Respuesta enviada al chat.');
  }

  return (
    <Dialog
      className="stories-dialog"
      title={publishing ? 'Publicar historia' : 'Historias y estados'}
      onClose={close}
    >
      {publishing ? (
        <form className="form-stack" onSubmit={publish}>
          <label>
            Texto de la historia
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={140}
              rows={3}
            />
          </label>
          <label>
            Imagen de ejemplo
            <select
              value={image}
              onChange={(event) => setImage(event.target.value)}
            >
              <option value="">Sin imagen</option>
              {mediaChoices.map((item) => (
                <option key={item.image} value={item.image}>
                  {item.alt}
                </option>
              ))}
            </select>
          </label>
          <label>
            Visibilidad
            <select
              value={audience}
              onChange={(event) =>
                setAudience(event.target.value as StoryAudience)
              }
            >
              {Object.entries(storyAudiences).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <p className="muted">
            Visible durante 24 horas. Publicar reemplaza tu historia activa.
          </p>
          <div className="wrap">
            <button className="primary" disabled={!text.trim() && !image}>
              Publicar
            </button>
            <button
              className="secondary"
              type="button"
              onClick={() => choose()}
            >
              Ver historias
            </button>
          </div>
        </form>
      ) : story ? (
        <div
          className="story-viewer"
          onKeyDown={(event) => {
            if (
              event.target instanceof HTMLElement &&
              event.target.matches('input,textarea,select')
            )
              return;
            if (event.key === 'ArrowLeft' && index > 0)
              choose(visibleStories[index - 1].id);
            if (event.key === 'ArrowRight' && index + 1 < visibleStories.length)
              choose(visibleStories[index + 1].id);
          }}
        >
          <progress
            aria-label={
              'Historia ' + (index + 1) + ' de ' + visibleStories.length
            }
            value={index + 1}
            max={visibleStories.length}
          />
          <div className="story-viewer-author">
            <Avatar person={person(story.author)} size={33} />
            <div>
              <strong>{person(story.author).name}</strong>
              <small>
                Expira{' '}
                {new Date(story.createdAt + storyLifetime).toLocaleString(
                  'es-CL',
                  { dateStyle: 'short', timeStyle: 'short' },
                )}
              </small>
            </div>
          </div>
          {story.image && (
            <Media
              image={story.image}
              alt={story.text || 'Imagen de la historia'}
              className="story-viewer-media"
            />
          )}
          {story.text && <p className="story-viewer-text">{story.text}</p>}
          <div className="story-viewer-nav">
            <button
              className="icon-button"
              aria-label="Historia anterior"
              disabled={index === 0}
              onClick={() => choose(visibleStories[index - 1].id)}
            >
              <ArrowLeft size={21} />
            </button>
            <button className="text-button" onClick={() => choose()}>
              Todas las historias
            </button>
            <button
              className="icon-button"
              aria-label="Historia siguiente"
              disabled={index + 1 === visibleStories.length}
              onClick={() => choose(visibleStories[index + 1].id)}
            >
              <ArrowRight size={21} />
            </button>
          </div>
          {own ? (
            <div className="story-owner-actions">
              <small>
                {storyAudiences[story.audience]} · {story.viewedBy.length}{' '}
                visualizaciones ·{' '}
                {social.chats.reduce(
                  (count, chat) =>
                    count +
                    chat.messages.filter(({ storyId }) => storyId === story.id)
                      .length,
                  0,
                )}{' '}
                respuestas
              </small>
              <button
                className="icon-button"
                aria-label="Eliminar mi historia"
                onClick={() => {
                  social.removeOwnStory(story.id);
                  choose();
                }}
              >
                <Trash2 size={17} />
              </button>
            </div>
          ) : (
            <>
              <form className="story-reply" onSubmit={sendReply}>
                <input
                  aria-label="Responder a la historia"
                  placeholder="Responder al chat…"
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  maxLength={2000}
                />
                <button
                  className="primary icon-button"
                  aria-label="Enviar respuesta"
                  disabled={!reply.trim()}
                >
                  <Send size={18} />
                </button>
              </form>
              {feedback && (
                <div className="split">
                  <p role="status">{feedback}</p>
                  <button
                    className="text-button"
                    onClick={() =>
                      openPanel({ kind: 'chat', conversation: story.author })
                    }
                  >
                    Abrir conversación <ArrowRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="form-stack">
          {selected && (
            <p role="status">Esta historia ya no está disponible.</p>
          )}
          <button className="primary" onClick={() => setPublishing(true)}>
            <Plus size={17} /> Publicar historia o estado
          </button>
          <div className="story-dialog-list">
            {visibleStories.map((item) => (
              <button
                key={item.id}
                className="story-dialog-person"
                onClick={() => choose(item.id)}
              >
                <Avatar person={person(item.author)} size={34} />
                <span>
                  {item.author === user.id
                    ? 'Tu historia'
                    : person(item.author).name}
                </span>
                <ArrowRight size={16} />
              </button>
            ))}
            {!visibleStories.length && (
              <p className="muted">Aún no hay historias activas.</p>
            )}
          </div>
        </div>
      )}
    </Dialog>
  );
}
