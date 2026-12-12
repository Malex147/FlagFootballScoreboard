import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { TeamEditor } from '@/components/team-editor';
import { Button, Card, ConfirmDialog, IconButton, Screen, ScreenHeader, Stepper, Txt } from '@/components/ui';
import { DEFAULT_AWAY_COLOR, DEFAULT_HOME_COLOR, Space } from '@/constants/theme';
import { haptic } from '@/lib/haptics';
import { useMatch } from '@/state/match';
import { useSettings } from '@/state/settings';

export default function NewMatchScreen() {
  const router = useRouter();
  const { colors, settings } = useSettings();
  const { match, startMatch } = useMatch();

  const [homeName, setHomeName] = useState('');
  const [awayName, setAwayName] = useState('');
  const [homeColor, setHomeColor] = useState<string>(DEFAULT_HOME_COLOR);
  const [awayColor, setAwayColor] = useState<string>(DEFAULT_AWAY_COLOR);
  const [halfMinutes, setHalfMinutes] = useState(settings.halfMinutes);
  const [timeouts, setTimeouts] = useState(settings.timeoutsPerHalf);
  const [confirmReplace, setConfirmReplace] = useState(false);

  const swap = () => {
    haptic('light');
    setHomeName(awayName); setAwayName(homeName);
    setHomeColor(awayColor); setAwayColor(homeColor);
  };

  const start = () => {
    haptic('success');
    startMatch({
      homeName: homeName.trim() || 'LOCAL',
      awayName: awayName.trim() || 'VISITANTE',
      homeColor,
      awayColor,
      halfMinutes,
      timeoutsPerHalf: timeouts,
    });
    router.replace('/match');
  };

  return (
    <Screen edges={['top', 'bottom', 'left', 'right']}>
      <ScreenHeader
        title="Nuevo partido"
        subtitle="Equipos y reglas del encuentro"
        right={<IconButton icon="close" label="Cerrar" onPress={() => router.back()} />}
      />

      <Card>
        <TeamEditor label="Local" name={homeName} color={homeColor} placeholder="LOCAL" onChangeName={setHomeName} onChangeColor={setHomeColor} />
        <View style={styles.swapRow}>
          <View style={[styles.line, { backgroundColor: colors.border }]} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Intercambiar equipos"
            onPress={swap}
            style={({ pressed }) => [styles.swap, { backgroundColor: colors.surfaceHigh, borderColor: colors.border }, pressed && { opacity: 0.7 }]}
          >
            <Ionicons name="swap-vertical" size={18} color={colors.text} />
          </Pressable>
          <View style={[styles.line, { backgroundColor: colors.border }]} />
        </View>
        <TeamEditor label="Visitante" name={awayName} color={awayColor} placeholder="VISITANTE" onChangeName={setAwayName} onChangeColor={setAwayColor} />
      </Card>

      <Card style={{ gap: Space.sm }}>
        <Stepper label="Duración de cada mitad" value={halfMinutes} onChange={setHalfMinutes} min={1} max={40} suffix=" min" />
        <Stepper label="Tiempos muertos por mitad" value={timeouts} onChange={setTimeouts} min={0} max={4} />
      </Card>

      {match ? (
        <Txt muted size={13} center>Hay un partido en curso. Si empiezas otro, se descartará.</Txt>
      ) : null}

      <Button
        label="Empezar partido"
        icon="play"
        variant="accent"
        size="lg"
        onPress={() => (match ? setConfirmReplace(true) : start())}
      />

      <ConfirmDialog
        visible={confirmReplace}
        onClose={() => setConfirmReplace(false)}
        onConfirm={start}
        title="¿Descartar el partido en curso?"
        message={match ? `${match.home.name} ${match.home.score} – ${match.away.score} ${match.away.name} se perderá sin guardarse.` : ''}
        confirmLabel="Empezar nuevo"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  swapRow: { flexDirection: 'row', alignItems: 'center', gap: Space.sm },
  line: { flex: 1, height: StyleSheet.hairlineWidth },
  swap: { width: 40, height: 40, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
});
