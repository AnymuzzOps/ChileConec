import { platforms, routes } from '../config/brand';

export type TabAccess = 'account' | 'demo' | null;
const tabKey = 'conectandochile:tab-access';

export function readTabAccess(): TabAccess {
  try {
    const mode = sessionStorage.getItem(tabKey);
    return mode === 'account' || mode === 'demo' ? mode : null;
  } catch {
    return null;
  }
}

export function writeTabAccess(mode: TabAccess) {
  try {
    if (mode === null) sessionStorage.removeItem(tabKey);
    else sessionStorage.setItem(tabKey, mode);
  } catch {
    // The current tab can still keep the session in memory.
  }
}

export const reservedEmail = (input: string) =>
  /^[a-z0-9_.+-]{1,64}@example\.(?:com|net|org)$/i.test(input.trim());

export const validHandle = (input: string) =>
  /^[a-z0-9][a-z0-9_.]{2,24}$/i.test(input.trim());

export const validDemoPassword = (input: string) =>
  input.length <= 96 && input.trim().length >= 8;

export function matchesDemoAccount(input: string, handle: string) {
  const identifier = input.trim().toLowerCase().replace(/^@/, '');
  const name = handle.toLowerCase();
  return (
    identifier === name ||
    (reservedEmail(identifier) && identifier.split('@')[0] === name)
  );
}

export function accessDestination(value: unknown): string {
  if (typeof value !== 'string') return '/';
  const path = value.split('?')[0];
  const known = [
    ...Object.values(platforms).map(({ path }) => path),
    routes.settings,
    routes.privacy,
  ];
  if (known.some((route) => route === path)) return value;
  if (
    [routes.profile, routes.directory].some(
      (prefix) =>
        path.startsWith(prefix + '/') &&
        /^[\w-]+$/.test(path.slice(prefix.length + 1)),
    )
  )
    return value;
  return '/';
}
