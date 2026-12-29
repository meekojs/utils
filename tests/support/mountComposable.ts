import { createRoot } from '@meekojs/meeko'
import { collectMounted, runMounted } from '@meekojs/meeko/internal'

/** Runs a composable as the script of a component that has just been mounted in the browser. */
export function mountComposable<T>(setup: () => T): { result: T; unmount: () => void } {
	return createRoot((unmount) => {
		const queue: Parameters<typeof runMounted>[0] = []
		const result = collectMounted(queue, setup)
		runMounted(queue)
		return { result, unmount }
	})
}

/** Runs a composable as the server does: only to render HTML. */
export function renderComposable<T>(setup: () => T): T {
	return createRoot(() => collectMounted(null, setup))
}
