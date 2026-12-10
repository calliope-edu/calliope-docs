<script lang="ts">
	import { page } from '$app/state';
	import { tick } from 'svelte';
	import { blur } from 'svelte/transition';
	import { Icon } from '@calliope-edu/ui';

	type Props = {
		headingSelector?: string;
		title?: string;
		/** Name of the button that opens the list on small screens. */
		openButtonLabel?: string;
		/** Above this window width the list is always shown (desktop column). */
		breakpoint?: number;
		flashClickedHeadingsFor?: number;
		keepActiveTocItemInView?: boolean;
		/** A heading counts as current once its top is above this many pixels. */
		activeTopOffset?: number;
		headings?: HTMLHeadingElement[];
		desktop?: boolean;
		hide?: boolean;
		open?: boolean;
	};

	let {
		headingSelector = `main :where(h1, h2, h3, h4):not(.toc-exclude)`,
		title = '',
		openButtonLabel = 'Inhaltsverzeichnis dieser Seite',
		breakpoint = 1000,
		flashClickedHeadingsFor = 1500,
		keepActiveTocItemInView = true,
		activeTopOffset = 100,
		headings = $bindable([]),
		desktop = $bindable(true),
		hide = false,
		open = $bindable(false)
	}: Props = $props();

	let windowWidth = $state(0);
	let activeHeading: HTMLHeadingElement | null = $state(null);
	let aside: HTMLElement | undefined = $state();

	const getLevel = (node: HTMLHeadingElement) => Number(node.nodeName[1]);
	const levels = $derived(headings.map(getLevel));
	const minLevel = $derived(Math.min(...levels));

	$effect.pre(() => {
		desktop = windowWidth > breakpoint;
	});

	function close(event: MouseEvent) {
		if (open && !aside?.contains(event.target as Node)) open = false;
	}

	function onKeydown(event: KeyboardEvent) {
		if (open && event.key === 'Escape') open = false;
	}

	// (Re-)query the headings on mount and after every navigation.
	$effect(() => {
		void page.url.pathname;
		tick().then(() => {
			headings = [...document.querySelectorAll(headingSelector)] as HTMLHeadingElement[];
			setActiveHeading();
		});
	});

	function setActiveHeading() {
		let idx = headings.length;
		while (idx--) {
			const { top } = headings[idx].getBoundingClientRect();
			// From last to first, the first heading the viewport scrolled past is the current
			// one; if none, the first.
			if (top < activeTopOffset || idx === 0) {
				activeHeading = headings[idx];
				if (keepActiveTocItemInView) tick().then(revealActive);
				return;
			}
		}
	}

	// Keep the current entry in view inside the list's own scroll box. scrollIntoView would
	// also scroll the page, which jumps away from what the reader is looking at.
	function revealActive() {
		const item = aside?.querySelector<HTMLElement>('.toc-link.active');
		let box = item?.parentElement ?? null;
		while (
			box &&
			box !== document.body &&
			!(box.scrollHeight > box.clientHeight && /auto|scroll/.test(getComputedStyle(box).overflowY))
		) {
			box = box.parentElement;
		}
		if (!item || !box || box === document.body) return;
		const r = item.getBoundingClientRect();
		const b = box.getBoundingClientRect();
		if (r.top < b.top || r.bottom > b.bottom) box.scrollTop += r.top - b.top - b.height / 2;
	}

	function offsetTop(element: HTMLElement | null): number {
		return element ? element.offsetTop + offsetTop(element.offsetParent as HTMLElement) : 0;
	}

	function go(event: MouseEvent, node: HTMLHeadingElement) {
		event.preventDefault();
		open = false;
		// Chrome does not run several smooth scrollIntoView() at once; window.scrollTo does.
		const margin = Number(getComputedStyle(node).scrollMarginTop.replace('px', '')) || 92;
		window.scrollTo({ top: offsetTop(node) - margin, behavior: 'smooth' });
		if (node.id) history.replaceState(history.state, '', `#${node.id}`);
		if (flashClickedHeadingsFor) {
			node.classList.add('toc-clicked');
			setTimeout(() => node.classList.remove('toc-clicked'), flashClickedHeadingsFor);
		}
	}
</script>

<svelte:window
	bind:innerWidth={windowWidth}
	onscroll={setActiveHeading}
	onclick={close}
	onkeydown={onKeydown}
/>

