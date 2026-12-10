<script>
	import { Icon } from '@calliope-edu/ui';
	import { getSubpages } from '$lib/../sitemap.js';
	import * as m from '$lib/paraglide/messages.js';
	import { getLocale, localizeHref } from '$lib/paraglide/runtime';
	import DocsMenuItem from './DocsMenuItem.svelte';

	/**
	 * @typedef {{ slug: string, title: string, subpages?: Page[] }} Page
	 * @typedef {Object} Props
	 * @property {Page} item
	 * @property {string} activePath The current page's slug, without language and slashes.
	 * @property {number} [depth] 0 = a top-level category, shown as a section title.
	 */

	/** @type {Props} */
	let { item, activePath, depth = 0 } = $props();

	// The sitemap stores each path's own `subpages`, but a subpage ENTRY only carries its
	// frontmatter, so the next level is looked up by slug. Without this a tree deeper than two
	// levels renders its leaves nowhere.
	const children = $derived(
		item.subpages && item.subpages.length > 0 ? item.subpages : getSubpages(item.slug, getLocale())
	);
	const hasChildren = $derived(children.length > 0);

	// isActive: this entry or one of its descendants is the current page.
	// isCurrent: this entry is the current page.
	const isCurrent = $derived(activePath === item.slug);
	const isActive = $derived(isCurrent || activePath.startsWith(item.slug + '/'));

	// Groups start collapsed, except the one holding the current page. Opening one by hand
	// survives navigation; landing inside a closed group opens it.
	let open = $state(false);
	$effect.pre(() => {
		if (isActive) open = true;
	});

	const href = $derived(localizeHref(`/${item.slug}/`));
</script>

{#if depth === 0}
	<div class="nav-section">
		<a
			class="section-title"
			{href}
			class:current={isCurrent}
			aria-current={isCurrent ? 'page' : undefined}
		>
			{item.title}
		</a>
		{#if hasChildren}
			<ul>
				{#each children as child (child.slug)}
					<DocsMenuItem item={child} {activePath} depth={depth + 1} />
				{/each}
			</ul>
		{/if}
	</div>
{:else}
	<li>
		<div class="row">
			<a
				{href}
				class="link"
				class:group-link={hasChildren}
				class:ancestor={isActive && !isCurrent}
				class:current={isCurrent}
				aria-current={isCurrent ? 'page' : undefined}
			>
				{item.title}
			</a>
			{#if hasChildren}
				<button
					type="button"
					class="toggle"
					class:open
					aria-expanded={open}
					aria-label="{item.title}: {open ? m.docs_collapse() : m.docs_expand()}"
					onclick={() => (open = !open)}
				>
					<Icon name="chevron-right" size="s" />
				</button>
			{/if}
		</div>
		{#if hasChildren && open}
			<ul class="nested">
				{#each children as child (child.slug)}
					<DocsMenuItem item={child} {activePath} depth={depth + 1} />
				{/each}
			</ul>
		{/if}
	</li>
{/if}

<style lang="scss">
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	li {
		margin: 0;
		line-height: 1.3;
	}

	a {
		text-decoration: none;

		&:focus-visible {
			outline: var(--cui-border-width-focus) solid var(--cui-focus-ring);
			outline-offset: -2px;
		}
	}

	.nav-section + :global(.nav-section) {
		margin-top: var(--cui-space-6);
	}

	/* Category: a title for the block below it, still a link to its overview page. */
	.section-title {
		display: block;
		padding: var(--cui-space-1) var(--cui-space-2);
		margin-bottom: var(--cui-space-1);
		font-size: 0.8125rem;
		font-weight: var(--cui-font-weight-bold);
		letter-spacing: 0.01em;
		color: var(--cui-text-default);
		border-radius: var(--cui-radius-md);

		&:hover {
			color: var(--cui-text-link);
		}

		&.current {
			color: color-mix(in srgb, var(--cui-text-link) 80%, var(--cui-text-default));
			background-color: color-mix(in srgb, var(--cui-text-link) 8%, transparent);
		}
	}

	.row {
		display: flex;
		align-items: stretch;
		gap: 2px;
	}

	.link {
		flex: 1 1 auto;
		min-width: 0;
		display: block;
		padding: 0.375rem var(--cui-space-2);
		color: var(--cui-text-muted);
		border-radius: var(--cui-radius-md);
		transition:
			background-color var(--cui-duration-fast) var(--cui-easing-standard),
			color var(--cui-duration-fast) var(--cui-easing-standard);

		&:hover {
			color: var(--cui-text-default);
			background-color: var(--cui-action-hover);
		}

		&.group-link {
			color: var(--cui-text-default);
			font-weight: var(--cui-font-weight-medium);
		}

		&.ancestor {
			color: var(--cui-text-default);
			font-weight: var(--cui-font-weight-semibold);
		}

		&.current {
			color: color-mix(in srgb, var(--cui-text-link) 80%, var(--cui-text-default));
			font-weight: var(--cui-font-weight-semibold);
			background-color: color-mix(in srgb, var(--cui-text-link) 8%, transparent);
		}

		@media (max-width: 1024px) {
			padding-top: 0.625rem;
			padding-bottom: 0.625rem;
		}
	}

	.toggle {
		flex: none;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.75rem;
		padding: 0;
		border: 0;
		border-radius: var(--cui-radius-md);
		background: none;
		color: var(--cui-text-muted);
		cursor: pointer;

		:global(svg) {
			transition: transform var(--cui-duration-base) var(--cui-easing-standard);
		}

		&.open :global(svg) {
			transform: rotate(90deg);
		}

		&:hover {
			color: var(--cui-text-default);
			background-color: var(--cui-action-hover);
		}

		&:focus-visible {
			outline: var(--cui-border-width-focus) solid var(--cui-focus-ring);
			outline-offset: -2px;
		}

		@media (max-width: 1024px) {
			width: 2.75rem;
		}
	}

	/* The pages of a group: indented, no line at the side. */
	.nested {
		margin: 0.125rem 0 0.375rem 0.75rem;
	}

	@media (prefers-reduced-motion: reduce) {
		.toggle :global(svg) {
			transition: none;
		}
	}
</style>
