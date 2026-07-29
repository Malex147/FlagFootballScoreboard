import React from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Theme,
  SavedMatch,
  AppTab,
  Spacing,
  MaxContentWidth,
  homeAccent,
  triggerHaptic,
} from './_types';

interface HomeScreenProps {
  theme: Theme;
  fontScale: 'small' | 'medium' | 'large';
  isMatchActive: boolean;
  homeName: string;
  awayName: string;
  homeScore: number;
  awayScore: number;
  period: number;
  timeLeft: number;
  savedMatches: SavedMatch[];
  onStartNewMatch: () => void;
  onNavigate: (tab: AppTab) => void;
}

const getPeriodText = (p: number) => {
  switch (p) {
    case 1: return '1ª MITAD';
    case 2: return '2ª MITAD';
    case 3: return 'PRÓRROGA';
    default: return 'MITAD';
  }
};

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export default function HomeScreen({
  theme,
  fontScale,
  isMatchActive,
  homeName,
  awayName,
  homeScore,
  awayScore,
  period,
  timeLeft,
  savedMatches,
  onStartNewMatch,
  onNavigate,
}: HomeScreenProps) {
  const getScaledSize = (base: number) => {
    const scaleFactor = fontScale === 'small' ? 0.85 : fontScale === 'large' ? 1.15 : 1.0;
    return Math.round(base * scaleFactor);
  };

  return (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
      <View style={styles.tabHeader}>
        <Text style={[styles.tabTitle, { color: theme.text, fontSize: getScaledSize(24) }]}>
          Bienvenido
        </Text>
        <Text style={[styles.tabSubtitle, { color: theme.textSecondary, fontSize: getScaledSize(14) }]}>
          Marcador oficial de Flag Football.
        </Text>
      </View>

      {isMatchActive ? (
        <View style={[styles.activeMatchCard, { backgroundColor: theme.backgroundElement }]}>
          <View style={styles.cardHeaderPulse}>
            <View style={styles.pulseDot} />
            <Text style={[styles.pulseText, { fontSize: getScaledSize(11) }]}>PARTIDO EN CURSO</Text>
          </View>

          <Text style={[styles.activeMatchTitle, { color: theme.text, fontSize: getScaledSize(18) }]}>
            {homeName} vs {awayName}
          </Text>
          <Text style={[styles.activeMatchScoreText, { color: theme.text, fontSize: getScaledSize(32) }]}>
            {homeScore} - {awayScore}
          </Text>
          <Text style={[styles.activeMatchDetailsText, { color: theme.textSecondary, fontSize: getScaledSize(12) }]}>
            {getPeriodText(period)} • Reloj: {formatTime(timeLeft)}
          </Text>

          <Pressable
            style={({ pressed }) => [styles.resumeButton, pressed && styles.pressed]}
            onPress={() => onNavigate('match')}
          >
            <Ionicons name="play" size={16} color="#ffffff" style={{ marginRight: 6 }} />
            <Text style={[styles.resumeBtnText, { fontSize: getScaledSize(14) }]}>Reanudar Marcador</Text>
          </Pressable>
        </View>
      ) : (
        <View style={[styles.welcomeCard, { backgroundColor: theme.backgroundElement }]}>
          <View style={styles.welcomeIconWrapper}>
            <Ionicons name="american-football" size={48} color={homeAccent} />
          </View>
          <Text style={[styles.welcomeCardTitle, { color: theme.text, fontSize: getScaledSize(18) }]}>
            Listo para el Kickoff
          </Text>
          <Text style={[styles.welcomeCardDesc, { color: theme.textSecondary, fontSize: getScaledSize(13) }]}>
            Presiona el botón inferior para configurar el tiempo e iniciar un nuevo encuentro.
          </Text>

          <Pressable
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
            onPress={onStartNewMatch}
          >
            <Ionicons name="add-circle" size={18} color="#ffffff" style={{ marginRight: 8 }} />
            <Text style={[styles.primaryBtnText, { fontSize: getScaledSize(14) }]}>Nuevo Partido</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.statsGrid}>
        <Pressable
          style={[styles.statBox, { backgroundColor: theme.backgroundElement, width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.four }]}
          onPress={() => {
            triggerHaptic('light');
            onNavigate('history');
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
            <Ionicons name="list" size={24} color="#eab308" />
            <View>
              <Text style={[styles.statLbl, { color: theme.text, fontWeight: 'bold', fontSize: getScaledSize(14), marginTop: 0 }]}>
                Historial de Partidos
              </Text>
              <Text style={{ color: theme.textSecondary, fontSize: getScaledSize(12), marginTop: 2 }}>
                {savedMatches.length} {savedMatches.length === 1 ? 'partido guardado' : 'partidos guardados'}
              </Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: { flex: 1, width: '100%' },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Spacing.six,
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    width: '100%',
    gap: Spacing.three,
  },
  tabHeader: { marginBottom: Spacing.two, gap: Spacing.half },
  tabTitle: { fontWeight: '900' },
  tabSubtitle: { lineHeight: 18 },
  welcomeCard: {
    padding: Spacing.five,
    borderRadius: Spacing.three,
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 1,
    borderColor: 'rgba(156, 163, 175, 0.1)',
  },
  welcomeIconWrapper: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.one,
  },
  welcomeCardTitle: { fontWeight: 'bold' },
  welcomeCardDesc: { textAlign: 'center', lineHeight: 18, paddingHorizontal: Spacing.one },
  primaryBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#3b82f6',
    paddingVertical: Spacing.three, paddingHorizontal: Spacing.five,
    borderRadius: Spacing.two, marginTop: Spacing.two, justifyContent: 'center',
  },
  primaryBtnText: { color: '#ffffff', fontWeight: 'bold' },
  activeMatchCard: {
    padding: Spacing.four, borderRadius: Spacing.three, alignItems: 'center',
    borderWidth: 1.5, borderColor: 'rgba(59, 130, 246, 0.4)', gap: Spacing.two,
  },
  cardHeaderPulse: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one, marginBottom: Spacing.half },
  pulseDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#10b981' },
  pulseText: { color: '#10b981', fontWeight: '900', letterSpacing: 1.5 },
  activeMatchTitle: { fontWeight: 'bold', textAlign: 'center' },
  activeMatchScoreText: { fontWeight: '900', letterSpacing: 2 },
  activeMatchDetailsText: { fontWeight: '600' },
  resumeButton: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#10b981',
    paddingVertical: Spacing.three, paddingHorizontal: Spacing.five,
    borderRadius: Spacing.two, marginTop: Spacing.two,
    alignSelf: 'stretch', justifyContent: 'center',
  },
  resumeBtnText: { color: '#ffffff', fontWeight: 'bold' },
  statsGrid: { flexDirection: 'row', gap: Spacing.two, marginTop: Spacing.one },
  statBox: {
    flex: 1, padding: Spacing.three, borderRadius: Spacing.three,
    alignItems: 'center', borderWidth: 1, borderColor: 'rgba(156, 163, 175, 0.1)',
  },
  statLbl: { fontWeight: '700', marginTop: Spacing.half },
  pressed: { opacity: 0.75 },
});
