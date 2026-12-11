# ConectandoChile

**16 regiones. Una comunidad.**

Prototipo social chileno con cuatro experiencias y una cuenta universal de demostración. Abre directamente en Gente. Explora Chile conecta las 16 regiones y el selector de perfil incluye las 346 comunas. La aplicación funciona como un sitio estático y todos los cambios de la demo se guardan en el navegador.

## Desarrollo local

Requisitos: Node.js 22 y npm.

```sh
npm ci
npm run dev
npm run typecheck
npm run build
npm run preview
```

Vite muestra la URL local. El prefijo predeterminado es `/ConectandoChile/`. Abre `/ConectandoChile/#/` para entrar en Gente o navega con el selector de plataformas. Para iniciar de nuevo con los datos de ejemplo, borra las entradas con prefijo `conectandochile:v1:` en el almacenamiento del sitio.

## Experiencias

| Espacio | Disponible en esta fase |
| --- | --- |
| Gente | Inicio de tres columnas, historias, publicaciones con fotos de ejemplo, reacciones, comentarios, enlaces para compartir, guardados, seguimiento, grupos, comunidades y eventos de demostración. |
| Fotogénicos | Feed de imágenes, cuadrícula, historias, perfiles, seguidores, publicación desde la galería de ejemplo y vista de reels simulados. |
| Copucha | Conversación cronológica, búsqueda en publicaciones, hashtags, respuestas, reacciones, republicaciones y tendencias de ejemplo. Las nuevas publicaciones tienen un límite de 280 caracteres. |
| Aló | Mensajes individuales y de grupo, contactos, búsqueda, estados, emojis, avisos locales y adjuntos simulados. En móvil, la lista y la conversación se abren como vistas sucesivas. |
| Explora Chile | SVG interactivo de 16 regiones, selección por teclado y lista equivalente. Ejemplos de personas, publicaciones, fotos, comunidades, tendencias, eventos, emprendimientos y grupos por región. |
| Cuenta universal | Inicio y registro de demostración, edición del perfil, selección voluntaria de región y comuna, preferencias, bloqueo y denuncias locales. |

El buscador global encuentra nombres, usuarios, comunas de perfiles y regiones, y permite continuar con la búsqueda de publicaciones en Copucha. Los feeds admiten Todo Chile, Mi región, Mi comuna y Siguiendo. El selector territorial del encabezado aplica una región concreta. El feed inicial recorre el país sin priorizar la Región Metropolitana.

La navegación inferior adapta las plataformas a pantallas móviles. Las fotos locales se sirven como WebP, con carga diferida salvo la portada inicial. El ahorro de datos reemplaza las fotos grandes por un control de carga manual. Las rutas secundarias se cargan bajo demanda.

## Arquitectura

React y TypeScript resuelven las vistas y el estado, Vite genera el sitio estático, Lucide aporta iconos y React Router usa `HashRouter` para que los enlaces profundos funcionen en GitHub Pages.

- `src/apps/` contiene las cuatro plataformas, Explora Chile y las pantallas de cuenta.
- `src/components/`, `src/layouts/` y `src/styles/` reúnen componentes, navegación y estilos compartidos.
- `src/config/` centraliza nombres, colores, rutas, marca y referencias regionales.
- `src/data/` contiene los datos ficticios, el catálogo de comunas y los trazados del mapa.
- `src/context/`, `src/hooks/` y `src/services/` conectan el estado de la sesión y las operaciones del prototipo con un adaptador local.
- `src/types/` define perfiles, publicaciones, comentarios y conversaciones.

## GitHub Pages

1. En **Settings → Pages → Build and deployment**, selecciona **GitHub Actions**.
2. Incorpora estos cambios a `main` o ejecuta **GitHub Pages** desde **Actions** en la rama que quieras publicar.
3. El workflow ejecuta `npm ci`, comprueba tipos, compila el proyecto y publica `dist/`.

Vite usa `/ConectandoChile/` de forma predeterminada. El workflow obtiene la ruta base de Pages y la pasa como `PAGES_BASE`. Esto permite usar el checkout actual (`ChileConec`) o un repositorio llamado `ConectandoChile` sin editar la configuración.

## Alcance de la demo

- Cuenta local única y sin contraseña. Registrarse reemplaza el perfil de demostración del navegador y conserva las publicaciones e interacciones locales de esa cuenta. El modo privado registra una preferencia ilustrativa.
- Las historias se abren localmente. Los reels son imágenes identificadas como simulaciones y los adjuntos son nombres de ejemplo. Las cifras editoriales, estados de conexión y participantes son ficticios.
- Los bloqueos ocultan el contenido del usuario bloqueado en la demo. Las denuncias quedan en este navegador. Los nuevos mensajes se guardan localmente, sin envío de red.
- Marketplace, autenticación real, sincronización, notificaciones push, reproducción de vídeo y PWA instalable siguen pendientes. El prototipo no integra llamadas, videollamadas, GPS ni servicios de pago.
- Los enlaces compartidos abren los datos de ejemplo del sitio. Las publicaciones creadas en un navegador solo existen en ese navegador.
- La persistencia depende del almacenamiento disponible en el navegador y está pensada para una sesión local de demostración.

## Próxima fase con Supabase

1. Introducir un repositorio asíncrono de dominio para perfiles, relaciones, contenido y conversaciones. Mantener el adaptador local para la demo y las pruebas.
2. Modelar perfiles, regiones y comunas con códigos territoriales, publicaciones, reacciones, comentarios, seguidores y guardados. Aplicar Supabase Auth y políticas RLS antes de exponer datos del usuario.
3. Incorporar membresías de conversaciones, mensajes paginados y suscripciones de Realtime limitadas a sus participantes. Llevar los adjuntos a Storage con permisos y límites de tamaño.
4. Implementar privacidad, denuncias y bloqueo en el servidor y probar que los filtros se respetan en búsquedas, feeds y mensajería.
5. Medir la carga en teléfonos y redes lentas, incorporar caché selectiva y añadir un manifiesto y un service worker para PWA.

## Recursos

- **Catálogo territorial.** Datos derivados de [@clregions/data 1.0.0](https://www.npmjs.com/package/@clregions/data), licencia MIT. Copia de la licencia en `licenses/clregions.txt`.
- **Mapa.** Trazados SVG simplificados a partir de [Natural Earth, Admin 1 States and Provinces, 1:10m](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/), dominio público. Incluye recuadros referenciales para Rapa Nui y Juan Fernández. [Condiciones de Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/).
- **Fotografías, retratos y marca.** Recursos originales para la demo. Las imágenes y retratos se generaron para este prototipo y representan escenas y personas ficticias.
- **Tipografía e iconos.** Manrope y Outfit se sirven localmente desde Fontsource bajo OFL 1.1. Iconos de Lucide bajo ISC.
