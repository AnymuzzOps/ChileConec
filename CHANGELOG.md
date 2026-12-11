# Registro de cambios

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
