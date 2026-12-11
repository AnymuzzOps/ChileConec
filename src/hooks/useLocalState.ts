import { useEffect, useState } from 'react';
import { localRepository } from '../services/storage';

export function useLocalState<T>(key: string, initial: T) {
  const [value, setValue] = useState(() => localRepository.read(key, initial));
  useEffect(() => {
    if (!localRepository.write(key, value))
      window.dispatchEvent(new Event('cc:storage-error'));
  }, [key, value]);
  return [value, setValue] as const;
}
