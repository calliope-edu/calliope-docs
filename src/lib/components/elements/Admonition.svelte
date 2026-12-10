<script>
	import * as m from '$lib/paraglide/messages.js';
	import NoteIcon from '~icons/ri/sticky-note-line';
	import InfoIcon from '~icons/ri/information-line';
	import TipIcon from '~icons/ri/lightbulb-line';
	import WarningIcon from '~icons/ri/error-warning-line';
	import DangerIcon from '~icons/ri/alarm-warning-line';
	import ExperimentalIcon from '~icons/ri/flask-line';

	/**
	 * @typedef {Object} Props
	 * @property {string} [type] note, info, tip, warning (or caution), danger, experimental
	 * @property {boolean} [center]
	 * @property {string | null} [title] Replaces the label of the type.
	 * @property {import('svelte').Snippet} [children]
	 */

	/** @type {Props} */
	let { type = 'note', center = false, title = null, children } = $props();

	const kinds = ['note', 'info', 'tip', 'warning', 'danger', 'experimental'];
	// `caution` is the same box as `warning`.
	const aliases = { caution: 'warning' };
	const kind = $derived(aliases[type] ?? (kinds.includes(type) ? type : 'note'));

	const icons = {
		note: NoteIcon,
		info: InfoIcon,
		tip: TipIcon,
		warning: WarningIcon,
		danger: DangerIcon,
		experimental: ExperimentalIcon
	};
	const labels = {
		note: m.admonition_note,
		info: m.admonition_info,
		tip: m.admonition_tip,
		warning: m.admonition_warning,
		danger: m.admonition_danger,
		experimental: m.admonition_experimental
	};
	const heading = $derived(title ?? labels[kind]());
	const KindIcon = $derived(icons[kind]);
</script>

<div
	class="admonition {kind}"
	role="note"
	aria-label={heading}
	style={center ? 'text-align: center;' : undefined}
>
	<div class="head">
		<span class="icon" aria-hidden="true"><KindIcon /></span>
		<span class="text">{heading}</span>
	</div>

	<div class="admonition-content">
		{@render children?.()}
	</div>
</div>

<style lang="scss">
	/* A quiet box: a tinted surface and a hairline in the same hue. The hue says what kind of
	   note it is; the title says what it is about. */
	.admonition {
		--tone: var(--cui-text-muted);

		margin: 1.75rem 0;
		padding: 0.875rem 1.125rem 0.25rem;
		max-width: 70ch;
		border: var(--cui-border-width-hairline) solid
			color-mix(in srgb, var(--tone) 35%, var(--cui-surface-default));
		border-radius: var(--cui-radius-lg);
		background-color: color-mix(in srgb, var(--tone) 8%, var(--cui-surface-default));
		color: var(--cui-text-default);
		font-size: 1rem;

		.head {
			display: flex;
			align-items: flex-start;
			gap: 0.5rem;
			margin-bottom: 0.375rem;
			font-weight: var(--cui-font-weight-bold);
			line-height: 1.4;

			.icon {
				display: flex;
				flex: none;
				margin-top: 0.1rem;
				font-size: 1.125rem;
				color: color-mix(in srgb, var(--tone) 70%, var(--cui-text-default));
			}
		}

		.admonition-content {
			padding-left: 1.625rem;

			:global(p) {
				margin: 0 0 0.75rem;
			}

			:global(ul),
			:global(ol) {
				margin-bottom: 0.75rem;
			}
		}

		&.info {
			--tone: var(--cui-status-info-fill);
		}

		&.tip {
			--tone: var(--cui-status-success-fill);
		}

		&.warning {
			--tone: var(--cui-status-warning-fill);
		}

		&.danger {
			--tone: var(--cui-status-error-fill);
		}

		&.experimental {
			--tone: var(--cui-palette-violet);
		}
	}
</style>
