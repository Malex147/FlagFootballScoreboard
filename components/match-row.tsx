import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { DEFAULT_AWAY_COLOR, DEFAULT_HOME_COLOR, Radius, Space, displayFont, tabularNums } from '@/constants/theme';
import { haptic } from '@/lib/haptics';
import { SavedMatch } from '@/lib/types';
import { useSettings } from '@/state/settings';

/** Compact result card used in the history list and on the home screen. */
export function MatchRow({ match, onPress }: { match: SavedMatch; onPress: () => void }) {
  const { colors, fs } = useSettings();
  const homeWon = match.homeScore > match.awayScore;
  const awayWon = match.awayScore > match.homeScore;

  const line = (name: string, score: number, color: string, won: boolean, lost: boolean) => (
    <View style={styles.line}>
      <View style={[styles.bar, { backgroundColor: color }]} />
      <Text numberOfLines={1} style={{ flex: 1, color: lost ? colors.textMuted : colors.text, fontSize: fs(15), fontWeight: won ? '800' : '600' }}>
        {name}
      </Text>
      <Text style={[displayFont, tabularNums, { color: lost ? colors.textMuted : colors.text, fontSize: fs(22) }]}>{score}</Text>
    </View>
  );

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => { haptic('light'); onPress(); }}
      style={({ pressed }) => [styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && { opacity: 0.8 }]}
    >
      <View style={{ flex: 1, gap: 6 }}>
        {line(match.homeName, match.homeScore, match.homeColor ?? DEFAULT_HOME_COLOR, homeWon, awayWon)}
        {line(match.awayName, match.awayScore, match.awayColor ?? DEFAULT_AWAY_COLOR, awayWon, homeWon)}
        <Text style={{ color: colors.textMuted, fontSize: fs(12), marginTop: 2 }}>
          {match.date}
          {match.wentToOvertime ? ' · prórroga' : ''}
          {!homeWon && !awayWon ? ' · empate' : ''}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.md,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: Space.lg,
  },
  line: { flexDirection: 'row', alignItems: 'center', gap: Space.sm },
  bar: { width: 4, height: 18, borderRadius: 2 },
});
