export type ThemeMode = 'dark' | 'light' | 'minimalist' | 'vibrant' | 'thematic';

export interface ThemeConfig {
  primary: string;
  secondary: string;
  font: string;
  mode: ThemeMode;
}

export interface TimestampLike {
  seconds?: number;
  toDate?: () => Date;
}

export interface BlogPost {
  id: string;
  title: string;
  subtitle?: string;
  image?: string;
  content: string;
  score: number;
  timestamp?: TimestampLike | null;
}

export interface CommunityMessage {
  id: string;
  name?: string;
  text: string;
  timestamp?: TimestampLike | null;
}

export const THEME_STORAGE_KEY = 'portfolio_theme_cache';

export const DEFAULT_THEME: ThemeConfig = {
  primary: '#0077ff',
  secondary: '#00ffaa',
  font: "'Fira Code', monospace",
  mode: 'dark',
};

export const THEME_MODES: Record<ThemeMode, Record<string, string>> = {
  dark: {
    '--dark': '#070a10',
    '--darker': '#05070c',
    '--card-bg': 'rgba(18, 23, 34, 0.56)',
    '--text-light': '#f2f5fa',
    '--text-gray': '#a3afc2',
    '--border': 'rgba(255, 255, 255, 0.11)',
    '--glass-bg': 'rgba(18, 23, 34, 0.52)',
    '--glass-bg-strong': 'rgba(12, 16, 26, 0.78)',
    '--glass-bg-fallback': 'rgba(18, 23, 34, 0.94)',
    '--glass-input-bg': 'rgba(6, 10, 18, 0.48)',
    '--glass-border': 'rgba(255, 255, 255, 0.14)',
    '--glass-border-subtle': 'rgba(255, 255, 255, 0.08)',
    '--glass-highlight': 'inset 0 1px 0 rgba(255, 255, 255, 0.22), inset 0 -1px 0 rgba(255, 255, 255, 0.04)',
    '--glass-shadow': '0 14px 40px rgba(0, 0, 0, 0.42), 0 2px 8px rgba(0, 0, 0, 0.25)',
    '--glass-shadow-hover': '0 22px 54px rgba(0, 0, 0, 0.52), 0 4px 14px rgba(0, 0, 0, 0.3)',
    '--glass-surface-tint': 'rgba(255, 255, 255, 0.04)',
    '--glass-orb-opacity': '0.18',
  },
  light: {
    '--dark': '#edf2f9',
    '--darker': '#e2e9f4',
    '--card-bg': 'rgba(255, 255, 255, 0.62)',
    '--text-light': '#0f172a',
    '--text-gray': '#475569',
    '--border': 'rgba(15, 23, 42, 0.12)',
    '--glass-bg': 'rgba(255, 255, 255, 0.58)',
    '--glass-bg-strong': 'rgba(255, 255, 255, 0.84)',
    '--glass-bg-fallback': 'rgba(255, 255, 255, 0.96)',
    '--glass-input-bg': 'rgba(255, 255, 255, 0.65)',
    '--glass-border': 'rgba(255, 255, 255, 0.78)',
    '--glass-border-subtle': 'rgba(15, 23, 42, 0.09)',
    '--glass-highlight': 'inset 0 1px 0 rgba(255, 255, 255, 0.92), inset 0 -1px 0 rgba(15, 23, 42, 0.05)',
    '--glass-shadow': '0 14px 36px rgba(15, 23, 42, 0.1), 0 2px 8px rgba(15, 23, 42, 0.05)',
    '--glass-shadow-hover': '0 22px 48px rgba(15, 23, 42, 0.15), 0 4px 12px rgba(15, 23, 42, 0.08)',
    '--glass-surface-tint': 'rgba(15, 23, 42, 0.03)',
    '--glass-orb-opacity': '0.16',
  },
  minimalist: {
    '--dark': '#f2f2f3',
    '--darker': '#e7e7ea',
    '--card-bg': 'rgba(255, 255, 255, 0.66)',
    '--text-light': '#18181b',
    '--text-gray': '#52525b',
    '--border': 'rgba(24, 24, 27, 0.1)',
    '--glass-bg': 'rgba(255, 255, 255, 0.62)',
    '--glass-bg-strong': 'rgba(255, 255, 255, 0.88)',
    '--glass-bg-fallback': 'rgba(255, 255, 255, 0.96)',
    '--glass-input-bg': 'rgba(255, 255, 255, 0.72)',
    '--glass-border': 'rgba(255, 255, 255, 0.85)',
    '--glass-border-subtle': 'rgba(24, 24, 27, 0.08)',
    '--glass-highlight': 'inset 0 1px 0 rgba(255, 255, 255, 0.95), inset 0 -1px 0 rgba(24, 24, 27, 0.04)',
    '--glass-shadow': '0 10px 28px rgba(24, 24, 27, 0.07), 0 1px 4px rgba(24, 24, 27, 0.04)',
    '--glass-shadow-hover': '0 18px 40px rgba(24, 24, 27, 0.11), 0 3px 10px rgba(24, 24, 27, 0.06)',
    '--glass-surface-tint': 'rgba(24, 24, 27, 0.025)',
    '--glass-orb-opacity': '0.1',
  },
  vibrant: {
    '--dark': '#14002b',
    '--darker': '#0c001a',
    '--card-bg': 'rgba(46, 12, 82, 0.48)',
    '--text-light': '#f8f5ff',
    '--text-gray': '#cfc6e6',
    '--border': 'rgba(255, 130, 255, 0.22)',
    '--glass-bg': 'rgba(46, 12, 82, 0.46)',
    '--glass-bg-strong': 'rgba(26, 6, 48, 0.78)',
    '--glass-bg-fallback': 'rgba(38, 10, 68, 0.94)',
    '--glass-input-bg': 'rgba(18, 2, 34, 0.5)',
    '--glass-border': 'rgba(255, 170, 255, 0.24)',
    '--glass-border-subtle': 'rgba(255, 130, 255, 0.14)',
    '--glass-highlight': 'inset 0 1px 0 rgba(255, 220, 255, 0.28), inset 0 -1px 0 rgba(255, 0, 255, 0.08)',
    '--glass-shadow': '0 16px 44px rgba(10, 0, 28, 0.55), 0 2px 10px rgba(0, 0, 0, 0.3)',
    '--glass-shadow-hover': '0 24px 60px rgba(18, 0, 44, 0.65), 0 4px 16px rgba(0, 0, 0, 0.35)',
    '--glass-surface-tint': 'rgba(255, 180, 255, 0.05)',
    '--glass-orb-opacity': '0.24',
  },
  thematic: {
    '--dark': '#001518',
    '--darker': '#000c0e',
    '--card-bg': 'rgba(6, 44, 48, 0.52)',
    '--text-light': '#e6fbff',
    '--text-gray': '#89ced6',
    '--border': 'rgba(0, 255, 255, 0.18)',
    '--glass-bg': 'rgba(6, 44, 48, 0.48)',
    '--glass-bg-strong': 'rgba(4, 26, 30, 0.8)',
    '--glass-bg-fallback': 'rgba(6, 36, 40, 0.95)',
    '--glass-input-bg': 'rgba(0, 18, 22, 0.52)',
    '--glass-border': 'rgba(120, 255, 255, 0.22)',
    '--glass-border-subtle': 'rgba(0, 255, 255, 0.12)',
    '--glass-highlight': 'inset 0 1px 0 rgba(180, 255, 255, 0.25), inset 0 -1px 0 rgba(0, 255, 255, 0.08)',
    '--glass-shadow': '0 16px 44px rgba(0, 12, 16, 0.55), 0 2px 10px rgba(0, 0, 0, 0.3)',
    '--glass-shadow-hover': '0 24px 58px rgba(0, 18, 24, 0.65), 0 4px 14px rgba(0, 0, 0, 0.35)',
    '--glass-surface-tint': 'rgba(0, 255, 255, 0.045)',
    '--glass-orb-opacity': '0.2',
  },
};

