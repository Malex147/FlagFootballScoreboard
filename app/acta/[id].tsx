import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';

import { EventList } from '@/components/event-list';
import { Icon } from '@/components/icons';
import { Button, Card, ConfirmDialog, IconButton, Screen, SectionLabel, Txt } from '@/components/ui';
import { DEFAULT_AWAY_COLOR, DEFAULT_HOME_COLOR, Fonts, Space, displayFont, tabularNums } from '@/constants/theme';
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
      <View style={styles.name}>
        <Icon name="pennant" size={20} color={colors.chalk} fill={teams[t].color} />
        <Text numberOfLines={1} style={[displayFont, { color: colors.text, fontSize: fs(18), flexShrink: 1 }]}>{teams[t].name.toUpperCase()}</Text>
      </View>
      <Text style={[displayFont, tabularNums, { color: winner && winner !== t ? colors.textMuted : colors.text, fontSize: fs(80), lineHeight: fs(94) }]}>
        {t === 'home' ? m.homeScore : m.awayScore}
      </Text>
    </View>
  );

  return (
    <Screen edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.header}>
        <IconButton icon="chevron-left" label="Volver" onPress={close} />
        <Txt display size={26} style={{ flex: 1 }}>Acta</Txt>
        <IconButton icon="share" label="Compartir resultado" onPress={share} />
      </View>

      <View style={styles.score}>
        {side('home')}
        {side('away')}
      </View>
      <View style={[styles.result, { backgroundColor: winner ? colors.accent : colors.surfaceHigh }]}>
        <Icon name={winner ? 'trophy' : 'equals'} size={20} color={winner ? colors.onAccent : colors.text} />
        <Text style={[displayFont, { color: winner ? colors.onAccent : colors.text, fontSize: fs(20) }]}>
          {winner ? `Gana ${teams[winner].name}` : 'Empate'}
        </Text>
      </View>
      <Txt muted center size={14} weight="semibold">
        {m.wentToOvertime ? `${m.date}, decidido en la prórroga` : m.date}
      </Txt>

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

      <SectionLabel>Jugada a jugada</SectionLabel>
      <EventList events={m.history} teams={teams} />

      <Button label="Borrar acta" icon="trash" variant="ghost" onPress={() => setConfirmDelete(true)} style={{ marginTop: Space.lg }} />

      <ConfirmDialog
        visible={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => { deleteSaved(m.id); close(); }}
        title="¿Borrar esta acta?"
        message="Desaparecerá del historial y no se puede recuperar."
        confirmLabel="Borrar"
      />
    </Screen>
  );
}

function StatRow({ label, home, away, header }: { label: string; home: string; away: string; header?: boolean }) {
  const { colors, fs } = useSettings();
  const cell = (v: string) => (
    <Text
      numberOfLines={1}
      style={[tabularNums, styles.cell, header ? { color: colors.textMuted, fontSize: fs(13), fontFamily: Fonts.bodyBold } : [displayFont, { color: colors.text, fontSize: fs(20) }]]}
    >
      {v}
    </Text>
  );
  return (
    <View style={[styles.statRow, !header && { borderTopWidth: 1.5, borderTopColor: colors.border, borderStyle: 'dashed' }]}>
      <Text style={{ flex: 1.4, color: colors.text, fontSize: fs(15), fontFamily: Fonts.bodySemi }}>{label}</Text>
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
  score: { flexDirection: 'row', alignItems: 'flex-start', marginTop: Space.sm },
  side: { flex: 1, alignItems: 'center' },
  name: { flexDirection: 'row', alignItems: 'center', gap: 5, maxWidth: '100%' },
  result: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Space.sm, alignSelf: 'center', paddingHorizontal: Space.lg, height: 40, borderRadius: 999 },
  statRow: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
  cell: { flex: 1, textAlign: 'center' },
});
