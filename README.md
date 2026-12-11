# ConectandoChile

**16 regiones. Una comunidad.**

Prototipo social chileno con cuatro experiencias y una cuenta universal de demostración. La primera visita abre una bienvenida con inicio de sesión, registro y acceso rápido a la demo. El selector de perfil incluye las 346 comunas y los filtros cubren las 16 regiones. La aplicación funciona como un sitio estático y todos los cambios de la demo se guardan en el navegador.

## Desarrollo local

Requisitos: Node.js 22 y npm.

```sh
npm ci
npm run dev
npm run typecheck
npm test
npm run build
npm run preview
```

Vite muestra la URL local. El prefijo predeterminado es `/ChileConec/`. Abre `/ChileConec/#/` para entrar en la bienvenida o `/ChileConec/#/demo` para explorar directamente. Para reiniciar también las preferencias del dispositivo y la migración, borra las entradas con prefijo `conectandochile:` en el almacenamiento del sitio.

## Experiencias

| Espacio | Disponible en esta fase |
| --- | --- |
| Gente | Inicio de tres columnas, historias, publicaciones con fotos de ejemplo, reacciones, comentarios, enlaces para compartir, guardados, seguimiento, grupos, comunidades y eventos de demostración. |
| Fotogénicos | Feed de imágenes, cuadrícula, historias, perfiles, seguidores, publicación desde la galería de ejemplo y vista de reels simulados. |
| Copucha | Conversación cronológica, búsqueda en publicaciones, hashtags, respuestas, reacciones, republicaciones y tendencias de ejemplo. Las nuevas publicaciones tienen un límite de 280 caracteres. |
| Aló | Mensajes individuales y de grupo, contactos, búsqueda, estados, emojis, avisos locales y adjuntos simulados. En móvil, la lista y la conversación se abren como vistas sucesivas. |
| Explora Chile | Suspendido temporalmente. Los filtros de región y comuna permanecen en las aplicaciones principales. |
| Cuenta universal | Inicio y registro de demostración, edición del perfil, selección voluntaria de región y comuna, preferencias, bloqueo y denuncias locales. |

El buscador global encuentra perfiles por nombre, usuario o comuna, y permite continuar con una búsqueda de publicaciones en Copucha. Los feeds admiten Todo Chile, Mi región, Mi comuna y Siguiendo. El selector territorial del encabezado aplica una región concreta. El feed inicial recorre el país sin priorizar la Región Metropolitana.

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
3. El workflow ejecuta `npm ci`, comprueba tipos, ejecuta las pruebas automatizadas, compila el proyecto y publica `dist/`.

Vite usa `/ChileConec/` de forma predeterminada. El workflow obtiene la ruta base de Pages y la pasa como `PAGES_BASE`.

## Fase 2.2

- La primera entrada a cada aplicación abre una bienvenida con las funciones disponibles y futuras. **Acerca de** permite consultarla de nuevo. La preferencia se guarda por aplicación en el navegador.
- **Chat universal** abre la misma bandeja de Aló desde las cuatro aplicaciones. Comparte contactos, mensajes, historial y marcas de lectura.
- **Historias** reúne fotos y estados de texto en un visor común. Cada autor conserva una historia activa durante 24 horas, con visibilidad para la comunidad, contactos del chat o solo para su autor. Las respuestas quedan en el chat y las vistas se cuentan una vez por perfil.
- Explora Chile está suspendido. Los vínculos antiguos regresan a Gente y el código del mapa queda disponible para reactivación posterior.

## Fase 2.1

- La bienvenida ofrece inicio de sesión simulado, registro en cuatro pasos y acceso directo a una demo independiente. Los enlaces internos se retoman después del acceso.
- El inicio de sesión usa el nombre de usuario del perfil ficticio o su alias `usuario@example.com`. Una contraseña de ejemplo de al menos ocho caracteres permite ensayar el formulario. El ejercicio no autentica identidades. Google y recuperación son simulaciones locales.
- El registro admite correos reservados `example.com`, `example.net` y `example.org` solo durante el formulario. El correo y la contraseña no se guardan. Se puede elegir un retrato ficticio de la galería y omitir la región y comuna.
- **Recordar sesión** permite mantener el acceso en pestañas nuevas del mismo navegador. Sin esa opción, la sesión dura mientras siga abierta la pestaña. Los cambios de **Explorar demo** se separan del perfil guardado. Desde la Fase 2.2, también se conservan al recargar.
- Cerrar sesión desde la cabecera o configuración devuelve a la bienvenida. La actualización conserva perfiles e interacciones anteriores y pide elegir el acceso una vez, porque esas sesiones se activaban automáticamente.

