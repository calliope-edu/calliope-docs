import { fileURLToPath } from 'node:url';
import { includeIgnoreFile } from '@eslint/compat';
import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import storybook from 'eslint-plugin-storybook';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';

const gitignorePath = fileURLToPath(new URL('./.gitignore', import.meta.url));

/** @type {import('eslint').Linter.Config[]} */
export default [
	includeIgnoreFile(gitignorePath),
	// static/ holds vendored scripts (docsearch) that are not ours to lint.
	{ ignores: ['src/lib/paraglide/', 'static/'] },
	js.configs.recommended,
	...svelte.configs.recommended,
	prettier,
	...svelte.configs.prettier,
	...storybook.configs['flat/recommended'],
	{
		languageOptions: {
			globals: { ...globals.browser, ...globals.node }
		},
		rules: {
			// Story templates receive `args` whether they use them or not.
			'no-unused-vars': ['error', { argsIgnorePattern: '^(_|args$)' }],
			// Many lists here are static content; keys are welcome but not required.
			'svelte/require-each-key': 'warn',
			// The site has no base path, so plain hrefs are fine.
			'svelte/no-navigation-without-resolve': 'off'
		}
	},
	{
		// <script lang="ts"> in components
		files: ['**/*.svelte'],
		languageOptions: { parserOptions: { parser: ts.parser } }
	},
	{
		files: ['**/*.ts'],
		languageOptions: { parser: ts.parser },
		// TypeScript checks these itself (npm run check).
		rules: { 'no-unused-vars': 'off', 'no-undef': 'off' }
	}
];
