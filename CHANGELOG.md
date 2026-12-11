# Registro de cambios

## Fase 2.2 · Bienvenidas, chat e historias universales

- Cuatro bienvenidas con marca propia, funciones disponibles y futuras, preferencias separadas y acceso para consultarlas de nuevo.
- Una sola bandeja de chat en Aló y en el panel compartido. Contactos, mensajes, respuestas a historias y avisos sin duplicación.
- Historias y estados con fecha de publicación, visibilidad, vistas únicas, navegación y expiración automática a las 24 horas. Los estados antiguos sin fecha se descartan al actualizar porque no es posible calcular su caducidad.
- La exploración conserva sus interacciones en almacenamiento local independiente del perfil guardado.
- Las cuatro rutas principales se cargan junto a la cabecera. Se eliminan remontajes provocados por la ruta y reinicios de paneles al cambiar consultas. Los diálogos fijan el fondo y el chat móvil usa el alto estable del viewport.
- Explora Chile queda suspendido. Se conserva el código y se mantienen las regiones, comunas y filtros.

Verificación de la Fase 2.2: TypeScript, 31 pruebas automatizadas y build de producción. En Chromium se comprobaron los cuatro recorridos entre 320 y 1920 px, en claro y oscuro, y la geometría de cabecera y barra inferior al navegar o abrir paneles. Se probó interacción táctil emulada a 320 y 390 px, la expiración con avance del reloj, recarga, respuestas en el chat y persistencia de las preferencias.

## Fase 2.1 · Bienvenida y acceso universal simulado

- Bienvenida adaptable con las cuatro aplicaciones, el lema y los accesos a iniciar sesión, crear cuenta y explorar.
- Flujo de inicio de sesión con usuario o alias ficticio, contraseña visible u oculta, validación, estados de carga, recuperación y Google simulados.
- Registro guiado con retrato de ejemplo y territorio opcionales, seguido de elección de aplicación.
- La sesión de una pestaña se separa de la opción de recordar sesión. Explorar demo usa un estado efímero separado del perfil guardado. Las rutas internas vuelven a la bienvenida tras el cierre de sesión. La migración conserva los perfiles anteriores y solicita elegir el acceso al actualizar.
- Las credenciales de los formularios quedan en memoria durante la interacción. Se guardan el perfil ficticio y, si se solicita, la marca de sesión recordada.

Validación de la Fase 2.1: TypeScript, 25 pruebas automatizadas y build de producción. Se comprobaron en Chromium la entrada, el registro, los enlaces internos, la sesión temporal y recordada, el cierre de sesión y el aislamiento de la demo. También se comprobó que el flujo no envía solicitudes a servicios externos ni guarda correos o contraseñas. Las pantallas de acceso se verificaron en claro y oscuro entre 320 y 1920 px. El build local responde bajo `/ChileConec/`.

## Fase 2 · Identidad visual y experiencia de usuario

- **Ecosistema.** Marca SVG nueva y símbolos propios para las cinco rutas principales, integrados en la navegación. Fundación de color, tipografía, espaciado, bordes, profundidad y foco en `src/styles/tokens.css`.
- **Gente.** Portada editorial a dos cuerpos con la fotografía de Patagonia, el lema y el acceso a Explora Chile. Historias y publicaciones en el cuerpo central, con ubicación y actividad de la comunidad en la columna lateral.
- **Fotogénicos.** Entrada por galería con una fotografía principal y un mosaico adaptable. Feed y reels siguen disponibles y su vista se puede conservar en la URL. Al publicar, se muestra el feed.
- **Copucha.** Cabecera editorial con búsqueda integrada, conversación continua y columna de tendencias. La cronología y el límite de 280 caracteres se conservan.
- **Aló.** Bandeja y conversación con mayor separación visual. En móvil, el hilo aprovecha el alto disponible y mantiene el regreso a la bandeja.
- **Explora Chile.** Mapa ampliado, listado de regiones con estado de selección y resultados junto al mapa en escritorio. Se conservan el teclado, los filtros y los enlaces territoriales.
- **Recursos.** Tipografía latina WOFF2 local, fotografías WebP existentes y carga bajo demanda. Documentación de alcance, arquitectura, decisiones, coste y seguridad.

### Verificación de la Fase 2

- TypeScript, 17 pruebas unitarias y build de producción.
- Chromium en claro y oscuro a 320, 390, 720, 721, 960, 961, 1280, 1440 y 1920 px. Comprobación de desbordamiento, posición del encabezado y contraste de navegación activa y botones principales.
- Recorridos de galería, publicaciones, reacciones, historias, perfil, mensajería, búsqueda, selección territorial, registro, datos locales dañados y ahorro de datos. Navegación por teclado y movimiento reducido comprobados a 320 px.
- Build local verificado bajo `/ChileConec/`. Verificación visual en Chromium emulado; teléfonos físicos y sesiones con lectores de pantalla quedan pendientes.

## Fase 1.1

Temática dinámica por ruta. Validación y migración a la segunda versión del almacenamiento local. Aislamiento de interacciones al registrar otro perfil. Filtros territoriales coherentes con la URL y las primeras pruebas automatizadas.

## Fase 1

Primeras versiones de Gente, Fotogénicos, Copucha, Aló y Explora Chile. Cuenta demo compartida y publicación estática inicial en GitHub Pages.
