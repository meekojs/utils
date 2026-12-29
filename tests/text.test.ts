import assert from 'node:assert/strict'
import { describe, test } from 'node:test'

import { escapeHtml, removeAccents, toSlug } from '../src/text.ts'

describe('escapeHtml', () => {
	for (const [name, text, expected] of [
		['the five special characters', `<a href="x" title='y'>&</a>`, '&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;'],
		['an entity, again', '&lt;', '&amp;lt;'],
		['nothing in a plain text', 'Peña 100 %', 'Peña 100 %'],
	] as const) {
		test(`escapes ${name}`, () => {
			assert.equal(escapeHtml(text), expected)
		})
	}
})

describe('removeAccents', () => {
	for (const [text, expected] of [
		['Ñandú Pérez', 'Nandu Perez'],
		['pingüino', 'pinguino'],
		['e\u0301', 'e'],
		['日本 100 €', '日本 100 €'],
	] as const) {
		test(`turns "${text}" into "${expected}"`, () => {
			assert.equal(removeAccents(text), expected)
		})
	}
})

describe('toSlug', () => {
	for (const [name, text, options, expected] of [
		['removes accents and collapses the rest', '  Guía de  Repostería: ¡Pro! ', undefined, 'guia-de-reposteria-pro'],
		['keeps the numbers', 'Top 10 (2026)', undefined, 'top-10-2026'],
		['returns an empty text without letters', '¿?', undefined, ''],
		['uses the fallback without letters', '¿?', { fallback: 'item' }, 'item'],
		['never ends in a hyphen after the cut', 'uno dos', { maxLength: 4 }, 'uno'],
	] as const) {
		test(name, () => {
			assert.equal(toSlug(text, options), expected)
		})
	}

	test('rejects a length that is not a positive integer', () => {
		assert.throws(() => toSlug('uno', { maxLength: 0 }), RangeError)
	})
})
