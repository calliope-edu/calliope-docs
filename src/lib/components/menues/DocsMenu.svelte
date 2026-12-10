<script>
	import { getCategories, getSubpages } from '$lib/../sitemap.js';
	import DocsMenuItem from './DocsMenuItem.svelte';
	import { getLocale } from '$lib/paraglide/runtime';

	/**
	 * @typedef {{ slug: string, title: string, subpages?: Page[] }} Page
	 * @typedef {Object} Props
	 * @property {string} [menu] The content type whose tree is shown ('tech', 'python').
	 * @property {string} [active] The current page's slug (page.params.slugs).
	 * @property {Page | null} [prev] Bound: the page before the current one in reading order.
	 * @property {Page | null} [next] Bound: the page after it.
	 * @property {string} [label] Accessible name of the tree.
	 */

	/** @type {Props} */
	let {
		menu = 'tech',
		active = '',
		prev = $bindable(null),
		next = $bindable(null),
		label = undefined
	} = $props();

	const categories = $derived(getCategories(menu, getLocale()));

	/**
	 * Depth-first flatten of a subtree, in reading order. A subpage entry from the sitemap
	 * carries only frontmatter, so each level is looked up by slug; recursing is what makes
	 * prev/next work in a tree deeper than two levels. `seen` guards against a cycle.
	 * @param {string} slug
	 * @param {string} lang
	 * @param {string[]} [seen]
	 * @returns {Page[]}
	 */
	function flatten(slug, lang, seen = []) {
		if (seen.includes(slug)) return [];
		seen.push(slug);
		/** @type {Page[]} */
		const out = [];
		for (const child of getSubpages(slug, lang)) {
			out.push(child);
			out.push(...flatten(child.slug, lang, seen));
		}
		return out;
	}

	// Reading order of the whole tree: each category (its overview page), then its pages.
	const allPagesFlat = $derived(
		categories.flatMap((cat) => [cat, ...flatten(cat.slug, getLocale())])
	);

	// A menu without any second level (python) is one list of pages, not a stack of titles.
	const isFlat = $derived(allPagesFlat.length === categories.length);

	const activePath = $derived(active.replace(/^\/?((de|en)\/)?/, '').replace(/\/$/, ''));
	const currentIndex = $derived(allPagesFlat.findIndex((x) => x.slug === activePath));

	$effect.pre(() => {
		prev = currentIndex > 0 ? allPagesFlat[currentIndex - 1] : null;
		next =
			currentIndex >= 0 && currentIndex < allPagesFlat.length - 1
				? allPagesFlat[currentIndex + 1]
				: null;
	});
</script>

<nav class="docs-nav" aria-label={label}>
	{#if isFlat}
		<ul class="flat">
			{#each categories as item (item.slug)}
				<DocsMenuItem {item} {activePath} depth={1} />
			{/each}
		</ul>
	{:else}
		{#each categories as item (item.slug)}
			<DocsMenuItem {item} {activePath} />
		{/each}
	{/if}
</nav>

<style lang="scss">
	.docs-nav {
		width: 100%;
		font-size: 0.9375rem;
	}

	.flat {
		list-style: none;
		margin: 0;
		padding: 0;
	}
</style>
