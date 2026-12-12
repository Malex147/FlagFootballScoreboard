import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { Palette, Palettes } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { setHapticsEnabled } from '@/lib/haptics';

export type ThemePref = 'light' | 'dark' | 'system';
export type FontScale = 'small' | 'medium' | 'large';

export interface Settings {
  theme: ThemePref;
  fontScale: FontScale;
  halfMinutes: number;
  timeoutsPerHalf: number;
  haptics: boolean;
  keepAwake: boolean;
  askPlayerNumber: boolean;
}

const DEFAULTS: Settings = {
  theme: 'system',
  fontScale: 'medium',
  halfMinutes: 20,
  timeoutsPerHalf: 2,
  haptics: true,
  keepAwake: true,
  askPlayerNumber: false,
};

// Older versions stored theme and font scale under their own keys.
const KEY = '@ref_settings';
const LEGACY_THEME = '@ref_app_theme';
const LEGACY_SCALE = '@ref_font_scale';

interface SettingsContextValue {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  colors: Palette;
  scheme: 'light' | 'dark';
  /** Scales a font size by the user's text-size preference. */
  fs: (size: number) => number;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const device = useColorScheme() ?? 'dark';
  const [settings, setSettings] = useState<Settings>(DEFAULTS);

  useEffect(() => {
    void (async () => {
      try {
        const [stored, legacyTheme, legacyScale] = await Promise.all([
          AsyncStorage.getItem(KEY),
          AsyncStorage.getItem(LEGACY_THEME),
          AsyncStorage.getItem(LEGACY_SCALE),
        ]);
        const next: Settings = { ...DEFAULTS };
        if (legacyTheme) next.theme = legacyTheme as ThemePref;
        if (legacyScale) next.fontScale = legacyScale as FontScale;
        if (stored) Object.assign(next, JSON.parse(stored));
        setSettings(next);
      } catch {
        // Keep defaults.
      }
    })();
  }, []);

  useEffect(() => setHapticsEnabled(settings.haptics), [settings.haptics]);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const value = useMemo<SettingsContextValue>(() => {
    const scheme = settings.theme === 'system' ? device : settings.theme;
    const factor = settings.fontScale === 'small' ? 0.9 : settings.fontScale === 'large' ? 1.15 : 1;
    return {
      settings,
      update,
      scheme,
      // Light = day game, dark = night game. Both are on grass.
      colors: Palettes[scheme === 'dark' ? 'night' : 'day'],
      fs: (size: number) => Math.round(size * factor),
    };
  }, [settings, update, device]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
