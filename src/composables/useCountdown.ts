import type { ReadonlySignal } from '@meekojs/meeko'

import { onCleanup, signal } from '@meekojs/meeko'

const SECOND_MS = 1_000

/** Opciones de {@link useCountdown}. */
export interface CountdownOptions {
	/** Se ejecuta al llegar a cero; no, al pausarla. */
	onEnd?: () => void
}

/** Cuenta atrás de {@link useCountdown}. */
export interface Countdown {
	/** La detiene y conserva lo que queda. */
	pause(): void
	/** Segundos que quedan, enteros. */
	readonly remaining: ReadonlySignal<number>
	/** Sigue desde donde se pausó. */
	resume(): void
	/** Si está contando. */
	readonly running: ReadonlySignal<boolean>
	/** Empieza de nuevo, desde los segundos iniciales o desde los que se indiquen. */
	start(seconds?: number): void
}

function assertSeconds(seconds: number): void {
	if (!Number.isInteger(seconds) || seconds < 0) throw new RangeError(`Invalid seconds ${seconds}: expected an integer from 0.`)
}

/**
 * Cuenta atrás en segundos, por ejemplo para volver a pedir un código. No empieza sola: llama a `start()`. Mide contra
 * el reloj, así que no se atrasa aunque el navegador frene los temporizadores de una pestaña oculta. Se detiene al
 * desmontar el componente. Se llama mientras se ejecuta el script de un componente.
 *
 * @param seconds Segundos iniciales; lo que vale `remaining` hasta empezar, también en SSR.
 * @throws {RangeError} Si los segundos no son un entero desde 0.
 *
 * @example
 * ```ts
 * const resend = useCountdown(30)
 * async function sendCode() {
 *   await api.auth.code.post()
 *   resend.start()
 * }
 * // <button bind:disabled="resend.running.value">Reenviar {resend.remaining.value}</button>
 * ```
 */
export function useCountdown(seconds: number, options: CountdownOptions = {}): Countdown {
	assertSeconds(seconds)
	const remaining = signal(seconds)
	const running = signal(false)
	let timer: ReturnType<typeof setInterval> | undefined
	let endsAt = 0

	const secondsLeft = (): number => Math.max(0, Math.ceil((endsAt - Date.now()) / SECOND_MS))

	function stop(): void {
		clearInterval(timer)
		running.value = false
	}

	function tick(): void {
		remaining.value = secondsLeft()
		if (remaining.value > 0) return
		stop()
		options.onEnd?.()
	}

	function resume(): void {
		if (running.value || remaining.value === 0) return
		endsAt = Date.now() + remaining.value * SECOND_MS
		running.value = true
		timer = setInterval(tick, SECOND_MS)
	}

	function start(from: number = seconds): void {
		assertSeconds(from)
		stop()
		remaining.value = from
		resume()
	}

	function pause(): void {
		if (!running.value) return
		remaining.value = secondsLeft()
		stop()
	}

	onCleanup(() => clearInterval(timer))
	return { pause, remaining, resume, running, start }
}
