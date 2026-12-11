import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  initialDemo,
  loadDemo,
  registerDemo,
  sessionKey,
  validateDemo,
} from '../src/services/demoState';
import { localRepository } from '../src/services/storage';

const timestamp = '2026-12-11T11:00:00.000Z';

beforeEach(() => {
  const values = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('demo local', () => {
  it('migra el perfil, las preferencias y las interacciones de la versión anterior', () => {
    localRepository.write('v1:user', {
      ...initialDemo.user,
      name: 'Cuenta anterior',
    });
    localRepository.write('v1:session', false);
    localRepository.write('v1:theme', 'dark');
    localRepository.write('v1:saved', ['paine']);
    expect(loadDemo()).toMatchObject({
      user: { name: 'Cuenta anterior' },
      signedIn: false,
      theme: 'dark',
      saved: ['paine'],
    });
  });

  it('migra perfiles de la fase anterior y exige elegir una sesión al actualizar', () => {
    localRepository.write('v2:demo', {
      ...initialDemo,
      user: { ...initialDemo.user, name: 'Perfil anterior' },
      theme: 'dark',
      signedIn: true,
      saved: ['paine'],
    });
    expect(loadDemo()).toMatchObject({
      user: { name: 'Perfil anterior' },
      theme: 'dark',
      signedIn: false,
      saved: ['paine'],
    });
  });

  it('rechaza datos inválidos y recupera elementos válidos de colecciones mixtas', () => {
    const goodPost = initialDemo.posts[0];
    const goodChat = initialDemo.chats[0];
    const demo = validateDemo({
      user: {
        ...initialDemo.user,
        region: '05',
        commune: 'Arica',
        avatar: '../nope',
      },
      signedIn: 'false',
      theme: 'transparent',
      dataSaver: 1,
      scope: 'Mi comuna',
      selectedRegion: '15',
      saved: [null, 'paine', 123],
      reactions: { paine: '❤️', otro: null },
      posts: [
        {
          ...goodPost,
          comments: [{ id: 'ok', author: 'yo', text: 'Hola' }, null],
        },
        { ...goodPost, time: 'ayer' },
      ],
      chats: [
        {
          ...goodChat,
          messages: [
            { id: 'ok', from: 'yo', time: timestamp, text: 'Hola' },
            { from: 'yo' },
          ],
        },
        { ...goodChat, members: null },
      ],
    });
    expect(demo.user).toMatchObject({
      region: '05',
      commune: '',
      avatar: undefined,
    });
    expect(demo).toMatchObject({
      signedIn: false,
      theme: 'light',
      dataSaver: false,
      scope: 'Todo Chile',
      selectedRegion: '15',
      saved: ['paine'],
      reactions: { paine: '❤️' },
    });
    expect(demo.posts).toHaveLength(1);
    expect(demo.posts[0].comments).toHaveLength(1);
    expect(demo.chats).toHaveLength(1);
    expect(demo.chats[0].messages).toHaveLength(1);
  });

  it('crea un registro sin interacciones previas y lo restaura al recargar', () => {
    const prior = {
      ...initialDemo,
      privateProfile: true,
      signedIn: false,
      theme: 'dark' as const,
      dataSaver: true,
      following: ['cami'],
      saved: ['paine'],
      blocked: ['nico'],
      reports: ['paine'],
      joined: ['anterior'],
      read: ['anterior'],
      reactions: { paine: '❤️' },
      status: 'Anterior',
      story: { image: 'paine', text: 'Anterior' },
      selectedRegion: '05',
      posts: [
        { ...initialDemo.posts[0], author: 'yo', text: 'Publicación anterior' },
      ],
      chats: [
        {
          ...initialDemo.chats[0],
          messages: [
            { id: 'privado', from: 'yo', text: 'Anterior', time: timestamp },
          ],
        },
      ],
    };
    const fresh = registerDemo(prior, {
      ...initialDemo.user,
      name: 'Nueva cuenta',
    });
    expect(localRepository.write(sessionKey, fresh)).toBe(true);
    expect(loadDemo()).toMatchObject({
      user: { name: 'Nueva cuenta' },
      signedIn: true,
      theme: 'dark',
      dataSaver: true,
      privateProfile: false,
      following: [],
      saved: [],
      blocked: [],
      reports: [],
      joined: [],
      read: [],
      reactions: {},
      activeChat: '',
      selectedRegion: '',
    });
    expect(loadDemo().stories.every(({ author }) => author !== 'yo')).toBe(
      true,
    );
    expect(loadDemo().posts.every(({ author }) => author !== 'yo')).toBe(true);
    expect(
      loadDemo()
        .chats.flatMap(({ messages }) => messages)
        .every(({ from }) => from !== 'yo'),
    ).toBe(true);
  });

  it('recupera datos iniciales si el JSON actual falla sin reactivar interacciones antiguas', () => {
    localRepository.write('v1:saved', ['registro anterior']);
    localStorage.setItem('conectandochile:' + sessionKey, '{"mal');
    expect(loadDemo().saved).toEqual([]);
    expect(loadDemo().user.name).toBe(initialDemo.user.name);
  });

  it('se puede usar aunque el navegador no permita acceder al almacenamiento', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('denegado');
      },
      setItem: () => {
        throw new Error('denegado');
      },
    });
    const loaded = loadDemo();
    expect({ ...loaded, stories: [] }).toEqual(initialDemo);
    expect(loaded.stories.length).toBeGreaterThan(0);
    expect(localRepository.write(sessionKey, initialDemo)).toBe(false);
  });
});
