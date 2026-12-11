import { regions, scopes } from '../config/regions';
import { chats, me, people, posts } from '../data/demo';
import type { Chat, Person, Post, Scope, Story } from '../types';
import { localRepository } from './storage';
import { seedStories, storyIsActive } from './stories';

export const sessionKey = 'v3:demo';
export const explorationKey = 'v3:exploracion';
export const isRegion = (value: unknown): value is string =>
  typeof value === 'string' &&
  (value === '' || regions.some(({ id }) => id === value));

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isString = (value: unknown): value is string => typeof value === 'string';
const isText = (value: unknown): value is string =>
  isString(value) && Boolean(value.trim());
const isAsset = (value: unknown) =>
  isString(value) && /^[a-z0-9-]+$/.test(value);
const isDate = (value: unknown) =>
  isString(value) && Number.isFinite(Date.parse(value));
const isCount = (value: unknown) =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
const optionalBoolean = (value: unknown) =>
  value === undefined || typeof value === 'boolean';
const isAuthor = (value: unknown) =>
  value === me.id || people.some(({ id }) => id === value);

function pickList<T>(
  value: unknown,
  check: (item: unknown) => boolean,
  fallback: T[] = [],
): T[] {
  return Array.isArray(value) ? value.filter(check) : fallback;
}

function territory(region: unknown, commune: unknown) {
  const selected = regions.find(({ id }) => id === region);
  return {
    region: selected?.id ?? '',
    commune: isString(commune)
      ? (selected?.communes.find(
          (name) =>
            name ===
            (region === '12' && commune === 'Puerto Natales'
              ? 'Natales'
              : commune),
        ) ?? '')
      : '',
  };
}

function isComment(value: unknown): boolean {
  return (
    isRecord(value) &&
    isText(value.id) &&
    isAuthor(value.author) &&
    isText(value.text)
  );
}

function isPost(value: unknown): value is Record<string, unknown> & Post {
  return (
    isRecord(value) &&
    isText(value.id) &&
    isAuthor(value.author) &&
    ['gente', 'fotogenicos', 'copucha'].some(
      (stream) => stream === value.stream,
    ) &&
    isText(value.text) &&
    isDate(value.time) &&
    isCount(value.likes) &&
    isCount(value.shares) &&
    (value.image === undefined || isAsset(value.image)) &&
    (value.alt === undefined || isString(value.alt)) &&
    optionalBoolean(value.reel) &&
    (value.original === undefined || isText(value.original))
  );
}

function isMessage(value: unknown): boolean {
  return (
    isRecord(value) &&
    isText(value.id) &&
    isAuthor(value.from) &&
    isText(value.text) &&
    isDate(value.time) &&
    optionalBoolean(value.attachment) &&
    (value.storyId === undefined || isText(value.storyId))
  );
}

function isChat(value: unknown): value is Record<string, unknown> & Chat {
  return (
    isRecord(value) &&
    isText(value.id) &&
    isText(value.name) &&
    Array.isArray(value.members) &&
    value.members.every(isAuthor) &&
    (value.avatar === undefined || isAsset(value.avatar)) &&
    optionalBoolean(value.group)
  );
}

function profile(value: unknown): Person {
  if (
    !isRecord(value) ||
    value.id !== me.id ||
    !isText(value.name) ||
    !isString(value.handle) ||
    !/^[a-zA-Z0-9_.]{1,25}$/.test(value.handle)
  )
    return me;
  const avatar =
    isString(value.avatar) && /^avatar-[1-9]$/.test(value.avatar)
      ? value.avatar
      : undefined;
  return {
    id: me.id,
    name: value.name.trim().slice(0, 45),
    handle: value.handle,
    bio: isString(value.bio) ? value.bio.slice(0, 180) : '',
    avatar,
    ...territory(value.region, value.commune),
  };
}

interface DemoState {
  user: Person;
  signedIn: boolean;
  theme: 'light' | 'dark';
  dataSaver: boolean;
  privateProfile: boolean;
  scope: Scope;
  selectedRegion: string;
  following: string[];
  saved: string[];
  blocked: string[];
  reports: string[];
  joined: string[];
  read: string[];
  reactions: Record<string, string>;
  posts: Post[];
  chats: Chat[];
  stories: Story[];
  activeChat: string;
}

export const initialDemo: DemoState = {
  user: me,
  signedIn: false,
  theme: 'light',
  dataSaver: false,
  privateProfile: false,
  scope: 'Todo Chile',
  selectedRegion: '',
  following: ['nico'],
  saved: [],
  blocked: [],
  reports: [],
  joined: [],
  read: [],
  reactions: {},
  posts,
  chats,
  stories: [],
  activeChat: '',
};

