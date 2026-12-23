<script lang="ts">
	import type { EmojiGroup } from '#lib/emoji/index.ts';

	let {
		groups,
		active,
		hasRecents,
		onSelect
	}: {
		groups: EmojiGroup[];
		active: number | 'recent';
		hasRecents: boolean;
		onSelect: (id: number | 'recent') => void;
	} = $props();
</script>

<nav class="category-bar" aria-label="Emoji categories">
	{#if hasRecents}
		<button
			type="button"
			class={['category-btn', active === 'recent' && 'active']}
			aria-pressed={active === 'recent'}
			aria-label="Recent"
			title="Recent"
			onclick={() => onSelect('recent')}
		>
			🕒
		</button>
	{/if}
	{#each groups as group (group.id)}
		<button
			type="button"
			class={['category-btn', active === group.id && 'active']}
			aria-pressed={active === group.id}
			aria-label={group.label}
			title={group.label}
			onclick={() => onSelect(group.id)}
		>
			{group.icon}
		</button>
	{/each}
</nav>
