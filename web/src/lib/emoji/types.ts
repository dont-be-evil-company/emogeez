export type SkinTone = 1 | 2 | 3 | 4 | 5;

export type EmojiSkin = {
	hexcode: string;
	label: string;
	unicode: string;
	tones: SkinTone[];
};

export type EmojiEntry = {
	hexcode: string;
	label: string;
	unicode: string;
	group: number;
	order: number;
	tags: string[];
	shortcodes: string[];
	skins: EmojiSkin[];
};

export type EmojiGroup = {
	id: number;
	key: string;
	label: string;
	icon: string;
};

export type CompactEmojiJson = {
	hexcode: string;
	label: string;
	unicode: string;
	group?: number;
	order?: number;
	tags?: string[];
	emoticon?: string | string[];
	skins?: CompactEmojiJson[];
};

export type MessagesJson = {
	groups: { key: string; message: string; order: number }[];
};
