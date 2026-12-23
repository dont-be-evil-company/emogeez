<script lang="ts">
	import type { EmojiEntry } from '#lib/emoji/index.ts';

	let {
		entries,
		displayUnicode,
		focusedHex,
		onCopy,
		onVariants,
		onFocus
	}: {
		entries: { key: string; unicode: string; label: string; entry: EmojiEntry }[];
		displayUnicode: (entry: EmojiEntry) => string;
		focusedHex: string | null;
		onCopy: (entry: EmojiEntry, unicode: string) => void;
		onVariants: (entry: EmojiEntry) => void;
		onFocus: (hexcode: string) => void;
	} = $props();

	const LONG_PRESS_MS = 420;
	let pressTimer: ReturnType<typeof setTimeout> | null = null;
	let longPressed = false;

	function clearPress() {
		if (pressTimer) {
			clearTimeout(pressTimer);
			pressTimer = null;
		}
	}

	function startPress(entry: EmojiEntry) {
		clearPress();
		longPressed = false;
		if (entry.skins.length === 0) return;
		pressTimer = setTimeout(() => {
			longPressed = true;
			onVariants(entry);
			clearPress();
		}, LONG_PRESS_MS);
	}

	function handleClick(entry: EmojiEntry) {
		if (longPressed) {
			longPressed = false;
			return;
		}
		onCopy(entry, displayUnicode(entry));
	}

	function handleContextMenu(event: MouseEvent, entry: EmojiEntry) {
		if (entry.skins.length === 0) return;
		event.preventDefault();
		longPressed = true;
		onVariants(entry);
	}
</script>

<div class="emoji-grid" role="listbox" aria-label="Emoji">
	{#each entries as item (item.key)}
		<button
			type="button"
			class={[
				'emoji-btn',
				focusedHex === item.entry.hexcode && 'focused',
				item.entry.skins.length > 0 && 'has-skins'
			]}
			role="option"
			aria-selected={focusedHex === item.entry.hexcode}
			aria-label={item.label}
			title={item.entry.skins.length > 0 ? `${item.label} — hold for skin tones` : item.label}
			onpointerdown={() => startPress(item.entry)}
			onpointerup={clearPress}
			onpointerleave={clearPress}
			onpointercancel={clearPress}
			oncontextmenu={(event) => handleContextMenu(event, item.entry)}
			onclick={() => handleClick(item.entry)}
			onfocus={() => onFocus(item.entry.hexcode)}
		>
			<span class="emoji-glyph">{item.unicode}</span>
		</button>
	{/each}
</div>
