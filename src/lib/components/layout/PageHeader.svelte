<script>
	import { AppHeader, LocaleSwitcher } from '@calliope-edu/ui';
	import * as m from '$lib/paraglide/messages.js';
	import { getLocale, setLocale } from '$lib/paraglide/runtime';
	import { languagesMeta } from '$lib/scripts/store.js';
	import { contentLocales } from '$lib/../sitemap.js';
	import MainMenu from '$lib/components/menues/MainMenu.svelte';

	// Only offer a language switch once a second language has pages of its own.
	const locales = contentLocales.map((code) => ({ code, name: languagesMeta[code].name }));
</script>

<AppHeader
	title={m.app_title()}
	href="/tech/"
	sticky
	skipLink={{ href: '#content', label: m.skip_to_content() }}
>
	{#snippet end()}
		<MainMenu />
		{#if locales.length > 1}
			<LocaleSwitcher
				{locales}
				value={getLocale()}
				onValueChange={(code) => setLocale(code)}
				label={m.language()}
			/>
		{/if}
	{/snippet}
</AppHeader>
