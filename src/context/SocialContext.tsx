import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { useLocalState } from '../hooks/useLocalState';
import {
  me,
  people,
  posts as demoPosts,
  chats as demoChats,
} from '../data/demo';
import { normalize } from '../config/regions';
import type { Chat, Person, Post, Scope, Stream } from '../types';

const createId = () => crypto.randomUUID();
const toggle = (items: string[], id: string) =>
  items.includes(id) ? items.filter((item) => item !== id) : [...items, id];

function useSocialModel() {
  const [user, setUser] = useLocalState('user', me);
  const [signedIn, setSignedIn] = useLocalState('session', true);
  const [theme, setTheme] = useLocalState<'light' | 'dark'>('theme', 'light');
  const [dataSaver, setDataSaver] = useLocalState('data-saver', false);
  const [privateProfile, setPrivateProfile] = useLocalState('private', false);
  const [scope, setScope] = useLocalState<Scope>('scope', 'Todo Chile');
  const [selectedRegion, setSelectedRegion] = useLocalState(
    'browse-region',
    '',
  );
  const [following, setFollowing] = useLocalState('following', ['nico']);
  const [saved, setSaved] = useLocalState<string[]>('saved', []);
  const [blocked, setBlocked] = useLocalState<string[]>('blocked', []);
  const [reports, setReports] = useLocalState<string[]>('reports', []);
  const [joined, setJoined] = useLocalState<string[]>('joined', []);
  const [read, setRead] = useLocalState<string[]>('read', []);
  const [reactions, setReactions] = useLocalState<Record<string, string>>(
    'reactions',
    {},
  );
  const [posts, setPosts] = useLocalState('posts', demoPosts);
  const [chats, setChats] = useLocalState('chats', demoChats);
  const [status, setStatus] = useLocalState('status', '');
  const [story, setStory] = useLocalState<{
    image?: string;
    text: string;
  } | null>('story', null);
  const [toast, setToast] = useState('');
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    const onError = () => setStorageError(true);
    window.addEventListener('cc:storage-error', onError);
    return () => window.removeEventListener('cc:storage-error', onError);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(''), 3400);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const person = (id: string): Person =>
    id === user.id
      ? user
      : people.find((candidate) => candidate.id === id) || me;
  const visiblePeople = people.filter(
    (candidate) => !blocked.includes(candidate.id),
  );

  function feed(stream?: Stream, search = '', useScope = true) {
    const query = normalize(search);
    return posts
      .filter((post) => {
        if ((stream && post.stream !== stream) || blocked.includes(post.author))
          return false;
        if (useScope && selectedRegion && post.region !== selectedRegion)
          return false;
        if (
          useScope &&
          scope === 'Mi región' &&
          (!user.region || post.region !== user.region)
        )
          return false;
        if (
          useScope &&
          scope === 'Mi comuna' &&
          (!user.commune ||
            post.region !== user.region ||
            post.commune !== user.commune)
        )
          return false;
        if (
          useScope &&
          scope === 'Siguiendo' &&
          !following.includes(post.author)
        )
          return false;
        return (
          !query ||
          normalize(post.text + ' ' + person(post.author).name).includes(query)
        );
      })
      .sort((a, b) => b.time.localeCompare(a.time));
  }

  function publish(
    stream: Stream,
    text: string,
    media?: { image: string; alt: string; reel?: boolean },
    original?: string,
  ) {
    if (!signedIn || !text.trim()) return;
    const post: Post = {
      id: createId(),
      author: user.id,
      stream,
      text: text.trim(),
      ...media,
      original,
      region: user.region,
      commune: user.commune,
      time: new Date().toISOString(),
      likes: 0,
      comments: [],
      shares: 0,
    };
    setPosts((all) => [
      post,
      ...all.map((item) =>
        item.id === original ? { ...item, shares: item.shares + 1 } : item,
      ),
    ]);
  }

  function comment(post: string, text: string) {
    if (!signedIn || !text.trim()) return;
    setPosts((all) =>
      all.map((item) =>
        item.id === post
          ? {
              ...item,
              comments: [
                ...item.comments,
                { id: createId(), author: user.id, text: text.trim() },
              ],
            }
          : item,
      ),
    );
  }

  function react(post: string, reaction: string) {
    setReactions((all) => ({
      ...all,
      [post]: all[post] === reaction ? '' : reaction,
    }));
  }

  function openChat(id: string) {
    if (chats.some((chat) => chat.id === id) || blocked.includes(id)) return;
    const contact = people.find((candidate) => candidate.id === id);
    if (contact)
      setChats((all) =>
        all.some((chat) => chat.id === id)
          ? all
          : [
              ...all,
              {
                id,
                name: contact.name,
                members: [id],
                avatar: contact.avatar,
                messages: [],
              },
            ],
      );
  }

  function send(chatId: string, text: string, attachment = false) {
    if (!signedIn || !text.trim()) return;
    const message = {
      id: createId(),
      from: user.id,
      text: text.trim(),
      time: new Date().toISOString(),
      attachment,
    };
    setChats((all) =>
      all.map((chat) =>
        chat.id === chatId
          ? { ...chat, messages: [...chat.messages, message] }
          : chat,
      ),
    );
  }

  const changeScope = (next: Scope) => {
    setScope(next);
    setSelectedRegion('');
  };
  const browseRegion = (id: string) => {
    setSelectedRegion(id);
    setScope('Todo Chile');
  };

  return {
    user,
    setUser,
    signedIn,
    setSignedIn,
    theme,
    setTheme,
    dataSaver,
    setDataSaver,
    privateProfile,
    setPrivateProfile,
    scope,
    setScope: changeScope,
    selectedRegion,
    setSelectedRegion: browseRegion,
    following,
    saved,
    blocked,
    reports,
    joined,
    read,
    reactions,
    chats,
    story,
    setStory,
    status,
    setStatus,
    toast,
    setToast,
    storageError,
    person,
    visiblePeople,
    feed,
    publish,
    comment,
    react,
    openChat,
    send,
    follow: (id: string) => setFollowing((all) => toggle(all, id)),
    save: (id: string) => setSaved((all) => toggle(all, id)),
    block: (id: string) => setBlocked((all) => toggle(all, id)),
    join: (id: string) => setJoined((all) => toggle(all, id)),
    report: (id: string) =>
      setReports((all) => (all.includes(id) ? all : [...all, id])),
    markRead: (ids: string[]) =>
      setRead((all) => Array.from(new Set([...all, ...ids]))),
  };
}

const SocialContext = createContext<ReturnType<typeof useSocialModel> | null>(
  null,
);

export function SocialProvider({ children }: { children: ReactNode }) {
  return (
    <SocialContext.Provider value={useSocialModel()}>
      {children}
    </SocialContext.Provider>
  );
}

export function useSocial() {
  const context = useContext(SocialContext);
  if (!context) throw new Error('SocialProvider requerido');
  return context;
}
