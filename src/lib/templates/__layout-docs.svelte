<script>
	import { tick } from 'svelte';
	import { Button, Card, Icon, IconButton } from '@calliope-edu/ui';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import * as m from '$lib/paraglide/messages.js';
	import { localizeHref } from '$lib/paraglide/runtime';
	import DocsMenu from '$lib/components/menues/DocsMenu.svelte';
	import Toc from '$lib/components/menues/Toc.svelte';

	let { meta, children } = $props();

	const menu = $derived(meta.docMenu ?? 'tech');
	const docTitle = $derived(meta.docTitle ?? '');
	const title = $derived(meta.title ?? '');
	const editUrl = $derived(
		'https://github.com/calliope-edu/calliope-docs/edit/PRODUCTION' +
			(meta.filepath.startsWith('/') ? '' : '/') +
			meta.filepath.split('/').map(encodeURIComponent).join('/')
	);
	const rootTitle = $derived(menu === 'python' ? m.docs_root_python() : m.docs_root_tech());

	const headingSelector = 'main :where(h2, h3):not(.toc-exclude)';
	// Above this width the table of contents gets its own column; below it moves into the
	// bottom bar next to the menu button.
	const breakpoint = 1280;
	let headings = $state([]);
	let desktop = $state(false);
	let windowWidth = $state(0);
	const hide = $derived(headings.length < 2);
	const wide = $derived(windowWidth > breakpoint);

	let prev = $state(null);
	let next = $state(null);

	const activeSlug = $derived(page.params.slugs ?? '');
	const activePath = $derived(activeSlug.replace(/^\/?((de|en)\/)?/, '').replace(/\/$/, ''));
	const parentSlug = $derived(activePath.split('/').slice(0, -1).join('/'));

	// Breadcrumb: the documentation's start page, then the page's group (docTitle), each only
	// where it adds a step. The start page itself gets none.
	const crumbs = $derived.by(() => {
		const out = [];
		if (!activePath || activePath === menu) return out;
		out.push({ title: rootTitle, href: localizeHref(`/${menu}/`) });
		if (docTitle && parentSlug && parentSlug !== menu) {
			out.push({ title: docTitle, href: localizeHref(`/${parentSlug}/`) });
		}
		return out;
	});

	let menuVisible = $state(false);
	let menuButton = $state();
	let sheet = $state();
	let navScroller = $state();

	// Bring the current entry into view inside its own scroll box. scrollIntoView would also
	// scroll the page, which on a fresh page load jumps past the header.
	function revealCurrent(scroller) {
		const el = scroller?.querySelector('[aria-current="page"]');
		if (!el) return;
		const box = scroller.getBoundingClientRect();
		const r = el.getBoundingClientRect();
		if (r.top < box.top || r.bottom > box.bottom) {
			scroller.scrollTop += r.top - box.top - box.height / 2 + r.height / 2;
		}
	}

	async function openMenu() {
		menuVisible = true;
		await tick();
		revealCurrent(sheet?.querySelector('.sheet-body'));
		sheet?.querySelector('.sheet-close button, button.sheet-close')?.focus();
	}

	function closeMenu({ restoreFocus = true } = {}) {
		if (!menuVisible) return;
		menuVisible = false;
		if (restoreFocus) menuButton?.focus();
	}

	function onKeydown(event) {
		if (event.key === 'Escape' && menuVisible) closeMenu();
	}

	// A link in the sheet navigates: close it, and keep the current entry of a long tree in
	// view on desktop, where the sidebar scrolls on its own.
	afterNavigate(() => {
		closeMenu({ restoreFocus: false });
		tick().then(() => revealCurrent(navScroller));
	});
</script>

<svelte:window bind:innerWidth={windowWidth} onkeydown={onKeydown} />

