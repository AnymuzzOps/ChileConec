import { useEffect, useState } from 'react';
import { localRepository } from '../services/storage';

export function useLocalState<T>(key: string, load: () => T) {
  const [value, setValue] = useState(load);
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    setStorageError(!localRepository.write(key, value));
  }, [key, value]);
  return [value, setValue, storageError] as const;
}
