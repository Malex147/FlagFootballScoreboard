import { useRouter } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icons';
import { MatchRow } from '@/components/match-row';
import { Button, Card, Screen, SectionLabel, Txt } from '@/components/ui';
import { Fonts, Radius, Space, displayFont, tabularNums } from '@/constants/theme';
import { useClock } from '@/hooks/use-clock';
import { formatClock } from '@/lib/format';
import { MatchState, TeamId } from '@/lib/types';
import { useMatch } from '@/state/match';
import { useSettings } from '@/state/settings';

export default function HomeScreen() {
  const router = useRouter();
  const { colors, fs } = useSettings();
  const { match, saved } = useMatch();
  const recent = saved.slice(0, 3);

  return (
    <Screen>
      {/* End-zone lettering. */}
      <View style={styles.endZone}>
        <Text style={[displayFont, styles.endZoneText, { color: colors.chalk, fontSize: fs(64), lineHeight: fs(78) }]}>FLAGSCORE</Text>
        <View style={[styles.endLine, { backgroundColor: colors.chalk }]} />
      </View>

      {match ? (
        <LiveMatch match={match} onOpen={() => router.push('/match')} />
      ) : (
        <View style={styles.kickoff}>
          <Txt center size={17} weight="semibold" style={{ lineHeight: 24 }}>
            Pon nombre y color a los equipos y empieza a llevar el marcador desde la banda.
          </Txt>
          <Button label="Nuevo partido" icon="ball" variant="accent" size="lg" onPress={() => router.push('/new-match')} style={{ alignSelf: 'stretch' }} />
        </View>
      )}

      {match ? <Button label="Empezar otro partido" icon="plus" variant="ghost" onPress={() => router.push('/new-match')} /> : null}

      {recent.length > 0 ? (
        <>
          <View style={styles.sectionRow}>
            <SectionLabel>Últimos partidos</SectionLabel>
            {saved.length > recent.length ? (
              <Pressable onPress={() => router.navigate('/history')} hitSlop={8}>
                <Text style={{ color: colors.accent, fontFamily: Fonts.bodyBold, fontSize: fs(15), marginTop: Space.md }}>Ver todas las actas</Text>
              </Pressable>
            ) : null}
          </View>
          {recent.map((m) => (
            <MatchRow key={m.id} match={m} onPress={() => router.push({ pathname: '/acta/[id]', params: { id: m.id } })} />
          ))}
        </>
      ) : null}
    </Screen>
  );
}

function LiveMatch({ match, onOpen }: { match: MatchState; onOpen: () => void }) {
  const { colors, fs } = useSettings();
  const remaining = useClock(match.clock);
  const running = match.clock.runningSince !== null;

  const side = (t: TeamId) => (
    <View style={styles.liveSide}>
      <View style={styles.liveName}>
        <Icon name="pennant" size={18} color={colors.chalk} fill={match[t].color} />
        <Text numberOfLines={1} style={[displayFont, { color: colors.text, fontSize: fs(17), flexShrink: 1 }]}>{match[t].name.toUpperCase()}</Text>
      </View>
      <Text style={[displayFont, tabularNums, { color: colors.text, fontSize: fs(68), lineHeight: fs(80) }]}>{match[t].score}</Text>
    </View>
  );

  return (
    <Card onPress={onOpen} style={{ gap: Space.sm }}>
      <View style={styles.liveHeader}>
        <View style={[styles.liveBadge, { backgroundColor: running ? colors.accent : colors.surfaceHigh }]}>
          <Icon name={running ? 'stopwatch' : 'pause'} size={15} color={running ? colors.onAccent : colors.text} />
          <Text style={{ fontFamily: Fonts.bodyBold, fontSize: fs(13), color: running ? colors.onAccent : colors.text }}>
            {running ? 'En juego' : 'Reloj parado'}
          </Text>
        </View>
        <View style={{ flex: 1 }} />
        <Text style={[displayFont, tabularNums, { color: colors.accent, fontSize: fs(22) }]}>
          {match.period === 3 ? `OT · ronda ${match.ot?.round ?? 1}` : formatClock(remaining)}
        </Text>
      </View>
      <View style={styles.liveScore}>
        {side('home')}
        <Txt display muted size={28}>–</Txt>
        {side('away')}
      </View>
      <Button label="Volver al marcador" icon="arrow-right" variant="primary" size="lg" onPress={onOpen} />
    </Card>
  );
}

const styles = StyleSheet.create({
  endZone: { alignItems: 'center', marginTop: Space.lg, marginBottom: Space.sm },
  endZoneText: { letterSpacing: 4, textAlign: 'center' },
  endLine: { alignSelf: 'stretch', height: 3, opacity: 0.85, marginTop: Space.xs },
  kickoff: { gap: Space.lg, paddingVertical: Space.md },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  liveHeader: { flexDirection: 'row', alignItems: 'center', gap: Space.sm },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: Space.sm + 2, height: 28, borderRadius: Radius.pill },
  liveScore: { flexDirection: 'row', alignItems: 'center' },
  liveSide: { flex: 1, alignItems: 'center' },
  liveName: { flexDirection: 'row', alignItems: 'center', gap: 5, maxWidth: '100%' },
});
