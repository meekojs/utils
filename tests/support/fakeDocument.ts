/** A `document` that only knows whether its tab is hidden. */
export class FakeDocument extends EventTarget {
	hidden = false

	setHidden(hidden: boolean): void {
		this.hidden = hidden
		this.dispatchEvent(new Event('visibilitychange'))
	}
}
