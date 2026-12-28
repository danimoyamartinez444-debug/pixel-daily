# Preparación local de Pixel Daily

Base prevista: `638ea71598c58f83770266ce8dd8e64e0981e21b`.

## Contenido

`publicacion/` contiene únicamente los documentos, estilos, scripts e imágenes
utilizados por la aplicación. La imagen histórica `images/reto1.jpg` se
incluye junto con todas las imágenes de los registros publicados, incluso si
una versión posterior deja de utilizarlas.

Ejecutar `node scripts/validar-publicacion.cjs` desde la raíz de esta copia.
El validador comprueba los IDs de todas las versiones, las imágenes del
catálogo y el legado, el inventario exacto, las referencias HTML y la igualdad
binaria con los archivos fuente. La opción `--crear` solo funciona si aún no
existe la carpeta de destino. No sobrescribe una publicación existente.

## Activación futura

El flujo `.github/workflows/pages.yml` está limitado a ejecución manual.
Valida la copia y prepara un artefacto con `publicacion/`. No contiene un
trabajo de despliegue. Antes de activar la publicación será necesario completar
el flujo de despliegue y su configuración de permisos y entorno de Pages,
revisar los cambios y obtener autorización. En la configuración del repositorio,
Pages deberá usar GitHub Actions como origen. No se ha cambiado esa opción.

## Recuperación

Si una publicación futura falla, localizar la última ejecución correcta en
Actions y revisar el despliegue correspondiente en el entorno de Pages. Si el
flujo anterior sigue disponible, volver a ejecutar esa versión tras revisar
su contenido. Para una recuperación mediante código, preparar una reversión
del cambio de publicación a la revisión estable, ejecutar el validador y
solicitar autorización antes de confirmar o publicar cambios.

## Datos del navegador

Los scripts se copian sin modificaciones. Se mantienen las claves
`pixelDailyOfficialV2`, `pixelDailyLegacyBackupV2`, `pixelDailyStatsByMode`,
`pixelDailyStreak`, `pixelDailyCollectionV1` y
`pixelDailyCollectionRecoveryV1`. La sesión de práctica usa
`pixelDailyPracticeSessionV1` en sessionStorage.

localStorage pertenece al origen del navegador. Cambiar de protocolo, dominio
o puerto no traslada los datos del origen anterior. Los proyectos alojados bajo
el mismo origen comparten localStorage aunque tengan rutas distintas. No se
han leído ni modificado datos reales de usuarios.

## Comprobaciones locales

Las pruebas de navegador existentes se pueden ejecutar sin sobrescribir
capturas mediante `node tests/ejecutar-navegador-sin-capturas.cjs` seguido de
`navegador.js`, `galeria-navegador.js` o `calendario-navegador.js`.
La prueba `node tests/portal-navegador.js` comprueba la navegación bajo
`/pixel-daily/`. Se necesitan los navegadores indicados en README.md.
