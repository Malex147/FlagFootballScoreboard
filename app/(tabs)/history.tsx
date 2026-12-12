import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { MatchRow } from '@/components/match-row';
import { Card, Screen, ScreenHeader, Txt } from '@/components/ui';
import { Radius, Space } from '@/constants/theme';
import { useMatch } from '@/state/match';
import { useSettings } from '@/state/settings';

export default function HistoryScreen() {
  const router = useRouter();
  const { colors, fs } = useSettings();
  const { saved } = useMatch();
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const filtered = q
    ? saved.filter((m) => m.homeName.toLowerCase().includes(q) || m.awayName.toLowerCase().includes(q))
    : saved;

  return (
    <Screen>
      <ScreenHeader
        title="Historial"
        subtitle={saved.length ? `${saved.length} partido${saved.length === 1 ? '' : 's'} guardado${saved.length === 1 ? '' : 's'}` : undefined}
      />

      {saved.length === 0 ? (
        <Card style={styles.empty}>
          <Ionicons name="albums-outline" size={40} color={colors.textMuted} />
          <Txt size={18} weight="800" center>Aquí irán tus actas</Txt>
          <Txt muted center style={{ lineHeight: 21 }}>
            Al terminar un partido y guardar el acta, aparecerá en esta lista con todas sus jugadas.
          </Txt>
        </Card>
      ) : (
        <>
          <View style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="search" size={18} color={colors.textMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Buscar equipo"
              placeholderTextColor={colors.textMuted}
              style={[styles.searchInput, { color: colors.text, fontSize: fs(15) }]}
            />
            {query ? (
              <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityLabel="Borrar búsqueda">
                <Ionicons name="close-circle" size={18} color={colors.textMuted} />
              </Pressable>
            ) : null}
          </View>

          {filtered.length === 0 ? (
            <Txt muted center style={{ paddingVertical: Space.xl }}>{`Ningún partido con “${query.trim()}”.`}</Txt>
          ) : (
            filtered.map((m) => (
              <MatchRow key={m.id} match={m} onPress={() => router.push({ pathname: '/acta/[id]', params: { id: m.id } })} />
            ))
          )}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', paddingVertical: Space.xxl, gap: Space.sm },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Space.sm,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: Space.md,
    minHeight: 46,
  },
  searchInput: { flex: 1, paddingVertical: Space.sm },
});