export function normalizeTheme(raw: Partial<ThemeConfig> | null | undefined): ThemeConfig {
  const mode = raw?.mode && raw.mode in THEME_MODES ? raw.mode : DEFAULT_THEME.mode;
  return {
    primary: typeof raw?.primary === 'string' && raw.primary.trim() ? raw.primary : DEFAULT_THEME.primary,
    secondary: typeof raw?.secondary === 'string' && raw.secondary.trim() ? raw.secondary : DEFAULT_THEME.secondary,
    font: typeof raw?.font === 'string' && raw.font.trim() ? raw.font : DEFAULT_THEME.font,
    mode,
  };
}

export function readCachedTheme(): ThemeConfig {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return DEFAULT_THEME;
    return normalizeTheme(JSON.parse(raw) as Partial<ThemeConfig>);
  } catch {
    return DEFAULT_THEME;
  }
}

export function saveCachedTheme(theme: ThemeConfig): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(theme));
  } catch {
    // Ignore storage quota/access errors
  }
}

export function hexToDim(color: string): string {
  if (/^#[0-9a-fA-F]{6}$/.test(color)) {
    return `${color}22`;
  }
  return 'rgba(0, 119, 255, 0.14)';
}

export const PRIMARY_COLORS = [
  '#00ff88',
  '#ff0055',
  '#0077ff',
  '#bf00ff',
  '#ffcc00',
  '#00ffff',
  '#ffaa00',
  '#ffffff',
  '#ccff00',
  '#dc143c',
];

