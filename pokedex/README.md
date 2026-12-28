# Pokédex Kanto · PIXEL DAILY

Abre la sección POKÉDEX KANTO desde PIXEL DAILY. También puedes abrir `pokedex/index.html` para consultar la vista previa independiente y `previews/lotes.html` para revisar las ilustraciones por lote.

## Contenido

- `data/catalogo.json` contiene los 151 registros en orden nacional. Todos comienzan con `conseguido: false`.
- `data/catalogo.js` permite cargar los mismos datos desde el disco sin servidor.
- `assets/` contiene las 151 ilustraciones originales, dibujadas mediante formas sobre una cuadrícula transparente de 48 × 48 píxeles.
- `index.html`, `estilo.css` y `vista.js` forman la interfaz adaptable.

La vista previa independiente empieza con tres ejemplos conseguidos (001, 004 y 007). Puedes marcar o desmarcar fichas, buscar y filtrar. El estado de la vista previa vive en memoria y se reinicia al recargar.

La sección integrada se abre desde la portada de PIXEL DAILY o en `../index.html#pokedex-kanto`. Sus fichas permiten marcar manualmente los conseguidos. El progreso se guarda en `pixelDailyKantoV1`, independiente de las partidas y de Mi colección.

## Regeneración

Desde la raíz del proyecto, con Node.js instalado

    node pokedex/generar-datos.cjs
    node pokedex/ilustrar-lote-002.cjs
    node pokedex/comprobar.cjs

Los generadores `ilustrar-lote-002.cjs` a `ilustrar-lote-008.cjs` producen los archivos 021–151 por lotes. El generador 001 conserva los diseños aprobados de 001–020. Ejecuta cada generador con Node.js desde la raíz para regenerar su lote. Los SVG existentes se sobrescriben al ejecutar el generador correspondiente.

| Lote | Números |
| --- | --- |
| 001 | 001–020 |
| 002 | 021–040 |
| 003 | 041–060 |
| 004 | 061–080 |
| 005 | 081–100 |
| 006 | 101–120 |
| 007 | 121–140 |
| 008 | 141–151 |

## Referencias de datos

Los nombres y números siguen la lista facilitada. Los tipos de la especie base se contrastaron con los datos actuales de [PokeAPI](https://github.com/PokeAPI/pokeapi/blob/master/data/v2/csv/pokemon_types.csv), sin incluir formas alternativas. La referencia de numeración es la [Pokédex oficial](https://www.pokemon.com/es/pokedex).

Pokémon y sus nombres pertenecen a sus respectivos titulares. Las ilustraciones de esta carpeta se construyeron para esta vista previa sin extraer sprites de videojuegos.
