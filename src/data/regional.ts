import { regions } from '../config/regions';

const scenes = [
  ['Arica', 'oficios textiles', 'atacama', 'Paseo por los valles del norte'],
  ['Iquique', 'escuelas de surf', 'perro', 'Encuentro en la costa'],
  [
    'San Pedro de Atacama',
    'observación astronómica',
    'atacama',
    'Noche de observación del cielo',
  ],
  [
    'Copiapó',
    'fotografía del desierto',
    'atacama',
    'Salida de fotografía al desierto',
  ],
  [
    'La Serena',
    'cocinas de caleta',
    'perro',
    'Feria de productores de la costa',
  ],
  [
    'Valparaíso',
    'ilustración porteña',
    'valparaiso',
    'Feria de oficios del Puerto',
  ],
  ['Santiago', 'huertas de barrio', 'feria', 'Intercambio de semillas'],
  [
    'Pichilemu',
    'talleres costeros',
    'perro',
    'Encuentro de talleres junto al mar',
  ],
  ['Talca', 'panadería de campo', 'empanadas', 'Feria de recetas del Maule'],
  ['Chillán', 'cestería local', 'feria', 'Muestra de oficios en Chillán'],
  [
    'Concepción',
    'música independiente',
    'feria',
    'Encuentro de bandas del Biobío',
  ],
  ['Pucón', 'cerámica local', 'bosque', 'Jornada de talleres abiertos'],
  ['Valdivia', 'cafeterías de barrio', 'bosque', 'Caminata fotográfica'],
  ['Puerto Varas', 'cocinas locales', 'osorno', 'Encuentro de cocinas locales'],
  ['Coyhaique', 'rutas de senderismo', 'hero', 'Encuentro de senderistas'],
  [
    'Natales',
    'fotografía austral',
    'paine',
    'Caminata fotográfica en la Patagonia',
  ],
];
const byRegion = Object.fromEntries(
  regions.map((region, index) => [region.id, scenes[index]]),
);
export const regionalDemo = (id: string) => {
  const [place, craft, photo, event] = byRegion[id] ?? scenes[0];
  return { place, craft, photo, event };
};