<div class="docs-shell">
	<aside class="docs-sidebar">
		<div class="sidebar-scroll" bind:this={navScroller}>
			<DocsMenu {menu} bind:prev bind:next active={activeSlug} label={m.docs_nav_label()} />
		</div>
	</aside>

	<article class="docs-main">
		<main>
			<header class="doc-header">
				{#if crumbs.length > 0}
					<nav class="crumbs" aria-label={m.docs_breadcrumb()}>
						<ol>
							{#each crumbs as crumb (crumb.href)}
								<li>
									<a href={crumb.href}>{crumb.title}</a>
									<span class="crumb-sep" aria-hidden="true">
										<Icon name="chevron-right" size="s" />
									</span>
								</li>
							{/each}
						</ol>
					</nav>
				{/if}
				{#if title}
					<h1>{title}</h1>
				{/if}
			</header>
			<div class="prose">
				{@render children?.()}
			</div>
		</main>

		{#if prev || next}
			<nav class="next-prev-menu" aria-label={m.docs_more_pages()}>
				<div>
					{#if prev}
						<Card
							eyebrow={m.prev_page()}
							title={prev.title}
							href={localizeHref(`/${prev.slug}/`)}
						/>
					{/if}
				</div>
				<div class="next">
					{#if next}
						<Card
							eyebrow={m.next_page()}
							title={next.title}
							href={localizeHref(`/${next.slug}/`)}
						/>
					{/if}
				</div>
			</nav>
		{/if}

		<div class="edit-link">
			<Button variant="ghost" size="s" icon="edit" href={editUrl} target="_blank" rel="noopener">
				{m.edit_on_github()}
			</Button>
		</div>
	</article>

	{#if wide}
		<div class="toc-column">
			<div class="toc-sticky">
				<Toc
					title={m.on_this_page()}
					openButtonLabel={m.docs_toc_open()}
					{headingSelector}
					{breakpoint}
					{hide}
					activeTopOffset={160}
					bind:headings
					bind:desktop
				/>
			</div>
		</div>
	{/if}
</div>

<!-- Small screens: one bar at the bottom edge, in thumb reach. The menu button opens the
     navigation as a sheet; the contents of the page sit beside it. -->
<div class="mobile-bar" class:solo={windowWidth > 1024}>
	<button
		type="button"
		class="bar-button menu-button"
		bind:this={menuButton}
		onclick={openMenu}
		aria-expanded={menuVisible}
		aria-controls="docs-menu-sheet"
	>
		<Icon name="menu" size="s" />
		<span>{m.docs_menu()}</span>
	</button>
	{#if !wide}
		<Toc
			title={m.on_this_page()}
			openButtonLabel={m.docs_toc_open()}
			{headingSelector}
			{breakpoint}
			{hide}
			activeTopOffset={160}
			bind:headings
			bind:desktop
		/>
	{/if}
</div>

{#if menuVisible}
	<!-- Pointer convenience only: Escape and the close button cover the keyboard. -->
	<div class="sheet-backdrop" onclick={() => closeMenu()} aria-hidden="true"></div>
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<div
		class="sheet"
		id="docs-menu-sheet"
		role="dialog"
		tabindex="-1"
		aria-modal="true"
		aria-label={m.docs_nav_label()}
		bind:this={sheet}
		onclick={(event) => {
			if (event.target.closest('a')) closeMenu({ restoreFocus: false });
		}}
	>
		<div class="sheet-head">
			<span class="sheet-title">{rootTitle}</span>
			<span class="sheet-close">
				<IconButton icon="close" label={m.docs_nav_close()} onclick={() => closeMenu()} />
			</span>
		</div>
		<div class="sheet-body">
			<DocsMenu {menu} active={activeSlug} label={rootTitle} />
		</div>
	</div>
{/if}

<style lang="scss">
	.docs-shell {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: 3rem;
		max-width: 90rem;
		margin: 0 auto;
		padding: 1.5rem 1rem 7rem;
		color: var(--cui-text-default);

		@media (min-width: 768px) {
			padding: 2rem 1.5rem 7rem;
		}
		@media (min-width: 1025px) {
			grid-template-columns: 16rem minmax(0, 1fr);
			padding-bottom: 5rem;
		}
		@media (min-width: 1281px) {
			grid-template-columns: 16rem minmax(0, 1fr) 13.5rem;
		}
	}

	/* ---------- Sidebar ---------- */

	.docs-sidebar {
		display: none;

		@media (min-width: 1025px) {
			display: block;
		}
	}

	.sidebar-scroll,
	.toc-sticky {
		position: sticky;
		top: calc(var(--cui-size-header) + 1.5rem);
		max-height: calc(100vh - var(--cui-size-header) - 3rem);
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-width: thin;
	}

	.sidebar-scroll {
		padding: 0 0.5rem 2rem 0;
	}

	/* ---------- Page header ---------- */

	.docs-main {
		min-width: 0;
		max-width: 50rem;
	}

	.doc-header {
		margin-bottom: 2rem;
		padding-bottom: 1.5rem;
		border-bottom: var(--cui-border-width-hairline) solid var(--cui-border-subtle);

		h1 {
			margin: 0;
			font-family: var(--cui-typography-h1-font-family);
			font-size: clamp(1.875rem, 1.4rem + 1.6vw, 2.5rem);
			line-height: 1.15;
			font-weight: 700;
			letter-spacing: -0.015em;
			color: var(--cui-text-default);
			text-wrap: balance;
		}
	}

	.crumbs {
		margin: 0 0 0.625rem;
		font-size: 0.9375rem;
		color: var(--cui-text-muted);

		ol {
			display: flex;
			flex-wrap: wrap;
			align-items: center;
			gap: 0.125rem 0.25rem;
			margin: 0;
			padding: 0;
			list-style: none;
		}

		li {
			display: inline-flex;
			align-items: center;
			gap: 0.25rem;
		}

		a {
			color: var(--cui-text-muted);
			text-decoration: none;

			&:hover {
				color: var(--cui-text-default);
				text-decoration: underline;
				text-underline-offset: 0.2em;
			}

			&:focus-visible {
				outline: var(--cui-border-width-focus) solid var(--cui-focus-ring);
				outline-offset: 2px;
				border-radius: 2px;
			}
		}
	}

	.crumb-sep {
		display: inline-flex;
		opacity: 0.6;
	}

	/* ---------- Content: pictures and code frames ---------- */

	/* Pictures get a hairline frame, so a white screenshot stands apart from the white page,
	   and grow to at most their natural size and 70 % of the viewport height. These rules
	   outrank img.svelte's own; the zoom (PhotoSwipe) stays on the link around the picture. */
	.prose :global(.image-container) {
		display: block;
		margin: 1.75rem 0 1.5rem;
		padding: 0;
		background: none;
		border: 0;
		border-radius: 0;
	}

	.prose :global(.image-container.galerie) {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem;
	}

	.prose :global(.image-container .image-container) {
		margin: 0;
	}

	.prose :global(.image-container span.image) {
		display: inline-block;
		max-width: 100%;
		max-height: none;
		margin: 0;
		border: var(--cui-border-width-hairline) solid var(--cui-border-subtle);
		border-radius: var(--cui-radius-lg);
		overflow: hidden;
		box-shadow:
			0 1px 2px rgba(16, 24, 32, 0.04),
			0 6px 16px -8px rgba(16, 24, 32, 0.12);
	}

	.prose :global(.image-container span.image a) {
		display: block;
		cursor: zoom-in;
	}

	.prose :global(.image-container span.image a:focus-visible) {
		outline: var(--cui-border-width-focus) solid var(--cui-focus-ring);
		outline-offset: -2px;
	}

	.prose :global(.image-container span.image img) {
		max-width: min(100%, var(--img-width));
		max-height: min(70vh, var(--img-height));
		width: auto;
		height: auto;
		border-radius: 0;
		box-shadow: none;
	}

	/* Caption: the italic paragraph directly below a picture (`*…*`). */
	.prose :global(.image-container + p:has(> em:only-child)) {
		margin: -0.75rem 0 2rem;
		font-size: 0.9375rem;
		line-height: 1.5;
		color: var(--cui-text-muted);
	}

	/* Fenced code arrives as <pre> around the code component's own frame. */
	.prose :global(pre:has(> .code-container)) {
		margin: 0;
		padding: 0;
		background: none;
		white-space: normal;
	}

	/* ---------- Previous / next ---------- */

	.next-prev-menu {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
		margin-top: 4rem;
		padding-top: 2rem;
		border-top: var(--cui-border-width-hairline) solid var(--cui-border-subtle);

		.next {
			text-align: right;
		}

		@media (max-width: 640px) {
			grid-template-columns: 1fr;
			gap: 0.75rem;

			.next {
				text-align: left;
			}
		}
	}

	.edit-link {
		margin-top: var(--cui-space-4);
	}

	/* ---------- Table of contents column ---------- */

	.toc-column {
		min-width: 0;
	}

	/* ---------- Mobile bar and sheet ---------- */

	.mobile-bar {
		position: fixed;
		z-index: var(--cui-z-index-header);
		left: 0.75rem;
		right: 0.75rem;
		bottom: max(0.75rem, env(safe-area-inset-bottom));
		display: flex;
		gap: 6px;
		padding: 6px;
		background-color: var(--cui-surface-raised);
		border: var(--cui-border-width-hairline) solid var(--cui-border-subtle);
		border-radius: var(--cui-radius-xl);
		box-shadow: var(--cui-shadow-menu);

		> :global(*) {
			flex: 1 1 0;
			min-width: 0;
		}

		/* Between tablet and wide desktop the sidebar is back; only the contents button stays. */
		&.solo {
			left: auto;
			width: 16rem;

			.menu-button {
				display: none;
			}
		}

		@media (min-width: 1281px) {
			display: none;
		}
	}

	/* Nothing left to show: no contents on this page and the sidebar is visible. */
	.mobile-bar.solo:has(> .menu-button:only-child) {
		display: none;
	}

	.bar-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		min-height: 2.75rem;
		padding: 0 1rem;
		border: 0;
		border-radius: var(--cui-radius-lg);
		font-family: var(--cui-typography-action-font-family);
		font-size: 0.9375rem;
		font-weight: var(--cui-typography-action-font-weight);
		cursor: pointer;

		&:focus-visible {
			outline: var(--cui-border-width-focus) solid var(--cui-focus-ring);
			outline-offset: 2px;
		}
	}

	.menu-button {
		background-color: var(--cui-action-primary-bg);
		color: var(--cui-action-primary-fg);

		&:hover {
			background-color: var(--cui-action-primary-bg-hover);
		}
	}

	.sheet-backdrop {
		position: fixed;
		inset: 0;
		z-index: var(--cui-z-index-overlay);
		background-color: var(--cui-surface-scrim);
		animation: fade-in var(--cui-duration-base) var(--cui-easing-enter);
	}

	.sheet {
		position: fixed;
		z-index: calc(var(--cui-z-index-overlay) + 1);
		left: 0;
		right: 0;
		bottom: 0;
		display: flex;
		flex-direction: column;
		max-height: 88vh;
		max-height: 88dvh;
		background-color: var(--cui-surface-raised);
		color: var(--cui-text-default);
		border-radius: var(--cui-radius-xl) var(--cui-radius-xl) 0 0;
		box-shadow: var(--cui-shadow-dialog);
		animation: sheet-in 0.28s cubic-bezier(0.16, 1, 0.3, 1);

		@media (min-width: 640px) {
			left: auto;
			top: 0;
			width: 24rem;
			max-height: none;
			border-radius: 0;
		}
	}

	.sheet-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.75rem 0.75rem 0.5rem 1.25rem;
		border-bottom: var(--cui-border-width-hairline) solid var(--cui-border-subtle);
	}

	.sheet-title {
		font-weight: var(--cui-font-weight-bold);
	}

	.sheet-body {
		overflow-y: auto;
		overscroll-behavior: contain;
		padding: 1rem 1rem calc(1.5rem + env(safe-area-inset-bottom));
	}

	@keyframes sheet-in {
		from {
			transform: translateY(24px);
			opacity: 0;
		}
		to {
			transform: none;
			opacity: 1;
		}
	}

	@keyframes fade-in {
		from {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.sheet,
		.sheet-backdrop {
			animation: none;
		}
	}

	:global(.toc-clicked) {
		background-color: var(--cui-surface-subtle);
		border-radius: var(--cui-radius-sm);
		transition: background-color 0.6s ease;
	}
</style>
