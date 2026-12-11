import { useState, type FormEvent } from 'react';
import {
  CirclePlay,
  Globe2,
  ImagePlus,
  MapPin,
  Smile,
  UserCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { scopes, regionName } from '../config/regions';
import { routes } from '../config/brand';
import { useSocial } from '../context/SocialContext';
import { mediaChoices } from '../config/media';
import type { Stream } from '../types';
import { Avatar } from './ui';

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

export function ReelBadge() {
  return (
    <span className="reel-badge">
      <CirclePlay size={16} /> Reel simulado
    </span>
  );
}
