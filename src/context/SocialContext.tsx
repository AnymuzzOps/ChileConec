import {
  createContext,
  useContext,
  useCallback,
  useMemo,
  useEffect,
  useLayoutEffect,
  type SetStateAction,
  useState,
  type ReactNode,
} from 'react';
import { useLocalState } from '../hooks/useLocalState';
import { me, people } from '../data/demo';
import {
  initialDemo,
  isRegion,
  loadDemo,
  registerDemo,
  sessionKey,
} from '../services/demoState';
import {
  readTabAccess,
  writeTabAccess,
  type TabAccess,
} from '../services/access';
import { normalize } from '../config/regions';
import type { Chat, Person, Post, Scope, Stream } from '../types';

const createId = () => crypto.randomUUID();
const toggle = (items: string[], id: string) =>
  items.includes(id) ? items.filter((item) => item !== id) : [...items, id];

function useSocialModel() {
  const [account, setAccount, storageError] = useLocalState(
    sessionKey,
    loadDemo,
  );
  const [tabAccess, setTabAccess] = useState(readTabAccess);
  const [demo, setDemo] = useState(initialDemo);
  const demoMode = tabAccess === 'demo';
  const state = demoMode ? demo : account;
  const setState = demoMode ? setDemo : setAccount;
  const signedIn = account.signedIn || tabAccess !== null;
  const { user, selectedRegion } = state;
  const { theme, dataSaver } = account;
  const {
    privateProfile,
    scope,
    following,
    saved,
    blocked,
    reports,
    joined,
    read,
    reactions,
    chats,
    status,
    story,
    posts,
  } = signedIn
    ? state
    : {
        ...initialDemo,
        following: [],
        chats: [],
      };
  const [toast, setToast] = useState('');

  const update = useCallback(
    <K extends keyof typeof state>(
      key: K,
      action: SetStateAction<(typeof state)[K]>,
    ) => {
      setState((previous) => {
        const next =
          typeof action === 'function' ? action(previous[key]) : action;
        return Object.is(previous[key], next)
          ? previous
          : { ...previous, [key]: next };
      });
    },
    [setState],
  );

  function changeTabAccess(mode: TabAccess) {
    writeTabAccess(mode);
    setTabAccess(mode);
  }

  function signIn(remember: boolean) {
    changeTabAccess(remember ? null : 'account');
    setAccount((previous) => ({ ...previous, signedIn: remember }));
    setToast('');
  }

  function signOut() {
    changeTabAccess(null);
    setAccount((previous) => ({ ...previous, signedIn: false }));
    setDemo(initialDemo);
    setToast('');
  }

  function exploreDemo() {
    changeTabAccess('demo');
  }

  function register(user: Person) {
    changeTabAccess('account');
    setAccount((previous) => ({
      ...registerDemo(previous, user),
      signedIn: false,
    }));
    setToast('');
  }

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(''), 3400);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const person = (id: string): Person =>
    id === user.id
      ? user
      : people.find((candidate) => candidate.id === id) || me;
  const visiblePeople = useMemo(
    () => people.filter((candidate) => !blocked.includes(candidate.id)),
    [blocked],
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
    update('posts', (all) => [
      post,
      ...all.map((item) =>
        item.id === original ? { ...item, shares: item.shares + 1 } : item,
      ),
    ]);
  }

  function comment(post: string, text: string) {
    if (!signedIn || !text.trim()) return;
    update('posts', (all) =>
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
    if (!signedIn) return;
    update('reactions', (all) => ({
      ...all,
      [post]: all[post] === reaction ? '' : reaction,
    }));
  }

  const openChat = useCallback(
    (id: string) => {
      if (!signedIn || blocked.includes(id)) return;
      const contact = people.find((candidate) => candidate.id === id);
      if (contact)
        update('chats', (all) =>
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
    },
    [signedIn, blocked, update],
  );

  function send(chatId: string, text: string, attachment = false) {
    if (!signedIn || blocked.includes(chatId) || !text.trim()) return;
    const message = {
      id: createId(),
      from: user.id,
      text: text.trim(),
      time: new Date().toISOString(),
      attachment,
    };
    update('chats', (all) =>
      all.map((chat) =>
        chat.id === chatId
          ? { ...chat, messages: [...chat.messages, message] }
          : chat,
      ),
    );
  }

  function changeScope(next: Scope) {
    if (!signedIn && next !== 'Todo Chile') return;
    setState((previous) => ({ ...previous, scope: next, selectedRegion: '' }));
  }
  const browseRegion = useCallback(
    (id: string) => {
      if (!isRegion(id)) return;
      setState((previous) =>
        previous.selectedRegion === id && previous.scope === 'Todo Chile'
          ? previous
          : { ...previous, selectedRegion: id, scope: 'Todo Chile' },
      );
    },
    [setState],
  );
  const markRead = useCallback(
    (ids: string[]) => {
      if (signedIn)
        update('read', (all) =>
          ids.every((id) => all.includes(id))
            ? all
            : Array.from(new Set([...all, ...ids])),
        );
    },
    [signedIn, update],
  );
  return {
    user,
    setUser: (profile: Person) => {
      if (signedIn) update('user', profile);
    },
    register,
    signedIn,
    signIn,
    signOut,
    exploreDemo,
    demoMode,
    accountHandle: account.user.handle,
    theme,
    setTheme: (value: typeof theme) =>
      setAccount((previous) => ({ ...previous, theme: value })),
    dataSaver,
    setDataSaver: (value: boolean) =>
      setAccount((previous) => ({ ...previous, dataSaver: value })),
    privateProfile,
    setPrivateProfile: (value: boolean) => {
      if (signedIn) update('privateProfile', value);
    },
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
    setStory: (value: typeof story) => {
      if (signedIn) update('story', value);
    },
    status,
    setStatus: (value: string) => {
      if (signedIn) update('status', value);
    },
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
    follow: (id: string) => {
      if (signedIn) update('following', (all) => toggle(all, id));
    },
    save: (id: string) => {
      if (signedIn) update('saved', (all) => toggle(all, id));
    },
    block: (id: string) => {
      if (signedIn) update('blocked', (all) => toggle(all, id));
    },
    join: (id: string) => {
      if (signedIn) update('joined', (all) => toggle(all, id));
    },
    report: (id: string) => {
      if (signedIn)
        update('reports', (all) => (all.includes(id) ? all : [...all, id]));
    },
    markRead,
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
