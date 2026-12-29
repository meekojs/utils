/** A timer with `NaN` or a negative delay would run without pause. */
export function assertDelay(name: string, value: number, minimum: number): void {
	if (!Number.isFinite(value) || value < minimum) throw new RangeError(`Invalid ${name} ${value}: expected a number from ${minimum}.`)
}
