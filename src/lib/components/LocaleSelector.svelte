<script>
	import { getLocale, setLocale } from '$lib/paraglide/runtime';
	import Dropdown from '$lib/components/elements/Dropdown.svelte';
	import DropdownItem from '$lib/components/elements/DropdownItem.svelte';

	const sprachen = [
		{ code: 'de', name: 'Deutsch' },
		{ code: 'en', name: 'English' }
	];
	const current = getLocale();
</script>

<div class="locale-selector">
	<Dropdown placement="bottom-end" minWidth="120px">
		{#snippet trigger()}
			<button class="ls-trigger" aria-haspopup="menu" aria-label="Sprache / Language">
				<span class="ls-label">{current.toUpperCase()}</span>
				<span class="ls-caret">▾</span>
			</button>
		{/snippet}

		<div class="ls-menu">
			{#each sprachen as { code, name }}
				<DropdownItem
					onselected={() => code !== current && setLocale(code)}
					selected={current === code}
					title={`${code.toUpperCase()} · ${name}`}
					lang={code}
				/>
			{/each}
		</div>
	</Dropdown>
</div>

<style lang="scss">
	.locale-selector {
		display: inline-flex;
		align-items: center;

		.ls-trigger {
			display: inline-flex;
			align-items: center;
			gap: 0.4rem;
			padding: 0.375rem 0.6rem;
			border-radius: 8px;
			background: transparent;
			border: 1px solid rgba(0,0,0,0.08);
			color: var(--color-grau, #222);
			cursor: pointer;
			font-weight: 500;
			font-size: 0.95rem;

			&:hover {
				background: rgba(0,0,0,0.03);
			}

			.ls-caret {
				font-size: 0.8rem;
				opacity: 0.9;
			}
		}

		.ls-menu {
			min-width: 120px;
			display: flex;
			flex-direction: column;
			padding: 0.25rem 0;
		}
	}
</style>
