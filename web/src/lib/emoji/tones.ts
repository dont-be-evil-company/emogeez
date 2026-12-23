import type { SkinTone } from './types';

const TONE_BY_HEX: Record<string, SkinTone> = {
	'1F3FB': 1,
	'1F3FC': 2,
	'1F3FD': 3,
	'1F3FE': 4,
	'1F3FF': 5
};

export const SKIN_TONES: SkinTone[] = [1, 2, 3, 4, 5];

export const TONE_SWATCH: Record<SkinTone, string> = {
	1: '#f8d7c4',
	2: '#e8b98a',
	3: '#c68642',
	4: '#8d5524',
	5: '#5c3317'
};

export function tonesFromHexcode(hexcode: string): SkinTone[] {
	return hexcode
		.split('-')
		.map((part) => TONE_BY_HEX[part])
		.filter((tone): tone is SkinTone => tone !== undefined);
}

export function isMultiTone(skins: { tones: SkinTone[] }[]): boolean {
	return skins.some((skin) => skin.tones.length > 1) || skins.length > 5;
}
