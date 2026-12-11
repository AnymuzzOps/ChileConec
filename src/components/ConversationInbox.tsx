import {
  ArrowLeft,
  FileText,
  Paperclip,
  Search,
  Send,
  Smile,
  UsersRound,
} from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { routes } from '../config/brand';
import { normalize } from '../config/regions';
import { useSocial } from '../context/SocialContext';
import { Avatar, Dialog, Empty, GroupAvatar } from './ui';

const clock = new Intl.DateTimeFormat('es-CL', {
  hour: '2-digit',
  minute: '2-digit',
});
const day = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'long' });

export function ConversationInbox({
  requested,
  choose,
  back,
  compact = false,
  onNavigate,
}: {
  requested?: string;
  choose: (id: string) => void;
  back: () => void;
  compact?: boolean;
  onNavigate?: () => void;
}) {
  const {
    user,
    signedIn,
    chats,
    openChat,
    send,
    person,
    visiblePeople,
    blocked,
    activeChat,
    unreadChats,
  } = useSocial();
  const [filter, setFilter] = useState<'all' | 'groups' | 'contacts'>('all');
  const [search, setSearch] = useState('');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [attachmentOpen, setAttachmentOpen] = useState(false);
  const [emoji, setEmoji] = useState(false);
  const thread = useRef<HTMLDivElement>(null);
  const availableChats = chats.filter(
    (chat) => chat.group || !blocked.includes(chat.id),
  );
  const current = requested
    ? availableChats.find((chat) => chat.id === requested)
    : (availableChats.find((chat) => chat.id === activeChat) ??
      availableChats[0]);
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

  useLayoutEffect(() => {
    if (requested) openChat(requested);
  }, [requested, openChat]);
  useLayoutEffect(() => {
    function scrollToLatest() {
      if (thread.current)
        thread.current.scrollTop = thread.current.scrollHeight;
    }
    scrollToLatest();
    const frame = requestAnimationFrame(scrollToLatest);
    return () => cancelAnimationFrame(frame);
  }, [current?.id, latest, requested]);

  function select(id: string) {
    openChat(id);
    choose(id);
    setEmoji(false);
  }

  function updateDraft(value: string) {
    if (current) setDrafts((all) => ({ ...all, [current.id]: value }));
  }

  return (
    <div className={compact ? 'compact-chat' : ''}>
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
                placeholder="Buscar conversaciones"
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
                const last = chat.messages
                  .filter(({ from }) => !blocked.includes(from))
                  .at(-1);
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
                    {unreadChats.some(({ id }) => id === chat.id) && (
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
                onClick={back}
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
                  <Link
                    to={routes.profile + '/' + current.id}
                    onClick={onNavigate}
                  >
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
                        {message.storyId && (
                          <small className="story-reply-label">
                            Respuesta a una historia
                          </small>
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
                    onClick={() => setAttachmentOpen(true)}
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
      {attachmentOpen && current && (
        <Dialog
          title="Adjuntar archivo simulado"
          onClose={() => setAttachmentOpen(false)}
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
                    setAttachmentOpen(false);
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
