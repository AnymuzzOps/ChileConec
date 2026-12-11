import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  accessDestination,
  matchesDemoAccount,
  readTabAccess,
  reservedEmail,
  validDemoPassword,
  validHandle,
  writeTabAccess,
} from '../src/services/access';
import { validateDemo } from '../src/services/demoState';

afterEach(() => vi.unstubAllGlobals());

describe('acceso de demostración', () => {
  it('empieza sin una sesión en un navegador nuevo', () => {
    expect(validateDemo(undefined).signedIn).toBe(false);
    expect(validateDemo({ signedIn: true }).signedIn).toBe(true);
  });

  it('acepta correos reservados y rechaza dominios reales', () => {
    expect(reservedEmail('perfil@example.com')).toBe(true);
    expect(reservedEmail('FICTICIO@Example.org')).toBe(true);
    expect(reservedEmail('perfil@gmail.com')).toBe(false);
    expect(reservedEmail('perfil@example.com.cl')).toBe(false);
    expect(reservedEmail('@example.net')).toBe(false);
  });

  it('resuelve el usuario local mediante su nombre o alias ficticio', () => {
    expect(matchesDemoAccount(' @Sofi.Rojas ', 'sofi.rojas')).toBe(true);
    expect(matchesDemoAccount('Sofi.Rojas@example.net', 'sofi.rojas')).toBe(
      true,
    );
    expect(matchesDemoAccount('sofi.rojas@outlook.com', 'sofi.rojas')).toBe(
      false,
    );
    expect(matchesDemoAccount('otro@example.com', 'sofi.rojas')).toBe(false);
  });

  it('valida el usuario de registro y el formato de la contraseña ficticia', () => {
    expect(validHandle('sur.2026')).toBe(true);
    expect(validHandle('')).toBe(false);
    expect(validHandle('sur@2026')).toBe(false);
    expect(validDemoPassword('demo-2026')).toBe(true);
    expect(validDemoPassword('        ')).toBe(false);
    expect(validDemoPassword('corta')).toBe(false);
  });

  it('reanuda rutas internas con sus consultas y rechaza redirecciones no permitidas', () => {
    expect(accessDestination('/alo?chat=nico')).toBe('/alo?chat=nico');
    expect(accessDestination('/perfil/yo')).toBe('/perfil/yo');
    expect(accessDestination('//otro.example.com')).toBe('/');
    expect(accessDestination('/ingresar')).toBe('/');
    expect(accessDestination('https://otro.example.com')).toBe('/');
  });

  it('guarda solo el modo temporal en el almacenamiento de la pestaña', () => {
    const values = new Map<string, string>();
    vi.stubGlobal('sessionStorage', {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    });
    expect(readTabAccess()).toBeNull();
    writeTabAccess('account');
    expect(readTabAccess()).toBe('account');
    writeTabAccess('demo');
    expect(Array.from(values.values())).toEqual(['demo']);
    writeTabAccess(null);
    expect(readTabAccess()).toBeNull();
  });

  it('tolera un navegador que bloquea el almacenamiento temporal', () => {
    vi.stubGlobal('sessionStorage', {
      getItem: () => {
        throw new Error('denegado');
      },
      setItem: () => {
        throw new Error('denegado');
      },
    });
    expect(readTabAccess()).toBeNull();
    expect(() => writeTabAccess('account')).not.toThrow();
  });
});
