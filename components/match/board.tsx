import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Fonts, Radius, Space, displayFont, tabularNums } from '@/constants/theme';
import { eventLabel, formatClock } from '@/lib/format';
import { haptic } from '@/lib/haptics';
import { GameEvent, MatchState, ScoreType, TeamId } from '@/lib/types';
import { useSettings } from '@/state/settings';
import { Icon } from '../icons';
import { Txt } from '../ui';

const periodShort = (p: 1 | 2 | 3) => (p === 1 ? '1ª mitad' : p === 2 ? '2ª mitad' : 'Prórroga');

// ─── Scoreboard ──────────────────────────────────────────────────────────────

interface ScoreboardProps {
  match: MatchState;
  remaining: number;
  compact?: boolean;
  onToggleClock: () => void;
  onClockPress: () => void;
  onTeamPress: (team: TeamId) => void;
  onTeamLongPress: (team: TeamId) => void;
}

/** Painted straight onto the field: no panel, just chalk-white numbers. */
export function Scoreboard({ match, remaining, compact, onToggleClock, onClockPress, onTeamPress, onTeamLongPress }: ScoreboardProps) {
  const { colors, fs } = useSettings();
  const running = match.clock.runningSince !== null;
  const isOt = match.period === 3;
  const clockColor = remaining === 0 ? colors.danger : colors.accent;

  const label =
    match.phase === 'halftime' ? 'Descanso'
    : match.phase === 'regulation_end' || match.phase === 'finished' ? 'Final'
    : periodShort(match.period);

  return (
    <View>
      <View style={styles.board}>
        <TeamColumn team="home" match={match} compact={compact} onPress={onTeamPress} onLongPress={onTeamLongPress} />

        <View style={styles.center}>
          <Txt weight="bold" muted size={14}>{label}</Txt>
          {isOt ? (
            <>
              <Text style={[displayFont, { color: colors.accent, fontSize: fs(compact ? 34 : 40) }]}>OT</Text>
              <Txt weight="bold" size={14}>{`Ronda ${match.ot?.round ?? 1}`}</Txt>
            </>
          ) : (
            <>
              <Pressable accessibilityRole="button" accessibilityLabel="Ajustar reloj" onPress={() => { haptic('light'); onClockPress(); }} hitSlop={8}>
                <Text numberOfLines={1} adjustsFontSizeToFit style={[displayFont, tabularNums, { color: clockColor, fontSize: fs(compact ? 32 : 40) }]}>
                  {formatClock(remaining)}
                </Text>
              </Pressable>
              {match.phase === 'playing' ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={running ? 'Parar reloj' : 'Poner en marcha el reloj'}
                  onPress={() => { haptic('medium'); onToggleClock(); }}
                  style={({ pressed }) => [
                    styles.playBtn,
                    { backgroundColor: running ? colors.accent : colors.chalk },
                    pressed && styles.pressed,
                  ]}
                >
                  <Icon name={running ? 'pause' : 'play'} size={26} color={running ? colors.onAccent : colors.onChalk} />
                </Pressable>
              ) : (
                <View style={[styles.playBtn, { backgroundColor: colors.surface }]}>
                  <Icon name="penalty" size={24} color={colors.text} fill={colors.accent} />
                </View>
              )}
            </>
          )}
        </View>

        <TeamColumn team="away" match={match} compact={compact} onPress={onTeamPress} onLongPress={onTeamLongPress} />
      </View>
      {/* Line of scrimmage under the board. */}
      <View style={[styles.scrimmage, { borderColor: colors.border }]} />
    </View>
  );
}

