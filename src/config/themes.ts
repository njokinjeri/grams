import type { RgbNorm, ThemeKey, ThemePalette } from '../types';

export const GRAMS_THEMES: Record<ThemeKey, ThemePalette> = {
  thermal:  ['#C8F560', '#F49B8C', '#A6A9F6', '#5CE1E6'],
  chrome:   ['#E2E8F0', '#38BDF8', '#E879F9', '#6366F1'],
  acidLime: ['#C8F560', '#34D399', '#ECFCCB', '#059669'],
  coral:    ['#F49B8C', '#FBBF24', '#FB7185', '#9F1239'],
  aura:     ['#A6A9F6', '#818CF8', '#C084FC', '#38BDF8']
};

export function hexToRgbNorm(hex: string): RgbNorm {
  const clean = String(hex || '#121212').replace('#', '');
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return [0.07, 0.07, 0.07];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = String(hex || '#C8F560').replace('#', '');
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return `rgba(200, 245, 96, ${alpha})`;
  return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
