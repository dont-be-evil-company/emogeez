<script lang="ts">
	import CategoryBar from '#lib/CategoryBar.svelte';
	import ComposeBar from '#lib/ComposeBar.svelte';
	import EmojiGrid from '#lib/EmojiGrid.svelte';
	import HeadComponent from '#lib/HeadComponent.svelte';
	import VariantPicker from '#lib/VariantPicker.svelte';
	import {
		copyText,
		emojis,
		emojisInGroup,
		findEmoji,
		groups,
		loadLastTones,
		loadRecents,
		pushRecent,
		saveLastTone,
		searchEmojis,
		type EmojiEntry
	} from '#lib/emoji/index.ts';
	import { onMount } from 'svelte';

	let query = $state('');
	let activeGroup = $state<number | 'recent'>(0);
	let recents = $state<string[]>([]);
	let lastTones = $state<Record<string, string>>({});
	let compose = $state<string[]>([]);
	let variantEntry = $state<EmojiEntry | null>(null);
	let focusedHex = $state<string | null>(null);
	let toast = $state('');
	let toastTimer: ReturnType<typeof setTimeout> | null = null;
	let searchInput: HTMLInputElement | undefined = $state();

	const searching = $derived(query.trim().length > 0);

	const visibleEntries = $derived.by(() => {
		if (searching) return searchEmojis(emojis, query);
		if (activeGroup === 'recent') {
			return recents
				.map((unicode) => findEmoji(unicode))
				.filter((entry): entry is EmojiEntry => entry !== undefined);
		}
		return emojisInGroup(activeGroup);
	});

	const gridItems = $derived.by(() => {
		if (!searching && activeGroup === 'recent') {
			return recents.flatMap((unicode, index) => {
				const entry = findEmoji(unicode);
				if (!entry) return [];
				return [
					{
						key: `${unicode}-${index}`,
						unicode,
						label: labelFor(entry, unicode),
						entry
					}
				];
			});
		}

		return visibleEntries.map((entry) => {
			const unicode = displayUnicode(entry);
			return {
				key: entry.hexcode,
				unicode,
				label: labelFor(entry, unicode),
				entry
			};
		});
	});

	function displayUnicode(entry: EmojiEntry): string {
		return lastTones[entry.hexcode] ?? entry.unicode;
	}

	function labelFor(entry: EmojiEntry, unicode: string): string {
		return entry.skins.find((skin) => skin.unicode === unicode)?.label ?? entry.label;
	}

	function showToast(message: string) {
		toast = message;
		if (toastTimer) clearTimeout(toastTimer);
		toastTimer = setTimeout(() => {
			toast = '';
		}, 1200);
	}

	async function copyEmoji(entry: EmojiEntry, unicode: string) {
		const copied = await copyText(unicode);
		if (!copied) {
			showToast('Copy failed');
			return;
		}
		recents = pushRecent(unicode);
		compose = [...compose, unicode];
		lastTones = saveLastTone(entry.hexcode, unicode);
		focusedHex = entry.hexcode;
		showToast(`Copied ${unicode}`);
	}

	async function copyCompose() {
		const text = compose.join('');
		const copied = await copyText(text);
		showToast(copied ? `Copied ${text}` : 'Copy failed');
	}

	function openVariants(entry: EmojiEntry) {
		variantEntry = entry;
		focusedHex = entry.hexcode;
	}

	function pickVariant(unicode: string) {
		if (!variantEntry) return;
		const entry = variantEntry;
		variantEntry = null;
		void copyEmoji(entry, unicode);
	}

	function moveFocus(delta: number) {
		if (gridItems.length === 0) return;
		const current = gridItems.findIndex((item) => item.entry.hexcode === focusedHex);
		const next = current === -1 ? 0 : (current + delta + gridItems.length) % gridItems.length;
		focusedHex = gridItems[next].entry.hexcode;
		queueMicrotask(() => {
			document.querySelector<HTMLButtonElement>('.emoji-btn.focused')?.focus();
		});
	}

	function onWindowKey(event: KeyboardEvent) {
		if (variantEntry) return;
		const target = event.target as HTMLElement | null;
		const typing = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;

		if (event.key === 'Escape') {
			if (query) {
				query = '';
				event.preventDefault();
			}
			return;
		}

		if (!typing && event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
			searchInput?.focus();
			return;
		}

		if (event.key === 'ArrowRight') {
			event.preventDefault();
			moveFocus(1);
		} else if (event.key === 'ArrowLeft') {
			event.preventDefault();
			moveFocus(-1);
		} else if (event.key === 'ArrowDown') {
			event.preventDefault();
			moveFocus(8);
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			moveFocus(-8);
		} else if (event.key === 'Enter' && focusedHex && !typing) {
			const item = gridItems.find((entry) => entry.entry.hexcode === focusedHex);
			if (item) {
				event.preventDefault();
				void copyEmoji(item.entry, item.unicode);
			}
		} else if (
			(event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) &&
			focusedHex
		) {
			const item = gridItems.find((entry) => entry.entry.hexcode === focusedHex);
			if (item && item.entry.skins.length > 0) {
				event.preventDefault();
				openVariants(item.entry);
			}
		}
	}

	onMount(() => {
		recents = loadRecents();
		lastTones = loadLastTones();
		if (recents.length > 0) activeGroup = 'recent';
		searchInput?.focus();
	});
</script>

<svelte:window onkeydown={onWindowKey} />

<HeadComponent
	data={{
		title: 'EmoGeez',
		description: 'Simple no-fuzz PWA to find, copy and paste emojis with ease.'
	}}
/>

<div class="app-shell">
	<header class="app-header">
		<div class="brand">
			<img src="/logo.svg" alt="" class="brand-logo" />
			<div>
				<h1>EmoGeez</h1>
				<p>Find, copy, paste.</p>
			</div>
		</div>
		<label class="search-wrap">
			<span class="sr-only">Search emoji</span>
			<input
				bind:this={searchInput}
				bind:value={query}
				class="search-input"
				type="search"
				placeholder="Search emoji"
				autocomplete="off"
				spellcheck="false"
			/>
		</label>
	</header>

	{#if !searching}
		<CategoryBar
			{groups}
			active={activeGroup}
			hasRecents={recents.length > 0}
			onSelect={(id) => {
				activeGroup = id;
				focusedHex = null;
			}}
		/>
	{/if}

	<main class="app-main">
		{#if gridItems.length === 0}
			<p class="empty-state">
				{searching ? 'No emoji match that search.' : 'No recent emoji yet.'}
			</p>
		{:else}
			<EmojiGrid
				entries={gridItems}
				{displayUnicode}
				{focusedHex}
				onCopy={copyEmoji}
				onVariants={openVariants}
				onFocus={(hex) => (focusedHex = hex)}
			/>
		{/if}
	</main>

	<ComposeBar
		items={compose}
		onCopy={copyCompose}
		onClear={() => (compose = [])}
		onRemove={(index) => (compose = compose.filter((_, i) => i !== index))}
	/>
</div>

{#if variantEntry}
	<VariantPicker entry={variantEntry} onPick={pickVariant} onClose={() => (variantEntry = null)} />
{/if}

{#if toast}
	<div class="toast-copied" role="status">{toast}</div>
{/if}
