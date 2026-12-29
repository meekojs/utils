# @meekojs/utils

Utilidades y composables genéricos de Meeko. Repositorio de un solo paquete, sin workspace; antes vivía en el [monorepo de Meeko](https://github.com/meekojs/meeko).

## Estructura

- `src/*.ts`: funciones puras, que funcionan en cualquier entorno. Se exportan por `src/index.ts`.
- `src/browser/`, `src/server/`, `src/composables/`: una carpeta por entrada, cada una con su `index.ts`.
- `catalog.json`: una línea por pieza. Lo leen los agentes para no volver a escribir lo que ya existe.
- `tests/`: pruebas `node:test`; `tests/support/mountComposable.ts` ejecuta un composable sin navegador.

## Qué entra

- Solo lo que no depende del negocio de un proyecto y se repite en más de uno.
- Una pieza, un sitio: antes de añadirla, busca en `catalog.json`, en el núcleo (`@meekojs/meeko`), en `@meekojs/ui` y en la propia plataforma (`Intl`, `Map.groupBy`). Si existe en otro lado, no se reexporta aquí.
- Sin dependencias. `@meekojs/meeko` es peer y solo lo usan `/composables` y `/server`.
- Los textos y formatos de un país o de una marca se quedan en su proyecto.

## Al añadir una pieza

1. JSDoc público en español con un ejemplo; identificadores en inglés.
2. Una prueba por comportamiento.
3. Su export en el `index.ts` de la entrada y su línea en `catalog.json`: una prueba falla si falta.
4. Una línea en `CHANGELOG.md`.

`src/server/ssrf.ts` es código de seguridad: un cambio se prueba con direcciones privadas, locales y de metadatos, en IPv4 e IPv6. Los rangos son los del núcleo: uno nuevo se añade allí.

## Comandos

Requiere Bun 1.5.0 y Node.js 24+: `bun install`, `bun run build`, `bun run check`, `bun run lint`, `bun run format:check` y `bun run test`, que construye antes. Con `run`: `bun build` y `bun test` son órdenes propias de Bun. Los imports relativos llevan `.ts`; `tsc` los cambia a `.js` al construir.

`audit.yml` ejecuta cada día `bun audit` y `core-main.yml` prueba contra el `main` del núcleo. Si usas algo nuevo del núcleo, sube el mínimo del peer.

## Git

Conventional Commits en español e imperativo. Cada tarea termina con su PR en verde hacia `main`; no crees etiquetas de publicación ni apruebes la publicación en npm sin autorización de Diego. Las incidencias de este paquete viven [aquí](https://github.com/meekojs/utils/issues) y las del núcleo, en [meekojs/meeko](https://github.com/meekojs/meeko/issues); todas se planifican en el tablero «MeekoJS» con el skill `meeko-feedback`.

`main` exige el check `test`, y solo un administrador crea etiquetas `v*`. Una etiqueta ejecuta `publish.yml`, que pasa toda la CI antes de pedir la aprobación. Para ensayarlo sin publicar: `gh workflow run publish.yml --ref <rama>`.
