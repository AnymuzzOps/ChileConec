const namespace = 'conectandochile:';

export const localRepository = {
  read(key: string): unknown {
    try {
      const value = localStorage.getItem(namespace + key);
      if (value === null) return undefined;
      try {
        return JSON.parse(value);
      } catch {
        return null;
      }
    } catch {
      return undefined;
    }
  },
  write(key: string, value: unknown): boolean {
    try {
      localStorage.setItem(namespace + key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
};

export const welcomeKey = 'v3:bienvenidas';

export function loadWelcomePreferences() {
  const value = localRepository.read(welcomeKey);
  if (!value || typeof value !== 'object') return {};
  return Object.fromEntries(
    Object.entries(value).filter(
      ([name, choice]) =>
        ['gente', 'fotogenicos', 'copucha', 'alo'].includes(name) &&
        (choice === 'seen' || choice === 'hidden'),
    ),
  ) as Record<string, 'seen' | 'hidden'>;
}
