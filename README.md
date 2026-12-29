# @meekojs/utils

Utilidades y composables compartidos para aplicaciones [Meeko](https://meekojs.com). Un solo sitio, con versión y pruebas, para lo que de otro modo se copia de proyecto en proyecto.

```bash
bun add @meekojs/utils
```

```ts
import { escapeHtml, toSlug } from '@meekojs/utils'
import { usePolling } from '@meekojs/utils/composables'
```

| Entrada                      | Qué trae                                                  | Dónde funciona           |
| ---------------------------- | --------------------------------------------------------- | ------------------------ |
| `@meekojs/utils`             | Funciones puras: texto, fechas, dinero, privacidad y diff | Navegador y servidor     |
| `@meekojs/utils/composables` | `usePolling`, `useDebounced` y `useCountdown`             | Script de un componente  |
| `@meekojs/utils/browser`     | Reducir fotos y grabar un lienzo como MP4                 | Navegador                |
| `@meekojs/utils/server`      | `publicUrlProblem`, contra SSRF                           | Servidor (Node.js o Bun) |

La lista completa, con una línea por pieza, está en [`catalog.json`](catalog.json), que también va en el paquete. Cada función lleva su documentación y un ejemplo en el editor.

## Composables

```ts
// Vuelve a pedir los datos cada 5 segundos mientras haya algo en marcha y la pestaña esté a la vista.
const jobs = await useApi('/api/jobs')
usePolling(jobs.refresh, 5_000, { when: () => jobs.data.value.some((job) => job.running) })

// Busca cuando la persona deja de escribir.
const search = signal('')
const settled = useDebounced(() => search.value.trim(), 300)

// Deja volver a pedir un código a los 30 segundos.
const resend = useCountdown(30)
resend.start()
```

## Lo que no está aquí

Lo que ya trae la plataforma o el núcleo no se repite: `Map.groupBy` y `structuredClone` son de JavaScript; `useStorage`, `useRelativeTime`, `formatRelativeTime`, `isPublicAddress` y `safeFetch`, de `@meekojs/meeko`.

Las incidencias de este paquete viven [aquí](https://github.com/meekojs/utils/issues) y las del núcleo, en [meekojs/meeko](https://github.com/meekojs/meeko/issues); todas se planifican en el tablero «MeekoJS» con el skill `meeko-feedback`.
