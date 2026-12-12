import { Platform, TextStyle } from 'react-native';

// ─── Palettes ────────────────────────────────────────────────────────────────
// Dark is the default "stadium" look; light is for daytime readability.

export interface Palette {
  bg: string;
  surface: string;
  surfaceHigh: string;
  border: string;
  text: string;
  textMuted: string;
  accent: string; // gold: downs, highlights, active states
  onAccent: string;
  success: string;
  danger: string;
  overlay: string;
}

export const Palettes: Record<'light' | 'dark', Palette> = {
  dark: {
    bg: '#0B0F14',
    surface: '#131A23',
    surfaceHigh: '#1C2532',
    border: '#253041',
    text: '#F2F4F7',
    textMuted: '#8A94A3',
    accent: '#F5B83D',
    onAccent: '#3A2600',
    success: '#22C55E',
    danger: '#EF4444',
    overlay: 'rgba(0, 0, 0, 0.65)',
  },
  light: {
    bg: '#F2F4F7',
    surface: '#FFFFFF',
    surfaceHigh: '#E8EBF0',
    border: '#DCE1E8',
    text: '#0F141A',
    textMuted: '#5F6B7A',
    accent: '#E0A21A',
    onAccent: '#3A2600',
    success: '#16A34A',
    danger: '#DC2626',
    overlay: 'rgba(15, 20, 26, 0.5)',
  },
};

// ─── Team colors ─────────────────────────────────────────────────────────────
// All work with white text on top.

export const TeamColors = [
  { name: 'Azul', value: '#2F7BF6' },
  { name: 'Rojo', value: '#E5484D' },
  { name: 'Verde', value: '#2E9E62' },
  { name: 'Naranja', value: '#EA6A15' },
  { name: 'Morado', value: '#8E4EC6' },
  { name: 'Turquesa', value: '#0E9AAB' },
  { name: 'Rosa', value: '#D93B7C' },
  { name: 'Gris', value: '#64748B' },
] as const;

export const DEFAULT_HOME_COLOR = TeamColors[0].value;
export const DEFAULT_AWAY_COLOR = TeamColors[1].value;

// ─── Layout tokens ───────────────────────────────────────────────────────────

export const Space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const Radius = { sm: 8, md: 12, lg: 16, xl: 22, pill: 999 } as const;
export const MaxContentWidth = 720;

// Numbers that change in place (clock, scores) must not jitter.
export const tabularNums: TextStyle = { fontVariant: ['tabular-nums'] };

export const displayFont: TextStyle = Platform.select<TextStyle>({
  ios: { fontFamily: 'System', fontWeight: '800' },
  android: { fontFamily: 'sans-serif-condensed', fontWeight: '700' },
  default: { fontWeight: '800' },
});
