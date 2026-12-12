import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Fonts, Radius, Space, displayFont, tabularNums } from '@/constants/theme';
import { eventLabel, eventShort } from '@/lib/format';
import { haptic } from '@/lib/haptics';
import { GameEvent, TeamId } from '@/lib/types';
import { useSettings } from '@/state/settings';
import { Icon } from './icons';
import { Txt } from './ui';

interface EventListProps {
  events: GameEvent[]; // newest first
  teams: Record<TeamId, { name: string; color: string }>;
  onPressEvent?: (e: GameEvent) => void;
  onDeleteEvent?: (e: GameEvent) => void;
  emptyText?: string;
}

const periodTitle = (p: string) => p.charAt(0) + p.slice(1).toLowerCase();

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
          <Txt display size={18}>{periodTitle(g.period)}</Txt>
          <View style={[styles.group, { backgroundColor: colors.surface }]}>
            {g.items.map((e, i) => {
              const team = teams[e.team];
              const isTimeout = e.type === 'TIMEOUT';
              const editable = !!onPressEvent && !isTimeout && e.type !== 'OT';
              return (
                <Pressable
                  key={e.id}
                  disabled={!editable}
                  onPress={() => { haptic('light'); onPressEvent?.(e); }}
                  style={({ pressed }) => [
                    styles.row,
                    i > 0 && { borderTopWidth: 1.5, borderTopColor: colors.border, borderStyle: 'dashed' },
                    pressed && { backgroundColor: colors.surfaceHigh },
                  ]}
                >
                  <Text style={[displayFont, tabularNums, styles.time, { color: colors.textMuted, fontSize: fs(15) }]}>{e.time}</Text>
                  <View style={[styles.tag, { backgroundColor: isTimeout ? 'transparent' : team.color, borderColor: isTimeout ? colors.border : colors.chalk }]}>
                    {isTimeout ? (
                      <Icon name="timeout" size={14} color={colors.text} />
                    ) : (
                      <Text style={[displayFont, { color: '#FFFFFF', fontSize: fs(13) }]}>{eventShort(e.type)}</Text>
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={1} style={{ color: colors.text, fontSize: fs(16), fontFamily: Fonts.bodyBold }}>
                      {team.name}
                      {e.playerNumber ? <Text style={{ color: colors.accent }}>{`  #${e.playerNumber}`}</Text> : null}
                    </Text>
                    <Text numberOfLines={1} style={{ color: colors.textMuted, fontSize: fs(13), fontFamily: Fonts.body }}>
                      {eventLabel(e.type)}
                      {editable && !e.playerNumber ? ' · toca para poner dorsal' : ''}
                    </Text>
                  </View>
                  {running.has(e.id) ? (
                    <Text style={[displayFont, tabularNums, { color: colors.text, fontSize: fs(19) }]}>{running.get(e.id)}</Text>
                  ) : null}
                  {onDeleteEvent ? (
                    <Pressable hitSlop={8} accessibilityLabel="Borrar jugada" onPress={() => { haptic('medium'); onDeleteEvent(e); }} style={styles.delete}>
                      <Icon name="trash" size={19} color={colors.textMuted} />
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
  group: { borderRadius: Radius.lg, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: Space.sm, paddingHorizontal: Space.md, paddingVertical: Space.sm + 2 },
  time: { width: 46 },
  tag: { minWidth: 44, height: 26, borderRadius: Radius.sm - 2, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  delete: { padding: 4 },
});
