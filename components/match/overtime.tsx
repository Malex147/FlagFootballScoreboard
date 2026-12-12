import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Radius, Space } from '@/constants/theme';
import { haptic } from '@/lib/haptics';
import { MatchState, OtResult, TeamId } from '@/lib/types';
import { useSettings } from '@/state/settings';
import { Button, Card, Txt } from '../ui';

interface OvertimePanelProps {
  match: MatchState;
  onResult: (team: TeamId, result: OtResult) => void;
  onNextRound: () => void;
  onFinish: (winner: TeamId) => void;
}

/**
 * Alternating conversion attempts. Each round both teams try once;
 * the round decides it when exactly one of them scores.
 */
export function OvertimePanel({ match, onResult, onNextRound, onFinish }: OvertimePanelProps) {
  const { colors } = useSettings();
  const ot = match.ot;
  if (!ot) return null;

  const turn: TeamId | null = ot.home === 'pending' ? 'home' : ot.away === 'pending' ? 'away' : null;
  const winner: TeamId | null =
    turn === null && ot.home !== ot.away ? (ot.home === 'success' ? 'home' : 'away') : null;

  return (
    <Card style={{ gap: Space.lg }}>
      <View style={{ gap: 2 }}>
        <Txt size={12} weight="800" muted caps>{`Prórroga · ronda ${ot.round}`}</Txt>
        <Txt muted size={13}>{`Empate a ${ot.baseScore}. Cada equipo tiene un intento por ronda; el ganador suma +1.`}</Txt>
      </View>

      <View style={styles.row}>
        <AttemptCell team="home" match={match} result={ot.home} active={turn === 'home'} onUndo={() => onResult('home', 'pending')} />
        <AttemptCell team="away" match={match} result={ot.away} active={turn === 'away'} onUndo={() => onResult('away', 'pending')} />
      </View>

      {turn ? (
        <View style={{ gap: Space.sm }}>
          <Txt weight="700" center>{`Intento de ${match[turn].name}`}</Txt>
          <View style={styles.row}>
            <Button label="Anotado" icon="checkmark" variant="primary" color={colors.success} size="lg" style={{ flex: 1 }} onPress={() => onResult(turn, 'success')} />
            <Button label="Fallado" icon="close" variant="danger" size="lg" style={{ flex: 1 }} onPress={() => onResult(turn, 'fail')} />
          </View>
        </View>
      ) : winner ? (
        <View style={{ gap: Space.sm }}>
          <Txt size={18} weight="800" center>{`Gana ${match[winner].name}`}</Txt>
          <Button label="Confirmar resultado" icon="trophy-outline" variant="primary" color={match[winner].color} size="lg" onPress={() => onFinish(winner)} />
        </View>
      ) : (
        <View style={{ gap: Space.sm }}>
          <Txt weight="700" center>Ronda igualada</Txt>
          <Button label={`Empezar ronda ${ot.round + 1}`} icon="refresh" variant="accent" size="lg" onPress={onNextRound} />
        </View>
      )}
    </Card>
  );
}

function AttemptCell({ team, match, result, active, onUndo }: { team: TeamId; match: MatchState; result: OtResult; active: boolean; onUndo: () => void }) {
  const { colors, fs } = useSettings();
  const t = match[team];
  const bg = result === 'success' ? colors.success : result === 'fail' ? colors.danger : colors.surfaceHigh;
  const icon = result === 'success' ? 'checkmark-circle' : result === 'fail' ? 'close-circle' : active ? 'ellipsis-horizontal-circle' : 'time-outline';
  const fg = result === 'pending' ? colors.textMuted : '#FFFFFF';
  return (
    <Pressable
      disabled={result === 'pending'}
      onLongPress={() => { haptic('medium'); onUndo(); }}
      accessibilityHint="Mantén pulsado para corregir"
      style={[styles.cell, { backgroundColor: bg, borderColor: active ? t.color : 'transparent' }]}
    >
      <View style={[styles.cellBar, { backgroundColor: t.color }]} />
      <Text numberOfLines={1} style={{ color: result === 'pending' ? colors.text : '#FFFFFF', fontWeight: '800', fontSize: fs(13), letterSpacing: 1 }}>
        {t.name}
      </Text>
      <Ionicons name={icon} size={26} color={fg} />
      <Text style={{ color: fg, fontSize: fs(12), fontWeight: '700' }}>
        {result === 'success' ? 'Anotado' : result === 'fail' ? 'Fallado' : active ? 'Su turno' : 'Espera'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Space.sm },
  cell: { flex: 1, alignItems: 'center', gap: 4, borderRadius: Radius.lg, paddingBottom: Space.md, borderWidth: 2, overflow: 'hidden' },
  cellBar: { alignSelf: 'stretch', height: 4, marginBottom: Space.sm },
});
