import { computed, effect, onCleanup, onMounted } from '@meekojs/meeko'

import { assertDelay } from './assertDelay.ts'

/** Opciones de {@link usePolling}. */
export interface PollingOptions {
	/** Sondea solo mientras devuelve `true`. Lee señales: al cambiar, el sondeo empieza o se detiene. */
	when?: () => boolean
}

/**
 * Repite una tarea cada cierto tiempo mientras el componente está montado, por ejemplo para volver a pedir unos datos.
 * Se llama mientras se ejecuta el script de un componente. En SSR no hace nada.
 *
 * - Con la pestaña oculta no ejecuta la tarea; si se saltó alguna vez, la ejecuta en cuanto vuelve a verse.
 * - Nunca hay dos a la vez: si la anterior no ha terminado, se salta esa vez.
 * - La primera vez es al pasar `everyMs`, no al montar: los datos iniciales ya los trae la página.
 *
 * Un fallo de la tarea no detiene el sondeo y llega al observador de errores de la aplicación.
 *
 * @param task Lo que se repite; puede devolver una promesa.
 * @param everyMs Cada cuánto, en milisegundos.
 * @throws {RangeError} Si `everyMs` no es un número desde 1.
 *
 * @example
 * ```ts
 * const jobs = await useApi('/api/jobs')
 * usePolling(jobs.refresh, 5_000, { when: () => jobs.data.value.some((job) => job.running) })
 * ```
 */
export function usePolling(task: () => unknown, everyMs: number, options: PollingOptions = {}): void {
	assertDelay('everyMs', everyMs, 1)
	const { when } = options
	let running = false

	async function run(): Promise<void> {
		if (running) return
		running = true
		try {
			await task()
		} finally {
			running = false
		}
	}

	onMounted(() => {
		// A `computed`, so that new data with the same answer does not restart the timer.
		const active = computed(() => when?.() ?? true)
		effect(() => {
			if (!active.value) return
			let missed = false
			const timer = setInterval(() => {
				if (document.hidden) missed = true
				else void run()
			}, everyMs)
			const catchUp = (): void => {
				if (document.hidden || !missed) return
				missed = false
				void run()
			}
			document.addEventListener('visibilitychange', catchUp)
			onCleanup(() => {
				clearInterval(timer)
				document.removeEventListener('visibilitychange', catchUp)
			})
		})
	})
}
