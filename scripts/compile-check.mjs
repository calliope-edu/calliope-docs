// Compiles content pages (.page, mdsvex) and Svelte components one by one and names the ones
// that do not compile, with the first line of the error. Much faster than a build when a page
// was edited: `npm run check:pages` checks every page, `node scripts/compile-check.mjs <file>…`
// only the files given.
import fs from 'node:fs';
import path from 'node:path';
import { compile } from 'svelte/compiler';
import { compile as mdsvexCompile } from 'mdsvex';

const args = process.argv.slice(2);
const files = args.length
	? args
	: fs
			.readdirSync('src/content', { recursive: true })
			.map(String)
			.filter((f) => f.endsWith('.page'))
			.map((f) => `src/content/${f.split(path.sep).join('/')}`);

let bad = 0;
for (const file of files) {
	try {
		let source = fs.readFileSync(file, 'utf8');
		if (file.endsWith('.page')) {
			source = (await mdsvexCompile(source, { extensions: ['.page'] })).code;
		}
		const { warnings } = compile(source, { filename: file, generate: 'server' });
		const shown = warnings.filter((w) => !/a11y/.test(w.code));
		if (args.length || shown.length) {
			console.log('ok', file, shown.map((w) => w.code).join(','));
		}
	} catch (error) {
		bad++;
		console.log('ERROR', file, String(error.message).split('\n')[0]);
	}
}
console.log(`${files.length - bad} of ${files.length} compile`);
process.exit(bad ? 1 : 0);
