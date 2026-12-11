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
