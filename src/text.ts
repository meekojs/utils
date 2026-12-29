const HTML_ENTITIES: Readonly<Record<string, string>> = { '"': '&quot;', '&': '&amp;', "'": '&#39;', '<': '&lt;', '>': '&gt;' }

/**
 * Escapa un texto para ponerlo dentro de una etiqueta HTML o de un atributo entre comillas, dobles o simples. Es para
 * el HTML que se escribe a mano, como un correo: las plantillas de Meeko ya escapan lo que pintan.
 *
 * No hace segura una URL (`javascript:…`) ni un texto dentro de `<script>` o `<style>`.
 *
 * @example
 * ```ts
 * escapeHtml('<b>Ana & "Luis"</b>') // '&lt;b&gt;Ana &amp; &quot;Luis&quot;&lt;/b&gt;'
 * ```
 */
export function escapeHtml(text: string): string {
	return text.replace(/["&'<>]/g, (character) => HTML_ENTITIES[character]!)
}

/**
 * Quita las tildes y demás marcas de un texto, sin tocar las mayúsculas. La `ñ` queda en `n`. Para comparar o buscar
 * sin tildes, pásalo también a minúsculas.
 *
 * @example
 * ```ts
 * removeAccents('Ñandú Pérez') // 'Nandu Perez'
 * removeAccents('Cotización').toLowerCase() // 'cotizacion'
 * ```
 */
export function removeAccents(text: string): string {
	return text.normalize('NFD').replace(/\p{M}/gu, '')
}

/** Opciones de {@link toSlug}. */
export interface SlugOptions {
	/** Lo que devuelve un texto sin letras ni números; por defecto, `''`. */
	fallback?: string
	/** Longitud máxima del resultado; nunca termina en guion. */
	maxLength?: number
}

/**
 * Convierte un texto en el segmento de una URL: minúsculas sin tildes, números y guiones.
 *
 * @throws {RangeError} Si `maxLength` no es un entero positivo.
 *
 * @example
 * ```ts
 * toSlug('Políticas de Privacidad') // 'politicas-de-privacidad'
 * toSlug('¿?', { fallback: 'item' }) // 'item'
 * ```
 */
export function toSlug(text: string, options: SlugOptions = {}): string {
	const { fallback = '', maxLength } = options
	if (maxLength !== undefined && (!Number.isInteger(maxLength) || maxLength < 1)) throw new RangeError(`Invalid maxLength ${maxLength}: expected a positive integer.`)
	const slug = removeAccents(text)
		.toLowerCase()
		.replace(/[^\da-z]+/g, '-')
		.replace(/^-/, '')
		.slice(0, maxLength)
		.replace(/-$/, '')
	return slug || fallback
}
