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
  explorationKey,
  initialDemo,
  isRegion,
  loadDemo,
  loadExploration,
  registerDemo,
  sessionKey,
} from '../services/demoState';
import {
  readTabAccess,
  writeTabAccess,
  type TabAccess,
} from '../services/access';
import { normalize } from '../config/regions';
import {
  appendMessage,
  conversationReadKey,
  ensureConversation,
  unreadConversations,
} from '../services/messaging';
import {
  markStoryViewed,
  nextStoryExpiry,
  replaceAuthorStory,
  storyIsActive,
  storyIsVisible,
} from '../services/stories';
import type { Person, Post, Scope, StoryAudience, Stream } from '../types';

const createId = () => crypto.randomUUID();
const toggle = (items: string[], id: string) =>
  items.includes(id) ? items.filter((item) => item !== id) : [...items, id];

function useSocialModel() {
  const [account, setAccount, storageError] = useLocalState(
    sessionKey,
    loadDemo,
  );
  const [tabAccess, setTabAccess] = useState(readTabAccess);
  const [demo, setDemo, explorationStorageError] = useLocalState(
    explorationKey,
    loadExploration,
  );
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
    stories,
    activeChat,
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
      setState((previous) => {
        const chats = ensureConversation(previous.chats, contact);
        if (!chats.some((chat) => chat.id === id)) return previous;
        const key = conversationReadKey(id);
        const read = previous.read.includes(key)
          ? previous.read
          : [...previous.read, key];
        if (
          previous.activeChat === id &&
          previous.chats === chats &&
          previous.read === read
        )
          return previous;
        return { ...previous, activeChat: id, chats, read };
      });
    },
    [signedIn, blocked, setState],
  );

  function send(chatId: string, text: string, attachment = false) {
    if (!signedIn || !text.trim()) return;
    const message = {
      id: createId(),
      from: user.id,
      text: text.trim().slice(0, 2000),
      time: new Date().toISOString(),
      attachment,
    };
    update('chats', (all) => appendMessage(all, chatId, message, blocked));
  }

  const viewer = useMemo(
    () => ({
      id: user.id,
      contacts: chats.filter((chat) => !chat.group).map(({ id }) => id),
      blocked,
    }),
    [user.id, chats, blocked],
  );
  const visibleStories = stories.filter((story) =>
    storyIsVisible(story, viewer, Date.now()),
  );
  const unreadChats = unreadConversations(chats, user.id, read, blocked);

  useEffect(() => {
    function prune() {
      const now = Date.now();
      update('stories', (all) =>
        all.every((story) => storyIsActive(story, now))
          ? all
          : all.filter((story) => storyIsActive(story, now)),
      );
    }
    let timer: number | undefined;
    function schedule() {
      const now = Date.now();
      const next = nextStoryExpiry(stories, now);
      if (Number.isFinite(next)) {
        timer = window.setTimeout(
          () => {
            prune();
            schedule();
          },
          Math.max(1, next - now),
        );
      }
    }
    if (stories.some((story) => !storyIsActive(story, Date.now()))) prune();
    schedule();
    window.addEventListener('focus', prune);
    document.addEventListener('visibilitychange', prune);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', prune);
      document.removeEventListener('visibilitychange', prune);
    };
  }, [stories, update]);

  function publishStory(
    text: string,
    image: string | undefined,
    audience: StoryAudience,
  ) {
    if (!signedIn || (!text.trim() && !image)) return;
    const story = {
      id: createId(),
      author: user.id,
      text: text.trim().slice(0, 140),
      image,
      audience,
      createdAt: Date.now(),
      viewedBy: [],
    };
    update('stories', (all) => replaceAuthorStory(all, story));
    return story.id;
  }

  const viewStory = useCallback(
    (id: string) => {
      if (signedIn)
        update('stories', (all) =>
          markStoryViewed(all, id, viewer, Date.now()),
        );
    },
    [signedIn, update, viewer],
  );

  function replyToStory(id: string, text: string) {
    const now = Date.now();
    const story = stories.find((item) => item.id === id);
    if (
      !signedIn ||
      !text.trim() ||
      !story ||
      story.author === user.id ||
      !storyIsVisible(story, viewer, now)
    )
      return false;
    const contact = people.find((person) => person.id === story.author);
    if (!contact) return false;
    const message = {
      id: createId(),
      storyId: id,
      from: user.id,
      text: text.trim().slice(0, 2000),
      time: new Date(now).toISOString(),
    };
    setState((previous) => ({
      ...previous,
      activeChat: contact.id,
      chats: appendMessage(
        ensureConversation(previous.chats, contact),
        contact.id,
        message,
        previous.blocked,
      ),
    }));
    return true;
  }

  function removeOwnStory(id: string) {
    if (signedIn)
      update('stories', (all) =>
        all.filter((story) => story.id !== id || story.author !== user.id),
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
    activeChat,
    unreadChats,
    visibleStories,
    publishStory,
    viewStory,
    replyToStory,
    removeOwnStory,
    toast,
    setToast,
    storageError: storageError || (demoMode && explorationStorageError),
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
