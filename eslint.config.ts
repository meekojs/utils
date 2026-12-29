// The rules of the Meeko monorepo that apply to this package, without those of .meeko files.
import { defineEslint } from '@meekojs/eslint-plugin'
import globals from 'globals'

export default defineEslint(
	{
		unusedImports: true,
		rules: {
			'@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'separate-type-imports', prefer: 'type-imports' }],
			// Only imports are kept in order: without the option defineEslint sorts them and nothing else.
			'perfectionist/sort-imports': 'error',
			'perfectionist/sort-named-imports': 'error',
		},
		ignores: ['**/dist/**', '**/.meeko/**', '.claude/**', '.codex/**', '.worktrees/**', '.serena/**', '**/*.generated.ts', '**/*.d.meeko.ts'],
	},

	{
		name: 'meeko/defaults',
		linterOptions: {
			// Stale eslint-disable comments fail, so every exception stays justified.
			reportUnusedDisableDirectives: 'error',
		},
		rules: {
			// Tests declare `let child` before the cleanup callback that closes it and assign it later.
			'prefer-const': ['error', { ignoreReadBeforeAssign: true }],
			// Unused bindings are errors, but a leading underscore marks a deliberately ignored one.
			'unused-imports/no-unused-vars': [
				'error',
				{
					argsIgnorePattern: '^_',
					caughtErrorsIgnorePattern: '^_',
					destructuredArrayIgnorePattern: '^_',
					ignoreRestSiblings: true,
					varsIgnorePattern: '^_',
				},
			],
		},
	},
	{
		// typescript-eslint only registers its plugin for these files, so its rules cannot go above.
		name: 'meeko/typescript',
		files: ['**/*.{ts,tsx,mts,cts,meeko}'],
		rules: { '@typescript-eslint/no-empty-object-type': ['error', { allowInterfaces: 'always' }] },
	},
	{
		name: 'meeko/tests',
		files: ['tests/**'],
		// Tests create synthetic component contexts inside node:test callbacks.
		rules: { 'meeko/rules-of-composables': 'off' },
	},
	// Runtime globals. Only JavaScript files need them: typescript-eslint turns `no-undef` off for
	// TypeScript and .meeko, where the compiler already resolves every name.
	{
		name: 'meeko/node',
		files: ['**/*.{cjs,mjs}', 'scripts/**', 'tests/**'],
		languageOptions: { globals: { ...globals.node } },
	},
)
