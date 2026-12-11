# Seguridad y privacidad de la demo

## Modelo actual

La cuenta, los mensajes, los formularios y las denuncias son simulaciones. El navegador guarda las operaciones de la demo en LocalStorage. Cualquier persona con acceso al mismo perfil de navegador puede inspeccionar o modificar estos datos. Utiliza nombres y contenido ficticios. El modo privado es una preferencia de demostración. Los formularios admiten correos de dominios reservados de ejemplo. Los correos introducidos y las contraseñas quedan fuera de LocalStorage y sessionStorage. Google y recuperación no contactan servicios externos. La opción de recordar sesión conserva un indicador local y no representa un control de autenticación real.

La aplicación valida el formato de los datos al cargarlos y al migrarlos de versión. La vista de una sesión cerrada oculta las conversaciones y las interacciones personales. Un registro nuevo sustituye el perfil local y sus interacciones, y mantiene el tema y el ahorro de datos del dispositivo.

## Visibilidad de historias

La vista local aplica audiencia, expiración y bloqueo antes de mostrar una historia o permitir una respuesta. **Contactos** usa las conversaciones individuales disponibles en el chat. Las fechas provienen del reloj del dispositivo. Estos controles son simulados y el navegador conserva acceso técnico a sus propios datos guardados.

## Publicación y recursos

El workflow construye un sitio estático con dependencias fijadas por `package-lock.json`. Las fuentes, imágenes y el mapa se sirven desde el sitio. Los archivos adjuntos simulados son nombres de ejemplo. Usa el sitio de Pages mediante HTTPS.

## Reporte de problemas

Si encuentras una vulnerabilidad, usa la opción de reporte privado del repositorio cuando esté habilitada. Incluye la ruta, la versión del navegador, pasos de reproducción con datos ficticios y el impacto observado. [Seguridad del repositorio](https://github.com/AnymuzzOps/ChileConec/security)
