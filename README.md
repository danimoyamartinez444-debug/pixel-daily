# PIXEL DAILY

Abre index.html en un navegador moderno o sirve la carpeta con un servidor HTTP estático. pixel.html redirige al juego principal.

## Navegación y publicación

La portada enlaza con la selección de partida, la guía, la colección, el calendario y las estadísticas. Las vistas comparten el mismo documento. Los fragmentos como `#jugar`, `#coleccion` y `#calendario` permiten usar el historial del navegador. Si se abre `#partida` sin una partida activa recuperable, se muestra la selección. Las partidas diarias se recuperan desde la selección del modo correspondiente.

La interfaz utiliza HTML, CSS y JavaScript sin proceso de compilación. Para GitHub Pages, publica la raíz que contiene `index.html`, `css/`, `js/` e `images/`. Las rutas de recursos son relativas y `pixel.html` sigue redirigiendo a `index.html`. La dirección del sitio depende de la configuración existente de Pages.

Para una vista local con Python instalado en Windows, ejecuta `py -m http.server 8000` desde la raíz y abre `http://localhost:8000/`.

## Catálogo

Los lotes originales están en images/catalogo. js/catalogo-publicado.js conserva los registros y las versiones publicadas. El gato original se conserva para recuperar partidas anteriores al 26 de diciembre de 2026.

Para añadir un lote, prepara su catalogo.json con id único permanente, imagen relativa a la raíz, categoria, respuestas (primera principal), dos pistas y dificultad. Conserva los SVG publicados. Ejecuta desde la raíz, usando una fecha UTC posterior a la última versión:

    node scripts/publicar-catalogo.js AAAA-MM-DD images/catalogo/lote-003/catalogo.json

El script añade registros y una versión con los IDs anteriores y nuevos. Revisa y guarda el archivo generado. No edites versiones ni registros publicados. Para corregir un registro publicado, utiliza un ID nuevo y prepara una nueva versión de forma explícita.

## Calendario

La fecha cambia a las 00:00 UTC. Cada versión entra en vigor en su fecha desde. Una mezcla determinista de sus IDs establece el orden y se recorre en ciclos completos. Las versiones anteriores conservan sus listas y fechas. Las partidas guardadas recuperan el ID original. Práctica elige al azar entre los retos disponibles salvo el diario.

## Datos

Se conservan las claves antiguas y su respaldo pixelDailyLegacyBackupV2. El estado oficial permanece en pixelDailyOfficialV2. Práctica no escribe estadísticas. La racha existente cuenta días completados, incluidos los perdidos.

## Continuación

Al terminar cualquier ronda, «Siguiente reto» abre una práctica con la misma dificultad. La selección aleatoria usa cada imagen del catálogo vigente una vez por ciclo y evita repetir la última al comenzar el siguiente si hay alternativas. Los intentos y las pistas empiezan de cero.

La práctica activa y las imágenes usadas se guardan en sessionStorage, por pestaña, y se recuperan al recargar. Cerrar la sesión de la pestaña puede borrar estos datos. El diario y sus estadísticas siguen guardados por separado en localStorage.

## Pokédex Kanto

La sección **POKÉDEX KANTO** está disponible desde la portada y la navegación, en la ruta `#pokedex-kanto`. Incluye los 151 registros con ilustraciones SVG, búsqueda, filtros por tipo y estado y fichas individuales. Marca manualmente los Pokémon conseguidos desde sus fichas. El progreso se guarda en `pixelDailyKantoV1`, separado de las estadísticas y de Mi colección.

Los recursos y generadores de los ocho lotes están en `pokedex/`. Ejecuta `node pokedex/comprobar.cjs` para validar el catálogo y los SVG. Consulta `pokedex/README.md` para más detalles.

## Mi colección

El botón «Mi colección» abre la galería desde el inicio. Cada acierto en el diario, la práctica o una ronda adicional descubre el ID del reto, en normal y difícil. Perder, ver una imagen o usar una pista no la descubre. Los aciertos repetidos conservan la fecha original y no generan otra notificación. La colección comienza vacía al instalar esta función y no importa resultados anteriores.

La galería calcula el progreso y las categorías a partir de los registros publicados. Los filtros y el orden alfabético funcionan sin recargar. Las tarjetas bloqueadas muestran un patrón genérico sin cargar su SVG ni mostrar respuestas o pistas. Las descubiertas abren una ficha con la fecha UTC del primer acierto. La paginación limita las tarjetas visibles y las imágenes se cargan de forma diferida.

La clave de localStorage es `pixelDailyCollectionV1`. Su estructura es

    { "version": 1, "descubrimientos": { "id-permanente": "2026-12-27T12:00:00.000Z" } }

Los IDs se conservan al publicar nuevos lotes. La colección es independiente de las claves oficiales y de la racha. Si hay entradas dañadas se conservan las válidas. Antes de guardar una reparación se copia el contenido original en `pixelDailyCollectionRecoveryV1`. Si ya existe esa copia o se encuentra una versión desconocida, se evita sobrescribir los datos. Si el navegador impide guardar, se muestra un aviso.

## Calendario histórico

«Calendario» muestra los días UTC y las fichas de partidas oficiales terminadas.
Lee los registros de `pixelDailyOfficialV2.diarios` y el resumen oficial de la
misma clave. No crea ni modifica registros. Las estadísticas importadas de
versiones antiguas pueden incluir partidas sin detalle diario recuperable.
Las partidas en curso, la práctica y las rondas adicionales no aparecen.
El juego actual no registra el tiempo de resolución.

## Pruebas

    node tests/pruebas.js
    node tests/navegador.js
    node tests/galeria-navegador.js
    node tests/calendario.js
    node tests/calendario-navegador.js
    node tests/portal-navegador.js

La prueba del portal comprueba las rutas, el historial, la recuperación de una partida, el ancho móvil y una publicación simulada bajo un subdirectorio. Requiere Edge y Node 22 o posterior. Para ejecutar las pruebas de navegador existentes sin sobrescribir las capturas guardadas, utiliza `node tests/ejecutar-navegador-sin-capturas.cjs` seguido de `navegador.js`, `galeria-navegador.js` o `calendario-navegador.js`.

La segunda prueba necesita Chrome instalado en la ruta indicada en tests/navegador.js. Comprueba victorias, derrotas, continuación, recarga y vista móvil. Guarda capturas en tests. El servidor de prueba escucha solo en la dirección local.

La tercera prueba utiliza Microsoft Edge en modo sin interfaz. Se puede indicar su ruta con `EDGE_PATH`. Comprueba la galería, el desbloqueo, la recarga, la ficha y las vistas de escritorio y móvil. Guarda capturas en tests.
