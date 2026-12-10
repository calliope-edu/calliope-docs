<script>
	import { page } from '$app/state';
	import { locales, baseLocale } from '$lib/paraglide/runtime';

	/**
	 * @typedef {Object} Props
	 * @property {string} [title]
	 * @property {string} [seotitle] For search results and the browser tab, when it should say
	 *   more than the page heading.
	 * @property {string} [description]
	 * @property {string} [tags]
	 * @property {string[]} [pageLocales] The languages the page is written in (pageLoader.js).
	 *   Without them every language counts as written.
	 * @property {string} [contentLocale] The language of the text shown.
	 */

	/** @type {Props} */
	let {
		title = '',
		seotitle = undefined,
		description = '',
		tags = '',
		pageLocales = locales,
		contentLocale = undefined
	} = $props();

	const siteTitle = 'Calliope Dokumentation';
	const siteUrl = 'https://docs.calliope.cc';
	const ogImage = `${siteUrl}/android-chrome-512x512.png`;

	// The brand is added unless the title names Calliope already.
	const baseTitle = $derived(seotitle || title);
	const formattedTitle = $derived(
		!baseTitle
			? siteTitle
			: /\bCalliope\b/i.test(baseTitle)
				? baseTitle
				: `${baseTitle} | ${siteTitle}`
	);

	// German pages have no prefix ("/tech/"; "/de/…" redirects there), English ones live under
	// "/en/". Everything below is built from one locale-free base path, so canonical and
	// hreflang never disagree.
	const localePrefix = new RegExp(`^/(${locales.join('|')})(?=/|$)`);
	const localeRoot = (/** @type {string} */ locale) => (locale === baseLocale ? '' : `/${locale}`);

	const pathLocale = $derived(page.url.pathname.match(localePrefix)?.[1] ?? null);
	const basePath = $derived(
		(pathLocale ? page.url.pathname.replace(localePrefix, '') : page.url.pathname) || '/'
	);
	const urlFor = (/** @type {string} */ locale) => `${siteUrl}${localeRoot(locale)}${basePath}`;
	const shownLocale = $derived(contentLocale ?? pathLocale ?? baseLocale);
	// A German-only page under /en/ shows the German text: its canonical address is the German
	// one, so search engines index the page once, in the language it is written in.
	const canonical = $derived(urlFor(shownLocale));
	const alternates = $derived(locales.filter((locale) => pageLocales?.includes(locale)));
	const xDefault = $derived(alternates.includes(baseLocale) ? baseLocale : shownLocale);
	const ogTitle = $derived(title || siteTitle);
</script>

<svelte:head>
	<title>{formattedTitle}</title>
	{#if description}
		<meta name="description" content={description} />
	{/if}
	{#if tags}
		<meta name="keywords" content={tags} />
	{/if}

	<link rel="canonical" href={canonical} />
	{#if alternates.length > 1}
		{#each alternates as locale (locale)}
			<link rel="alternate" hreflang={locale} href={urlFor(locale)} />
		{/each}
		<link rel="alternate" hreflang="x-default" href={urlFor(xDefault)} />
	{/if}

	<meta property="og:site_name" content={siteTitle} />
	<meta property="og:title" content={ogTitle} />
	{#if description}
		<meta property="og:description" content={description} />
	{/if}
	<meta property="og:type" content="website" />
	<meta property="og:url" content={canonical} />
	<meta property="og:locale" content={shownLocale === 'de' ? 'de_DE' : 'en_GB'} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:alt" content={siteTitle} />

	<meta name="twitter:card" content="summary" />
	<meta name="twitter:title" content={ogTitle} />
	{#if description}
		<meta name="twitter:description" content={description} />
	{/if}
	<meta name="twitter:image" content={ogImage} />
</svelte:head>
