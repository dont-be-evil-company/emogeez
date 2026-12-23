const RECENTS_KEY = 'emogeez-recents';
const TONES_KEY = 'emogeez-last-tones';
const MAX_RECENTS = 32;

function readJson<T>(key: string, fallback: T): T {
	if (typeof localStorage === 'undefined') return fallback;
	try {
		const raw = localStorage.getItem(key);
		if (!raw) return fallback;
		return JSON.parse(raw) as T;
	} catch {
		return fallback;
	}
}

function writeJson(key: string, value: unknown): void {
	if (typeof localStorage === 'undefined') return;
	localStorage.setItem(key, JSON.stringify(value));
}

export function loadRecents(): string[] {
	const recents = readJson<unknown>(RECENTS_KEY, []);
	return Array.isArray(recents) ? recents.filter((item) => typeof item === 'string') : [];
}

export function pushRecent(unicode: string): string[] {
	const next = [unicode, ...loadRecents().filter((item) => item !== unicode)].slice(0, MAX_RECENTS);
	writeJson(RECENTS_KEY, next);
	return next;
}

export function loadLastTones(): Record<string, string> {
	const tones = readJson<unknown>(TONES_KEY, {});
	if (!tones || typeof tones !== 'object' || Array.isArray(tones)) return {};
	return Object.fromEntries(
		Object.entries(tones).filter((entry): entry is [string, string] => typeof entry[1] === 'string')
	);
}

export function saveLastTone(baseHex: string, unicode: string): Record<string, string> {
	const next = { ...loadLastTones(), [baseHex]: unicode };
	writeJson(TONES_KEY, next);
	return next;
}
