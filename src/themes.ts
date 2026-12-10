import { ThemePreset } from './types';

export const APP_THEMES: ThemePreset[] = [
  { id: 'royal-teak', name: 'Royal Teak', primary: '#9A5B25', category: 'Woodcraft' },
  { id: 'forest-emerald', name: 'Forest Emerald', primary: '#0F6B4E', category: 'Botanical' },
  { id: 'deep-indigo', name: 'Deep Indigo', primary: '#3730A3', category: 'Executive' },
  { id: 'crimson-mahogany', name: 'Crimson Mahogany', primary: '#9F1239', category: 'Heritage' },
  { id: 'ocean-teal', name: 'Ocean Teal', primary: '#0F766E', category: 'Modern' },
  { id: 'cobalt-steel', name: 'Cobalt Steel', primary: '#1D4ED8', category: 'Industrial' },
  { id: 'obsidian-slate', name: 'Obsidian Slate', primary: '#1E293B', category: 'Minimal' },
  { id: 'terracotta-clay', name: 'Terracotta Clay', primary: '#B45309', category: 'Artisanal' },
  { id: 'plum-velvet', name: 'Plum Velvet', primary: '#6D28D9', category: 'Boutique' },
  { id: 'olive-sage', name: 'Olive Sage', primary: '#3F6212', category: 'Nordic' },
];

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
  );
}

function mixWithWhite(hex: string, whiteRatio: number): string {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHex(
    r + (255 - r) * whiteRatio,
    g + (255 - g) * whiteRatio,
    b + (255 - b) * whiteRatio
  );
}

function darken(hex: string, amount: number): string {
  const { r, g, b } = hexToRgb(hex);
  return rgbToHex(r * (1 - amount), g * (1 - amount), b * (1 - amount));
}

function getContrastText(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#111827' : '#FFFFFF';
}

export function applyAppThemeColor(hex: string): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--app-primary', hex);
  root.style.setProperty('--app-primary-hover', darken(hex, 0.16));
  root.style.setProperty('--app-primary-soft', mixWithWhite(hex, 0.91));
  root.style.setProperty('--app-primary-border', mixWithWhite(hex, 0.72));
  root.style.setProperty('--app-accent-dark', darken(hex, 0.45));
  root.style.setProperty('--app-primary-contrast', getContrastText(hex));
}
