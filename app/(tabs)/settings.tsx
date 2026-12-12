import React, { useState } from 'react';
import { Linking, View } from 'react-native';
import Constants from 'expo-constants';

import { Button, Card, ConfirmDialog, Divider, Screen, ScreenHeader, SectionLabel, Segmented, Stepper, ToggleRow, Txt } from '@/components/ui';
import { Space } from '@/constants/theme';
import { useMatch } from '@/state/match';
import { FontScale, ThemePref, useSettings } from '@/state/settings';

export default function SettingsScreen() {
  const { settings, update } = useSettings();
  const { saved, clearSaved } = useMatch();
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <Screen>
      <ScreenHeader title="Ajustes" />

      <SectionLabel>Aspecto</SectionLabel>
      <Card>
        <View style={{ gap: Space.sm }}>
          <Txt weight="bold">Luz del campo</Txt>
          <Segmented<ThemePref>
            value={settings.theme}
            onChange={(theme) => update({ theme })}
            options={[
              { value: 'light', label: 'De día' },
              { value: 'dark', label: 'De noche' },
              { value: 'system', label: 'Automático' },
            ]}
          />
        </View>
        <View style={{ gap: Space.sm }}>
          <Txt weight="bold">Tamaño del texto</Txt>
          <Segmented<FontScale>
            value={settings.fontScale}
            onChange={(fontScale) => update({ fontScale })}
            options={[
              { value: 'small', label: 'Pequeño' },
              { value: 'medium', label: 'Normal' },
              { value: 'large', label: 'Grande' },
            ]}
          />
        </View>
      </Card>

      <SectionLabel>Partidos nuevos</SectionLabel>
      <Card style={{ gap: Space.sm }}>
        <Stepper label="Duración de cada mitad" value={settings.halfMinutes} onChange={(halfMinutes) => update({ halfMinutes })} min={1} max={40} suffix=" min" />
        <Divider />
        <Stepper label="Tiempos muertos por mitad" value={settings.timeoutsPerHalf} onChange={(timeoutsPerHalf) => update({ timeoutsPerHalf })} min={0} max={4} />
      </Card>

      <SectionLabel>Durante el partido</SectionLabel>
      <Card style={{ gap: Space.sm }}>
        <ToggleRow
          label="Pedir dorsal al anotar"
          hint="Si lo apagas, puedes ponerlo después desde la última jugada."
          value={settings.askPlayerNumber}
          onChange={(askPlayerNumber) => update({ askPlayerNumber })}
        />
        <Divider />
        <ToggleRow label="Vibración" hint="Solo en la app instalada, no en el navegador." value={settings.haptics} onChange={(haptics) => update({ haptics })} />
        <Divider />
        <ToggleRow
          label="Pantalla siempre encendida"
          hint="Mientras estás en el marcador."
          value={settings.keepAwake}
          onChange={(keepAwake) => update({ keepAwake })}
        />
      </Card>

      <SectionLabel>Datos</SectionLabel>
      <Card style={{ gap: Space.sm }}>
        <Button
          label={saved.length ? `Borrar todas las actas (${saved.length})` : 'No hay actas guardadas'}
          icon="trash"
          variant="ghost"
          disabled={saved.length === 0}
          onPress={() => setConfirmClear(true)}
        />
        <Button
          label="Reglamento IFAF"
          icon="link"
          variant="ghost"
          onPress={() => Linking.openURL('https://www.americanfootball.sport/ifaf-rules/')}
        />
      </Card>

      <Txt muted center size={13} style={{ marginTop: Space.md }}>
        {`FlagScore ${Constants.expoConfig?.version ?? ''}`}
      </Txt>

      <ConfirmDialog
        visible={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={clearSaved}
        title="¿Borrar todas las actas?"
        message={`Se borrarán ${saved.length} actas y no se pueden recuperar.`}
        confirmLabel="Borrar todo"
      />
    </Screen>
  );
}
