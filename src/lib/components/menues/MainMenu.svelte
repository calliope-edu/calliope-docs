<script>
	import { IconButton } from '@calliope-edu/ui';
	import { disableBodyScroll, enableBodyScroll } from 'body-scroll-lock';
	import * as m from '$lib/paraglide/messages.js';
	import SearchBar from '$lib/components/SearchBar.svelte';
	import BoardVersionSelector from '$lib/components/BoardVersionSelector.svelte';

	let menuOpen = $state(false);
	let mobileMenuElement = $state();

	function openMenu() {
		menuOpen = true;
		disableBodyScroll(mobileMenuElement, { reserveScrollBarGap: true });
	}

	function closeMenu() {
		menuOpen = false;
		enableBodyScroll(mobileMenuElement);
	}
</script>

<svelte:window
	onkeydown={(e) => {
		if (menuOpen && e.key === 'Escape') closeMenu();
	}}
/>

<!-- Desktop: search and board version in the header bar -->
<div class="desktop-menu">
	<SearchBar />
	<BoardVersionSelector dropdown />
</div>

<!-- Mobile: the same in a panel from the right -->
<div class="menu-toggle">
	<IconButton icon="menu" label={m.menu_open()} aria-expanded={menuOpen} onclick={openMenu} />
</div>

{#if menuOpen}
	<div class="mobile-menu-backdrop" aria-hidden="true" onclick={closeMenu}></div>
{/if}
<nav
	class="mobile-menu"
	class:open={menuOpen}
	inert={!menuOpen}
	data-theme="light"
	bind:this={mobileMenuElement}
>
	<div class="mobile-menu-header">
		<IconButton icon="close" label={m.menu_close()} onclick={closeMenu} />
	</div>

	<div class="mobile-menu-content">
		<div class="mobile-board-selector">
			<BoardVersionSelector dropdown />
		</div>

		<div class="mobile-search">
			<SearchBar inline />
		</div>
	</div>
</nav>

<style lang="scss">
	.desktop-menu {
		display: none;
		align-items: center;
		gap: var(--cui-space-3);

		@media (min-width: 992px) {
			display: flex;
		}
	}

	.menu-toggle {
		display: flex;

		@media (min-width: 992px) {
			display: none;
		}
	}

	/* data-theme="light": the panel uses the page theme, not the header's dark band. */
	.mobile-menu {
		position: fixed;
		top: 0;
		right: -100%;
		z-index: 1000;
		box-sizing: border-box;
		width: 85%;
		max-width: 750px;
		height: 100vh;
		overflow-y: auto;
		background-color: var(--cui-surface-default);
		color: var(--cui-text-default);
		box-shadow: var(--cui-shadow-dialog);
		transition: right var(--cui-duration-base) var(--cui-easing-standard);

		&.open {
			right: 0;
		}

		@media (min-width: 992px) {
			display: none;
		}
	}

	.mobile-menu-backdrop {
		position: fixed;
		inset: 0;
		z-index: 999;
		background-color: rgba(0, 0, 0, 0.5);
	}

	.mobile-menu-header {
		display: flex;
		justify-content: flex-end;
		align-items: center;
		min-height: var(--cui-size-header);
		padding: 0 var(--cui-space-4);
		border-bottom: var(--cui-border-width-hairline) solid var(--cui-border-subtle);
	}

	.mobile-menu-content {
		display: flex;
		flex-direction: column;
	}

	.mobile-board-selector,
	.mobile-search {
		padding: var(--cui-space-5) var(--cui-space-6);
		border-bottom: var(--cui-border-width-hairline) solid var(--cui-border-subtle);
	}
</style>
