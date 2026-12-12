import { Redirect, useRouter } from 'expo-router';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import React, { useEffect, useState } from 'react';
import { Modal, Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EventList } from '@/components/event-list';
import { FieldBackground } from '@/components/field';
import { DownSelector, LastPlay, ScorePad, Scoreboard } from '@/components/match/board';
import { ClockDialog, EditTeamDialog, MenuDialog, PhaseDialog, PlayerNumberDialog } from '@/components/match/dialogs';
import { OvertimePanel } from '@/components/match/overtime';
import { Button, Card, ConfirmDialog, IconButton, Txt } from '@/components/ui';
import { MaxContentWidth, Space } from '@/constants/theme';
import { useClock } from '@/hooks/use-clock';
import { periodLabel, uid } from '@/lib/format';
import { haptic } from '@/lib/haptics';
import { MatchPhase, ScoreType, TeamId } from '@/lib/types';
import { useMatch } from '@/state/match';
import { useSettings } from '@/state/settings';

/** iOS can't present a Modal while another one is still animating out. */
const afterModal = (fn: () => void) => setTimeout(fn, Platform.OS === 'ios' ? 450 : 0);

/** Keeps the screen on while mounted. Failures (e.g. browser denies wake lock) are ignored. */
function KeepAwake() {
  useEffect(() => {
    activateKeepAwakeAsync('match').catch(() => {});
    return () => { deactivateKeepAwake('match').catch(() => {}); };
  }, []);
  return null;
}

