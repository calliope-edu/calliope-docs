<!-- The wrapper scrolls sideways on narrow screens; the table keeps its columns instead of
     collapsing cells into an unlabelled stack. -->
<div class="table-scroll">
	<table class="custom-table">
		<slot />
	</table>
</div>

<style lang="scss">
	.table-scroll {
		margin: 1.5rem 0 1.75rem;
		overflow-x: auto;
		border: var(--cui-border-width-hairline) solid var(--cui-border-subtle);
		border-radius: var(--cui-radius-lg);
		scrollbar-width: thin;
	}

	table.custom-table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.9375rem;
		line-height: 1.5;
		font-variant-numeric: tabular-nums;

		:global(th),
		:global(td) {
			padding: 0.625rem 0.875rem;
			text-align: left;
			vertical-align: top;
			border-bottom: var(--cui-border-width-hairline) solid var(--cui-border-subtle);
		}

		:global(thead th) {
			background-color: var(--cui-surface-subtle);
			color: var(--cui-text-default);
			font-weight: var(--cui-font-weight-semibold);
			font-size: 0.875rem;
			white-space: nowrap;
		}

		:global(tbody tr:last-child td) {
			border-bottom: 0;
		}

		:global(tbody tr:hover) {
			background-color: var(--cui-action-hover);
		}

		/* A code span in a cell stays on one line; the cell wraps between spans instead. */
		:global(td code.inline) {
			white-space: nowrap;
		}

		@media (max-width: 640px) {
			:global(td),
			:global(th) {
				min-width: 9rem;
			}
		}
	}
</style>
