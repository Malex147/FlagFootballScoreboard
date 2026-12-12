// Per-weight entry points, so the web build ships only these four font files.
import { Anton_400Regular } from '@expo-google-fonts/anton/400Regular';
import { Barlow_500Medium } from '@expo-google-fonts/barlow/500Medium';
import { Barlow_600SemiBold } from '@expo-google-fonts/barlow/600SemiBold';
import { Barlow_700Bold } from '@expo-google-fonts/barlow/700Bold';
import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import Constants from 'expo-constants';
import { useFonts } from 'expo-font';
import * as NavigationBar from 'expo-navigation-bar';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import 'react-native-reanimated';

import { MatchProvider } from '@/state/match';
import { SettingsProvider, useSettings } from '@/state/settings';

SplashScreen.preventAutoHideAsync().catch(() => {});

function ThemedStack() {
  const { colors } = useSettings();

  // Web build: register the service worker so the app works offline once installed.
  useEffect(() => {
    if (Platform.OS !== 'web' || __DEV__ || !('serviceWorker' in navigator)) return;
    const base = (Constants.expoConfig?.experiments?.baseUrl ?? '').replace(/\/$/, '');
    navigator.serviceWorker.register(`${base}/sw.js`).catch(() => {});
  }, []);

  // White chalk on grass in both day and night: navigation buttons stay light.
  useEffect(() => {
    if (Platform.OS === 'android') NavigationBar.setButtonStyleAsync('light').catch(() => {});
  }, []);

  const navTheme = {
    ...DarkTheme,
    colors: { ...DarkTheme.colors, background: colors.bg, card: colors.solid, text: colors.text, border: colors.border, primary: colors.accent },
  };

  return (
    <ThemeProvider value={navTheme}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="new-match" options={{ presentation: 'modal' }} />
        <Stack.Screen name="match" options={{ gestureEnabled: false }} />
        <Stack.Screen name="acta/[id]" />
      </Stack>
      <StatusBar style="light" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Anton_400Regular, Barlow_500Medium, Barlow_600SemiBold, Barlow_700Bold });
  const ready = fontsLoaded || !!fontError;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <SettingsProvider>
        <MatchProvider>
          <ThemedStack />
        </MatchProvider>
      </SettingsProvider>
    </SafeAreaProvider>
  );
}
