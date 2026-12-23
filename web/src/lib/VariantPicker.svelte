<script lang="ts">
	import {
		isMultiTone,
		SKIN_TONES,
		TONE_SWATCH,
		type EmojiEntry,
		type SkinTone
	} from '#lib/emoji/index.ts';

	let {
		entry,
		onPick,
		onClose
	}: {
		entry: EmojiEntry;
		onPick: (unicode: string, label: string) => void;
		onClose: () => void;
	} = $props();

	const multi = $derived(isMultiTone(entry.skins));

	function uniformSkin(tone: SkinTone) {
		return entry.skins.find((skin) => skin.tones.length === 1 && skin.tones[0] === tone);
	}

	function mixedSkin(left: SkinTone, right: SkinTone) {
		if (left === right) return uniformSkin(left);
		return entry.skins.find(
			(skin) => skin.tones.length === 2 && skin.tones[0] === left && skin.tones[1] === right
		);
	}

	function onKey(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			event.preventDefault();
			onClose();
		}
	}
</script>

<svelte:window onkeydown={onKey} />

<div class="variant-backdrop">
	<button
		type="button"
		class="variant-dismiss"
		aria-label="Close skin tone picker"
		onclick={onClose}
	></button>
	<div
		class="variant-sheet"
		role="dialog"
		aria-modal="true"
		aria-label={`${entry.label} skin tones`}
		tabindex="-1"
	>
		<div class="variant-header">
			<span class="emoji-glyph text-3xl">{entry.unicode}</span>
			<div>
				<p class="font-semibold">{entry.label}</p>
				<p class="text-sm opacity-70">Choose a skin tone</p>
			</div>
			<button type="button" class="btn btn-ghost btn-sm" onclick={onClose}>Close</button>
		</div>

		{#if multi}
			<div class="variant-default">
				<button
					type="button"
					class="emoji-btn"
					aria-label={entry.label}
					title={entry.label}
					onclick={() => onPick(entry.unicode, entry.label)}
				>
					<span class="emoji-glyph">{entry.unicode}</span>
				</button>
			</div>
			<div class="tone-matrix" role="grid" aria-label="Skin tone combinations">
				<div class="tone-axis"></div>
				{#each SKIN_TONES as col (col)}
					<div class="tone-axis" title={`Right: tone ${col}`}>
						<span class="tone-dot" style={`background:${TONE_SWATCH[col]}`}></span>
					</div>
				{/each}
				{#each SKIN_TONES as row (row)}
					<div class="tone-axis" title={`Left: tone ${row}`}>
						<span class="tone-dot" style={`background:${TONE_SWATCH[row]}`}></span>
					</div>
					{#each SKIN_TONES as col (col)}
						{#if mixedSkin(row, col)}
							<button
								type="button"
								class="emoji-btn"
								aria-label={mixedSkin(row, col)?.label}
								title={mixedSkin(row, col)?.label}
								onclick={() => {
									const skin = mixedSkin(row, col);
									if (skin) onPick(skin.unicode, skin.label);
								}}
							>
								<span class="emoji-glyph">{mixedSkin(row, col)?.unicode}</span>
							</button>
						{:else}
							<span></span>
						{/if}
					{/each}
				{/each}
			</div>
		{:else}
			<div class="tone-row">
				<button
					type="button"
					class="emoji-btn"
					aria-label={entry.label}
					title={entry.label}
					onclick={() => onPick(entry.unicode, entry.label)}
				>
					<span class="emoji-glyph">{entry.unicode}</span>
				</button>
				{#each entry.skins as skin (skin.hexcode)}
					<button
						type="button"
						class="emoji-btn"
						aria-label={skin.label}
						title={skin.label}
						onclick={() => onPick(skin.unicode, skin.label)}
					>
						<span class="emoji-glyph">{skin.unicode}</span>
					</button>
				{/each}
			</div>
		{/if}
	</div>
</div>
