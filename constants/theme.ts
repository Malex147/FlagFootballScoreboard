import { TextStyle } from 'react-native';

// ─── "Césped" ────────────────────────────────────────────────────────────────
// The field is the background: grass stripes, chalk lines, flag-yellow accent.
// Two lighting conditions instead of light/dark: a day game and a night game.

export interface Palette {
  stripeA: string; // grass mowing stripes
  stripeB: string;
  bg: string; // flat fallback / status areas
  surface: string; // darker turf panel
  surfaceHigh: string; // chalk-tinted fill
  solid: string; // opaque panel (dialogs, tab bar)
  border: string; // chalk line
  chalk: string;
  text: string;
  textMuted: string;
  accent: string; // flag yellow
  onAccent: string;
  onChalk: string; // text on white chalk buttons
  success: string;
  danger: string;
  overlay: string;
}

export const Palettes: Record<'day' | 'night', Palette> = {
  day: {
    stripeA: '#2A9A55',
    stripeB: '#258D4D',
    bg: '#2A9A55',
    surface: 'rgba(6, 48, 24, 0.26)',
    surfaceHigh: 'rgba(255, 255, 255, 0.16)',
    solid: '#1C7A41',
    border: 'rgba(255, 255, 255, 0.55)',
    chalk: '#FFFFFF',
    text: '#FFFFFF',
    textMuted: 'rgba(255, 255, 255, 0.78)',
    accent: '#FFD23F',
    onAccent: '#3A2A00',
    onChalk: '#145C31',
    success: '#FFFFFF',
    danger: '#FF5247',
    overlay: 'rgba(4, 30, 15, 0.6)',
  },
  night: {
    stripeA: '#125A31',
    stripeB: '#0F512C',
    bg: '#125A31',
    surface: 'rgba(0, 18, 8, 0.38)',
    surfaceHigh: 'rgba(255, 255, 255, 0.12)',
    solid: '#0C4524',
    border: 'rgba(255, 255, 255, 0.42)',
    chalk: '#F4F7F2',
    text: '#F4F7F2',
    textMuted: 'rgba(244, 247, 242, 0.7)',
    accent: '#FFD23F',
    onAccent: '#3A2A00',
    onChalk: '#0C4524',
    success: '#F4F7F2',
    danger: '#FF5247',
    overlay: 'rgba(0, 12, 5, 0.7)',
  },
};

// ─── Team colors ─────────────────────────────────────────────────────────────
// Chosen to stand out against grass (no greens) and carry white text.

export const TeamColors = [
  { name: 'Azul', value: '#2F6BFF' },
  { name: 'Rojo', value: '#E8333A' },
  { name: 'Naranja', value: '#F2711C' },
  { name: 'Morado', value: '#8B45D6' },
  { name: 'Rosa', value: '#E03A8C' },
  { name: 'Celeste', value: '#0E9FD8' },
  { name: 'Granate', value: '#9E1B32' },
  { name: 'Negro', value: '#1E2228' },
] as const;

export const DEFAULT_HOME_COLOR = TeamColors[0].value;
export const DEFAULT_AWAY_COLOR = TeamColors[1].value;

// ─── Type ────────────────────────────────────────────────────────────────────
// Anton: stadium-scoreboard display face for numbers, names and buttons.
// Barlow: plain, sturdy body text that reads well outdoors.

export const Fonts = {
  display: 'Anton_400Regular',
  body: 'Barlow_500Medium',
  bodySemi: 'Barlow_600SemiBold',
  bodyBold: 'Barlow_700Bold',
} as const;

export const displayFont: TextStyle = { fontFamily: Fonts.display, fontWeight: '400' };

// Numbers that change in place (clock, scores) must not jitter.
export const tabularNums: TextStyle = { fontVariant: ['tabular-nums'] };

// ─── Layout tokens ───────────────────────────────────────────────────────────

export const Space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const Radius = { sm: 6, md: 8, lg: 10, xl: 14, pill: 999 } as const;
export const MaxContentWidth = 720;
export const STRIPE = 64; // height of one mowing stripe
