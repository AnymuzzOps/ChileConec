import {
  ArrowLeft,
  FileText,
  Paperclip,
  Plus,
  Search,
  Send,
  Smile,
  UsersRound,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { platforms, routes } from '../../config/brand';
import { normalize } from '../../config/regions';
import { useSocial } from '../../context/SocialContext';
import { PlatformMark } from '../../components/PlatformMark';
import { Avatar, Dialog, Empty, GroupAvatar } from '../../components/ui';

const clock = new Intl.DateTimeFormat('es-CL', {
  hour: '2-digit',
  minute: '2-digit',
});
const day = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'long' });

export default function Alo() {
  const {
    user,
    signedIn,
    chats,
    openChat,
    send,
    person,
    visiblePeople,
    blocked,
    status,
    setStatus,
    read,
    markRead,
  } = useSocial();
  const [params, setParams] = useSearchParams();
  const requested = params.get('chat');
  const [filter, setFilter] = useState<'all' | 'groups' | 'contacts'>('all');
  const [search, setSearch] = useState('');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [dialog, setDialog] = useState<'status' | 'attach' | null>(null);
  const [statusDraft, setStatusDraft] = useState(status);
  const [emoji, setEmoji] = useState(false);
  const thread = useRef<HTMLDivElement>(null);
  const availableChats = chats.filter(
    (chat) => chat.group || !blocked.includes(chat.id),
  );
  const current = requested
    ? availableChats.find((chat) => chat.id === requested)
    : availableChats[0];
  const text = current ? drafts[current.id] || '' : '';
  const matches = chats.filter(
    (chat) =>
      (chat.group || !blocked.includes(chat.id)) &&
      (filter !== 'groups' || chat.group) &&
      normalize(chat.name).includes(normalize(search)),
  );
  const contacts = visiblePeople.filter((contact) =>
    normalize(contact.name + ' ' + contact.commune).includes(normalize(search)),
  );
  const latest = current?.messages.at(-1)?.id;

  useEffect(() => {
    if (
      signedIn &&
      requested &&
      !blocked.includes(requested) &&
      (current || visiblePeople.some(({ id }) => id === requested))
    ) {
      openChat(requested);
      if (!read.includes('chat:' + requested)) markRead(['chat:' + requested]);
    }
  }, [
    signedIn,
    requested,
    current,
    blocked,
    visiblePeople,
    openChat,
    markRead,
    read,
  ]);
  useEffect(() => {
    if (thread.current) thread.current.scrollTop = thread.current.scrollHeight;
  }, [current?.id, latest]);

  function select(id: string) {
    openChat(id);
    setParams({ chat: id });
    setEmoji(false);
  }

  function updateDraft(value: string) {
    if (current) setDrafts((all) => ({ ...all, [current.id]: value }));
  }

  if (!signedIn)
    return (
      <div className="chat-page">
        <div className="page-title">
          <h1>{platforms.alo.name}</h1>
        </div>
        <div className="panel prompt">
          <Link to={routes.login}>Ingresa para ver tus conversaciones</Link>
        </div>
      </div>
    );

  return (
    <div className="chat-page">
      <div className="page-title chat-masthead">
        <div>
          <span className="app-title-icon">
            <PlatformMark symbol={platforms.alo.symbol} size={23} />
          </span>
          <h1>{platforms.alo.name}</h1>
        </div>
        <button
          className="secondary"
          onClick={() => {
            setStatusDraft(status);
            setDialog('status');
          }}
        >
          <Plus size={17} /> {status ? 'Mi estado' : 'Añadir estado'}
        </button>
      </div>
      <div
        className={
          'panel chat-layout ' + (requested && current ? 'with-chat' : '')
        }
      >
        <aside className="chat-list">
          <div className="chat-list-top">
            <h2>Conversaciones</h2>
            <label className="local-search">
              <Search size={17} />
              <input
                aria-label="Buscar conversaciones"
                placeholder="Buscar en Aló"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
            <div className="inline-tabs" aria-label="Tipo de conversación">
              {(
                [
                  { id: 'all', name: 'Todos' },
                  { id: 'groups', name: 'Grupos' },
                  { id: 'contacts', name: 'Contactos' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  aria-pressed={filter === item.id}
                  className={filter === item.id ? 'active' : ''}
                  onClick={() => setFilter(item.id)}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </div>
          {filter === 'contacts'
            ? contacts.map((contact) => (
                <button
                  className="chat-row"
                  key={contact.id}
                  onClick={() => select(contact.id)}
                >
                  <Avatar person={contact} size={43} online />
                  <span>
                    <strong>{contact.name}</strong>
                    <small>{contact.commune}</small>
                  </span>
                </button>
              ))
            : matches.map((chat) => {
                const last = chat.messages.at(-1);
                return (
                  <button
                    className={
                      'chat-row ' + (current?.id === chat.id ? 'active' : '')
                    }
                    key={chat.id}
                    onClick={() => select(chat.id)}
                  >
                    {chat.group ? (
                      <GroupAvatar />
                    ) : (
                      <Avatar person={person(chat.id)} size={43} online />
                    )}
                    <span>
                      <strong>{chat.name}</strong>
                      <small>
                        {last
                          ? (last.from === user.id ? 'Tú: ' : '') + last.text
                          : 'Iniciar conversación'}
                      </small>
                    </span>
                    {last && <time>{clock.format(new Date(last.time))}</time>}
                    {chat.id === 'nico' && !read.includes('chat:nico') && (
                      <i className="notification-dot" />
                    )}
                  </button>
                );
              })}
          {!(filter === 'contacts' ? contacts.length : matches.length) && (
            <Empty>No hay coincidencias.</Empty>
          )}
        </aside>
        {current ? (
          <section
            className="chat-thread"
            aria-label={'Conversación con ' + current.name}
          >
            <div className="thread-head">
              <button
                className="icon-button chat-back"
                aria-label="Volver a conversaciones"
                onClick={() => setParams({})}
              >
                <ArrowLeft size={21} />
              </button>
              {current.group ? (
                <GroupAvatar />
              ) : (
                <Avatar person={person(current.id)} size={43} online />
              )}
              <div>
                {current.group ? (
                  <strong>{current.name}</strong>
                ) : (
                  <Link to={routes.profile + '/' + current.id}>
                    {current.name}
                  </Link>
                )}
                <small>
                  {current.group ? (
                    <>
                      <UsersRound size={14} /> {current.members.length + 1}{' '}
                      integrantes
                    </>
                  ) : person(current.id).online ? (
                    <>
                      <span className="online-dot" /> En línea · simulado
                    </>
                  ) : (
                    'Desconectado'
                  )}
                </small>
              </div>
            </div>
            <div className="thread-messages" ref={thread}>
              {current.messages
                .filter((message) => !blocked.includes(message.from))
                .map((message, index, messages) => (
                  <div key={message.id}>
                    {(index === 0 ||
                      messages[index - 1].time.slice(0, 10) !==
                        message.time.slice(0, 10)) && (
                      <div className="message-day">
                        {day.format(new Date(message.time))}
                      </div>
                    )}
                    <div
                      className={
                        'message-line ' +
                        (message.from === user.id ? 'mine' : '')
                      }
                    >
                      <div className="bubble">
                        {current.group && message.from !== user.id && (
                          <strong>{person(message.from).name}</strong>
                        )}
                        <p>
                          {message.attachment && <FileText size={17} />}{' '}
                          {message.text}
                        </p>
                        <time>
                          {clock.format(new Date(message.time))}
                          {message.from === user.id ? ' · ✓' : ''}
                        </time>
                      </div>
                    </div>
                  </div>
                ))}
              {!current.messages.length && (
                <Empty>Escribe el primer mensaje.</Empty>
              )}
            </div>
            {signedIn ? (
              <div className="thread-compose">
                {emoji && (
                  <div className="emoji-row">
                    {['😊', '❤️', '👏', '😂', '☕', '🌿'].map((item) => (
                      <button
                        key={item}
                        onClick={() =>
                          updateDraft((text + item).slice(0, 2000))
                        }
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                )}
                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    send(current.id, text);
                    updateDraft('');
                    setEmoji(false);
                  }}
                >
                  <button
                    type="button"
                    className="icon-button"
                    aria-label="Mostrar emojis"
                    aria-expanded={emoji}
                    onClick={() => setEmoji(!emoji)}
                  >
                    <Smile size={20} />
                  </button>
                  <button
                    type="button"
                    className="icon-button"
                    aria-label="Adjuntar archivo simulado"
                    onClick={() => setDialog('attach')}
                  >
                    <Paperclip size={20} />
                  </button>
                  <input
                    aria-label="Mensaje"
                    placeholder="Escribe un mensaje…"
                    value={text}
                    onChange={(event) => updateDraft(event.target.value)}
                    maxLength={2000}
                  />
                  <button
                    className="primary icon-button"
                    aria-label="Enviar mensaje"
                    disabled={!text.trim()}
                  >
                    <Send size={19} />
                  </button>
                </form>
              </div>
            ) : (
              <div className="prompt">
                <Link to={routes.login}>Ingresa para enviar mensajes</Link>
              </div>
            )}
          </section>
        ) : (
          <section className="chat-thread">
            <Empty>Selecciona una conversación.</Empty>
          </section>
        )}
      </div>
      {dialog === 'status' && (
        <Dialog title="Mi estado" onClose={() => setDialog(null)}>
          <form
            className="form-stack"
            onSubmit={(event) => {
              event.preventDefault();
              if (signedIn) {
                setStatus(statusDraft.trim());
                setDialog(null);
              }
            }}
          >
            {signedIn ? (
              <>
                <label>
                  ¿Qué estás haciendo?
                  <input
                    value={statusDraft}
                    maxLength={120}
                    onChange={(event) => setStatusDraft(event.target.value)}
                  />
                </label>
                <button className="primary">Guardar estado local</button>
              </>
            ) : (
              <Link to={routes.login}>Ingresa para publicar un estado</Link>
            )}
          </form>
        </Dialog>
      )}
      {dialog === 'attach' && current && (
        <Dialog
          title="Adjuntar archivo simulado"
          onClose={() => setDialog(null)}
        >
          <div className="form-stack">
            <p>Elige un archivo de ejemplo.</p>
            {['Ruta de la caminata.pdf', 'Fotos del encuentro.zip'].map(
              (name) => (
                <button
                  key={name}
                  className="secondary"
                  onClick={() => {
                    send(current.id, name, true);
                    setDialog(null);
                  }}
                >
                  <FileText size={17} /> {name}
                </button>
              ),
            )}
          </div>
        </Dialog>
      )}
    </div>
  );
}
