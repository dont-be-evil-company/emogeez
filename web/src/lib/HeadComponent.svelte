<script lang="ts">
	let {
		data
	}: {
		data: {
			title: string;
			description: string;
		};
	} = $props();
</script>

<svelte:head>
	<title>{data.title}</title>
	<meta name="description" content={data.description} />
	<meta name="theme-color" content="#ffd93b" />
	<meta name="mobile-web-app-capable" content="yes" />
	<meta name="apple-mobile-web-app-capable" content="yes" />
	<meta name="apple-mobile-web-app-title" content="EmoGeez" />
	<link rel="manifest" href="/assets/manifest.json" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
</svelte:head>
