<script lang="ts">
	let {
		items,
		onCopy,
		onClear,
		onRemove
	}: {
		items: string[];
		onCopy: () => void;
		onClear: () => void;
		onRemove: (index: number) => void;
	} = $props();
</script>

<footer class="compose-bar">
	<div class="compose-items" aria-label="Selected emoji">
		{#if items.length === 0}
			<p class="compose-empty">Tap emoji to copy. Hold for skin tones.</p>
		{:else}
			{#each items as item, index (`${item}-${index}`)}
				<button
					type="button"
					class="compose-chip"
					aria-label={`Remove ${item}`}
					title="Remove"
					onclick={() => onRemove(index)}
				>
					<span class="emoji-glyph">{item}</span>
				</button>
			{/each}
		{/if}
	</div>
	<div class="compose-actions">
		<button
			type="button"
			class="btn btn-ghost btn-sm"
			disabled={items.length === 0}
			onclick={onClear}
		>
			Clear
		</button>
		<button
			type="button"
			class="btn btn-sm compose-copy"
			disabled={items.length === 0}
			onclick={onCopy}
		>
			Copy
		</button>
	</div>
</footer>
