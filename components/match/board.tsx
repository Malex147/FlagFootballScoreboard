import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Radius, Space, displayFont, tabularNums } from '@/constants/theme';
import { eventLabel, formatClock, periodLabel } from '@/lib/format';
import { haptic } from '@/lib/haptics';
import { GameEvent, MatchState, ScoreType, TeamId } from '@/lib/types';
import { useSettings } from '@/state/settings';
import { Txt } from '../ui';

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

export function Scoreboard({ match, remaining, compact, onToggleClock, onClockPress, onTeamPress, onTeamLongPress }: ScoreboardProps) {
  const { colors, fs } = useSettings();
  const running = match.clock.runningSince !== null;
  const isOt = match.period === 3;
  const clockColor = remaining === 0 ? colors.danger : remaining <= 60_000 ? colors.accent : colors.text;

  const centerLabel =
    match.phase === 'halftime' ? 'DESCANSO'
    : match.phase === 'regulation_end' ? 'FINAL'
    : match.phase === 'finished' ? 'FINAL'
    : periodLabel(match.period);

  return (
    <View style={[styles.board, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <TeamColumn team="home" match={match} compact={compact} onPress={onTeamPress} onLongPress={onTeamLongPress} />

      <View style={styles.center}>
        <Txt size={11} weight="800" muted caps numberOfLines={1}>{centerLabel}</Txt>
        {isOt ? (
          <>
            <Text style={[displayFont, { color: colors.accent, fontSize: fs(compact ? 24 : 28) }]}>OT</Text>
            <Txt size={13} weight="700" muted>{`Ronda ${match.ot?.round ?? 1}`}</Txt>
          </>
        ) : (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ajustar reloj"
              onPress={() => { haptic('light'); onClockPress(); }}
              hitSlop={6}
            >
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[displayFont, tabularNums, { color: clockColor, fontSize: fs(compact ? 26 : 32), letterSpacing: 0.5 }]}
              >
                {formatClock(remaining)}
              </Text>
            </Pressable>
            {match.phase === 'playing' ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={running ? 'Pausar reloj' : 'Iniciar reloj'}
                onPress={() => { haptic('medium'); onToggleClock(); }}
                style={({ pressed }) => [
                  styles.playBtn,
                  { backgroundColor: running ? colors.accent : colors.success },
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name={running ? 'pause' : 'play'} size={24} color={running ? colors.onAccent : '#04210F'} style={running ? undefined : { marginLeft: 3 }} />
              </Pressable>
            ) : (
              <View style={[styles.playBtn, { backgroundColor: colors.surfaceHigh }]}>
                <Ionicons name="flag" size={20} color={colors.textMuted} />
              </View>
            )}
          </>
        )}
      </View>

      <TeamColumn team="away" match={match} compact={compact} onPress={onTeamPress} onLongPress={onTeamLongPress} />
    </View>
  );
}

function TeamColumn({ team, match, compact, onPress, onLongPress }: { team: TeamId; match: MatchState; compact?: boolean; onPress: (t: TeamId) => void; onLongPress: (t: TeamId) => void }) {
  const { colors, fs } = useSettings();
  const t = match[team];
  const hasBall = match.possession === team;
  const isOt = match.period === 3;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t.name}, ${t.score} puntos. Toca para dar la posesión; mantén pulsado para editar`}
      onPress={() => { haptic('light'); onPress(team); }}
      onLongPress={() => { haptic('medium'); onLongPress(team); }}
      style={({ pressed }) => [styles.team, pressed && { opacity: 0.85 }]}
    >
      <View style={[styles.colorBar, { backgroundColor: t.color }]} />
      <Text numberOfLines={1} adjustsFontSizeToFit style={[styles.teamName, { color: colors.text, fontSize: fs(14) }]}>
        {t.name}
      </Text>
      <Text style={[displayFont, tabularNums, styles.score, { color: colors.text, fontSize: fs(compact ? 64 : 80), lineHeight: fs(compact ? 70 : 88) }]}>
        {t.score}
      </Text>

      {!isOt ? (
        <View style={styles.pips} accessibilityLabel={`${t.timeouts} tiempos muertos restantes`}>
          {Array.from({ length: match.timeoutsPerHalf }).map((_, i) => (
            <View key={i} style={[styles.pip, { backgroundColor: i < t.timeouts ? colors.text : colors.surfaceHigh }]} />
          ))}
        </View>
      ) : null}

      <View style={[styles.possession, hasBall && { backgroundColor: colors.accent }]}>
        {hasBall ? (
          <>
            <Ionicons name="american-football" size={13} color={colors.onAccent} />
            <Text style={{ color: colors.onAccent, fontSize: fs(11), fontWeight: '800', letterSpacing: 1 }}>ATAQUE</Text>
          </>
        ) : !isOt ? (
          <Text style={{ color: colors.textMuted, fontSize: fs(11), fontWeight: '600' }}>Tocar = balón</Text>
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
              { backgroundColor: active ? colors.accent : colors.surface, borderColor: active ? colors.accent : colors.border },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[tabularNums, { color: active ? colors.onAccent : colors.textMuted, fontSize: fs(15), fontWeight: active ? '800' : '600' }]}>
              {active ? `${d}º down` : `${d}º`}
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

  const small = (type: ScoreType, label: string, pts: string) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} para ${t.name}, ${pts}`}
      onPress={() => { haptic('light'); onScore(team, type); }}
      style={({ pressed }) => [styles.smallBtn, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]}
    >
      <Text style={{ color: colors.text, fontSize: fs(13), fontWeight: '800' }}>{label}</Text>
      <Text style={{ color: colors.textMuted, fontSize: fs(11), fontWeight: '700' }}>{pts}</Text>
    </Pressable>
  );

  return (
    <View style={styles.pad}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Touchdown para ${t.name}, más 6`}
        onPress={() => { haptic('success'); onScore(team, 'TD'); }}
        style={({ pressed }) => [styles.tdBtn, { backgroundColor: t.color }, pressed && styles.pressed]}
      >
        <Text style={{ color: '#FFFFFF', fontSize: fs(22), fontWeight: '900', letterSpacing: 1 }}>TD</Text>
        <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: fs(14), fontWeight: '800' }}>+6</Text>
      </Pressable>
      <View style={styles.smallRow}>
        {small('PAT_1', 'PAT', '+1')}
        {small('PAT_2', 'PAT', '+2')}
        {small('SAFETY', 'SAF', '+2')}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Tiempo muerto para ${t.name}`}
        disabled={t.timeouts === 0 || match.phase !== 'playing'}
        onPress={() => { haptic('medium'); onTimeout(team); }}
        style={({ pressed }) => [styles.timeoutBtn, { opacity: t.timeouts === 0 ? 0.4 : 1 }, pressed && styles.pressed]}
      >
        <Ionicons name="hand-left-outline" size={15} color={colors.textMuted} />
        <Text style={{ color: colors.textMuted, fontSize: fs(13), fontWeight: '600' }}>
          {`Tiempo muerto · ${t.timeouts}`}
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
      <View style={[styles.lastPlay, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Txt muted size={13} style={{ flex: 1 }}>Las jugadas aparecerán aquí</Txt>
      </View>
    );
  }

  const team = match[last.team];
  const canHavePlayer = last.type !== 'TIMEOUT' && last.type !== 'OT';

  return (
    <View style={[styles.lastPlay, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Pressable style={styles.lastInfo} onPress={() => { haptic('light'); onOpenLog(); }} accessibilityRole="button" accessibilityLabel="Ver todas las jugadas">
        <View style={[styles.lastDot, { backgroundColor: team.color }]} />
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={{ color: colors.text, fontSize: fs(14), fontWeight: '700' }}>
            {`${eventLabel(last.type)}${last.points ? ` +${last.points}` : ''}`}
            {last.playerNumber ? <Text style={{ color: colors.accent }}>{`  #${last.playerNumber}`}</Text> : null}
          </Text>
          <Text numberOfLines={1} style={{ color: colors.textMuted, fontSize: fs(12) }}>
            {`${team.name} · ${last.time} · ${match.events.length} jugada${match.events.length === 1 ? '' : 's'}`}
          </Text>
        </View>
      </Pressable>
      {canHavePlayer && !last.playerNumber ? (
        <Pressable onPress={() => { haptic('light'); onAddPlayer(last); }} style={({ pressed }) => [styles.lastBtn, { backgroundColor: colors.surfaceHigh }, pressed && styles.pressed]} accessibilityLabel="Añadir dorsal">
          <Text style={{ color: colors.text, fontSize: fs(13), fontWeight: '700' }}>#</Text>
        </Pressable>
      ) : null}
      <Pressable onPress={() => { haptic('medium'); onUndo(); }} style={({ pressed }) => [styles.lastBtn, { backgroundColor: colors.surfaceHigh }, pressed && styles.pressed]} accessibilityLabel="Deshacer última jugada">
        <Ionicons name="arrow-undo" size={17} color={colors.text} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.75, transform: [{ scale: 0.97 }] },
  board: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: Radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  team: { flex: 1, alignItems: 'center', paddingBottom: Space.md, paddingHorizontal: Space.xs },
  colorBar: { width: 44, height: 5, borderRadius: 3, marginTop: Space.md, marginBottom: Space.sm },
  teamName: { fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase', paddingHorizontal: Space.xs },
  score: { textAlign: 'center', marginTop: 2 },
  pips: { flexDirection: 'row', gap: 4, marginTop: 2, height: 4 },
  pip: { width: 16, height: 4, borderRadius: 2 },
  possession: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: Space.sm,
    height: 24,
    paddingHorizontal: Space.sm,
    borderRadius: Radius.pill,
  },
  center: { width: 104, alignItems: 'center', justifyContent: 'center', gap: Space.xs, paddingVertical: Space.md },
  playBtn: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginTop: Space.xs },
  downs: { flexDirection: 'row', gap: Space.sm },
  down: { flex: 1, height: 44, borderRadius: Radius.md, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  pad: { flex: 1, gap: Space.sm },
  tdBtn: { height: 88, borderRadius: Radius.lg, alignItems: 'center', justifyContent: 'center' },
  smallRow: { flexDirection: 'row', gap: 6 },
  smallBtn: { flex: 1, height: 60, borderRadius: Radius.md, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  timeoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 36 },
  lastPlay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.sm,
    borderRadius: Radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    paddingLeft: Space.md,
    paddingRight: Space.sm,
    minHeight: 58,
  },
  lastInfo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Space.sm, paddingVertical: Space.sm },
  lastDot: { width: 10, height: 10, borderRadius: 5 },
  lastBtn: { width: 42, height: 42, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
});
