export type ThemeMode = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'durian_web_theme_mode';

export interface ThemeStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function isValidThemeMode(value: string | null | undefined): value is ThemeMode {
  return value === 'system' || value === 'light' || value === 'dark';
}

export function loadStoredThemeMode(storage?: ThemeStorage | null): ThemeMode {
  try {
    const resolvedStorage =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    const saved = resolvedStorage?.getItem(THEME_STORAGE_KEY);
    return isValidThemeMode(saved) ? saved : 'system';
  } catch {
    return 'system';
  }
}

export function saveThemeMode(mode: ThemeMode, storage?: ThemeStorage | null): void {
  try {
    const resolvedStorage =
      storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    resolvedStorage?.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore storage errors in private browsing / restricted environments
  }
}

export function resolveTheme(mode: ThemeMode, systemPrefersDark: boolean): ResolvedTheme {
  if (mode === 'light' || mode === 'dark') {
    return mode;
  }
  return systemPrefersDark ? 'dark' : 'light';
}

/**
 * Semantic dark-mode palette per TERRITORY_GARDEN_DARKMODE_DESIGN_SPEC.md §6.
 */
export const DARK_MODE_TOKENS = {
  background: '#1B211D',
  surface: '#252D27',
  surfaceRaised: '#303A33',
  primary: '#A5C7A9',
  primaryHover: '#BDD6BF',
  onPrimary: '#233027',
  primarySubtle: '#2B3A30',
  textPrimary: '#F0F2EC',
  textSecondary: '#BEC7BF',
  outline: '#8B988D',
  divider: '#3B453E',
  success: '#A3CCA8',
  warning: '#E2C885',
  error: '#E7A69C',
  info: '#A9C8DB',
} as const;

function srgbChannelToLinear(channel8Bit: number): number {
  const c = channel8Bit / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function getRelativeLuminance(hex: string): number {
  const cleaned = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    throw new Error(`Invalid 6-digit hex color: ${hex}`);
  }
  const r = srgbChannelToLinear(parseInt(cleaned.slice(0, 2), 16));
  const g = srgbChannelToLinear(parseInt(cleaned.slice(2, 4), 16));
  const b = srgbChannelToLinear(parseInt(cleaned.slice(4, 6), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(foregroundHex: string, backgroundHex: string): number {
  const l1 = getRelativeLuminance(foregroundHex);
  const l2 = getRelativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}
