<script module>
	// Shared by every search field of the page (header and mobile menu).
	/** @type {Promise<void> | null} */
	let scriptLoading = null;
	// Whether the collection has embeddings. Only the nightly crawl computes them, so after a
	// push the first search asks in vain and every later one searches by words only.
	let semantic = true;

	/** docsearch is loaded when a search field is about to be used, not with every page. */
	function loadDocsearch() {
		scriptLoading ??= new Promise((resolve, reject) => {
			const script = document.createElement('script');
			script.src = '/scripts/docsearch/docsearch.min.js';
			script.onload = () => resolve();
			script.onerror = () => {
				scriptLoading = null;
				reject(new Error('Failed to load docsearch'));
			};
			document.head.appendChild(script);
		});
		return scriptLoading;
	}
</script>

<script>
	/* global docsearch -- typesense-docsearch.js 1.x from static/scripts/docsearch */
	import { onMount } from 'svelte';
	import { Icon } from '@calliope-edu/ui';
	import * as m from '$lib/paraglide/messages.js';
	import { getLocale } from '$lib/paraglide/runtime';

	let { inline = false } = $props();

	let inputValue = $state('');
	/** @type {HTMLInputElement | undefined} */
	let input = $state();
	let started = false;

	const COLLECTION = 'calliope-docs';
	const LEXICAL_FIELDS =
		'hierarchy.lvl0,hierarchy.lvl1,hierarchy.lvl2,hierarchy.lvl3,hierarchy.lvl4,hierarchy.lvl5,hierarchy.lvl6,content';

	/*
	 * Hybrid search: the words of the query plus its meaning, so "Strom messen" also finds the
	 * page about the power supply. Typesense embeds the query with the model of the `embedding`
	 * field (docsearch.config.json) and fuses both rankings; alpha is the weight of the semantic
	 * one, so pages that contain the words come first. distance_threshold leaves out passages
	 * that are only vaguely related, which would otherwise fill the list when no word matches.
	 * It depends on the model: with multilingual-e5-small, fitting passages lie below 0.14
	 * (cosine distance), unrelated ones from about 0.14 up.
	 */
	const SEMANTIC_PARAMS = {
		query_by: `${LEXICAL_FIELDS},embedding`,
		vector_query: 'embedding:([], alpha: 0.3, distance_threshold: 0.14)'
	};

	/**
	 * Adds the semantic part to every search of docsearch, and drops it for good once the
	 * collection turns out to have no embeddings (between a push and the next nightly crawl).
	 */
	function searchSemantically(search) {
		const documents = search.client.collections(COLLECTION).documents();
		const searchByWords = documents.search.bind(documents);
		documents.search = (params, ...rest) => {
			if (!semantic) return searchByWords(params, ...rest);
			return searchByWords({ ...params, ...SEMANTIC_PARAMS }, ...rest).catch((error) => {
				// 404 "Could not find a field named `embedding`": a rejected query rules the
				// semantic part out; any other failure still gets a search by words.
				if (error?.httpStatus >= 400 && error?.httpStatus < 500) semantic = false;
				return searchByWords(params, ...rest);
			});
		};
	}

	async function start() {
		if (started || !input) return;
		started = true;
		try {
			await loadDocsearch();
			searchSemantically(
				docsearch({
					inputSelector: `#${input.id}`,
					typesenseCollectionName: COLLECTION,
					typesenseServerConfig: {
						nodes: [{ host: 'search.docs.calliope.cc', port: '443', protocol: 'https' }],
						apiKey: 'tNEoljSnhaBUD3To5spLNEuPWNKLiVxQ'
					},
					typesenseSearchParams: {
						query_by: LEXICAL_FIELDS,
						// Only hits in the language of the page (the crawler reads it from the
						// docsearch:language_tag meta tag of +layout.svelte).
						filter_by: `language_tag:=${getLocale()}`,
						group_by: 'url',
						group_limit: 1,
						include_fields: 'hierarchy.*,content,url,type,anchor',
						page_size: 7,
						prefix: true
					}
				})
			);
			// Typed before docsearch was ready: search for it now.
			if (document.activeElement === input && input.value) {
				input.dispatchEvent(new Event('input', { bubbles: true }));
			}
		} catch (error) {
			started = false;
			console.error('Error initializing search:', error);
		}
	}

	// Load once the page is idle, or earlier when the field is about to be used.
	onMount(() => {
		const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 2000));
		idle(() => start());
	});
</script>

<div class="search-input" class:inline>
	<input
		bind:this={input}
		type="search"
		placeholder={m.search_placeholder()}
		aria-label={m.search_label()}
		bind:value={inputValue}
		id={inline ? 'typesenseInline' : 'typesense'}
		onfocus={start}
		onpointerenter={start}
	/>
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
		position: static !important; /* in the mobile menu the list flows below the field */
		width: 100%;
		margin-top: var(--cui-space-2);
		border: var(--cui-border-width-hairline) solid var(--cui-border-subtle);
		box-shadow: none;
	}

	.inline :global(.algolia-autocomplete .ds-dropdown-menu .ds-suggestions) {
		width: 100%;
		max-height: 600px;
		overflow-y: auto;
	}

	/* The search icon sits inside the input on the right. */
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

	:global(.algolia-autocomplete .typesense-docsearch-suggestion--title) {
		font-weight: bold;
	}

	:global(.algolia-autocomplete .typesense-docsearch-suggestion--text) {
		color: var(--cui-text-muted);
	}

	:global(.algolia-autocomplete .typesense-docsearch-suggestion--highlight) {
		color: var(--color-calliope);
	}
</style>