export default function MatchScreen() {
  const router = useRouter();
  const { colors, settings } = useSettings();
  const { loaded, match, dispatch, saveMatch, discardMatch } = useMatch();
  const remaining = useClock(match?.clock);
  const { width, height } = useWindowDimensions();
  const landscape = width > height && width >= 640;

  const [leaving, setLeaving] = useState(false);
  const [dismissedPhase, setDismissedPhase] = useState<MatchPhase | null>(null);
  const [playerEventId, setPlayerEventId] = useState<string | null>(null);
  const [editTeam, setEditTeam] = useState<TeamId | null>(null);
  const [clockOpen, setClockOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [logOpen, setLogOpen] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const running = match?.clock.runningSince != null;
  const phase = match?.phase;

  // The clock ran out: stop and move to the next phase.
  useEffect(() => {
    if (match && running && remaining === 0 && match.phase === 'playing') {
      haptic('warning');
      dispatch({ type: 'END_PERIOD', now: Date.now() });
    }
  }, [match, running, remaining, dispatch]);

  if (!loaded) return <View style={{ flex: 1, backgroundColor: colors.stripeA }} />;
  if (!match) return leaving ? <View style={{ flex: 1, backgroundColor: colors.stripeA }} /> : <Redirect href="/" />;

  const phaseDialogVisible = phase !== 'playing' && dismissedPhase !== phase;
  const isOt = match.period === 3;
  const playerEvent = playerEventId ? match.events.find((e) => e.id === playerEventId) ?? null : null;

  // ── handlers ──
  const onScore = (team: TeamId, scoreType: ScoreType) => {
    const eventId = uid();
    dispatch({ type: 'SCORE', team, scoreType, now: Date.now(), eventId });
    if (settings.askPlayerNumber) setPlayerEventId(eventId);
  };

  const onSave = () => {
    setLeaving(true);
    const id = saveMatch();
    router.replace(id ? { pathname: '/acta/[id]', params: { id } } : '/');
  };

  const onDiscard = () => {
    setLeaving(true);
    discardMatch();
    router.replace('/');
  };

  const closePhaseDialog = () => setDismissedPhase(phase ?? null);

  // ── blocks ──
  const board = (
    <Scoreboard
      match={match}
      remaining={remaining}
      compact={landscape}
      onToggleClock={() => dispatch({ type: 'TOGGLE_CLOCK', now: Date.now() })}
      onClockPress={() => setClockOpen(true)}
      onTeamPress={(team) => !isOt && dispatch({ type: 'SET_POSSESSION', team })}
      onTeamLongPress={setEditTeam}
    />
  );

  const phaseBanner = phase !== 'playing' && !phaseDialogVisible ? (
    <Card style={styles.banner}>
      <Txt display size={20} style={{ flex: 1 }}>
        {phase === 'halftime' ? 'Descanso' : phase === 'regulation_end' ? 'Tiempo cumplido' : 'Partido terminado'}
      </Txt>
      <Button label="Continuar" variant="accent" icon="arrow-right" onPress={() => setDismissedPhase(null)} />
    </Card>
  ) : null;

  const controls = isOt && phase === 'playing' ? (
    <OvertimePanel
      match={match}
      onResult={(team, result) => { haptic('medium'); dispatch({ type: 'OT_RESULT', team, result }); }}
      onNextRound={() => dispatch({ type: 'OT_NEXT_ROUND' })}
      onFinish={(winner) => { haptic('success'); dispatch({ type: 'OT_FINISH', winner }); }}
    />
  ) : (
    <View style={styles.pads}>
      <ScorePad team="home" match={match} onScore={onScore} onTimeout={(team) => dispatch({ type: 'TIMEOUT', team, now: Date.now() })} />
      <ScorePad team="away" match={match} onScore={onScore} onTimeout={(team) => dispatch({ type: 'TIMEOUT', team, now: Date.now() })} />
    </View>
  );

  const downs = !isOt ? <DownSelector down={match.down} onChange={(down) => dispatch({ type: 'SET_DOWN', down })} /> : null;

  const lastPlay = (
    <LastPlay
      match={match}
      onUndo={() => match.events[0] && dispatch({ type: 'REMOVE_EVENT', eventId: match.events[0].id })}
      onAddPlayer={(e) => setPlayerEventId(e.id)}
      onOpenLog={() => setLogOpen(true)}
    />
  );

  const header = (
    <View style={styles.header}>
      <IconButton icon="chevron-left" label="Volver al inicio" onPress={() => router.navigate('/')} />
      <View style={{ flex: 1 }} />
      <IconButton icon="clipboard" label="Ver jugadas" onPress={() => setLogOpen(true)} badge={match.events.length || undefined} />
      <IconButton icon="dots" label="Opciones del partido" onPress={() => setMenuOpen(true)} />
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
    <FieldBackground />
    <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom', 'left', 'right']}>
      {settings.keepAwake ? <KeepAwake /> : null}
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {header}
        {landscape ? (
          <View style={styles.landscape}>
            <View style={{ flex: 1.2, gap: Space.md }}>
              {board}
              {downs}
              {lastPlay}
            </View>
            <View style={{ flex: 1, gap: Space.md }}>
              {phaseBanner}
              {controls}
            </View>
          </View>
        ) : (
          <>
            {board}
            {phaseBanner}
            {downs}
            {controls}
            {lastPlay}
          </>
        )}
      </ScrollView>

      {/* ── Dialogs ── */}
      <PhaseDialog
        match={match}
        visible={phaseDialogVisible}
        onClose={closePhaseDialog}
        onStartSecondHalf={() => { haptic('medium'); dispatch({ type: 'START_SECOND_HALF' }); }}
        onStartOvertime={() => { haptic('medium'); dispatch({ type: 'START_OVERTIME' }); }}
        onFinishAsTie={() => dispatch({ type: 'FINISH' })}
        onFinish={() => dispatch({ type: 'FINISH' })}
        onSave={onSave}
        onDiscard={() => { closePhaseDialog(); afterModal(() => setConfirmDiscard(true)); }}
      />

      <PlayerNumberDialog
        event={playerEvent}
        match={match}
        onClose={() => setPlayerEventId(null)}
        onSave={(eventId, playerNumber) => dispatch({ type: 'SET_PLAYER', eventId, playerNumber })}
      />

      <EditTeamDialog
        team={editTeam}
        match={match}
        onClose={() => setEditTeam(null)}
        onSave={(team, name, color) => dispatch({ type: 'EDIT_TEAM', team, name, color })}
      />

      <ClockDialog
        visible={clockOpen}
        remaining={remaining}
        periodLabel={periodLabel(match.period)}
        onClose={() => setClockOpen(false)}
        onAdjust={(seconds) => dispatch({ type: 'ADJUST_CLOCK', seconds, now: Date.now() })}
        onSet={(seconds) => dispatch({ type: 'SET_CLOCK', seconds })}
        onEndPeriod={() => afterModal(() => dispatch({ type: 'END_PERIOD', now: Date.now() }))}
      />

      <MenuDialog
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        items={[
          { icon: 'edit', label: `Editar ${match.home.name}`, onPress: () => afterModal(() => setEditTeam('home')) },
          { icon: 'edit', label: `Editar ${match.away.name}`, onPress: () => afterModal(() => setEditTeam('away')) },
          ...(!isOt && phase === 'playing'
            ? [
                { icon: 'stopwatch' as const, label: 'Ajustar reloj', onPress: () => afterModal(() => setClockOpen(true)) },
                { icon: 'penalty' as const, label: `Terminar ${periodLabel(match.period).toLowerCase()}`, onPress: () => afterModal(() => dispatch({ type: 'END_PERIOD', now: Date.now() })) },
              ]
            : []),
          { icon: 'trash', label: 'Descartar partido', danger: true, onPress: () => afterModal(() => setConfirmDiscard(true)) },
        ]}
      />

      <ConfirmDialog
        visible={confirmDiscard}
        onClose={() => setConfirmDiscard(false)}
        onConfirm={onDiscard}
        title="¿Descartar partido?"
        message="Se borrará el marcador y todas las jugadas. No se guardará en el historial."
        confirmLabel="Descartar"
      />

      <Modal visible={logOpen} animationType="slide" onRequestClose={() => setLogOpen(false)} presentationStyle={Platform.OS === 'ios' ? 'pageSheet' : undefined}>
        <View style={{ flex: 1 }}>
        <FieldBackground />
        <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
          <View style={[styles.sheetHeader, { borderBottomColor: colors.border }]}>
            <Txt display size={26} style={{ flex: 1 }}>Jugadas</Txt>
            <IconButton icon="close" label="Cerrar" onPress={() => setLogOpen(false)} />
          </View>
          <ScrollView contentContainerStyle={styles.sheetBody}>
            <EventList
              events={match.events}
              teams={{ home: match.home, away: match.away }}
              onPressEvent={(e) => { setLogOpen(false); afterModal(() => setPlayerEventId(e.id)); }}
              onDeleteEvent={(e) => dispatch({ type: 'REMOVE_EVENT', eventId: e.id })}
              emptyText="Todavía no hay jugadas."
            />
          </ScrollView>
        </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: Space.md, gap: Space.md, width: '100%', maxWidth: MaxContentWidth + 280, alignSelf: 'center', flexGrow: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: Space.sm },
  landscape: { flexDirection: 'row', gap: Space.md, alignItems: 'flex-start' },
  pads: { flexDirection: 'row', gap: Space.md },
  banner: { flexDirection: 'row', alignItems: 'center', paddingVertical: Space.md },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', padding: Space.lg, borderBottomWidth: 2 },
  sheetBody: { padding: Space.lg, paddingBottom: Space.xxl, width: '100%', maxWidth: MaxContentWidth, alignSelf: 'center' },
});
