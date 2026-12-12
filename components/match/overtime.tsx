import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Fonts, Radius, Space, displayFont } from '@/constants/theme';
import { haptic } from '@/lib/haptics';
import { MatchState, OtResult, TeamId } from '@/lib/types';
import { useSettings } from '@/state/settings';
import { Icon, IconName } from '../icons';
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
  const ot = match.ot;
  if (!ot) return null;

  const turn: TeamId | null = ot.home === 'pending' ? 'home' : ot.away === 'pending' ? 'away' : null;
  const winner: TeamId | null =
    turn === null && ot.home !== ot.away ? (ot.home === 'success' ? 'home' : 'away') : null;

  return (
    <Card style={{ gap: Space.lg }}>
      <Txt muted size={15} center style={{ lineHeight: 21 }}>
        {`Empate a ${ot.baseScore}. Un intento por equipo y ronda; quien anote solo gana por un punto.`}
      </Txt>

      <View style={styles.row}>
        <AttemptCell team="home" match={match} result={ot.home} active={turn === 'home'} onUndo={() => onResult('home', 'pending')} />
        <AttemptCell team="away" match={match} result={ot.away} active={turn === 'away'} onUndo={() => onResult('away', 'pending')} />
      </View>

      {turn ? (
        <View style={{ gap: Space.sm }}>
          <Txt display size={22} center>{`Intento de ${match[turn].name}`}</Txt>
          <View style={styles.row}>
            <Button label="Anotado" icon="check" variant="primary" size="lg" style={{ flex: 1 }} onPress={() => onResult(turn, 'success')} />
            <Button label="Fallado" icon="close" variant="danger" size="lg" style={{ flex: 1 }} onPress={() => onResult(turn, 'fail')} />
          </View>
        </View>
      ) : winner ? (
        <View style={{ gap: Space.sm }}>
          <Txt display size={26} center>{`¡Gana ${match[winner].name}!`}</Txt>
          <Button label="Confirmar resultado" icon="trophy" variant="accent" size="lg" onPress={() => onFinish(winner)} />
        </View>
      ) : (
        <View style={{ gap: Space.sm }}>
          <Txt display size={22} center>Ronda igualada</Txt>
          <Button label={`Empezar ronda ${ot.round + 1}`} icon="refresh" variant="accent" size="lg" onPress={onNextRound} />
        </View>
      )}
    </Card>
  );
}

function AttemptCell({ team, match, result, active, onUndo }: { team: TeamId; match: MatchState; result: OtResult; active: boolean; onUndo: () => void }) {
  const { colors, fs } = useSettings();
  const t = match[team];
  const done = result !== 'pending';
  const bg = result === 'success' ? colors.chalk : result === 'fail' ? colors.danger : 'transparent';
  const fg = result === 'success' ? colors.onChalk : result === 'fail' ? '#FFFFFF' : colors.text;
  const icon: IconName = result === 'success' ? 'check' : result === 'fail' ? 'close' : active ? 'ball' : 'stopwatch';

  return (
    <Pressable
      disabled={!done}
      onLongPress={() => { haptic('medium'); onUndo(); }}
      accessibilityHint="Mantén pulsado para corregir"
      style={[
        styles.cell,
        { backgroundColor: bg, borderColor: active ? colors.accent : done ? bg : colors.border, borderStyle: done || active ? 'solid' : 'dashed' },
      ]}
    >
      <View style={styles.cellName}>
        <Icon name="pennant" size={16} color={done ? fg : colors.chalk} fill={t.color} />
        <Text numberOfLines={1} style={[displayFont, { color: fg, fontSize: fs(16), flexShrink: 1 }]}>{t.name.toUpperCase()}</Text>
      </View>
      <Icon name={icon} size={30} color={active ? colors.accent : fg} />
      <Text style={{ color: active ? colors.accent : fg, fontSize: fs(13), fontFamily: Fonts.bodyBold }}>
        {result === 'success' ? 'Anotado' : result === 'fail' ? 'Fallado' : active ? 'Su turno' : 'Espera'}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: Space.sm },
  cell: { flex: 1, alignItems: 'center', gap: 6, borderRadius: Radius.lg, paddingVertical: Space.md, borderWidth: 2.5 },
  cellName: { flexDirection: 'row', alignItems: 'center', gap: 4, maxWidth: '90%' },
});
