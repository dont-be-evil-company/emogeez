<script lang="ts">
	import { onMount } from 'svelte';
	import '../../app.css';

	let { children } = $props();

	onMount(() => {
		if ('serviceWorker' in navigator) {
			void navigator.serviceWorker.register('./service-worker.js', { type: 'module' });
		}
	});
</script>

{@render children()}
