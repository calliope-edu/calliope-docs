<script module>
	const CONTEXT_KEY = Symbol();
	export function getStepsContext() {
		return getContext(CONTEXT_KEY);
	}
</script>

<script>
	import { getContext, onDestroy, setContext } from 'svelte';
	import { get, writable } from 'svelte/store';

	let { children } = $props();

	const steps = writable(0);
	setContext(CONTEXT_KEY, {
		steps,
		register() {
			steps.update((s) => s + 1);
			onDestroy(() => {
				steps.update((s) => s - 1);
			});
			return get(steps);
		}
	});
</script>

<ol class="steps">
	{@render children?.()}
</ol>

<style lang="scss">
	.steps {
		position: relative;
		margin: 1.5rem 0 1.75rem;
		padding: 0;
		max-width: 70ch;
		list-style-type: none;
		counter-reset: step;
	}
</style>
