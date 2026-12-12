import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons';
import { Fonts } from '@/constants/theme';
import { haptic } from '@/lib/haptics';
import { useSettings } from '@/state/settings';

export default function TabsLayout() {
  const { colors, fs } = useSettings();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenListeners={{ tabPress: () => haptic('light') }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.solid,
          borderTopColor: colors.border,
          borderTopWidth: 2,
          height: 66 + insets.bottom,
          paddingTop: 6,
          paddingBottom: insets.bottom + 6,
        },
        tabBarLabelStyle: { fontSize: fs(14), lineHeight: fs(18), fontFamily: Fonts.display, letterSpacing: 0.3 },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Partido', tabBarIcon: ({ color }) => <Icon name="ball" size={26} color={color} /> }}
      />
      <Tabs.Screen
        name="history"
        options={{ title: 'Actas', tabBarIcon: ({ color }) => <Icon name="clipboard" size={26} color={color} /> }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: 'Ajustes', tabBarIcon: ({ color }) => <Icon name="whistle" size={26} color={color} /> }}
      />
    </Tabs>
  );
}
