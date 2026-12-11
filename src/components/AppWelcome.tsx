import type { CSSProperties } from 'react';
import { activePlatforms, type ActivePlatform } from '../config/brand';
import { PlatformMark } from './PlatformMark';
import { Dialog } from './ui';

const content: Record<
  ActivePlatform,
  { goal: string; current: string[]; future: string }
> = {
  gente: {
    goal: 'Un espacio para compartir con tus comunidades y descubrir qué ocurre cerca.',
    current: [
      'Crea publicaciones, comenta y reacciona.',
      'Encuentra comunidades y eventos con filtros territoriales.',
      'Publica historias y abre el chat universal.',
    ],
    future: 'Marketplace para descubrir y compartir emprendimientos.',
  },
  fotogenicos: {
    goal: 'Descubre Chile en imágenes y comparte tu propia mirada.',
    current: [
      'Explora la galería, el feed y los reels de demostración.',
      'Comparte fotos, sigue creadores y guarda publicaciones.',
      'Consulta las mismas historias y conversaciones del ecosistema.',
    ],
    future: 'Reproducción de vídeos y publicación de reels en vídeo.',
  },
  copucha: {
    goal: 'Sigue conversaciones, noticias y tendencias en un formato breve.',
    current: [
      'Publica, responde y republica en la cronología.',
      'Busca hashtags y descubre tendencias por región.',
      'Sigue conversando en el chat universal.',
    ],
    future: 'Notificaciones push y herramientas para moderar conversaciones.',
  },
  alo: {
    goal: 'Reúne tus conversaciones y contactos en una sola bandeja.',
    current: [
      'Envía mensajes, emojis y adjuntos simulados.',
      'Consulta contactos, grupos y el historial del chat universal.',
      'Comparte estados e historias que duran 24 horas.',
    ],
    future: 'Mensajería sincronizada entre dispositivos.',
  },
};

export function AppWelcome({
  platform,
  finish,
}: {
  platform: ActivePlatform;
  finish: (choice: 'seen' | 'hidden') => void;
}) {
  const app = activePlatforms.find(({ symbol }) => symbol === platform)!;
  const details = content[platform];
  return (
    <Dialog
      title={'Conoce ' + app.name}
      className="app-welcome-dialog"
      onClose={() => finish('seen')}
    >
      <div
        className="app-welcome-intro"
        style={{ '--welcome-accent': app.color } as CSSProperties}
      >
        <span className="app-welcome-icon">
          <PlatformMark symbol={platform} size={32} />
        </span>
        <p>{details.goal}</p>
      </div>
      <section className="app-welcome-section">
        <h3>Disponible ahora</h3>
        <ul>
          {details.current.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section className="app-welcome-section app-welcome-future">
        <h3>Funciones futuras</h3>
        <p>{details.future}</p>
      </section>
      <div className="wrap app-welcome-actions">
        <button className="primary" onClick={() => finish('seen')}>
          Comenzar
        </button>
        <button className="secondary" onClick={() => finish('hidden')}>
          No volver a mostrar
        </button>
      </div>
    </Dialog>
  );
}
