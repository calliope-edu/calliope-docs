<script>
	import { Card } from '@calliope-edu/ui';
	import DocsLayout from './__layout-docs.svelte';

	import { getSubpages } from '$lib/../sitemap.js';
	import { page } from '$app/state';
	import { getLocale, localizeHref } from '$lib/paraglide/runtime';

	let { meta, children } = $props();

	// Runes, so the subpages follow client-side navigation ($app/state is not tracked by `$:`).
	const currentPath = $derived((page?.params?.slugs || meta?.slug || '').replace(/\/$/, ''));
	const pages = $derived(getSubpages(currentPath, getLocale()));
</script>

<DocsLayout {meta}>
	{@render children?.()}
	{#if pages && pages.length > 0}
		<div class="cards-container">
			{#each pages as subpage (subpage.slug)}
				{#snippet image()}
					<img src={`/${subpage.slug}/${subpage.image}`} alt="" loading="lazy" />
				{/snippet}
				<Card
					title={subpage.title ?? ''}
					description={subpage.description}
					href={localizeHref(`/${subpage.slug}/`)}
					padding="l"
					media={subpage.image ? image : undefined}
				/>
			{/each}
		</div>
	{/if}
</DocsLayout>

<style>
	.cards-container {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: var(--cui-space-6);
		margin-top: var(--cui-space-12);
	}

	.cards-container img {
		display: block;
		width: 100%;
		height: 160px;
		object-fit: cover;
	}

	@media only screen and (max-width: 480px) {
		.cards-container {
			grid-template-columns: 1fr;
		}
	}
</style>
