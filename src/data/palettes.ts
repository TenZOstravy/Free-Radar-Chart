import type { PaletteName } from '@/types';

export const SWATCHES = [
  { name: 'Coral', hex: '#EA6049' },
  { name: 'Teal', hex: '#0F9B9B' },
  { name: 'Indigo', hex: '#5B6BD6' },
  { name: 'Amber', hex: '#E3A22B' },
  { name: 'Violet', hex: '#8B5FD6' },
  { name: 'Emerald', hex: '#3E9E70' },
] as const;

export const PALETTES: Record<PaletteName, string[]> = {
  Harbor: ['#EA6049', '#0F9B9B', '#5B6BD6', '#E3A22B', '#8B5FD6', '#3E9E70'],
  Sunrise: ['#EA6049', '#E3A22B', '#8B5FD6', '#5B6BD6', '#0F9B9B', '#3E9E70'],
  Orchard: ['#3E9E70', '#0F9B9B', '#E3A22B', '#5B6BD6', '#EA6049', '#8B5FD6'],
};

export const PALETTE_NAMES = Object.keys(PALETTES) as PaletteName[];

export const SERIES_COLORS: string[] = SWATCHES.map((swatch) => swatch.hex);

export function colorForIndex(palette: PaletteName, index: number): string {
  const colors = PALETTES[palette] ?? PALETTES.Harbor;
  return colors[((index % colors.length) + colors.length) % colors.length];
}

export function isPaletteColor(color: string): boolean {
  return SERIES_COLORS.includes(color);
}
