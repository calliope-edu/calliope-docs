<script>
	// The content pages' <Button>, drawn by calliope-ui's Button. The props stay as they were so
	// existing pages keep working.
	import { Button } from '@calliope-edu/ui';
	import { createEventDispatcher } from 'svelte';
	import { browser } from '$app/environment';

	export let text = '';
	export let link = undefined;
	/** default = filled (primary), border = outlined (secondary). */
	export let type = 'default';
	/**
	 * Kept for existing pages, no longer drawn: calliope-ui buttons are ink, colour marks status
	 * and products only (DESIGN.md of calliope-ui).
	 */
	// eslint-disable-next-line no-unused-vars
	export let color = 'grau';
	/** Name for the downloaded file; a link to a file downloads by itself. */
	export let download = false;
	/** Kept for existing pages; calliope-ui buttons have one corner radius. */
	// eslint-disable-next-line no-unused-vars
	export let rounded = 'full';

	const dispatch = createEventDispatcher();

	$: linkParts = link?.split('/').length ?? 0;
	$: fileName = link?.split('/').pop() ?? '';
	$: isInternal = !/^(https?:)?\/\//.test(link ?? '') || (browser && sameHost(link));
	$: isDownload = fileName.indexOf('.') > -1 && !(!isInternal && linkParts <= 3);
	$: downloadName = download ? download : isDownload ? fileName : undefined;
	$: variant = type === 'border' ? 'secondary' : 'primary';
	$: iconEnd = isDownload ? 'download' : !isInternal ? 'external-link' : undefined;

	function sameHost(href) {
		try {
			return new URL(href, window.location.href).host === window.location.host;
		} catch {
			return false;
		}
	}
</script>

<span class="docs-button">
	{#if link !== undefined}
		<Button
			{variant}
			{iconEnd}
			href={link}
			download={downloadName}
			target={isInternal ? undefined : '_blank'}
			rel={isDownload || !isInternal ? 'external noopener' : undefined}
			onclick={(e) => dispatch('click', e)}
		>
			<slot>{text}</slot>
		</Button>
	{:else}
		<Button {variant} onclick={(e) => dispatch('click', e)}>
			<slot>{text}</slot>
		</Button>
	{/if}
</span>

<style>
	.docs-button {
		display: inline-flex;
		margin-right: var(--cui-space-1);
		margin-bottom: var(--cui-space-2);
		vertical-align: middle;
	}
</style>
