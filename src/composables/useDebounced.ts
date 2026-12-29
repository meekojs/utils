import type { ReadonlySignal } from '@meekojs/meeko'

import { effect, onCleanup, onMounted, signal, untrack } from '@meekojs/meeko'

import { assertDelay } from './assertDelay.ts'

/**
 * Devuelve una señal que sigue a otra cuando esta lleva `delayMs` sin cambiar, por ejemplo para buscar cuando la
 * persona deja de escribir. Empieza con el valor actual. Se llama mientras se ejecuta el script de un componente.
 *
 * @param source Señal, o una función que lee señales.
 * @param delayMs Cuánto esperar sin cambios, en milisegundos.
 * @throws {RangeError} Si `delayMs` no es un número desde 0.
 *
 * @example
 * ```ts
 * const search = signal('')
 * const settled = useDebounced(() => search.value.trim(), 300)
 * const results = await useApi('/api/search', () => ({ query: { q: settled.value } }))
 * ```
 */
export function useDebounced<T>(source: (() => T) | ReadonlySignal<T>, delayMs: number): ReadonlySignal<T> {
	assertDelay('delayMs', delayMs, 0)
	const read = typeof source === 'function' ? source : () => source.value
	const settled = signal(untrack(read))
	onMounted(() => {
		effect(() => {
			const next = read()
			const timer = setTimeout(() => (settled.value = next), delayMs)
			onCleanup(() => clearTimeout(timer))
		})
	})
	return settled
}
