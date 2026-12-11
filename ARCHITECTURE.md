# Arquitectura

## Capas y responsabilidades

| Ubicación | Responsabilidad |
| --- | --- |
| `src/main.tsx` | Entrada de React, rutas con `HashRouter`, cuatro aplicaciones principales disponibles al abrir el shell y carga diferida de las rutas de cuenta y directorio. |
| `src/config/` | Rutas, nombres, colores por aplicación y catálogo territorial. |
| `src/apps/acceso/` | Bienvenida, accesos simulados, registro y control de entrada de rutas internas. |
| `src/layouts/Shell.tsx` | Encabezado, navegación, búsqueda global, avisos y punto de montaje de la ruta. |
| `src/apps/` | Composición y comportamiento de cada experiencia, incluidas las pantallas de cuenta. |
| `src/components/` | Controles compartidos, foto con ahorro de datos, diálogos nativos, publicaciones y símbolos SVG. |
| `src/context/`, `src/hooks/`, `src/services/` | Operaciones de la demo, persistencia local, validación y migración de datos. |
| `src/data/` | Publicaciones, conversaciones y perfiles de ejemplo, comunas y geometrías del mapa. |
| `tests/` | Pruebas de almacenamiento, registro, identidad por ruta y resolución de la vista fotográfica. |

## Sistema visual

`tokens.css` define fuentes, superficies, textos, escala de espacio, radios, objetivo táctil, sombras y foco. `base.css` contiene los elementos compartidos. `social.css` y `experiences.css` mantienen los componentes de la demo. `phase-two.css` aplica las composiciones específicas de cada experiencia. El color de marca de la ruta entra por `--platform-accent` y genera sus variantes claras y oscuras.

El símbolo institucional y favicon comparten `public/marca.svg`. Los microsímbolos se dibujan en `PlatformMark.tsx` y son decorativos donde ya existe una etiqueta textual. Lucide se reserva para acciones. Las fotos usan `Media` para mantener la carga diferida y permitir la carga manual en ahorro de datos.

## Navegación y datos

La ruta local funciona bajo `/ChileConec/#/`. La navegación por hash habilita enlaces directos sin reescrituras en el servidor. El código suspendido de Explora Chile conserva `?region=` para una eventual recuperación. Fotogénicos admite `?vista=feed`, `?vista=reels` y `?publicacion=`. El almacenamiento `conectandochile:v3:demo` conserva el estado de una sola cuenta por navegador. El registro crea un estado de cuenta nuevo y conserva las preferencias del dispositivo.

`npm run build` produce `dist/`. El workflow de Pages comprueba tipos y pruebas antes de publicar el artefacto. `PAGES_BASE` recibe el prefijo del repositorio en CI.

## Acceso simulado de la Fase 2.1

`RequireSession` deriva a `#/bienvenida` y conserva un destino interno validado. `#/demo` abre el perfil de exploración. La sesión recordada se guarda como un booleano en el estado del perfil ficticio. El acceso temporal usa únicamente un modo en `sessionStorage`, y las interacciones de exploración se guardan en una entrada local diferente de la cuenta. Ni el correo introducido ni la contraseña llegan al modelo persistente.


## Interacciones compartidas de la Fase 2.2

`SocialContext` administra el estado local del perfil y de la exploración. `services/messaging.ts` contiene las operaciones de conversación, anexado de mensajes y avisos. `ConversationInbox` usa esas operaciones tanto en Aló como en `ChatPanel`. Las respuestas a historias guardan el identificador de la historia junto al mensaje, de forma que el historial sobrevive a la expiración.

`services/stories.ts` valida acceso y caducidad. El estado persiste la fecha absoluta de publicación y una lista de perfiles que abrieron la historia. Al cargar o recuperar el foco se descartan las historias vencidas. Durante el uso se programa la siguiente expiración a partir de esas fechas. Una publicación nueva sustituye la historia activa del autor.

`Shell` centraliza los paneles compartidos y conserva su geometría entre aplicaciones. Los diálogos nativos mantienen el foco dentro del panel y bloquean el desplazamiento de fondo. La preferencia de bienvenida se guarda en `conectandochile:v3:bienvenidas`.
