import { useState, type FormEvent } from 'react';
import {
  Camera,
  ChevronRight,
  CirclePlay,
  Globe2,
  ImagePlus,
  MapPin,
  Plus,
  Smile,
  UserCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { scopes, regionName } from '../config/regions';
import { routes } from '../config/brand';
import { useSocial } from '../context/SocialContext';
import { stories } from '../data/demo';
import type { Stream } from '../types';
import { Avatar, Dialog, Media } from './ui';

export function Filters({ onChange }: { onChange?: () => void } = {}) {
  const { signedIn, scope, setScope, selectedRegion, setSelectedRegion } =
    useSocial();
  const icons = [Globe2, MapPin, MapPin, UserCheck];
  return (
    <div className="filter-row" aria-label="Filtrar publicaciones">
      {scopes.map((option, index) => {
        const Icon = icons[index];
        return (
          <button
            key={option}
            disabled={!signedIn && option !== 'Todo Chile'}
            className={scope === option && !selectedRegion ? 'active' : ''}
            aria-pressed={scope === option && !selectedRegion}
            onClick={() => {
              setScope(option);
              onChange?.();
            }}
          >
            <Icon size={15} />
            {option}
          </button>
        );
      })}
      {selectedRegion && (
        <button
          className="active"
          onClick={() => {
            setSelectedRegion('');
            onChange?.();
          }}
        >
          {regionName(selectedRegion)} ×
        </button>
      )}
    </div>
  );
}

export const mediaChoices = [
  { image: 'paine', alt: 'Montañas y lago de Torres del Paine' },
  { image: 'valparaiso', alt: 'Cerros de Valparaíso' },
  { image: 'atacama', alt: 'Atardecer en el desierto de Atacama' },
  { image: 'osorno', alt: 'Volcán Osorno frente al lago' },
  { image: 'bosque', alt: 'Sendero en el bosque austral' },
  { image: 'empanadas', alt: 'Empanadas horneadas' },
  { image: 'feria', alt: 'Feria de artesanía chilena' },
  { image: 'perro', alt: 'Perro paseando por la costa' },
  { image: 'chiloe', alt: 'Palafitos de Chiloé' },
];

export function Composer({
  stream,
  onPublish,
}: {
  stream: Stream;
  onPublish?: () => void;
}) {
  const { user, signedIn, publish, setToast } = useSocial();
  const [text, setText] = useState('');
  const [image, setImage] = useState('');
  const [showMedia, setShowMedia] = useState(stream === 'fotogenicos');
  const [reel, setReel] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const limit = stream === 'copucha' ? 280 : 2000;
  const canSend = Boolean(text.trim() && (stream !== 'fotogenicos' || image));

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!canSend) return;
    const media = mediaChoices.find((item) => item.image === image);
    publish(stream, text, media ? { ...media, reel } : undefined);
    setText('');
    setImage('');
    setReel(false);
    setShowEmoji(false);
    setToast('Publicación creada');
    onPublish?.();
  }

  if (!signedIn)
    return (
      <div className="panel prompt">
        <Link to={routes.login}>Ingresa con tu cuenta demo</Link> para publicar.
      </div>
    );

  return (
    <form className={'panel composer composer-' + stream} onSubmit={submit}>
      <div className="compose-line">
        <Avatar person={user} size={41} />
        <textarea
          aria-label="Texto de la publicación"
          rows={stream === 'copucha' ? 2 : 1}
          placeholder={
            stream === 'copucha'
              ? '¿De qué se habla hoy?'
              : stream === 'fotogenicos'
                ? 'Escribe un pie de foto…'
                : '¿Qué estás pensando, ' + user.name.split(' ')[0] + '?'
          }
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={limit}
        />
      </div>
      {showMedia && (
        <div className="compose-options">
          <label>
            <span>Galería de ejemplo</span>
            <select
              value={image}
              onChange={(event) => setImage(event.target.value)}
              aria-label="Foto de ejemplo"
            >
              <option value="">Elige una foto</option>
              {mediaChoices.map((item) => (
                <option key={item.image} value={item.image}>
                  {item.alt}
                </option>
              ))}
            </select>
          </label>
          {stream === 'fotogenicos' && (
            <label className="check">
              <input
                type="checkbox"
                checked={reel}
                onChange={(event) => setReel(event.target.checked)}
              />{' '}
              Reel simulado
            </label>
          )}
        </div>
      )}
      {showEmoji && (
        <div className="emoji-row" aria-label="Añadir emoji">
          {['😊', '❤️', '👏', '🏔️', '☀️', '🇨🇱'].map((emoji) => (
            <button
              type="button"
              key={emoji}
              onClick={() =>
                setText((current) => (current + emoji).slice(0, limit))
              }
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
      <div className="compose-footer">
        <div className="compose-tools">
          {stream !== 'fotogenicos' && (
            <button
              type="button"
              aria-expanded={showMedia}
              onClick={() => setShowMedia(!showMedia)}
            >
              <ImagePlus size={19} /> <span>Foto</span>
            </button>
          )}
          <button
            type="button"
            aria-expanded={showEmoji}
            onClick={() => setShowEmoji(!showEmoji)}
          >
            <Smile size={19} /> <span>Emoción</span>
          </button>
          {stream === 'copucha' && (
            <small>
              {text.length}/{limit}
            </small>
          )}
        </div>
        <button className="primary compact" disabled={!canSend}>
          Publicar
        </button>
      </div>
    </form>
  );
}

export function Stories() {
  const {
    user,
    person,
    signedIn,
    blocked,
    story,
    setStory,
    setToast,
    dataSaver,
  } = useSocial();
  const [open, setOpen] = useState<number | 'new' | 'own' | null>(null);
  const [image, setImage] = useState('paine');
  const [caption, setCaption] = useState('');
  const visible = stories.filter((item) => !blocked.includes(item.person));
  const selected = typeof open === 'number' ? visible[open] : undefined;
  return (
    <section className="stories-block" aria-label="Historias">
      <div className="section-head">
        <h2>Historias</h2>
        {visible.length > 0 && (
          <button className="text-button" onClick={() => setOpen(0)}>
            Ver historias <ChevronRight size={15} />
          </button>
        )}
      </div>
      <div className="stories">
        <button
          className="story add-story"
          onClick={() =>
            signedIn
              ? setOpen(story ? 'own' : 'new')
              : setToast('Ingresa con la cuenta demo para crear historias')
          }
        >
          {story?.image && !dataSaver ? (
            <Media image={story.image} alt="" />
          ) : (
            <span className="story-avatar">
              <Avatar person={user} size={45} />
              <Plus size={16} />
            </span>
          )}
          <span>Tu historia</span>
        </button>
        {visible.map((item, index) => (
          <button
            className="story story-photo"
            key={item.person}
            onClick={() => setOpen(index)}
          >
            {!dataSaver && <Media image={item.image} alt="" />}
            <span className="story-person">
              <Avatar person={person(item.person)} size={29} />
            </span>
            <span>{person(item.person).name.split(' ')[0]}</span>
          </button>
        ))}
      </div>
      {open !== null && (
        <Dialog
          title={selected ? person(selected.person).name : 'Tu historia'}
          onClose={() => setOpen(null)}
        >
          {open === 'new' ? (
            <form
              className="form-stack"
              onSubmit={(event) => {
                event.preventDefault();
                setStory({ image, text: caption.trim() });
                setOpen('own');
              }}
            >
              <label>
                Foto
                <select
                  value={image}
                  onChange={(event) => setImage(event.target.value)}
                >
                  {mediaChoices.map((item) => (
                    <option value={item.image} key={item.image}>
                      {item.alt}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Texto
                <input
                  value={caption}
                  maxLength={120}
                  onChange={(event) => setCaption(event.target.value)}
                />
              </label>
              <button className="primary">
                <Camera size={17} /> Compartir historia
              </button>
            </form>
          ) : (
            <>
              {(selected?.image || story?.image) && (
                <Media
                  image={selected?.image || story!.image!}
                  alt={selected?.title || 'Tu historia'}
                  className="dialog-media"
                />
              )}
              <p>{selected?.title ?? story?.text}</p>
              {open === 'own' && (
                <button className="secondary" onClick={() => setOpen('new')}>
                  Cambiar historia
                </button>
              )}
              {typeof open === 'number' && (
                <div className="split">
                  <button
                    className="secondary"
                    disabled={open === 0}
                    onClick={() => setOpen(open - 1)}
                  >
                    Anterior
                  </button>
                  <button
                    className="secondary"
                    disabled={open === visible.length - 1}
                    onClick={() => setOpen(open + 1)}
                  >
                    Siguiente
                  </button>
                </div>
              )}
            </>
          )}
        </Dialog>
      )}
    </section>
  );
}

export function ReelBadge() {
  return (
    <span className="reel-badge">
      <CirclePlay size={16} /> Reel simulado
    </span>
  );
}
