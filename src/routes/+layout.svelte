<script>
	// import { ParaglideJS } from '@inlang/paraglide-sveltekit'
	import { page } from '$app/state';
	import { beforeNavigate } from '$app/navigation';
	import { locales, localizeHref, getLocale, extractLocaleFromUrl } from '$lib/paraglide/runtime';

	import PageHeader from '$lib/components/layout/PageHeader.svelte';
	import PageFooter from '$lib/components/layout/PageFooter.svelte';

	let { children } = $props();

	// The language comes from the address, and menus and texts are rendered once per language.
	// A link into the other language therefore loads the page anew instead of navigating
	// client-side, which would keep the old language's menus and messages.
	beforeNavigate(({ to, type, cancel }) => {
		if (type !== 'link' && type !== 'goto') return;
		if (!to?.url || to.url.origin !== location.origin) return;
		if (extractLocaleFromUrl(to.url) === getLocale()) return;
		cancel();
		location.href = to.url.href;
	});

	// calliope-ui: tokens (--cui-*) and base styles (page colours, font, focus ring).
	import '@calliope-edu/ui/styles.css';
	// Roboto for text, Roboto Condensed for headings and button labels of calliope-ui components.
	import '@fontsource-variable/roboto';
	import '@fontsource-variable/roboto-condensed';
	import '../scss/app.scss';
</script>

<svelte:head>
	<meta name="docsearch:language_tag" content={getLocale()} />
</svelte:head>

<div class="page">
	<PageHeader />

	<div class="page-content" id="content">
		{#key getLocale()}
			{@render children()}
		{/key}
	</div>

	<div>
		<PageFooter />
	</div>
</div>

<!-- Links to every language of this page, so the prerenderer finds and builds them all. -->
<div style="display:none">
	{#each locales as locale (locale)}
		<a href={localizeHref(page.url.pathname, { locale })}>{locale}</a>
	{/each}
</div>

<style lang="scss">
	.page {
		min-height: calc(100vh + 1px);
		display: flex;
		flex-direction: column;
		justify-content: space-between;

		.page-content {
			flex-grow: 1;
		}
	}
</style>
