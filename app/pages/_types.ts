import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';

// ─── Data Interfaces ───────────────────────────────────────────────────────────

export interface GameEvent {
  id: string;
  time: string;
  period: string;
  team: 'home' | 'away';
  type: 'TD' | 'PAT_1' | 'PAT_2' | 'SAFETY';
  points: number;
  playerNumber?: string;
}

export interface SavedMatch {
  id: string;
  date: string;
  homeName: string;
  awayName: string;
  homeScore: number;
  awayScore: number;
  history: GameEvent[];
}

// ─── Theme ─────────────────────────────────────────────────────────────────────

export interface Theme {
  text: string;
  background: string;
  backgroundElement: string;
  backgroundSelected: string;
  textSecondary: string;
}

// ─── Navigation ────────────────────────────────────────────────────────────────

export type AppTab = 'home' | 'match' | 'history' | 'settings';

// ─── Design System ─────────────────────────────────────────────────────────────

export const DEFAULT_TIME = 1200; // 20 minutes in seconds

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 12,
  four: 16,
  five: 24,
  six: 32,
} as const;

export const MaxContentWidth = 800;

export const homeAccent = '#3b82f6';
export const awayAccent = '#ef4444';

// ─── Haptics ───────────────────────────────────────────────────────────────────

export const triggerHaptic = (type: 'light' | 'medium' | 'success') => {
  if (Platform.OS !== 'web') {
    try {
      if (type === 'light') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } else if (type === 'medium') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } else if (type === 'success') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    } catch {
      // Safe fallback
    }
  }
};
