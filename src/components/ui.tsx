import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { X, ImageOff, UserRound, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { photo, routes } from '../config/brand';
import { useSocial } from '../context/SocialContext';
import type { Person } from '../types';

export function Avatar({
  person,
  size = 38,
  online = false,
}: {
  person: Pick<Person, 'name' | 'avatar' | 'online'>;
  size?: number;
  online?: boolean;
}) {
  return (
    <span
      className="avatar"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {person.avatar ? (
        <img src={photo(person.avatar)} alt="" decoding="async" />
      ) : (
        <span>
          {person.name
            .split(' ')
            .slice(0, 2)
            .map((part) => part[0])
            .join('')}
        </span>
      )}
      {online && person.online && <i />}
    </span>
  );
}

export function PersonLink({
  id,
  size = 40,
  online,
}: {
  id: string;
  size?: number;
  online?: boolean;
}) {
  const { person } = useSocial();
  const profile = person(id);
  return (
    <Link
      className="avatar-link"
      aria-label={'Ver perfil de ' + profile.name}
      to={routes.profile + '/' + id}
    >
      <Avatar person={profile} size={size} online={online} />
    </Link>
  );
}

export function Media({
  image,
  alt,
  className = '',
  eager = false,
}: {
  image: string;
  alt: string;
  className?: string;
  eager?: boolean;
}) {
  const { dataSaver } = useSocial();
  const [shownImage, setShownImage] = useState('');
  if (dataSaver && shownImage !== image)
    return (
      <button
        className={'media-placeholder ' + className}
        onClick={() => setShownImage(image)}
      >
        <ImageOff size={18} /> Cargar imagen{' '}
        <span className="sr-only">{alt}</span>
      </button>
    );
  return (
    <img
      className={'media ' + className}
      src={photo(image)}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : 'auto'}
      decoding="async"
    />
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="empty">
      <UserRound size={22} />
      <p>{children}</p>
    </div>
  );
}

export function Dialog({
  title,
  onClose,
  children,
  className = '',
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const backdrop = useRef(false);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={'dialog ' + className}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onPointerDown={(event) => {
        backdrop.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (backdrop.current && event.target === event.currentTarget) onClose();
        backdrop.current = false;
      }}
    >
      <div className="dialog-inner">
        <div className="section-head">
          <h2>{title}</h2>
          <button
            className="icon-button"
            type="button"
            aria-label="Cerrar"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function GroupAvatar() {
  return (
    <span className="avatar group-avatar" aria-hidden="true">
      <Users size={19} />
    </span>
  );
}

export function relativeTime(time: string) {
  const hours = Math.max(
    0,
    Math.floor((Date.now() - Date.parse(time)) / 3_600_000),
  );
  if (hours < 1) return 'Hace un momento';
  if (hours < 24) return 'Hace ' + hours + ' h';
  return new Intl.DateTimeFormat('es-CL', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(time));
}
