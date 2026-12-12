import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DEFAULT_AWAY_COLOR, DEFAULT_HOME_COLOR, Fonts, Radius, Space, displayFont, tabularNums } from '@/constants/theme';
import { haptic } from '@/lib/haptics';
import { SavedMatch } from '@/lib/types';
import { useSettings } from '@/state/settings';
import { Icon } from './icons';

/** Compact result, like a line on a league standings board. */
export function MatchRow({ match, onPress }: { match: SavedMatch; onPress: () => void }) {
  const { colors, fs } = useSettings();
  const homeWon = match.homeScore > match.awayScore;
  const awayWon = match.awayScore > match.homeScore;

  const line = (name: string, score: number, color: string, won: boolean, lost: boolean) => (
    <View style={styles.line}>
      <Icon name="pennant" size={18} color={colors.chalk} fill={color} />
      <Text numberOfLines={1} style={[displayFont, { flex: 1, color: lost ? colors.textMuted : colors.text, fontSize: fs(19) }]}>
        {name.toUpperCase()}
      </Text>
      {won ? <Icon name="trophy" size={18} color={colors.accent} /> : null}
      <Text style={[displayFont, tabularNums, { color: lost ? colors.textMuted : colors.text, fontSize: fs(28), minWidth: 36, textAlign: 'right' }]}>{score}</Text>
    </View>
  );

  const extra = [match.wentToOvertime && 'prórroga', !homeWon && !awayWon && 'empate'].filter(Boolean).join(', ');

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => { haptic('light'); onPress(); }}
      style={({ pressed }) => [styles.card, { backgroundColor: colors.surface }, pressed && { opacity: 0.8 }]}
    >
      <View style={{ flex: 1, gap: 2 }}>
        {line(match.homeName, match.homeScore, match.homeColor ?? DEFAULT_HOME_COLOR, homeWon, awayWon)}
        {line(match.awayName, match.awayScore, match.awayColor ?? DEFAULT_AWAY_COLOR, awayWon, homeWon)}
        <Text style={{ color: colors.textMuted, fontSize: fs(13), fontFamily: Fonts.bodySemi, marginTop: 4 }}>
          {extra ? `${match.date} (${extra})` : match.date}
        </Text>
      </View>
      <Icon name="chevron-right" size={20} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: Space.md, borderRadius: Radius.lg, padding: Space.lg },
  line: { flexDirection: 'row', alignItems: 'center', gap: Space.sm },
});
