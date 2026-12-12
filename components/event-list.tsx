import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Radius, Space, tabularNums } from '@/constants/theme';
import { eventLabel, eventShort } from '@/lib/format';
import { haptic } from '@/lib/haptics';
import { GameEvent, TeamId } from '@/lib/types';
import { useSettings } from '@/state/settings';
import { Txt } from './ui';

interface EventListProps {
  events: GameEvent[]; // newest first
  teams: Record<TeamId, { name: string; color: string }>;
  onPressEvent?: (e: GameEvent) => void;
  onDeleteEvent?: (e: GameEvent) => void;
  emptyText?: string;
}

/** Play-by-play grouped by period, with a running score on each scoring play. */
export function EventList({ events, teams, onPressEvent, onDeleteEvent, emptyText = 'Sin jugadas registradas.' }: EventListProps) {
  const { colors, fs } = useSettings();

  if (events.length === 0) {
    return <Txt muted center style={{ paddingVertical: Space.xl }}>{emptyText}</Txt>;
  }

  // Running score, computed oldest → newest.
  const running = new Map<string, string>();
  let h = 0;
  let a = 0;
  for (const e of [...events].reverse()) {
    if (e.points > 0) {
      if (e.type === 'OT') {
        // OT win adds one point on top of the tied score.
        if (e.team === 'home') h += 1; else a += 1;
      } else if (e.team === 'home') h += e.points; else a += e.points;
      running.set(e.id, `${h}-${a}`);
    }
  }

  const groups: { period: string; items: GameEvent[] }[] = [];
  for (const e of events) {
    const g = groups[groups.length - 1];
    if (g && g.period === e.period) g.items.push(e);
    else groups.push({ period: e.period, items: [e] });
  }

  return (
    <View style={{ gap: Space.md }}>
      {groups.map((g, gi) => (
        <View key={`${g.period}-${gi}`} style={{ gap: Space.xs }}>
          <Txt size={11} weight="800" muted caps style={{ marginLeft: Space.xs }}>{g.period}</Txt>
          <View style={[styles.group, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {g.items.map((e, i) => {
              const team = teams[e.team];
              const isTimeout = e.type === 'TIMEOUT';
              return (
                <Pressable
                  key={e.id}
                  disabled={!onPressEvent || isTimeout || e.type === 'OT'}
                  onPress={() => { haptic('light'); onPressEvent?.(e); }}
                  style={({ pressed }) => [
                    styles.row,
                    i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
                    pressed && { backgroundColor: colors.surfaceHigh },
                  ]}
                >
                  <Text style={[tabularNums, styles.time, { color: colors.textMuted, fontSize: fs(12) }]}>{e.time}</Text>
                  <View style={[styles.tag, { backgroundColor: isTimeout ? colors.surfaceHigh : team.color }]}>
                    <Text style={{ color: isTimeout ? colors.textMuted : '#FFFFFF', fontSize: fs(11), fontWeight: '800' }}>
                      {eventShort(e.type)}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={1} style={{ color: colors.text, fontSize: fs(14), fontWeight: '700' }}>
                      {team.name}
                      {e.playerNumber ? <Text style={{ color: colors.accent }}>{`  #${e.playerNumber}`}</Text> : null}
                    </Text>
                    <Text numberOfLines={1} style={{ color: colors.textMuted, fontSize: fs(12) }}>
                      {eventLabel(e.type)}
                      {onPressEvent && !isTimeout && e.type !== 'OT' && !e.playerNumber ? ' · toca para añadir dorsal' : ''}
                    </Text>
                  </View>
                  {running.has(e.id) ? (
                    <Text style={[tabularNums, { color: colors.text, fontSize: fs(14), fontWeight: '800' }]}>{running.get(e.id)}</Text>
                  ) : null}
                  {onDeleteEvent ? (
                    <Pressable
                      hitSlop={8}
                      accessibilityLabel="Eliminar jugada"
                      onPress={() => { haptic('medium'); onDeleteEvent(e); }}
                      style={styles.delete}
                    >
                      <Ionicons name="close-circle" size={20} color={colors.textMuted} />
                    </Pressable>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { borderRadius: Radius.lg, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: Space.sm, paddingHorizontal: Space.md, paddingVertical: Space.sm + 2 },
  time: { width: 42, fontWeight: '600' },
  tag: { minWidth: 40, height: 24, borderRadius: Radius.sm - 2, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  delete: { padding: 2 },
});
