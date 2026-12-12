import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { MatchRow } from '@/components/match-row';
import { Button, Card, Screen, ScreenHeader, SectionLabel, Txt } from '@/components/ui';
import { Radius, Space, displayFont, tabularNums } from '@/constants/theme';
import { useClock } from '@/hooks/use-clock';
import { formatClock, periodLabel } from '@/lib/format';
import { MatchState, TeamId } from '@/lib/types';
import { useMatch } from '@/state/match';
import { useSettings } from '@/state/settings';

export default function HomeScreen() {
  const router = useRouter();
  const { colors } = useSettings();
  const { match, saved } = useMatch();
  const recent = saved.slice(0, 3);

  return (
    <Screen>
      <ScreenHeader title="FlagScore" subtitle="Marcador de flag football" />

      {match ? (
        <LiveCard match={match} onOpen={() => router.push('/match')} />
      ) : (
        <Card style={styles.hero}>
          <View style={[styles.heroIcon, { backgroundColor: colors.surfaceHigh }]}>
            <Ionicons name="american-football" size={34} color={colors.accent} />
          </View>
          <Txt size={22} weight="800" center>Listo para el kickoff</Txt>
          <Txt muted center style={{ lineHeight: 21 }}>
            Elige equipos y colores, ajusta la duración y empieza a anotar.
          </Txt>
          <Button label="Nuevo partido" icon="add" variant="accent" size="lg" onPress={() => router.push('/new-match')} style={{ alignSelf: 'stretch', marginTop: Space.sm }} />
        </Card>
      )}

      {match ? <Button label="Empezar otro partido" icon="add" variant="ghost" onPress={() => router.push('/new-match')} /> : null}

      {recent.length > 0 ? (
        <>
          <View style={styles.sectionRow}>
            <SectionLabel>Últimos partidos</SectionLabel>
            {saved.length > recent.length ? (
              <Text onPress={() => router.navigate('/history')} style={{ color: colors.accent, fontWeight: '700', marginTop: Space.md }}>
                Ver todos
              </Text>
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

function LiveCard({ match, onOpen }: { match: MatchState; onOpen: () => void }) {
  const { colors, fs } = useSettings();
  const remaining = useClock(match.clock);
  const running = match.clock.runningSince !== null;

  const side = (t: TeamId) => (
    <View style={styles.liveSide}>
      <View style={[styles.liveBar, { backgroundColor: match[t].color }]} />
      <Txt size={13} weight="800" caps numberOfLines={1}>{match[t].name}</Txt>
      <Text style={[displayFont, tabularNums, { color: colors.text, fontSize: fs(52) }]}>{match[t].score}</Text>
    </View>
  );

  return (
    <Card onPress={onOpen} style={{ gap: Space.lg }}>
      <View style={styles.liveHeader}>
        <View style={[styles.liveDot, { backgroundColor: running ? colors.success : colors.accent }]} />
        <Txt size={12} weight="800" caps color={running ? colors.success : colors.accent}>
          {running ? 'En juego' : 'En pausa'}
        </Txt>
        <View style={{ flex: 1 }} />
        <Txt size={13} weight="700" muted style={tabularNums}>
          {match.period === 3 ? `Prórroga · ronda ${match.ot?.round ?? 1}` : `${periodLabel(match.period)} · ${formatClock(remaining)}`}
        </Txt>
      </View>
      <View style={styles.liveScore}>
        {side('home')}
        <Txt muted size={20} weight="700">–</Txt>
        {side('away')}
      </View>
      <Button label="Volver al marcador" icon="arrow-forward" variant="accent" size="lg" onPress={onOpen} />
    </Card>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingVertical: Space.xl, gap: Space.sm },
  heroIcon: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: Space.sm },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingRight: Space.xs },
  liveHeader: { flexDirection: 'row', alignItems: 'center', gap: Space.sm },
  liveDot: { width: 8, height: 8, borderRadius: 4 },
  liveScore: { flexDirection: 'row', alignItems: 'center' },
  liveSide: { flex: 1, alignItems: 'center', gap: 2 },
  liveBar: { width: 32, height: 4, borderRadius: Radius.sm, marginBottom: Space.xs },
});
