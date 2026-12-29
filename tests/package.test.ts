import assert from 'node:assert/strict'
import { describe, test } from 'node:test'

import catalog from '../catalog.json' with { type: 'json' }
import manifest from '../package.json' with { type: 'json' }

const ENTRIES = ['.', './browser', './composables', './server'] as const

describe('the built package', () => {
	for (const entry of ENTRIES) {
		test(`every export of ${entry} is in the catalog`, async () => {
			const from = entry === '.' ? manifest.name : `${manifest.name}/${entry.slice(2)}`
			const exported = Object.keys((await import(from)) as object).sort()
			const listed = catalog.pieces.filter((piece) => piece.from === from).map((piece) => piece.id)
			assert.deepEqual(listed.sort(), exported)
		})
	}

	test('the catalog is the one of this version', () => {
		assert.equal(catalog.version, manifest.version)
	})
})
