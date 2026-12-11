import { afterEach, describe, expect, it, vi } from 'vitest';
import { activePlatforms, platformForPath } from '../src/config/brand';
import { chats, people } from '../src/data/demo';
import { accessDestination } from '../src/services/access';
import { loadExploration, validateDemo } from '../src/services/demoState';
import {
  appendMessage,
  conversationReadKey,
  ensureConversation,
  unreadConversations,
} from '../src/services/messaging';
import {
  markStoryViewed,
  nextStoryExpiry,
  replaceAuthorStory,
  seedStories,
  storyIsActive,
  storyIsVisible,
  storyLifetime,
} from '../src/services/stories';
import {
  loadWelcomePreferences,
  localRepository,
  welcomeKey,
} from '../src/services/storage';
import type { Story } from '../src/types';

const start = new Date('2026-12-11T10:00:00Z').getTime();
const sample: Story = {
  id: 'example',
  author: 'nico',
  text: 'Hola',
  audience: 'comunidad',
  createdAt: start,
  viewedBy: [],
};
const viewer = { id: 'yo', contacts: ['nico'], blocked: [] };
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function memoryStorage() {
  const data = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  });
}

describe('historias universales', () => {
  it('expira justo a las 24 horas y respeta el reloj al recargar', () => {
    const expires = start + storyLifetime;
    expect(nextStoryExpiry([sample], start)).toBe(expires);
    expect(storyIsActive(sample, expires - 1)).toBe(true);
    expect(storyIsActive(sample, expires)).toBe(false);
    vi.useFakeTimers();
    vi.setSystemTime(expires - 1);
    expect(validateDemo({ stories: [sample] }).stories).toHaveLength(1);
    vi.setSystemTime(expires);
    expect(validateDemo({ stories: [sample] }).stories).toEqual([]);
    expect(validateDemo({ stories: [] }).stories).toEqual([]);
  });

  it('rechaza historias privadas, bloqueadas y de contactos inexistentes', () => {
    expect(storyIsVisible(sample, viewer, start)).toBe(true);
    expect(
      storyIsVisible({ ...sample, audience: 'privada' }, viewer, start),
    ).toBe(false);
    expect(
      storyIsVisible(
        { ...sample, audience: 'privada', author: 'yo' },
        viewer,
        start,
      ),
    ).toBe(true);
    expect(
      storyIsVisible({ ...sample, audience: 'contactos' }, viewer, start),
    ).toBe(true);
    expect(
      storyIsVisible(
        { ...sample, audience: 'contactos' },
        { ...viewer, contacts: [] },
        start,
      ),
    ).toBe(false);
    expect(
      storyIsVisible(sample, { ...viewer, blocked: ['nico'] }, start),
    ).toBe(false);
  });

  it('registra la vista una sola vez y conserva una historia activa por autor', () => {
    const read = markStoryViewed([sample], sample.id, viewer, start);
    expect(read[0].viewedBy).toEqual(['yo']);
    expect(markStoryViewed(read, sample.id, viewer, start)).toBe(read);
    const replacement = {
      ...sample,
      id: 'new',
      audience: 'contactos' as const,
      createdAt: start + 1,
    };
    expect(replaceAuthorStory(read, replacement)).toEqual([replacement]);
  });

  it('no renueva historias de ejemplo al recargar y separa datos de exploración', () => {
    vi.useFakeTimers();
    vi.setSystemTime(start);
    memoryStorage();
    const seeded = seedStories(start);
    localRepository.write('v3:exploracion', { stories: seeded });
    expect(loadExploration().stories[0].createdAt).toBe(start);
    vi.setSystemTime(start + storyLifetime);
    expect(loadExploration().stories).toEqual([]);
  });
});

describe('bandeja compartida', () => {
  const contact = people.find(({ id }) => id === 'nico')!;
  const reply = {
    id: 'reply',
    storyId: 'example',
    text: 'Me gustó',
    time: new Date(start).toISOString(),
    from: 'yo',
  };

  it('crea una sola conversación por contacto y conserva mensajes de respuesta', () => {
    const direct = ensureConversation([], contact);
    expect(ensureConversation(direct, contact)).toBe(direct);
    const updated = appendMessage(direct, contact.id, reply, []);
    expect(updated[0].messages).toEqual([reply]);
    expect(appendMessage(updated, contact.id, reply, [])).toBe(updated);
    expect(
      appendMessage(updated, contact.id, { ...reply, id: 'otro' }, ['nico']),
    ).toBe(updated);
    expect(validateDemo({ chats: updated }).chats[0].messages[0].storyId).toBe(
      'example',
    );
  });

  it('mantiene avisos hasta leer la conversación, incluso si se agrega una respuesta', () => {
    const updated = appendMessage(chats, contact.id, reply, []);
    expect(
      unreadConversations(updated, 'yo', [], []).map(({ id }) => id),
    ).toContain('nico');
    expect(
      unreadConversations(updated, 'yo', [conversationReadKey('nico')], []).map(
        ({ id }) => id,
      ),
    ).not.toContain('nico');
    expect(
      unreadConversations(updated, 'yo', [], ['nico']).map(({ id }) => id),
    ).not.toContain('nico');
  });
});

it('guarda las preferencias de bienvenida por aplicación y excluye Explora del acceso', () => {
  memoryStorage();
  localRepository.write(welcomeKey, {
    gente: 'hidden',
    alo: 'seen',
    regiones: 'seen',
    copucha: false,
  });
  expect(loadWelcomePreferences()).toEqual({ gente: 'hidden', alo: 'seen' });
  expect(activePlatforms).toHaveLength(4);
  expect(platformForPath('/explora')).toBeUndefined();
  expect(accessDestination('/explora?region=05')).toBe('/');
});