export const SECONDARY_COLORS = [
  '#00ccff',
  '#ff5f00',
  '#00ffaa',
  '#ff00cc',
  '#4b0082',
  '#ffd700',
  '#ee82ee',
  '#98ff98',
];

export const FONT_OPTIONS = [
  { label: 'Modern', value: "'Inter', sans-serif" },
  { label: 'Coder', value: "'Fira Code', monospace" },
  { label: 'Manga', value: "'Orbitron', sans-serif" },
  { label: 'Japanese', value: "'Noto Sans JP', sans-serif", style: { fontFamily: "'Noto Sans JP', sans-serif" } },
  { label: 'Anime', value: "'Zen Tokyo Zoo', cursive", style: { fontFamily: "'Zen Tokyo Zoo', cursive" } },
  { label: 'Cybertron', value: "'Rubik Glitch', cursive" },
];

export const MODE_OPTIONS: Array<{ label: string; value: ThemeMode }> = [
  { label: 'Dark', value: 'dark' },
  { label: 'Light', value: 'light' },
  { label: 'Minimalist', value: 'minimalist' },
  { label: 'Vibrant', value: 'vibrant' },
  { label: 'Thematic', value: 'thematic' },
];

const OPTIONAL_FONT_URLS: Record<string, string> = {
  "'Inter', sans-serif":
    'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap',
  "'Orbitron', sans-serif":
    'https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;700;900&display=swap',
  "'Noto Sans JP', sans-serif":
    'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&display=swap',
  "'Zen Tokyo Zoo', cursive":
    'https://fonts.googleapis.com/css2?family=Zen+Tokyo+Zoo&display=swap',
  "'Rubik Glitch', cursive":
    'https://fonts.googleapis.com/css2?family=Rubik+Glitch&display=swap',
};

export function loadThemeFont(fontValue: string): void {
  if (typeof document === 'undefined') return;
  const url = OPTIONAL_FONT_URLS[fontValue];
  if (!url) return;
  const existing = document.querySelector(`link[data-theme-font="${fontValue.replace(/"/g, '\\"')}"]`);
  if (existing) return;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = url;
  link.setAttribute('data-theme-font', fontValue);
  document.head.appendChild(link);
}
