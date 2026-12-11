import {
  Users,
  Camera,
  MessagesSquare,
  MessageCircle,
  Compass,
} from 'lucide-react';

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
  gente: { name: 'Gente', path: '/', icon: Users, color: '#2563eb' },
  fotogenicos: {
    name: 'Fotogénicos',
    path: '/fotogenicos',
    icon: Camera,
    color: '#a63581',
  },
  copucha: {
    name: 'Copucha',
    path: '/copucha',
    icon: MessagesSquare,
    color: '#7752d6',
  },
  alo: { name: 'Aló', path: '/alo', icon: MessageCircle, color: '#12816d' },
  regiones: {
    name: 'Explora Chile',
    path: '/explora',
    icon: Compass,
    color: '#2563eb',
  },
};
export const routes = {
  profile: '/perfil',
  settings: '/configuracion',
  privacy: '/privacidad',
  login: '/ingresar',
  register: '/registro',
  directory: '/gente/seccion',
};
export function platformForPath(pathname: string) {
  const path = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  return (
    Object.values(platforms).find((platform) => platform.path === path) ??
    (path.startsWith('/gente/') ? platforms.gente : undefined)
  );
}
export const asset = (file: string) => import.meta.env.BASE_URL + file;
export const photo = (name: string) => asset('media/' + name + '.webp');