export function registerDemo(previous: DemoState, user: Person): DemoState {
  return {
    ...initialDemo,
    user: profile(user),
    signedIn: true,
    theme: previous.theme,
    dataSaver: previous.dataSaver,
    following: [],
    stories: seedStories(Date.now()),
    chats: chats.map((chat) => ({
      ...chat,
      messages: chat.messages.filter(({ from }) => from !== me.id),
    })),
  };
}

function readStories(value: unknown, now: number): Story[] {
  if (!Array.isArray(value)) return seedStories(now);
  const byAuthor = new Map<string, Story>();
  for (const item of value) {
    if (
      !isRecord(item) ||
      !isText(item.id) ||
      !isString(item.author) ||
      !isAuthor(item.author) ||
      !isString(item.text) ||
      (item.image !== undefined &&
        (!isString(item.image) || !isAsset(item.image))) ||
      (!item.text.trim() && !item.image) ||
      (item.audience !== 'comunidad' &&
        item.audience !== 'contactos' &&
        item.audience !== 'privada') ||
      typeof item.createdAt !== 'number' ||
      !Number.isFinite(item.createdAt)
    )
      continue;
    const story: Story = {
      id: item.id,
      author: item.author,
      text: item.text.slice(0, 140),
      image: item.image,
      audience: item.audience,
      createdAt: item.createdAt,
      viewedBy: [...new Set(pickList<string>(item.viewedBy, isAuthor))],
    };
    const previous = byAuthor.get(story.author);
    if (!previous || previous.createdAt < story.createdAt)
      byAuthor.set(story.author, story);
  }
  const ids = new Set<string>();
  return [...byAuthor.values()].filter((story) => {
    if (ids.has(story.id) || !storyIsActive(story, now)) return false;
    ids.add(story.id);
    return true;
  });
}

export function loadExploration(): DemoState {
  return validateDemo(localRepository.read(explorationKey));
}

export function validateDemo(value: unknown): DemoState {
  const data = isRecord(value) ? value : {};
  const scope =
    scopes.find((candidate) => candidate === data.scope) ?? 'Todo Chile';
  const selectedRegion = isRegion(data.selectedRegion)
    ? data.selectedRegion
    : '';
  const now = Date.now();
  return {
    user: profile(data.user),
    signedIn:
      typeof data.signedIn === 'boolean' ? data.signedIn : initialDemo.signedIn,
    theme: data.theme === 'dark' ? 'dark' : 'light',
    dataSaver: data.dataSaver === true,
    privateProfile: data.privateProfile === true,
    scope: selectedRegion ? 'Todo Chile' : scope,
    selectedRegion,
    following: pickList(data.following, isAuthor, initialDemo.following),
    saved: pickList(data.saved, isText),
    blocked: pickList(data.blocked, isAuthor),
    reports: pickList(data.reports, isText),
    joined: pickList(data.joined, isText),
    read: pickList(data.read, isText),
    reactions: isRecord(data.reactions)
      ? Object.fromEntries(
          Object.entries(data.reactions).filter(
            (entry): entry is [string, string] => {
              const [, reaction] = entry;
              return ['', '👍', '❤️', '😂', '😮', '👏'].some(
                (emoji) => emoji === reaction,
              );
            },
          ),
        )
      : {},
    posts: pickList<Post>(data.posts, isPost, posts).map((post) => ({
      ...post,
      ...territory(post.region, post.commune),
      comments: pickList(post.comments, isComment),
    })),
    chats: pickList<Chat>(data.chats, isChat, chats).map((chat) => ({
      ...chat,
      messages: pickList(chat.messages, isMessage),
    })),
    activeChat: isString(data.activeChat) ? data.activeChat : '',
    stories: readStories(data.stories, now),
  };
}

export function loadDemo(): DemoState {
  const stored = localRepository.read(sessionKey);
  if (stored !== undefined) return validateDemo(stored);
  const versionTwo = localRepository.read('v2:demo');
  if (versionTwo !== undefined)
    return { ...validateDemo(versionTwo), signedIn: false };
  const legacyKeys = {
    signedIn: 'session',
    dataSaver: 'data-saver',
    privateProfile: 'private',
    selectedRegion: 'browse-region',
  } as Record<string, string>;
  const legacy = Object.fromEntries(
    Object.keys(initialDemo).map((key) => [
      key,
      localRepository.read('v1:' + (legacyKeys[key] ?? key)),
    ]),
  );
  return { ...validateDemo(legacy), signedIn: false };
}
