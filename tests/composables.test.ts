import { signal } from '@meekojs/meeko'
import assert from 'node:assert/strict'
import { afterEach, beforeEach, describe, mock, test } from 'node:test'

import { useCountdown } from '../src/composables/useCountdown.ts'
import { useDebounced } from '../src/composables/useDebounced.ts'
import { usePolling } from '../src/composables/usePolling.ts'
import { FakeDocument } from './support/fakeDocument.ts'
import { mountComposable, renderComposable } from './support/mountComposable.ts'

let page: FakeDocument
const realDocument = Object.getOwnPropertyDescriptor(globalThis, 'document')

/** Lets the promises that are already settled run. */
const settle = async (): Promise<void> => {
	for (let turn = 0; turn < 5; turn++) await Promise.resolve()
}

beforeEach(() => {
	mock.timers.enable({ apis: ['Date', 'setInterval', 'setTimeout'] })
	page = new FakeDocument()
	Object.defineProperty(globalThis, 'document', { configurable: true, value: page })
})

afterEach(() => {
	mock.timers.reset()
	if (realDocument) Object.defineProperty(globalThis, 'document', realDocument)
	else Reflect.deleteProperty(globalThis, 'document')
})

describe('usePolling', () => {
	test('repeats the task until the component unmounts', async () => {
		const task = mock.fn()
		const { unmount } = mountComposable(() => usePolling(task, 1_000))
		assert.equal(task.mock.callCount(), 0)
		mock.timers.tick(1_000)
		await settle()
		mock.timers.tick(1_000)
		await settle()
		assert.equal(task.mock.callCount(), 2)
		unmount()
		mock.timers.tick(5_000)
		assert.equal(task.mock.callCount(), 2)
	})

	test('only runs while `when` is true', async () => {
		const task = mock.fn()
		const busy = signal(false)
		const { unmount } = mountComposable(() => usePolling(task, 1_000, { when: () => busy.value }))
		mock.timers.tick(3_000)
		assert.equal(task.mock.callCount(), 0)
		busy.value = true
		await settle()
		mock.timers.tick(1_000)
		assert.equal(task.mock.callCount(), 1)
		await settle()
		busy.value = false
		await settle()
		mock.timers.tick(3_000)
		assert.equal(task.mock.callCount(), 1)
		unmount()
	})

	test('waits in a hidden tab and catches up once when it is seen again', async () => {
		const task = mock.fn()
		const { unmount } = mountComposable(() => usePolling(task, 1_000))
		page.setHidden(true)
		mock.timers.tick(3_000)
		assert.equal(task.mock.callCount(), 0)
		page.setHidden(false)
		await settle()
		page.setHidden(false)
		assert.equal(task.mock.callCount(), 1)
		unmount()
	})

	test('never starts a run before the previous one ends', async () => {
		const first = Promise.withResolvers<void>()
		const task = mock.fn(() => first.promise)
		const { unmount } = mountComposable(() => usePolling(task, 1_000))
		mock.timers.tick(3_000)
		assert.equal(task.mock.callCount(), 1)
		first.resolve()
		await settle()
		mock.timers.tick(1_000)
		assert.equal(task.mock.callCount(), 2)
		unmount()
	})

	test('does nothing on the server', () => {
		const task = mock.fn()
		renderComposable(() => usePolling(task, 1_000))
		mock.timers.tick(3_000)
		assert.equal(task.mock.callCount(), 0)
	})

	for (const everyMs of [0, -1, Number.NaN]) {
		test(`rejects an interval of ${everyMs}`, () => {
			assert.throws(() => renderComposable(() => usePolling(() => undefined, everyMs)), RangeError)
		})
	}
})

describe('useDebounced', () => {
	test('follows the source once it stops changing', async () => {
		const text = signal('a')
		const { result, unmount } = mountComposable(() => useDebounced(text, 300))
		assert.equal(result.value, 'a')
		text.value = 'ab'
		await settle()
		mock.timers.tick(200)
		text.value = 'abc'
		await settle()
		mock.timers.tick(200)
		assert.equal(result.value, 'a')
		mock.timers.tick(100)
		assert.equal(result.value, 'abc')
		unmount()
	})
})

describe('useCountdown', () => {
	test('waits for `start` and counts down to zero, once', () => {
		const onEnd = mock.fn()
		const { result, unmount } = mountComposable(() => useCountdown(2, { onEnd }))
		mock.timers.tick(5_000)
		assert.equal(result.remaining.value, 2)
		result.start()
		mock.timers.tick(1_000)
		assert.deepEqual([result.remaining.value, result.running.value], [1, true])
		mock.timers.tick(5_000)
		assert.deepEqual([result.remaining.value, result.running.value, onEnd.mock.callCount()], [0, false, 1])
		unmount()
	})

	test('keeps what is left while it is paused', () => {
		const { result, unmount } = mountComposable(() => useCountdown(10))
		result.start()
		mock.timers.tick(3_000)
		result.pause()
		mock.timers.tick(60_000)
		assert.deepEqual([result.remaining.value, result.running.value], [7, false])
		result.resume()
		mock.timers.tick(1_000)
		assert.equal(result.remaining.value, 6)
		unmount()
	})

	test('starts again from other seconds without two timers', () => {
		const onEnd = mock.fn()
		const { result, unmount } = mountComposable(() => useCountdown(10, { onEnd }))
		result.start()
		result.start(3)
		mock.timers.tick(3_000)
		assert.deepEqual([result.remaining.value, onEnd.mock.callCount()], [0, 1])
		unmount()
	})

	test('stops when the component unmounts', () => {
		const onEnd = mock.fn()
		const { result, unmount } = mountComposable(() => useCountdown(1, { onEnd }))
		result.start()
		unmount()
		mock.timers.tick(5_000)
		assert.equal(onEnd.mock.callCount(), 0)
	})

	test('rejects seconds that are not an integer from 0', () => {
		assert.throws(() => renderComposable(() => useCountdown(1.5)), RangeError)
	})
})
