import React from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Theme,
  Spacing,
  MaxContentWidth,
  homeAccent,
  triggerHaptic,
} from './_types';

interface SettingsScreenProps {
  theme: Theme;
  fontScale: 'small' | 'medium' | 'large';
  appTheme: 'light' | 'dark' | 'system';
  onThemeChange: (t: 'light' | 'dark' | 'system') => void;
  onScaleChange: (s: 'small' | 'medium' | 'large') => void;
}

export default function SettingsScreen({
  theme,
  fontScale,
  appTheme,
  onThemeChange,
  onScaleChange,
}: SettingsScreenProps) {
  const getScaledSize = (base: number) => {
    const scaleFactor = fontScale === 'small' ? 0.85 : fontScale === 'large' ? 1.15 : 1.0;
    return Math.round(base * scaleFactor);
  };

  return (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
      <View style={styles.tabHeader}>
        <Text style={[styles.tabTitle, { color: theme.text, fontSize: getScaledSize(24) }]}>
          Ajustes
        </Text>
        <Text style={[styles.tabSubtitle, { color: theme.textSecondary, fontSize: getScaledSize(14) }]}>
          Personaliza temas y tamaños de texto.
        </Text>
      </View>

      {/* Theme selector */}
      <View style={[styles.settingsConfigCard, { backgroundColor: theme.backgroundElement }]}>
        <Text style={[styles.settingsConfigTitle, { color: theme.text, fontSize: getScaledSize(14) }]}>
          Tema Visual
        </Text>
        <Text style={[styles.settingsConfigDesc, { color: theme.textSecondary, fontSize: getScaledSize(12) }]}>
          Fuerza el tema claro, oscuro o sincronízalo con la configuración del dispositivo.
        </Text>
        <View style={styles.settingsSelectRow}>
          {(['light', 'dark', 'system'] as const).map((t) => (
            <Pressable
              key={t}
              style={[styles.settingsSelectBtn, { backgroundColor: theme.background }, appTheme === t && { borderColor: homeAccent, borderWidth: 2 }]}
              onPress={() => onThemeChange(t)}
            >
              <Text style={[styles.settingsSelectBtnText, { color: theme.text, fontSize: getScaledSize(12) }, appTheme === t && { fontWeight: 'bold' }]}>
                {t === 'light' ? 'Claro' : t === 'dark' ? 'Oscuro' : 'Sistema'}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Font scale selector */}
      <View style={[styles.settingsConfigCard, { backgroundColor: theme.backgroundElement }]}>
        <Text style={[styles.settingsConfigTitle, { color: theme.text, fontSize: getScaledSize(14) }]}>
          Escala de Texto
        </Text>
        <Text style={[styles.settingsConfigDesc, { color: theme.textSecondary, fontSize: getScaledSize(12) }]}>
          Modifica el tamaño de la tipografía y botones de marcadores para una mejor visibilidad en el campo.
        </Text>
        <View style={styles.settingsSelectRow}>
          {(['small', 'medium', 'large'] as const).map((s) => (
            <Pressable
              key={s}
              style={[styles.settingsSelectBtn, { backgroundColor: theme.background }, fontScale === s && { borderColor: homeAccent, borderWidth: 2 }]}
              onPress={() => onScaleChange(s)}
            >
              <Text style={[styles.settingsSelectBtnText, { color: theme.text, fontSize: getScaledSize(12) }, fontScale === s && { fontWeight: 'bold' }]}>
                {s === 'small' ? 'Pequeño' : s === 'medium' ? 'Normal' : 'Grande'}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Info card */}
      <View style={[styles.infoCard, { backgroundColor: theme.backgroundElement }]}>
        <Ionicons name="information-circle-outline" size={24} color={homeAccent} />
        <Text style={[styles.infoCardTitle, { color: theme.text, fontSize: getScaledSize(14) }]}>
          FlagScore v2.0.0
        </Text>
        <Text style={[styles.infoCardDesc, { color: theme.textSecondary, fontSize: getScaledSize(12), marginBottom: Spacing.two }]}>
          Marcador digital para Flag Football.
        </Text>
        <Pressable
          style={({ pressed }) => pressed && styles.pressed}
          onPress={() => {
            triggerHaptic('light');
            Linking.openURL('https://www.americanfootball.sport/ifaf-rules/');
          }}
        >
          <Text style={{ color: homeAccent, fontSize: getScaledSize(12), fontWeight: 'bold', textDecorationLine: 'underline' }}>
            Ver Reglamento Oficial IFAF
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: { flex: 1, width: '100%' },
  scrollContent: {
    paddingHorizontal: Spacing.four, paddingTop: Spacing.four,
    paddingBottom: Spacing.six, maxWidth: MaxContentWidth,
    alignSelf: 'center', width: '100%', gap: Spacing.three,
  },
  tabHeader: { marginBottom: Spacing.two, gap: Spacing.half },
  tabTitle: { fontWeight: '900' },
  tabSubtitle: { lineHeight: 18 },
  settingsConfigCard: { padding: Spacing.four, borderRadius: Spacing.three, borderWidth: 1, borderColor: 'rgba(156, 163, 175, 0.1)', gap: Spacing.one, marginBottom: Spacing.two },
  settingsConfigTitle: { fontWeight: 'bold' },
  settingsConfigDesc: { lineHeight: 16, marginBottom: Spacing.one },
  settingsSelectRow: { flexDirection: 'row', gap: Spacing.two, marginTop: Spacing.one },
  settingsSelectBtn: { flex: 1, paddingVertical: Spacing.two, borderRadius: Spacing.two, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(156, 163, 175, 0.25)' },
  settingsSelectBtnText: { fontWeight: '600' },
  infoCard: { padding: Spacing.four, borderRadius: Spacing.three, alignItems: 'center', gap: Spacing.one, borderWidth: 1, borderColor: 'rgba(156, 163, 175, 0.1)', marginTop: Spacing.one },
  infoCardTitle: { fontWeight: 'bold', marginTop: Spacing.one },
  infoCardDesc: { textAlign: 'center', lineHeight: 18 },
  pressed: { opacity: 0.75 },
});