function TeamColumn({ team, match, compact, onPress, onLongPress }: { team: TeamId; match: MatchState; compact?: boolean; onPress: (t: TeamId) => void; onLongPress: (t: TeamId) => void }) {
  const { colors, fs } = useSettings();
  const t = match[team];
  const hasBall = match.possession === team;
  const isOt = match.period === 3;
  const size = compact ? 76 : 96;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t.name}, ${t.score} puntos. Toca para darle el balón; mantén pulsado para editar`}
      onPress={() => { haptic('light'); onPress(team); }}
      onLongPress={() => { haptic('medium'); onLongPress(team); }}
      style={({ pressed }) => [styles.team, pressed && { opacity: 0.85 }]}
    >
      <View style={styles.nameRow}>
        <Icon name="pennant" size={22} color={colors.chalk} fill={t.color} />
        <Text numberOfLines={1} adjustsFontSizeToFit style={[displayFont, { color: colors.text, fontSize: fs(19), flexShrink: 1 }]}>
          {t.name.toUpperCase()}
        </Text>
      </View>
      <Text style={[displayFont, tabularNums, { color: colors.text, fontSize: fs(size), lineHeight: fs(size * 1.18) }]}>
        {t.score}
      </Text>

      {!isOt ? (
        <View style={styles.timeouts} accessibilityLabel={`${t.timeouts} tiempos muertos`}>
          {Array.from({ length: match.timeoutsPerHalf }).map((_, i) => (
            <View key={i} style={[styles.pip, { backgroundColor: i < t.timeouts ? colors.chalk : colors.surface }]} />
          ))}
        </View>
      ) : null}

      <View style={[styles.possession, hasBall && { backgroundColor: colors.accent }]}>
        {hasBall ? (
          <>
            <Icon name="ball" size={16} color={colors.onAccent} strokeWidth={2.4} />
            <Text style={{ color: colors.onAccent, fontSize: fs(14), fontFamily: Fonts.display }}>Ataque</Text>
          </>
        ) : !isOt ? (
          <Text style={{ color: colors.textMuted, fontSize: fs(13), fontFamily: Fonts.bodySemi }}>Dar balón</Text>
        ) : null}
      </View>
    </Pressable>
  );
}

// ─── Downs ───────────────────────────────────────────────────────────────────

export function DownSelector({ down, onChange }: { down: number; onChange: (d: number) => void }) {
  const { colors, fs } = useSettings();
  return (
    <View style={styles.downs}>
      {[1, 2, 3, 4].map((d) => {
        const active = d === down;
        return (
          <Pressable
            key={d}
            accessibilityRole="button"
            accessibilityLabel={`${d}º down`}
            accessibilityState={{ selected: active }}
            onPress={() => { haptic('light'); onChange(d); }}
            style={({ pressed }) => [
              styles.down,
              active ? { backgroundColor: colors.accent, borderColor: colors.accent } : { borderColor: colors.border },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[displayFont, { color: active ? colors.onAccent : colors.text, fontSize: fs(active ? 19 : 18) }]}>
              {active ? `Down ${d}` : String(d)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// ─── Score pad ───────────────────────────────────────────────────────────────

interface ScorePadProps {
  team: TeamId;
  match: MatchState;
  onScore: (team: TeamId, type: ScoreType) => void;
  onTimeout: (team: TeamId) => void;
}

export function ScorePad({ team, match, onScore, onTimeout }: ScorePadProps) {
  const { colors, fs } = useSettings();
  const t = match[team];

  const small = (type: ScoreType, pts: string, label: string, a11y: string) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${a11y} para ${t.name}, ${pts}`}
      onPress={() => { haptic('light'); onScore(team, type); }}
      style={({ pressed }) => [styles.smallBtn, { borderColor: colors.border, backgroundColor: colors.surface }, pressed && styles.pressed]}
    >
      <Text style={[displayFont, { color: colors.text, fontSize: fs(21) }]}>{pts}</Text>
      <Text style={{ color: colors.textMuted, fontSize: fs(11), fontFamily: Fonts.bodyBold }}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={styles.pad}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Touchdown para ${t.name}, más 6`}
        onPress={() => { haptic('success'); onScore(team, 'TD'); }}
        style={({ pressed }) => [styles.tdBtn, { backgroundColor: t.color, borderColor: colors.chalk }, pressed && styles.pressed]}
      >
        <Text style={[displayFont, { color: '#FFFFFF', fontSize: fs(30) }]}>TD +6</Text>
      </Pressable>
      <View style={styles.smallRow}>
        {small('PAT_1', '+1', 'PAT', 'Conversión de 1')}
        {small('PAT_2', '+2', 'PAT', 'Conversión de 2')}
        {small('SAFETY', '+2', 'SAFETY', 'Safety')}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Tiempo muerto para ${t.name}`}
        disabled={t.timeouts === 0 || match.phase !== 'playing'}
        onPress={() => { haptic('medium'); onTimeout(team); }}
        style={({ pressed }) => [styles.timeoutBtn, { opacity: t.timeouts === 0 ? 0.45 : 1 }, pressed && styles.pressed]}
      >
        <Icon name="timeout" size={18} color={colors.text} />
        <Text style={{ color: colors.text, fontSize: fs(14), fontFamily: Fonts.bodyBold }}>
          {`Tiempo muerto (${t.timeouts})`}
        </Text>
      </Pressable>
    </View>
  );
}

