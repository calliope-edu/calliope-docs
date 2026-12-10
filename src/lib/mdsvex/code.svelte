<script>
	import { onMount } from 'svelte';
	import hljs from 'highlight.js';
	import 'highlight.js/styles/github.css';
	import { IconButton } from '@calliope-edu/ui';
	import * as m from '$lib/paraglide/messages.js';

	const props = $props();
	// `class` is set explicitly below; spreading it would overwrite ours.
	const { class: languageClass = '', children, ...rest } = props;
	let codeElement = $state();
	let copied = $state(false);
	let timeout;

	const languageMatch = languageClass.match(/language-(\w+)/);
	const languageId = languageMatch ? languageMatch[1] : '';
	const language = languageId.toUpperCase();
	// Inline code carries no language. A fenced block without one also lands here; it keeps the
	// outer <pre> from markdown, and the styles below turn it back into a block.
	const isInline = !language;
	// `text` and `plaintext` say nothing a reader needs; no label for them.
	const showLabel = language && !['TEXT', 'PLAINTEXT', 'TXT'].includes(language);

	function copyToClipboard() {
		if (!codeElement) return;
		navigator.clipboard
			.writeText(codeElement.textContent || '')
			.then(() => {
				copied = true;
				clearTimeout(timeout);
				timeout = setTimeout(() => (copied = false), 2000);
			})
			.catch((err) => console.error('Failed to copy code:', err));
	}

	onMount(() => {
		try {
			if (languageId && codeElement) hljs.highlightElement(codeElement);
		} catch (error) {
			console.error('Error highlighting code:', error);
		}
	});
</script>

<!-- Inline: a bare <code>, so it can sit inside a <p> without breaking the paragraph. -->
{#if isInline}<code class="inline" {...rest}>{@render children?.()}</code>{:else}<div
		class="code-container"
	>
		{#if showLabel}<div class="language-label">{language}</div>{/if}
		<pre><code class="hljs language-{languageId}" {...rest} bind:this={codeElement}
				>{@render children?.()}</code
			></pre>
		<span class="copy-button">
			<IconButton
				icon={copied ? 'check' : 'copy'}
				label={copied ? m.code_copied() : m.code_copy()}
				variant="secondary"
				size="s"
				onclick={copyToClipboard}
			/>
		</span>
	</div>{/if}

<style lang="scss">
	.code-container {
		position: relative;
		margin: 1.5rem 0;
		border: var(--cui-border-width-hairline) solid var(--cui-border-subtle);
		border-radius: var(--cui-radius-lg);
		background-color: var(--cui-surface-subtle);
		overflow: hidden;
	}

	.language-label {
		padding: 0.375rem 1rem;
		border-bottom: var(--cui-border-width-hairline) solid var(--cui-border-subtle);
		color: var(--cui-text-muted);
		font-family: var(--cui-font-family-mono);
		font-size: 0.75rem;
		font-weight: var(--cui-font-weight-semibold);
		letter-spacing: 0.04em;
	}

	pre {
		margin: 0;
		padding: 0;
		background-color: transparent;
	}

	code {
		display: block;
		box-sizing: border-box;
		width: 100%;
		padding: 1rem 3.5rem 1rem 1rem;
		overflow-x: auto;
		font-family: var(--cui-font-family-mono);
		font-size: 0.875rem;
		line-height: 1.6;
		tab-size: 2;
		color: var(--cui-text-default);
		white-space: pre;

		/* github.css paints its own background and padding; the frame above owns both. */
		&.hljs {
			background: transparent;
			padding: 1rem 3.5rem 1rem 1rem;
		}

		&.inline {
			display: inline;
			width: auto;
			padding: 0.1em 0.35em;
			border: var(--cui-border-width-hairline) solid var(--cui-border-subtle);
			border-radius: var(--cui-radius-sm);
			background-color: var(--cui-surface-subtle);
			font-size: 0.875em;
			line-height: inherit;
			white-space: normal;
			overflow: visible;
			overflow-wrap: anywhere;
			-webkit-box-decoration-break: clone;
			box-decoration-break: clone;
		}
	}

	/* A fenced block without a language: markdown's own <pre> around the bare <code>. */
	:global(pre) > code.inline {
		display: block;
		margin: 1.5rem 0;
		padding: 1rem;
		border-radius: var(--cui-radius-lg);
		font-size: 0.875rem;
		line-height: 1.6;
		white-space: pre;
		overflow-x: auto;
		overflow-wrap: normal;
	}

	.copy-button {
		position: absolute;
		top: 0.375rem;
		right: 0.375rem;
	}

	.language-label ~ .copy-button {
		top: 0.125rem;
	}
</style>
