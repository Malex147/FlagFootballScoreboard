import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Radius, Space, displayFont, tabularNums } from '@/constants/theme';
import { eventLabel, formatClock } from '@/lib/format';
import { haptic } from '@/lib/haptics';
import { GameEvent, MatchState, TeamId } from '@/lib/types';
import { useSettings } from '@/state/settings';
import { TeamEditor } from '../team-editor';
import { Button, Dialog, Txt } from '../ui';

// ─── Player number ───────────────────────────────────────────────────────────

export function PlayerNumberDialog({ event, match, onClose, onSave }: { event: GameEvent | null; match: MatchState; onClose: () => void; onSave: (id: string, n: string) => void }) {
  return event ? <PlayerNumberInner key={event.id} event={event} match={match} onClose={onClose} onSave={onSave} /> : null;
}

function PlayerNumberInner({ event, match, onClose, onSave }: { event: GameEvent; match: MatchState; onClose: () => void; onSave: (id: string, n: string) => void }) {
  const { colors, fs } = useSettings();
  const [value, setValue] = useState(event.playerNumber ?? '');
  const team = match[event.team];
  const save = () => { onSave(event.id, value); onClose(); };

  return (
    <Dialog
      visible
      onClose={onClose}
      title="Dorsal"
      message={`${eventLabel(event.type)} de ${team.name}`}
      actions={
        <>
          <Button label="Omitir" variant="secondary" onPress={onClose} style={{ flex: 1 }} />
          <Button label="Guardar" variant="primary" color={team.color} onPress={save} style={{ flex: 1 }} />
        </>
      }
    >
      <TextInput
        value={value}
        onChangeText={(t) => setValue(t.replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
        maxLength={3}
        autoFocus
        placeholder="00"
        placeholderTextColor={colors.textMuted}
        onSubmitEditing={save}
        style={[displayFont, tabularNums, styles.bigInput, { color: colors.text, borderColor: team.color, backgroundColor: colors.surfaceHigh, fontSize: fs(40) }]}
      />
    </Dialog>
  );
}

// ─── Clock ───────────────────────────────────────────────────────────────────

interface ClockDialogProps {
  visible: boolean;
  remaining: number;
  onClose: () => void;
  onAdjust: (seconds: number) => void;
  onSet: (seconds: number) => void;
  onEndPeriod: () => void;
  periodLabel: string;
}

export function ClockDialog({ visible, remaining, onClose, onAdjust, onSet, onEndPeriod, periodLabel }: ClockDialogProps) {
  const { colors, fs } = useSettings();
  const [minutes, setMinutes] = useState('');

  const chip = (label: string, secs: number) => (
    <Pressable
      key={label}
      onPress={() => { haptic('light'); onAdjust(secs); }}
      style={({ pressed }) => [styles.chip, { backgroundColor: colors.surfaceHigh }, pressed && { opacity: 0.7 }]}
    >
      <Text style={[tabularNums, { color: colors.text, fontSize: fs(15), fontWeight: '700' }]}>{label}</Text>
    </Pressable>
  );

  const applyMinutes = () => {
    const m = parseFloat(minutes.replace(',', '.'));
    if (!isNaN(m) && m >= 0) {
      onSet(Math.round(m * 60));
      setMinutes('');
    }
  };

  return (
    <Dialog visible={visible} onClose={onClose} title="Reloj">
      <Text style={[displayFont, tabularNums, { color: colors.text, fontSize: fs(48), textAlign: 'center' }]}>{formatClock(remaining)}</Text>
      <View style={styles.chipRow}>{[chip('−1:00', -60), chip('−0:10', -10), chip('+0:10', 10), chip('+1:00', 60)]}</View>
      <View style={styles.setRow}>
        <TextInput
          value={minutes}
          onChangeText={setMinutes}
          keyboardType="decimal-pad"
          placeholder="Minutos"
          placeholderTextColor={colors.textMuted}
          onSubmitEditing={applyMinutes}
          style={[styles.minInput, { color: colors.text, backgroundColor: colors.surfaceHigh, fontSize: fs(16) }]}
        />
        <Button label="Fijar" onPress={applyMinutes} />
      </View>
      <Button label={`Terminar ${periodLabel.toLowerCase()}`} icon="flag-outline" variant="ghost" onPress={() => { onClose(); onEndPeriod(); }} />
      <Button label="Listo" variant="primary" onPress={onClose} />
    </Dialog>
  );
}

// ─── Edit team ───────────────────────────────────────────────────────────────

export function EditTeamDialog({ team, match, onClose, onSave }: { team: TeamId | null; match: MatchState; onClose: () => void; onSave: (team: TeamId, name: string, color: string) => void }) {
  return team ? <EditTeamInner key={team} team={team} match={match} onClose={onClose} onSave={onSave} /> : null;
}

function EditTeamInner({ team, match, onClose, onSave }: { team: TeamId; match: MatchState; onClose: () => void; onSave: (team: TeamId, name: string, color: string) => void }) {
  const [name, setName] = useState(match[team].name);
  const [color, setColor] = useState(match[team].color);
  const save = () => {
    onSave(team, name.trim() || match[team].name, color);
    onClose();
  };
  return (
    <Dialog
      visible
      onClose={onClose}
      title="Editar equipo"
      actions={
        <>
          <Button label="Cancelar" onPress={onClose} style={{ flex: 1 }} />
          <Button label="Guardar" variant="primary" color={color} onPress={save} style={{ flex: 1 }} />
        </>
      }
    >
      <TeamEditor
        label={team === 'home' ? 'Local' : 'Visitante'}
        name={name}
        color={color}
        placeholder={team === 'home' ? 'LOCAL' : 'VISITANTE'}
        onChangeName={setName}
        onChangeColor={setColor}
      />
    </Dialog>
  );
}

// ─── Match menu ──────────────────────────────────────────────────────────────

type IconName = React.ComponentProps<typeof Ionicons>['name'];

export function MenuDialog({ visible, onClose, items }: { visible: boolean; onClose: () => void; items: { icon: IconName; label: string; danger?: boolean; onPress: () => void }[] }) {
  const { colors, fs } = useSettings();
  return (
    <Dialog visible={visible} onClose={onClose} title="Partido">
      <View style={[styles.menu, { borderColor: colors.border }]}>
        {items.map((it, i) => (
          <Pressable
            key={it.label}
            onPress={() => { haptic('light'); onClose(); it.onPress(); }}
            style={({ pressed }) => [
              styles.menuItem,
              i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
              pressed && { backgroundColor: colors.surfaceHigh },
            ]}
          >
            <Ionicons name={it.icon} size={20} color={it.danger ? colors.danger : colors.text} />
            <Text style={{ color: it.danger ? colors.danger : colors.text, fontSize: fs(16), fontWeight: '600', flex: 1 }}>{it.label}</Text>
            <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
          </Pressable>
        ))}
      </View>
    </Dialog>
  );
}

// ─── Phase transitions ───────────────────────────────────────────────────────

interface PhaseDialogProps {
  match: MatchState;
  visible: boolean;
  onClose: () => void;
  onStartSecondHalf: () => void;
  onStartOvertime: () => void;
  onFinishAsTie: () => void;
  onFinish: () => void;
  onSave: () => void;
  onDiscard: () => void;
}

export function PhaseDialog(p: PhaseDialogProps) {
  const { match } = p;
  const tied = match.home.score === match.away.score;

  if (match.phase === 'halftime') {
    return (
      <Dialog
        visible={p.visible}
        onClose={p.onClose}
        icon="time-outline"
        title="Descanso"
        message="Fin de la primera mitad. Los tiempos muertos se recargan en la segunda."
        actions={
          <>
            <Button label="Luego" onPress={p.onClose} style={{ flex: 1 }} />
            <Button label="2ª mitad" variant="accent" icon="play" onPress={p.onStartSecondHalf} style={{ flex: 1.4 }} />
          </>
        }
      >
        <MiniScore match={match} />
      </Dialog>
    );
  }

  if (match.phase === 'regulation_end') {
    return (
      <Dialog
        visible={p.visible}
        onClose={p.onClose}
        icon={tied ? 'git-compare-outline' : 'flag-outline'}
        title={tied ? 'Empate al final' : 'Fin del tiempo'}
        message={tied ? 'Puedes jugar una prórroga o cerrar el partido en empate.' : 'Cierra el partido para guardar el acta.'}
      >
        <MiniScore match={match} />
        {tied ? (
          <View style={{ gap: Space.sm, marginTop: Space.sm }}>
            <Button label="Jugar prórroga" icon="flash" variant="accent" size="lg" onPress={p.onStartOvertime} />
            <Button label="Terminar en empate" onPress={p.onFinishAsTie} />
          </View>
        ) : (
          <View style={{ gap: Space.sm, marginTop: Space.sm }}>
            <Button label="Cerrar partido" icon="checkmark" variant="primary" size="lg" onPress={p.onFinish} />
          </View>
        )}
        <Button label="Seguir editando" variant="ghost" onPress={p.onClose} />
      </Dialog>
    );
  }

  if (match.phase === 'finished') {
    const winner = match.home.score > match.away.score ? match.home : match.away.score > match.home.score ? match.away : null;
    return (
      <Dialog
        visible={p.visible}
        onClose={p.onClose}
        icon="trophy-outline"
        iconColor={winner?.color}
        title={winner ? `Gana ${winner.name}` : 'Empate'}
        message={match.period === 3 ? 'Decidido en la prórroga.' : 'Partido terminado.'}
      >
        <MiniScore match={match} />
        <View style={{ gap: Space.sm, marginTop: Space.sm }}>
          <Button label="Guardar acta" icon="save-outline" variant="primary" size="lg" onPress={p.onSave} />
          <Button label="Descartar partido" variant="ghost" onPress={p.onDiscard} />
        </View>
      </Dialog>
    );
  }

  return null;
}

export function MiniScore({ match }: { match: MatchState }) {
  const { colors, fs } = useSettings();
  const side = (t: TeamId) => (
    <View style={styles.miniSide}>
      <View style={[styles.miniBar, { backgroundColor: match[t].color }]} />
      <Txt size={12} weight="800" caps numberOfLines={1}>{match[t].name}</Txt>
      <Text style={[displayFont, tabularNums, { color: colors.text, fontSize: fs(40) }]}>{match[t].score}</Text>
    </View>
  );
  return (
    <View style={[styles.mini, { backgroundColor: colors.surfaceHigh }]}>
      {side('home')}
      <Txt muted weight="700">–</Txt>
      {side('away')}
    </View>
  );
}

const styles = StyleSheet.create({
  bigInput: {
    alignSelf: 'center',
    width: 150,
    textAlign: 'center',
    borderWidth: 2,
    borderRadius: Radius.lg,
    paddingVertical: Space.sm,
  },
  chipRow: { flexDirection: 'row', gap: Space.sm },
  chip: { flex: 1, height: 44, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  setRow: { flexDirection: 'row', gap: Space.sm },
  minInput: { flex: 1, borderRadius: Radius.md, paddingHorizontal: Space.md, minHeight: 48, fontWeight: '600' },
  menu: { borderRadius: Radius.lg, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: Space.md, paddingHorizontal: Space.lg, minHeight: 54 },
  mini: { flexDirection: 'row', alignItems: 'center', borderRadius: Radius.lg, padding: Space.md, gap: Space.sm },
  miniSide: { flex: 1, alignItems: 'center', gap: 2 },
  miniBar: { width: 28, height: 4, borderRadius: 2, marginBottom: 4 },
});
