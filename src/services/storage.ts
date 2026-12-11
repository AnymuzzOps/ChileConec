const prefix = 'conectandochile:v1:';

export const localRepository = {
  read<T>(key: string, fallback: T): T {
    try {
      const value = localStorage.getItem(prefix + key);
      return value === null ? fallback : (JSON.parse(value) as T);
    } catch {
      return fallback;
    }
  },
  write<T>(key: string, value: T): boolean {
    try {
      localStorage.setItem(prefix + key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  },
};
