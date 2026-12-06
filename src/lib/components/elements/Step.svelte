<script>
	import { getStepsContext } from './Steps.svelte';

	/**
	 * @typedef {Object} Props
	 * @property {string | null} [title]
	 * @property {string | null} [description]
	 * @property {'horizontal' | 'vertical'} [orientation] horizontal: title and description
	 *   beside the content (from 640px); vertical: the content below them.
	 * @property {import('svelte').Snippet} [children]
	 */

	/** @type {Props} */
	let { title = null, description = null, orientation = 'horizontal', children } = $props();

	getStepsContext()?.register();
</script>

<li class="step" class:horizontal={orientation === 'horizontal'}>
	{#if title || description}
		<div class="step-box">
			{#if title}<h3 class="step-title toc-exclude">{title}</h3>{/if}
			{#if description}<p class="description">{description}</p>{/if}
		</div>
	{/if}

	{#if children}
		<div class="step-content">
			{@render children()}
		</div>
	{/if}
</li>

<style lang="scss">
	/* Numbered steps: the number sits on the first line of the step's text, a thin rule links
	   it to the next one. The rule stops at the last step. */
	.step {
		position: relative;
		padding: 0 0 1.25rem 2.75rem;
		counter-increment: step;

		&.horizontal {
			@media (min-width: 640px) {
				display: grid;
				grid-template-columns: repeat(5, 1fr);
				gap: 2.5rem;

				.step-box {
					grid-column: span 2 / span 2;
					margin-bottom: 0;
				}

				.step-content {
					grid-column: span 3 / span 3;
				}
			}
		}

		&::before {
			content: counter(step);
			position: absolute;
			left: 0;
			top: 0.05rem;
			display: flex;
			align-items: center;
			justify-content: center;
			width: 1.75rem;
			height: 1.75rem;
			font-size: 0.8125rem;
			font-weight: var(--cui-font-weight-bold);
			font-variant-numeric: tabular-nums;
			color: var(--cui-accent-highlight-on);
			border-radius: var(--cui-radius-full);
			background-color: var(--cui-accent-highlight);
		}

		&::after {
			content: '';
			position: absolute;
			top: 2.25rem;
			bottom: 0.5rem;
			left: calc(0.875rem - 0.5px);
			width: 1px;
			background-color: var(--cui-border-subtle);
		}

		&:last-child {
			padding-bottom: 0.25rem;

			&::after {
				display: none;
			}
		}
	}

	.step-box {
		margin-bottom: 0.5rem;
	}

	/* :global() so the prose heading rules of the page (margins, rule above h3) stay out. */
	.step-box :global(h3.step-title) {
		margin: 0;
		padding: 0;
		border: 0;
		font-size: 1rem;
		font-weight: var(--cui-font-weight-semibold);
		line-height: 1.5rem;
		color: var(--cui-text-default);
	}

	.step-box :global(p.description) {
		margin: 0.125rem 0 0;
		font-size: 0.875rem;
		line-height: 1.4;
		color: var(--cui-text-muted);
	}

	.step-content {
		min-width: 0;

		> :global(*:first-child) {
			margin-top: 0;
		}

		> :global(*:last-child) {
			margin-bottom: 0;
		}
	}
</style>
