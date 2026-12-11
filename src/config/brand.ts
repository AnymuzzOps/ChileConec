export const brand = {
  name: 'ConectandoChile',
  slogan: '16 regiones. Una comunidad.',
  blue: '#2563EB',
  navy: '#14213D',
  coral: '#EF4444',
  white: '#FFFFFF',
  background: '#F3F5F8',
};
export const platforms = {
  gente: { name: 'Gente', path: '/', symbol: 'gente', color: '#2563eb' },
  fotogenicos: {
    name: 'Fotogénicos',
    path: '/fotogenicos',
    symbol: 'fotogenicos',
    color: '#a63581',
  },
  copucha: {
    name: 'Copucha',
    path: '/copucha',
    symbol: 'copucha',
    color: '#7752d6',
  },
  alo: { name: 'Aló', path: '/alo', symbol: 'alo', color: '#12816d' },
  regiones: {
    name: 'Explora Chile',
    path: '/explora',
    symbol: 'regiones',
    color: '#2563eb',
  },
} as const;
// Explora Chile remains in the catalog while its public route is suspended.
export const activePlatforms = [
  platforms.gente,
  platforms.fotogenicos,
  platforms.copucha,
  platforms.alo,
] as const;
export type ActivePlatform = (typeof activePlatforms)[number]['symbol'];
export const routes = {
  profile: '/perfil',
  settings: '/configuracion',
  privacy: '/privacidad',
  welcome: '/bienvenida',
  demo: '/demo',
  recover: '/recuperar',
  login: '/ingresar',
  register: '/registro',
  directory: '/gente/seccion',
};
export function platformForPath(pathname: string) {
  const path = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  return (
    activePlatforms.find((platform) => platform.path === path) ??
    (path.startsWith('/gente/') ? platforms.gente : undefined)
  );
}
export const asset = (file: string) => import.meta.env.BASE_URL + file;
export const photo = (name: string) => asset('media/' + name + '.webp');
