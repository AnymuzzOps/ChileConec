import territory from '../data/territory.json';

export const regions = territory;
export const regionName = (id: string) =>
  regions.find((region) => region.id === id)?.name || 'Chile';
export const scopes = [
  'Todo Chile',
  'Mi región',
  'Mi comuna',
  'Siguiendo',
] as const;
export const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
