<script>
	import { Button, Card } from '@calliope-edu/ui';
	import * as m from '$lib/paraglide/messages.js';
	import DocsMenu from '$lib/components/menues/DocsMenu.svelte';
	import Toc from '$lib/components/menues/Toc.svelte';
	import Sticky from '$lib/components/Sticky.svelte';
	import { page } from '$app/state';
	// import { getLocale } from "$lib/paraglide/runtime"

	export let items = null;
	export let meta;

	$: menu = meta.docMenu ?? 'tech';
	$: docTitle = meta.docTitle ?? '';
	$: title = meta.title ?? '';
	$: editUrl =
		'https://github.com/calliope-edu/calliope-docs/edit/PRODUCTION' +
		(meta.filepath.startsWith('/') ? '' : '/') +
		meta.filepath.split('/').map(encodeURIComponent).join('/');

	let headingSelector = 'main :where(h2, h3):not(.toc-exclude)';
	let breakpoint = 1280;
	let headings = [];
	let desktop = false;
	let menuVisible = false;
	$: hide = headings.length < 2;
	// $: gridColumns = (!desktop) ? '' : ' 200px';
	// $: gridMaxWidth = (!desktop) ? 1 : 2;
	// style='grid-template-columns: 200px 1fr {gridColumns}; max-width: calc(75ch + {gridMaxWidth} * (200px + 20px))'

	let prev = null;
	let next = null;
</script>

<div class="page-content">
	<div class="docs-menu-container">
		<Sticky top={100}>
			<aside
				on:click={() => {
					menuVisible = false;
				}}
				class="docs-menu"
				class:visible={menuVisible}
			>
				<!-- {#key getLocale()} -->
				<DocsMenu {menu} bind:items bind:prev bind:next active={page?.params?.slugs ?? ''} />
				<!-- {/key} -->
			</aside>
		</Sticky>
		<div class="toggle-mobile-menu">
			<Button
				icon="menu"
				fullWidth
				aria-expanded={menuVisible}
				onclick={() => {
					menuVisible = !menuVisible;
				}}>{m.docs_menu()}</Button
			>
		</div>
	</div>
	<article>
		<div class="full-flex">
			<div class="full-flex">
				<div class="docs-center">
					<main>
						<h1>
							{#if docTitle && docTitle.length > 0}
								<span class="docTitle">{docTitle}</span>
							{/if}
							{#if title && title.length > 0}
								<span>{title}</span>
							{/if}
						</h1>
						<slot></slot>
					</main>

					<hr class="separator" />

					<nav class="next-prev-menu">
						<div>
							{#if prev}
								<Card eyebrow={m.prev_page()} title={prev.title} href="/{prev.slug}/" />
							{/if}
						</div>
						<div class="next">
							{#if next}
								<Card eyebrow={m.next_page()} title={next.title} href="/{next.slug}/" />
							{/if}
						</div>
					</nav>

					<div class="edit-link">
						<Button
							variant="ghost"
							size="s"
							icon="edit"
							href={editUrl}
							target="_blank"
							rel="noopener"
						>
							{m.edit_on_github()}
						</Button>
					</div>
				</div>

				<div class="toc-menu-container">
					<Sticky top={100}>
						<Toc
							title={m.on_this_page()}
							closeButtonLabel={m.close()}
							{headingSelector}
							{breakpoint}
							{hide}
							activeTopOffset={300}
							bind:headings
							bind:desktop
						/>
					</Sticky>
				</div>
			</div>
		</div>
	</article>
</div>

<style lang="scss">
	.page-content {
		display: flex;
		padding: 1.5rem;
		margin: 0 auto;
		max-width: 1440px;

		@media (min-width: 768px) {
			padding: 2rem;
		}
		@media (min-width: 1024px) {
			display: flex;
		}
	}

	.docs-menu-container {
		width: 0.25rem;
		z-index: 99;
		@media (min-width: 1024px) {
			width: 16rem;
		}
	}

	.docs-menu {
		display: none;
		position: fixed;
		top: 0;
		right: 0;
		bottom: 0;
		left: 0;
		z-index: 99;
		flex: none;
		width: 0.25rem;
		height: 100%;

		&.visible {
			@media (max-width: 1024px) {
				display: flex;
				align-items: flex-end;
				background: rgba(255, 255, 255, 0.8);
				overflow-y: auto;
				top: auto;
				bottom: 0rem;
				width: 100vw;
				padding: 1rem;
				padding-bottom: 5rem;
				padding-top: 8rem;
				height: 100%;
				-webkit-backdrop-filter: blur(6px);
				backdrop-filter: blur(6px);
			}
		}

		@media (min-width: 1024px) {
			display: block;
			overflow-y: visible;
			position: static;
			padding-top: 0;
			width: 16rem;
			height: auto;
		}
	}

	.toggle-mobile-menu {
		display: none !important;
		background-color: var(--color-grau, #333);
		color: white;
		position: fixed;
		bottom: 1rem;
		left: 1rem;
		width: min-content;
		border: 1px solid white;
		width: 45% !important;
		background: #fff;
		border-radius: 6px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
		padding: 0.5rem;
		width: 50%;

		@media (max-width: 1024px) {
			display: block !important;
		}
	}

	.docTitle {
		font-size: 1.25rem;
		line-height: 1.75rem;
		font-weight: 600;
		display: block;
	}

	.separator {
		margin-top: 5rem;
	}

	.next-prev-menu {
		display: flex;
		padding: 2.5rem 0;
		justify-content: space-between;
		gap: 2.5rem;

		> div {
			flex: 1;
		}

		.next {
			text-align: right;
		}

		@media (max-width: 768px) {
			flex-direction: column;
			gap: 1rem;
			padding: 2rem 0;
		}
	}

	article {
		flex: 1 1 auto;
		width: 100%;
		min-width: 0;

		@media (min-width: 1024px) {
			overflow: visible;
			position: static;
			max-height: 100%;
		}

		.full-flex {
			display: flex;
			width: 100%;
		}

		.docs-center {
			padding-top: 1.5rem;
			flex: 1 1 auto;
			min-width: 0;
			max-width: 56rem;

			@media (min-width: 1024px) {
				padding-left: 2rem;
				padding-right: 2rem;
				padding-top: 2rem;
				padding-bottom: 4rem;
			}
			@media (min-width: 1280px) {
				padding-bottom: 6rem;
			}
		}
	}

	.toc-menu-container {
		z-index: 99;
		display: block;
		position: fixed;

		@media (min-width: 1280px) {
			position: relative;
			display: block;
			width: 16rem;
			font-size: 0.875rem;
			line-height: 1.25rem;
		}

		:global(.sticky) {
			width: 16rem;
			max-width: 100%;
		}
	}

	div :global(.toc-clicked) {
		color: cornflowerblue;
	}

	div :global(h1) {
		margin-bottom: 2em;
	}

	/* nicer, compact style for the edit link + smaller icon */
	.edit-link {
		margin-top: var(--cui-space-2);
	}
</style>
