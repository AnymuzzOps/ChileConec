import type { Chat, Person, Post } from '../types';
import { regionalDemo } from './regional';

const regionalPeople = [
  ['15', 'Isidora Mamani', 'Arica', 'isidora.mamani'],
  ['01', 'José Vilca', 'Iquique', 'jose.vilca'],
  ['03', 'Javiera Pizarro', 'Copiapó', 'javi.pizarro'],
  ['04', 'Martín Aguirre', 'La Serena', 'martin.aguirre'],
  ['13', 'Daniela Saavedra', 'Santiago', 'dani.saavedra'],
  ['06', 'Benjamín Vera', 'Pichilemu', 'benja.vera'],
  ['07', 'Catalina Méndez', 'Talca', 'cata.mendez'],
  ['16', 'Ignacio Sepúlveda', 'Chillán', 'nacho.sepulveda'],
  ['11', 'Paula Cárcamo', 'Coyhaique', 'paula.carcamo'],
].map(([region, name, commune, handle]) => ({
  id: 'perfil-' + region,
  name,
  region,
  commune,
  handle,
  bio: 'Comparto datos y panoramas de ' + commune + '.',
}));

export const me: Person = {
  id: 'yo',
  name: 'Sofía Rojas',
  handle: 'sofi.rojas',
  region: '05',
  commune: 'Valparaíso',
  bio: 'Porteña, fan de los cerros y de las sobremesas largas.',
  avatar: 'avatar-1',
};
export const people: Person[] = [
  {
    id: 'cami',
    name: 'Camila Torres',
    handle: 'cami.torres',
    region: '12',
    commune: 'Puerto Natales',
    bio: 'Fotografía y caminatas por la Patagonia.',
    avatar: 'avatar-3',
    online: true,
  },
  {
    id: 'nico',
    name: 'Nicolás Muñoz',
    handle: 'nico.munoz',
    region: '05',
    commune: 'Valparaíso',
    bio: 'Me pierdo entre cerros y librerías.',
    avatar: 'avatar-2',
    online: true,
  },
  {
    id: 'vale',
    name: 'Valentina Soto',
    handle: 'vale.soto',
    region: '14',
    commune: 'Valdivia',
    bio: 'Buscando cafeterías, bosques y buena compañía.',
    avatar: 'avatar-5',
    online: true,
  },
  {
    id: 'diego',
    name: 'Diego Araya',
    handle: 'diego.araya',
    region: '02',
    commune: 'San Pedro de Atacama',
    bio: 'Noches largas bajo el cielo del desierto.',
    avatar: 'avatar-4',
    online: true,
  },
  {
    id: 'anto',
    name: 'Antonia Paredes',
    handle: 'anto.paredes',
    region: '10',
    commune: 'Puerto Varas',
    bio: 'Cocino lo que encuentro en la feria.',
    avatar: 'avatar-7',
    online: true,
  },
  {
    id: 'mati',
    name: 'Matías Riquelme',
    handle: 'mati.r',
    region: '08',
    commune: 'Concepción',
    bio: 'Cultura local, música y el Biobío.',
    avatar: 'avatar-6',
  },
  {
    id: 'fran',
    name: 'Francisca León',
    handle: 'fran.leon',
    region: '09',
    commune: 'Pucón',
    bio: 'Cerámica hecha a mano y fotos del sur.',
    avatar: 'avatar-9',
  },
  ...regionalPeople,
];
const seed = (
  entry: Pick<Post, 'id' | 'author' | 'stream' | 'text'> & Partial<Post>,
): Post => {
  const author = people.find((person) => person.id === entry.author);
  return {
    region: author?.region || '',
    commune: author?.commune || '',
    time: '2026-12-11T13:00:00Z',
    likes: 0,
    shares: 0,
    comments: [],
    ...entry,
  };
};
export const posts: Post[] = [
  seed({
    id: 'paine',
    author: 'cami',
    stream: 'gente',
    text: 'Ayer salimos antes del amanecer y el viento nos dio una tregua. Así se veía el Paine cuando llegamos al lago. ¿Cuál es ese rincón de Chile al que siempre volverías? 🏔️',
    image: 'paine',
    alt: 'Montañas de Torres del Paine detrás de un lago turquesa',
    likes: 128,
    shares: 8,
    comments: [
      {
        id: 'c1',
        author: 'nico',
        text: 'Qué preciosa esa luz. ¡Tengo pendiente volver!',
      },
    ],
  }),
  seed({
    id: 'cerro',
    author: 'nico',
    stream: 'gente',
    text: 'Domingo de caminar sin mapa por los cerros. Terminé en una librería que nunca había visto. Si tienen un dato de librerías porteñas, déjenlo acá.',
    image: 'valparaiso',
    alt: 'Casas de colores en los cerros de Valparaíso',
    likes: 42,
    time: '2026-12-11T12:30:00Z',
  }),
  seed({
    id: 'pan',
    author: 'anto',
    stream: 'gente',
    text: 'Probé una receta de empanadas con queso de la feria de Puerto Varas. La próxima tanda llega al encuentro del sábado.',
    image: 'empanadas',
    alt: 'Empanadas doradas sobre una tabla',
    likes: 36,
    time: '2026-12-11T11:30:00Z',
  }),
  seed({
    id: 'sur',
    author: 'anto',
    stream: 'fotogenicos',
    text: 'Una mañana tranquila frente al Osorno.',
    image: 'osorno',
    alt: 'Volcán Osorno al otro lado del lago',
    likes: 94,
  }),
  seed({
    id: 'desierto',
    author: 'diego',
    stream: 'fotogenicos',
    text: 'El valle cambia de color justo antes de que caiga el sol. #Atacama',
    image: 'atacama',
    alt: 'Relieve rojizo del desierto de Atacama al atardecer',
    likes: 75,
    reel: true,
  }),
  seed({
    id: 'bosque',
    author: 'vale',
    stream: 'fotogenicos',
    text: 'Tarde entre helechos y coigües. Salí con un impermeable y volví con la cámara llena.',
    image: 'bosque',
    alt: 'Sendero en un bosque húmedo del sur de Chile',
    likes: 39,
    reel: true,
  }),
  seed({
    id: 'feria',
    author: 'fran',
    stream: 'fotogenicos',
    text: 'Piezas que llevamos a la feria este fin de semana.',
    image: 'feria',
    alt: 'Puestos de artesanía y cerámica',
    likes: 31,
  }),
  seed({
    id: 'perro',
    author: 'nico',
    stream: 'fotogenicos',
    text: 'El mejor compañero para recorrer la costa.',
    image: 'perro',
    alt: 'Perro blanco y negro junto al mar',
    likes: 62,
  }),
  seed({
    id: 'comida',
    author: 'anto',
    stream: 'fotogenicos',
    text: 'Empanadas recién salidas del horno. ¿Con qué las acompañan?',
    image: 'empanadas',
    alt: 'Empanadas de masa dorada',
    likes: 52,
  }),
  seed({
    id: 'cafe',
    author: 'vale',
    stream: 'copucha',
    text: '¿Cuál es su dato de café para leer un rato en Valdivia? Tengo una lista de libros y puro tiempo este finde. #PanoramasLocales',
    likes: 23,
    time: '2026-12-11T14:05:00Z',
  }),
  seed({
    id: 'musica',
    author: 'mati',
    stream: 'copucha',
    text: 'Volvieron las tocatas pequeñas a Conce. Dejen sus fechas para armar un calendario entre todos. #HechoEnRegiones',
    likes: 18,
    shares: 3,
    time: '2026-12-11T13:50:00Z',
  }),
  seed({
    id: 'cielos',
    author: 'diego',
    stream: 'copucha',
    text: 'Si salen esta noche en San Pedro, miren hacia el este. Se viene una ventana con cielo despejado. #CielosDeChile',
    likes: 33,
    shares: 6,
    time: '2026-12-11T13:20:00Z',
  }),
  seed({
    id: 'tren',
    author: 'nico',
    stream: 'copucha',
    text: 'El paseo desde Puerto hasta Caleta Portales sigue siendo mi panorama favorito cuando vienen amistades de fuera.',
    likes: 9,
    time: '2026-12-11T12:20:00Z',
  }),
  ...regionalPeople.map((profile) => {
    const data = regionalDemo(profile.region);
    return seed({
      id: 'panorama-' + profile.region,
      author: profile.id,
      stream: 'gente',
      text:
        'Estoy armando una lista de panoramas de ' +
        profile.commune +
        '. Parto por ' +
        data.event.toLocaleLowerCase('es-CL') +
        '. ¿Qué otro dato sumarían?',
      image: data.photo,
      alt: 'Escena de ejemplo inspirada en ' + profile.commune,
      time: '2026-12-09T12:00:00Z',
    });
  }),
];
export const stories = [
  { person: 'cami', image: 'paine', title: 'Amanecer en el Paine' },
  { person: 'nico', image: 'valparaiso', title: 'Entre los cerros de Valpo' },
  { person: 'vale', image: 'bosque', title: 'Un paseo por el bosque' },
  { person: 'diego', image: 'atacama', title: 'Tarde en el desierto' },
  { person: 'anto', image: 'osorno', title: 'Una vuelta por el lago' },
];
export const topics = [
  {
    tag: '#HechoEnRegiones',
    detail: 'Comunidad en Chile',
    count: '1,2 mil publicaciones',
    region: '',
  },
  {
    tag: '#PanoramasLocales',
    detail: 'Cultura y comunidad',
    count: '684 publicaciones',
    region: '',
  },
  {
    tag: '#CielosDeChile',
    detail: 'Tendencia en Antofagasta',
    count: '352 publicaciones',
    region: '02',
  },
  {
    tag: '#ValpoCreativo',
    detail: 'Tendencia en Valparaíso',
    count: '218 publicaciones',
    region: '05',
  },
];
export const events = [
  {
    title: 'Feria de oficios del Puerto',
    place: 'Valparaíso',
    date: '19 dic · 11:00',
    region: '05',
    detail: 'Encuentro ficticio de ceramistas, ilustradores y encuadernadores.',
  },
  {
    title: 'Caminata fotográfica',
    place: 'Valdivia',
    date: '20 dic · 09:30',
    region: '14',
    detail: 'Recorrido ficticio por la costanera y el mercado fluvial.',
  },
  {
    title: 'Encuentro de cocinas locales',
    place: 'Puerto Varas',
    date: '19 dic · 12:30',
    region: '10',
    detail: 'Degustaciones ficticias y recetas compartidas de la zona.',
  },
];
export const communities = [
  {
    name: 'Valpo a pie',
    place: 'Valparaíso',
    region: '05',
    detail: 'Recorridos, historias y datos para caminar la ciudad.',
  },
  {
    name: 'Fotografía austral',
    place: 'Puerto Natales',
    region: '12',
    detail:
      'Un espacio para conversar sobre fotografía y paisajes de la Patagonia.',
  },
  {
    name: 'Emprende en el sur',
    place: 'Puerto Varas',
    region: '10',
    detail: 'Intercambio de experiencias de ferias y oficios de Los Lagos.',
  },
];
export const chats: Chat[] = [
  {
    id: 'nico',
    name: 'Nicolás Muñoz',
    members: ['nico'],
    avatar: 'avatar-2',
    messages: [
      {
        id: 'a1',
        from: 'nico',
        text: '¡Hola Sofi! ¿Te sumas a la feria del puerto el sábado?',
        time: '2026-12-11T11:26:00Z',
      },
      {
        id: 'a2',
        from: 'yo',
        text: '¡Sí! ¿Nos juntamos antes por un café?',
        time: '2026-12-11T11:29:00Z',
      },
      {
        id: 'a3',
        from: 'nico',
        text: 'De una ☕ Conozco un lugar cerca de la plaza.',
        time: '2026-12-11T11:30:00Z',
      },
    ],
  },
  {
    id: 'valpo',
    name: 'Valpo a pie',
    members: ['nico', 'vale', 'fran'],
    group: true,
    messages: [
      {
        id: 'g1',
        from: 'nico',
        text: 'Subí el itinerario para el sábado. ¿Quién se suma?',
        time: '2026-12-11T10:14:00Z',
      },
    ],
  },
  {
    id: 'cami',
    name: 'Camila Torres',
    members: ['cami'],
    avatar: 'avatar-3',
    messages: [
      {
        id: 'b1',
        from: 'cami',
        text: '¡Te mando mis datos para recorrer Natales!',
        time: '2026-12-10T19:34:00Z',
      },
    ],
  },
  {
    id: 'anto',
    name: 'Antonia Paredes',
    members: ['anto'],
    avatar: 'avatar-7',
    messages: [
      {
        id: 'b2',
        from: 'anto',
        text: 'Avísame cuando vengas al sur 🌿',
        time: '2026-12-10T14:34:00Z',
      },
    ],
  },
];
export const notices = [
  {
    id: 'n1',
    who: 'cami',
    text: 'compartió una foto desde el Paine.',
    path: '/?publicacion=paine',
  },
  {
    id: 'n2',
    who: 'nico',
    text: 'te invitó a recorrer el puerto.',
    path: '/alo?chat=nico',
  },
  {
    id: 'n3',
    who: 'vale',
    text: 'publicó en Copucha.',
    path: '/copucha?tema=PanoramasLocales',
  },
];
