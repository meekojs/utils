# Cambios de Meeko Utils

## 1.0.0

Primera versión pública. Hasta ahora era un paquete privado del monorepo de Meeko ([meeko#1170](https://github.com/meekojs/meeko/issues/1170)).

- Funciones puras en `@meekojs/utils`, las del navegador en `/browser`, las del servidor en `/server` y los composables en `/composables`.
- Nuevas: `escapeHtml`, `removeAccents` y `toSlug`.
- Nuevos composables: `usePolling`, `useDebounced` y `useCountdown`.
- `catalog.json` lista cada pieza y qué resuelve.
- Ya no reexporta `formatRelativeTime` ni `isPublicAddress`, que son de `@meekojs/meeko`, y desaparece `sum`.