{#if !hide}
	<aside
		class="toc"
		class:desktop
		class:mobile={!desktop}
		bind:this={aside}
		aria-label={title || openButtonLabel}
	>
		{#if open || desktop}
			<div class="toc-container" transition:blur={{ duration: desktop ? 0 : 160 }}>
				{#if title}
					<div class="toc-title">{title}</div>
				{/if}
				<nav class="toc-content">
					{#each headings as heading, idx (heading)}
						<a
							href="#{heading.id}"
							class="toc-link level{levels[idx] - minLevel}"
							class:active={activeHeading === heading}
							aria-current={activeHeading === heading ? 'location' : undefined}
							onclick={(event) => go(event, heading)}
						>
							{heading.innerText}
						</a>
					{/each}
				</nav>
			</div>
		{/if}
		{#if !desktop}
			<button
				type="button"
				onclick={(event) => {
					event.stopPropagation();
					open = !open;
				}}
				aria-label={openButtonLabel}
				aria-expanded={open}
				class="toc-open-btn"
			>
				{#if open}<Icon name="close" size="s" />{/if}
				<span>{title || openButtonLabel}</span>
			</button>
		{/if}
	</aside>
{/if}

<style lang="scss">
	.toc {
		width: 100%;
		font-size: 0.875rem;
		line-height: 1.35;
	}

	.toc-title {
		margin: 0 0 0.625rem;
		font-size: 0.8125rem;
		font-weight: var(--cui-font-weight-bold);
		color: var(--cui-text-default);
	}

	/* One hairline carries the whole list; the current heading lights up its stretch of it. */
	.toc-content {
		display: flex;
		flex-direction: column;
		border-left: var(--cui-border-width-hairline) solid var(--cui-border-subtle);
	}

	.toc-link {
		display: block;
		margin-left: -1px;
		padding: 0.3125rem 0 0.3125rem 0.875rem;
		border-left: 2px solid transparent;
		color: var(--cui-text-muted);
		text-decoration: none;
		transition:
			color var(--cui-duration-fast) var(--cui-easing-standard),
			border-color var(--cui-duration-fast) var(--cui-easing-standard);

		&:hover {
			color: var(--cui-text-default);
		}

		&:focus-visible {
			outline: var(--cui-border-width-focus) solid var(--cui-focus-ring);
			outline-offset: -2px;
			border-radius: 2px;
		}
	}

	.level1,
	.level2,
	.level3 {
		padding-left: 1.625rem;
		font-size: 0.8125rem;
	}

	.active {
		color: var(--cui-text-default);
		border-left-color: var(--cui-accent-line);
		font-weight: var(--cui-font-weight-semibold);
	}

	/* Small screens: the button sits in the layout's bottom bar, the list opens above it. */
	.toc.mobile .toc-container {
		position: fixed;
		z-index: calc(var(--cui-z-index-header) + 1);
		left: 0.75rem;
		right: 0.75rem;
		bottom: calc(max(0.75rem, env(safe-area-inset-bottom)) + 4.25rem);
		max-height: 60vh;
		max-height: 60dvh;
		overflow-y: auto;
		overscroll-behavior: contain;
		padding: 1rem 1rem 0.75rem;
		background-color: var(--cui-surface-raised);
		border: var(--cui-border-width-hairline) solid var(--cui-border-subtle);
		border-radius: var(--cui-radius-xl);
		box-shadow: var(--cui-shadow-menu);
		font-size: 0.9375rem;

		@media (min-width: 1025px) {
			left: auto;
			width: 22rem;
		}
	}

	.toc.mobile .toc-link {
		padding-top: 0.5rem;
		padding-bottom: 0.5rem;
	}

	.toc-open-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		width: 100%;
		min-height: 2.75rem;
		padding: 0 1rem;
		border: 0;
		border-radius: var(--cui-radius-lg);
		background-color: var(--cui-surface-subtle);
		color: var(--cui-text-default);
		font-family: var(--cui-typography-action-font-family);
		font-size: 0.9375rem;
		font-weight: var(--cui-typography-action-font-weight);
		white-space: nowrap;
		cursor: pointer;

		span {
			overflow: hidden;
			text-overflow: ellipsis;
		}

		&:hover {
			background-color: var(--cui-action-hover);
		}

		&:focus-visible {
			outline: var(--cui-border-width-focus) solid var(--cui-focus-ring);
			outline-offset: 2px;
		}
	}
</style>