// ─── Last play ───────────────────────────────────────────────────────────────

interface LastPlayProps {
  match: MatchState;
  onUndo: () => void;
  onAddPlayer: (event: GameEvent) => void;
  onOpenLog: () => void;
}

export function LastPlay({ match, onUndo, onAddPlayer, onOpenLog }: LastPlayProps) {
  const { colors, fs } = useSettings();
  const last = match.events[0];

  if (!last) {
    return (
      <View style={[styles.lastPlay, { backgroundColor: colors.surface }]}>
        <Icon name="clipboard" size={20} color={colors.textMuted} />
        <Txt muted size={15} style={{ flex: 1 }}>Aquí verás la última jugada</Txt>
      </View>
    );
  }

  const team = match[last.team];
  const canHavePlayer = last.type !== 'TIMEOUT' && last.type !== 'OT';

  return (
    <View style={[styles.lastPlay, { backgroundColor: colors.surface }]}>
      <Pressable style={styles.lastInfo} onPress={() => { haptic('light'); onOpenLog(); }} accessibilityRole="button" accessibilityLabel="Ver todas las jugadas">
        <Icon name="pennant" size={20} color={colors.chalk} fill={team.color} />
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={{ color: colors.text, fontSize: fs(16), fontFamily: Fonts.bodyBold }}>
            {`${eventLabel(last.type)}${last.points ? ` +${last.points}` : ''}`}
            {last.playerNumber ? <Text style={{ color: colors.accent }}>{`  #${last.playerNumber}`}</Text> : null}
          </Text>
          <Text numberOfLines={1} style={{ color: colors.textMuted, fontSize: fs(13), fontFamily: Fonts.body }}>
            {last.time === 'OT' ? `${team.name}, en la prórroga` : `${team.name} en el ${last.time}, ${last.period.toLowerCase()}`}
          </Text>
        </View>
      </Pressable>
      {canHavePlayer && !last.playerNumber ? (
        <Pressable onPress={() => { haptic('light'); onAddPlayer(last); }} style={({ pressed }) => [styles.lastBtn, { backgroundColor: colors.surfaceHigh }, pressed && styles.pressed]} accessibilityLabel="Añadir dorsal">
          <Text style={[displayFont, { color: colors.text, fontSize: fs(18) }]}>#</Text>
        </Pressable>
      ) : null}
      <Pressable onPress={() => { haptic('medium'); onUndo(); }} style={({ pressed }) => [styles.lastBtn, { backgroundColor: colors.surfaceHigh }, pressed && styles.pressed]} accessibilityLabel="Deshacer última jugada">
        <Icon name="undo" size={20} color={colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.75, transform: [{ scale: 0.97 }] },
  board: { flexDirection: 'row', alignItems: 'flex-start', paddingTop: Space.xs },
  team: { flex: 1, alignItems: 'center', paddingHorizontal: 2 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 5, maxWidth: '100%' },
  timeouts: { flexDirection: 'row', gap: 5, height: 5, marginTop: -2 },
  pip: { width: 18, height: 5, borderRadius: 2 },
  possession: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: Space.sm,
    height: 28,
    paddingHorizontal: Space.md,
    borderRadius: Radius.pill,
  },
  center: { width: 112, alignItems: 'center', gap: 2, paddingTop: Space.lg },
  playBtn: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center', marginTop: Space.xs },
  scrimmage: { marginTop: Space.md, borderTopWidth: 2, borderStyle: 'dashed', opacity: 0.6 },
  downs: { flexDirection: 'row', gap: Space.sm },
  down: { flex: 1, height: 46, borderRadius: Radius.md, borderWidth: 2, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  pad: { flex: 1, gap: Space.sm },
  tdBtn: { height: 92, borderRadius: Radius.lg, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  smallRow: { flexDirection: 'row', gap: 6 },
  smallBtn: { flex: 1, height: 60, borderRadius: Radius.md, borderWidth: 2, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  timeoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, height: 40 },
  lastPlay: { flexDirection: 'row', alignItems: 'center', gap: Space.sm, borderRadius: Radius.lg, paddingLeft: Space.md, paddingRight: Space.sm, minHeight: 62 },
  lastInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Space.sm, paddingVertical: Space.sm },
  lastBtn: { width: 44, height: 44, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
});