## Fase 2

La propuesta de marca y las composiciones de esta fase están descritas en [Contexto](PROJECT_CONTEXT.md), [Decisiones](DECISIONS.md) y [Cambios por aplicación](CHANGELOG.md). Para continuar el trabajo, consulta [Arquitectura](ARCHITECTURE.md), [Roadmap](ROADMAP.md), [Presupuesto](FREE_TIER.md) y [Seguridad](SECURITY.md).

## Fase 1.1

- La ruta activa aplica el color de `src/config/brand.ts` a las variables de encabezado, navegación, fondos y controles. Explora Chile y las pantallas de cuenta conservan el azul corporativo. Los tonos de texto se ajustan al modo claro u oscuro. Las transiciones respetan la preferencia de movimiento reducido.
- La versión 2 guarda la cuenta y sus interacciones en una sola entrada de LocalStorage. La primera carga valida los datos de la versión 1 y migra el perfil existente. La recuperación descarta elementos dañados y usa valores iniciales cuando falta una colección completa. La migración conserva los datos válidos que estaban asociados al perfil local, incluso si una versión anterior ya había mezclado interacciones.
- Los enlaces directos de Explora Chile sincronizan el selector territorial con la región visible. Volver a una región desde el historial restaura el filtro correspondiente. La cabecera mantiene su altura al cambiar de plataforma y los paneles móviles se anclan a su borde.
- `npm test` cubre el color por ruta, la migración, la validación de estructuras, el acceso al almacenamiento y el aislamiento del registro. El prototipo sigue limitado a una cuenta local por navegador, sin autenticación real ni sincronización entre dispositivos o pestañas.

Validación de esta fase: 12 pruebas automatizadas, TypeScript y build de producción. Las cuatro plataformas y Explora Chile se comprobaron en Chromium en modo claro y oscuro, entre 320 y 1440 px, incluyendo los puntos de quiebre de navegación. Se verificaron el contraste de la opción activa y de los botones primarios (al menos 4.5:1), la estabilidad del encabezado, la recuperación de datos dañados y los recorridos de sesión, registro y filtros. La vista previa sirvió el build bajo `/ChileConec/`.

## Alcance de la demo

- Cuenta local única con acceso simulado. Cerrar sesión oculta las conversaciones y las interacciones personales hasta volver a entrar. Registrar otro perfil reemplaza la cuenta de demostración y sus interacciones. El tema y el ahorro de datos se conservan como preferencias del dispositivo. El modo privado registra una preferencia ilustrativa.
- Las historias se validan con el reloj del dispositivo y las respuestas se guardan en el chat local. Los reels son imágenes identificadas como simulaciones y los adjuntos son nombres de ejemplo. Las cifras editoriales, estados de conexión y participantes son ficticios.
- Los bloqueos ocultan el contenido del usuario bloqueado en la demo. Las denuncias quedan en este navegador. Los nuevos mensajes se guardan localmente, sin envío de red.
- Marketplace, autenticación real, sincronización, notificaciones push, reproducción de vídeo y PWA instalable siguen pendientes. El prototipo no integra llamadas, videollamadas, GPS ni servicios de pago.
- Los enlaces compartidos abren los datos de ejemplo del sitio. Las publicaciones creadas en un navegador solo existen en ese navegador.
- La persistencia depende del almacenamiento disponible en el navegador y está pensada para una sesión local de demostración.

## Recursos

- **Catálogo territorial.** Datos derivados de [@clregions/data 1.0.0](https://www.npmjs.com/package/@clregions/data), licencia MIT. Copia de la licencia en `licenses/clregions.txt`.
- **Mapa.** Trazados SVG simplificados a partir de [Natural Earth, Admin 1 States and Provinces, 1:10m](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/), dominio público. Incluye recuadros referenciales para Rapa Nui y Juan Fernández. [Condiciones de Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/).
- **Fotografías, retratos y marca.** Recursos originales para la demo. Las imágenes y retratos se generaron para este prototipo y representan escenas y personas ficticias.
- **Tipografía e iconos.** Manrope y Outfit se sirven localmente desde Fontsource bajo OFL 1.1. Símbolos propios de la Fase 2 e iconos de Lucide bajo ISC.
