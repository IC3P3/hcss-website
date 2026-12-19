<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { PUBLIC_UMAMI_SRC, PUBLIC_UMAMI_WEBSITE_ID } from '$app/env/public';
	import Footer from '#lib/components/layout/Footer.svelte';
	import Navbar from '#lib/components/layout/Navbar.svelte';
	import Up from '#lib/components/layout/Up.svelte';
	import type { NavbarItem } from '#lib/types/Navbar.ts';

	const { children, data } = $props();
	const isLoggedIn = $derived(Boolean(data.user));

	const umamiSrc = PUBLIC_UMAMI_SRC;
	const umamiWebsiteId = PUBLIC_UMAMI_WEBSITE_ID;

	const mainItems: NavbarItem[] = [
		{ id: 1, title: 'Über uns', href: '#ueberuns' },
		{ id: 2, title: 'Angebote', href: '#angebote' },
		{ id: 3, title: 'Impressionen', href: '#impressionen' },
		{ id: 4, title: 'Veranstaltungen', href: '#veranstaltungen' }
	];

	const legalItems: NavbarItem[] = [
		{ id: 1, title: 'Startseite', href: resolve('/(public)') },
		{ id: 2, title: 'Impressum', href: resolve('impressum') },
		{ id: 3, title: 'Datenschutz', href: resolve('datenschutz') }
	];

	const legalPaths = ['/impressum', '/datenschutz'];
	const items = $derived(legalPaths.includes(page.url.pathname) ? legalItems : mainItems);
</script>

<svelte:head>
	{#if umamiSrc && umamiWebsiteId}
		<script defer src={umamiSrc} data-website-id={umamiWebsiteId}></script>
	{/if}
</svelte:head>

<div class="flex min-h-screen flex-col">
	<a
		href="#main-content"
		class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-60 focus:rounded focus:bg-hcss-primary-800 focus:px-4 focus:py-2
  focus:text-gray-50"
	>
		Zum Inhalt springen
	</a>

	<Navbar {items} {isLoggedIn} />
	<main id="main-content" class="grow">{@render children()}</main>
	<Footer {isLoggedIn} />
	<Up />
</div>
