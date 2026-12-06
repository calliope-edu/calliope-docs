<script>
	import { Button, Menu, MenuRadioGroup, MenuRadioItem } from '@calliope-edu/ui';
	import * as m from '$lib/paraglide/messages.js';
	import { selectedBoardVersion } from '$lib/scripts/store.js';

	export let dropdown = false;
	const versionen = [1, 2, 3];
</script>

<div class="board-version-selector">
	{#if dropdown}
		<Menu align="end">
			{#snippet trigger({ props })}
				<Button {...props} variant="ghost" size="s" iconEnd="chevron-down">
					Calliope mini {$selectedBoardVersion}
				</Button>
			{/snippet}
			<MenuRadioGroup
				label={m.board_version()}
				value={String($selectedBoardVersion)}
				onValueChange={(value) => ($selectedBoardVersion = Number(value))}
			>
				{#each versionen as num (num)}
					<MenuRadioItem value={String(num)}>Calliope mini {num}</MenuRadioItem>
				{/each}
			</MenuRadioGroup>
		</Menu>
	{:else}
		<div class="bv-buttons" role="group" aria-label="Select Calliope board version">
			{#each versionen as num}
				<button
					on:click={() => ($selectedBoardVersion = num)}
					class="bv-btn"
					class:active={$selectedBoardVersion == num}
					aria-pressed={$selectedBoardVersion == num}
				>
					V{num}
				</button>
			{/each}
		</div>
	{/if}
</div>

<style lang="scss">
	.board-version-selector {
		display: inline-flex;
		align-items: center;

		.bv-buttons {
			display: inline-flex;
			gap: 0.4rem;

			.bv-btn {
				padding: 0.3rem 0.6rem;
				border-radius: 6px;
				background: transparent;
				border: 1px solid rgba(0, 0, 0, 0.08);
				cursor: pointer;
				color: var(--color-grau, #222);
				font-size: 0.9rem;

				&.active {
					background: var(--primary, #0066cc);
					color: white;
					border-color: var(--primary, #0066cc);
				}
			}
		}
	}
</style>
