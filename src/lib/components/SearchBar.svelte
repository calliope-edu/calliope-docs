<script>
	/* global docsearch -- loaded from the CDN in app.html */
	import { onMount } from 'svelte';
	import { Icon } from '@calliope-edu/ui';
	import * as m from '$lib/paraglide/messages.js';

	let inputValue = '';
	export let inline = false;

	onMount(() => {
		docsearch({
			inputSelector: inline ? '#typesenseInline' : '#typesense',
			typesenseCollectionName: 'calliope-docs',
			typesenseServerConfig: {
				nodes: [
					{
						host: 'search.docs.calliope.cc',
						port: '443',
						protocol: 'https'
					}
				],
				apiKey: 'tNEoljSnhaBUD3To5spLNEuPWNKLiVxQ'
			},
			typesenseSearchParameters: {
				query_by:
					'hierarchy.lvl0,hierarchy.lvl1,hierarchy.lvl2,hierarchy.lvl3,hierarchy.lvl4,hierarchy.lvl5,hierarchy.lvl6,content,embedding',
				vector_query: 'embedding:([], k: 5, distance_threshold: 1.0, alpha: 0.2)' // Optional vector search fine-tuning
			}
		});
	});
</script>

<div class="search-input" class:inline>
	{#if inline}
		<input
			type="search"
			placeholder={m.search_placeholder()}
			aria-label={m.search_placeholder()}
			bind:value={inputValue}
			id="typesenseInline"
		/>
	{:else}
		<input
			type="search"
			placeholder={m.search_placeholder()}
			aria-label={m.search_placeholder()}
			bind:value={inputValue}
			id="typesense"
		/>
	{/if}
	{#if inputValue.length == 0}
		<span class="search-icon" aria-hidden="true"><Icon name="search" size="s" /></span>
	{/if}
</div>

<style lang="scss">
	/* Looks like calliope-ui's TextField; inside the header it takes the dark band's tokens. */
	.search-input input {
		box-sizing: border-box;
		width: 18rem;
		height: var(--cui-size-control-s);
		padding: 0 var(--cui-space-8) 0 var(--cui-space-3); /* room for the icon */
		border: var(--cui-border-width-hairline) solid var(--cui-border-control);
		border-radius: var(--cui-radius-md);
		background-color: var(--cui-surface-default);
		color: var(--cui-text-default);
		font-family: var(--cui-typography-body-font-family);
		font-size: var(--cui-typography-body-font-size);
	}

	.search-input input::placeholder {
		color: var(--cui-text-muted);
		opacity: 1;
	}

	.search-input input:focus-visible {
		outline: var(--cui-border-width-focus) solid var(--cui-focus-ring);
		outline-offset: 1px;
	}

	.inline,
	.inline input {
		width: 100%;
	}

	.inline :global(.algolia-autocomplete) {
		width: 100% !important;
	}

	.inline :global(.algolia-autocomplete .ds-dropdown-menu) {
		position: static !important; /* Remove the floating behavior */
		width: 100%; /* Make it the same width as the input */
		margin-top: 10px; /* Add some space between the input and the dropdown */
		border: 1px solid #ccc; /* Optional: Add a border around the dropdown */
		box-shadow: none; /* Remove shadow if there's any */
	}

	.inline :global(.algolia-autocomplete .ds-dropdown-menu .ds-suggestions) {
		width: 100%;
		max-height: 600px; /* Set a max-height for the dropdown */
		overflow-y: auto; /* Allow scrolling if content exceeds max-height */
	}

	/* (intentionally left no-op) */

	/* Make the search icon sit inside the input on the right */
	.search-input {
		position: relative;
		display: inline-block;
	}

	.search-input .search-icon {
		display: flex;
		position: absolute;
		right: 10px;
		top: 50%;
		transform: translateY(-50%);
		pointer-events: none;
		opacity: 0.75;
	}

	/* category/subcategory styling intentionally omitted - default styles used */

	:global(.algolia-autocomplete .typesense-docsearch-suggestion--title) {
		font-weight: bold;
	}

	:global(.algolia-autocomplete .typesense-docsearch-suggestion--text) {
		color: gray;
	}

	:global(.algolia-autocomplete .typesense-docsearch-suggestion--highlight) {
		color: var(--color-calliope);
	}
</style>
