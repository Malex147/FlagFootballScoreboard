import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';

import { EventList } from '@/components/event-list';
import { Button, Card, ConfirmDialog, IconButton, Screen, SectionLabel, Txt } from '@/components/ui';
import { DEFAULT_AWAY_COLOR, DEFAULT_HOME_COLOR, Space, displayFont, tabularNums } from '@/constants/theme';
import { eventLabel } from '@/lib/format';
import { SavedMatch, TeamId } from '@/lib/types';
import { useMatch } from '@/state/match';
import { useSettings } from '@/state/settings';

export default function ActaScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, fs } = useSettings();
  const { saved, loaded, deleteSaved } = useMatch();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const m = saved.find((x) => x.id === id);
  if (!loaded) return null;
  if (!m) return <Redirect href="/history" />;

  const teams = {
    home: { name: m.homeName, color: m.homeColor ?? DEFAULT_HOME_COLOR },
    away: { name: m.awayName, color: m.awayColor ?? DEFAULT_AWAY_COLOR },
  };
  const winner: TeamId | null = m.homeScore > m.awayScore ? 'home' : m.awayScore > m.homeScore ? 'away' : null;

  const close = () => (router.canGoBack() ? router.back() : router.replace('/history'));

  const share = async () => {
    try {
      await Share.share({ message: summary(m) });
    } catch {
      // Sharing not available (e.g. some browsers).
    }
  };

  const side = (t: TeamId) => (
    <View style={styles.side}>
      <View style={[styles.bar, { backgroundColor: teams[t].color }]} />
      <Txt size={13} weight="800" caps numberOfLines={1} center>{teams[t].name}</Txt>
      <Text style={[displayFont, tabularNums, { color: winner && winner !== t ? colors.textMuted : colors.text, fontSize: fs(56) }]}>
        {t === 'home' ? m.homeScore : m.awayScore}
      </Text>
    </View>
  );

  return (
    <Screen edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.header}>
        <IconButton icon="chevron-back" label="Volver" onPress={close} />
        <Txt size={18} weight="800" style={{ flex: 1 }}>Acta del partido</Txt>
        <IconButton icon="share-outline" label="Compartir resultado" onPress={share} />
      </View>

      <Card style={{ gap: Space.sm }}>
        <View style={styles.score}>
          {side('home')}
          <Txt muted size={20} weight="700">–</Txt>
          {side('away')}
        </View>
        <Txt muted center size={13}>
          {`${m.date}${m.wentToOvertime ? ' · decidido en prórroga' : ''}`}
        </Txt>
        <Txt center weight="700" color={winner ? teams[winner].color : colors.text}>
          {winner ? `Gana ${teams[winner].name}` : 'Empate'}
        </Txt>
      </Card>

      <SectionLabel>Resumen</SectionLabel>
      <Card style={{ gap: 0, paddingVertical: Space.sm }}>
        <StatRow label="" home={teams.home.name} away={teams.away.name} header />
        {(['TD', 'PAT_1', 'PAT_2', 'SAFETY', 'TIMEOUT'] as const).map((type) => (
          <StatRow
            key={type}
            label={eventLabel(type)}
            home={String(m.history.filter((e) => e.team === 'home' && e.type === type).length)}
            away={String(m.history.filter((e) => e.team === 'away' && e.type === type).length)}
          />
        ))}
      </Card>

      <SectionLabel>Jugadas</SectionLabel>
      <EventList events={m.history} teams={teams} />

      <Button label="Eliminar acta" icon="trash-outline" variant="ghost" onPress={() => setConfirmDelete(true)} style={{ marginTop: Space.lg }} />

      <ConfirmDialog
        visible={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => { deleteSaved(m.id); close(); }}
        title="¿Eliminar este acta?"
        message="Se borrará del historial y no se puede recuperar."
        confirmLabel="Eliminar"
      />
    </Screen>
  );
}

function StatRow({ label, home, away, header }: { label: string; home: string; away: string; header?: boolean }) {
  const { colors, fs } = useSettings();
  const cell = (v: string) => (
    <Text numberOfLines={1} style={[tabularNums, styles.cell, { color: header ? colors.textMuted : colors.text, fontSize: fs(header ? 11 : 15), fontWeight: header ? '800' : '700' }]}>
      {header ? v.toUpperCase() : v}
    </Text>
  );
  return (
    <View style={[styles.statRow, !header && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border }]}>
      <Text style={{ flex: 1.4, color: colors.textMuted, fontSize: fs(14) }}>{label}</Text>
      {cell(home)}
      {cell(away)}
    </View>
  );
}

function summary(m: SavedMatch): string {
  const lines = [`${m.homeName} ${m.homeScore} – ${m.awayScore} ${m.awayName}`, m.date];
  const scoring = [...m.history].reverse().filter((e) => e.points > 0);
  if (scoring.length) {
    lines.push('');
    for (const e of scoring) {
      const team = e.team === 'home' ? m.homeName : m.awayName;
      lines.push(`${e.time} ${team}: ${eventLabel(e.type)}${e.playerNumber ? ` (#${e.playerNumber})` : ''}`);
    }
  }
  return lines.join('\n');
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: Space.md },
  score: { flexDirection: 'row', alignItems: 'center' },
  side: { flex: 1, alignItems: 'center', gap: 2 },
  bar: { width: 32, height: 4, borderRadius: 2, marginBottom: Space.xs },
  statRow: { flexDirection: 'row', alignItems: 'center', minHeight: 40 },
  cell: { flex: 1, textAlign: 'center' },
});
