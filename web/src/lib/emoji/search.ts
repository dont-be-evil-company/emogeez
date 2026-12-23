import type { EmojiEntry } from './types';

function haystack(entry: EmojiEntry): string {
	return [
		entry.label,
		entry.unicode,
		...entry.tags,
		...entry.shortcodes,
		...entry.skins.map((s) => s.label)
	]
		.join(' ')
		.toLowerCase();
}

const indexed = new WeakMap<EmojiEntry, string>();

function entryHaystack(entry: EmojiEntry): string {
	const cached = indexed.get(entry);
	if (cached) return cached;
	const value = haystack(entry);
	indexed.set(entry, value);
	return value;
}

function score(entry: EmojiEntry, query: string, tokens: string[]): number {
	const label = entry.label.toLowerCase();
	if (label === query) return 0;
	if (entry.shortcodes.some((code) => code === query)) return 1;
	if (label.startsWith(query)) return 2;
	if (entry.tags.some((tag) => tag === query)) return 3;
	if (tokens.every((token) => label.includes(token))) return 4;
	return 5;
}

export function searchEmojis(entries: EmojiEntry[], rawQuery: string): EmojiEntry[] {
	const query = rawQuery.trim().toLowerCase();
	if (!query) return entries;

	const tokens = query.split(/\s+/).filter(Boolean);

	return entries
		.filter((entry) => {
			const text = entryHaystack(entry);
			return tokens.every((token) => text.includes(token));
		})
		.sort((a, b) => {
			const delta = score(a, query, tokens) - score(b, query, tokens);
			return delta !== 0 ? delta : a.order - b.order;
		});
}
