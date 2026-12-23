import compact from 'emojibase-data/en/compact.json';
import messages from 'emojibase-data/en/messages.json';
import shortcodes from 'emojibase-data/en/shortcodes/emojibase.json';
import { tonesFromHexcode } from './tones';
import type { CompactEmojiJson, EmojiEntry, EmojiGroup, EmojiSkin, MessagesJson } from './types';

const emojiData = compact as CompactEmojiJson[];
const groupMessages = messages as MessagesJson;
const shortcodeMap = shortcodes as Record<string, string | string[]>;

const GROUP_ICONS: Record<number, string> = {
	0: '😀',
	1: '👋',
	3: '🐻',
	4: '🍔',
	5: '✈️',
	6: '⚽',
	7: '💡',
	8: '❤️',
	9: '🏳️'
};

const SKIP_GROUPS = new Set([2]);

function normalizeShortcodes(hexcode: string): string[] {
	const value = shortcodeMap[hexcode] ?? shortcodeMap[hexcode.replace(/-FE0F/g, '')];
	if (!value) return [];
	return (Array.isArray(value) ? value : [value]).map((code) => code.replaceAll('_', ' '));
}

function toSkin(raw: CompactEmojiJson): EmojiSkin {
	return {
		hexcode: raw.hexcode,
		label: raw.label,
		unicode: raw.unicode,
		tones: tonesFromHexcode(raw.hexcode)
	};
}

function toEntry(raw: CompactEmojiJson): EmojiEntry | null {
	if (raw.group === undefined || SKIP_GROUPS.has(raw.group) || raw.order === undefined) {
		return null;
	}

	return {
		hexcode: raw.hexcode,
		label: raw.label,
		unicode: raw.unicode,
		group: raw.group,
		order: raw.order,
		tags: raw.tags ?? [],
		shortcodes: normalizeShortcodes(raw.hexcode),
		skins: (raw.skins ?? []).map(toSkin)
	};
}

export const emojis: EmojiEntry[] = emojiData
	.map(toEntry)
	.filter((entry): entry is EmojiEntry => entry !== null)
	.sort((a, b) => a.order - b.order);

export const emojiByHex = new Map(emojis.map((entry) => [entry.hexcode, entry]));
export const emojiByUnicode = new Map<string, EmojiEntry>();

for (const entry of emojis) {
	emojiByUnicode.set(entry.unicode, entry);
	for (const skin of entry.skins) {
		emojiByUnicode.set(skin.unicode, entry);
	}
}

export const groups: EmojiGroup[] = groupMessages.groups
	.filter((group) => group.order !== 2)
	.sort((a, b) => a.order - b.order)
	.map((group) => ({
		id: group.order,
		key: group.key,
		label: group.message,
		icon: GROUP_ICONS[group.order] ?? '✨'
	}));

export function emojisInGroup(groupId: number): EmojiEntry[] {
	return emojis.filter((entry) => entry.group === groupId);
}

export function findEmoji(unicodeOrHex: string): EmojiEntry | undefined {
	return emojiByHex.get(unicodeOrHex) ?? emojiByUnicode.get(unicodeOrHex);
}
