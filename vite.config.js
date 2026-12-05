// import { paraglide } from '@inlang/paraglide-sveltekit/vite';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import Icons from 'unplugin-icons/vite';
import { enhancedImages } from '@sveltejs/enhanced-img';

// calliope-ui: while developing inside the calliope-dev superrepo (editors/calliope-docs), link
// the local checkout so its changes show up with HMR. UI_PINNED=1 uses the sha pinned in
// package.json instead; builds always use the pin.
const uiSrc = fileURLToPath(new URL('../../lib/calliope-ui/src/lib', import.meta.url));

export default defineConfig(({ command }) => {
	const linkUi = command === 'serve' && process.env.UI_PINNED !== '1' && existsSync(uiSrc);
	if (command === 'serve') {
		console.log(`[vite] calliope-ui: ${linkUi ? 'linked → ' + uiSrc : 'pinned (package.json)'}`);
	}

	return {
		plugins: [
			enhancedImages(),
			sveltekit(),
			// paraglide({
			// 	project: './project.inlang',
			// 	outdir: './src/lib/paraglide'
			// }),
			paraglideVitePlugin({
				project: './project.inlang',
				outdir: './src/lib/paraglide',
				strategy: ['url', 'localStorage', 'preferredLanguage', 'baseLocale'],
				disableAsyncLocalStorage: true,
				urlPatterns: [
					{
						pattern: '/:path(.*)?',
						localized: [
							['de', '/de/:path(.*)?'],
							['en', '/en/:path(.*)?']
						]
					}
				]
			}),
			Icons({
				defaultStyle: '',
				defaultClass: '',
				compiler: 'svelte'
			})
		],
		resolve: {
			alias: linkUi
				? {
						// Exact entries before the bare one.
						'@calliope-edu/ui/tokens.css': uiSrc + '/tokens/tokens.css',
						'@calliope-edu/ui/styles.css': uiSrc + '/styles/styles.css',
						'@calliope-edu/ui/tokens': uiSrc + '/tokens/index.ts',
						'@calliope-edu/ui': uiSrc + '/index.ts'
					}
				: {}
		},
		assetsInclude: ['**/*.hex', '**/*.xml', '**/*.pdf', '**/*.uf2', '**/*.zip'],
		server: {
			proxy: {
				'/api': {
					target: 'http://localhost:3000',
					changeOrigin: true
				}
			}
		}
	};
});
