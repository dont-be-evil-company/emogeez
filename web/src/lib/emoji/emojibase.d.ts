declare module 'emojibase-data/en/compact.json' {
	import type { CompactEmojiJson } from './types';
	const data: CompactEmojiJson[];
	export default data;
}

declare module 'emojibase-data/en/messages.json' {
	import type { MessagesJson } from './types';
	const data: MessagesJson;
	export default data;
}

declare module 'emojibase-data/en/shortcodes/emojibase.json' {
	const data: Record<string, string | string[]>;
	export default data;
}
