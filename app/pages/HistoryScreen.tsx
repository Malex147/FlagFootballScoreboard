import React from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  TextInput,
  StyleSheet,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Theme,
  SavedMatch,
  Spacing,
  MaxContentWidth,
  homeAccent,
  awayAccent,
  triggerHaptic,
} from './_types';

interface HistoryScreenProps {
  theme: Theme;
  fontScale: 'small' | 'medium' | 'large';
  savedMatches: SavedMatch[];
  expandedMatchId: string | null;
  historySearchQuery: string;
  onSetHistorySearchQuery: (q: string) => void;
  onSetExpandedMatchId: (id: string | null) => void;
  onDeleteMatch: (id: string) => void;
}

export default function HistoryScreen({
  theme,
  fontScale,
  savedMatches,
  expandedMatchId,
  historySearchQuery,
  onSetHistorySearchQuery,
  onSetExpandedMatchId,
  onDeleteMatch,
}: HistoryScreenProps) {
  const getScaledSize = (base: number) => {
    const scaleFactor = fontScale === 'small' ? 0.85 : fontScale === 'large' ? 1.15 : 1.0;
    return Math.round(base * scaleFactor);
  };

  return (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
      <View style={styles.tabHeader}>
        <Text style={[styles.tabTitle, { color: theme.text, fontSize: getScaledSize(24) }]}>
          Partidos Guardados
        </Text>
        <Text style={[styles.tabSubtitle, { color: theme.textSecondary, fontSize: getScaledSize(14) }]}>
          Lista de encuentros finalizados.
        </Text>
      </View>

      {savedMatches.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="folder-open-outline" size={64} color={theme.textSecondary} style={{ marginBottom: 16 }} />
          <Text style={[styles.emptyTitle, { color: theme.text, fontSize: getScaledSize(16) }]}>
            Historial vacío
          </Text>
          <Text style={[styles.emptySubtitle, { color: theme.textSecondary, fontSize: getScaledSize(13) }]}>
            Cuando completes un partido, aparecerá en esta sección de forma permanente.
          </Text>
        </View>
      ) : (
        <>
          {/* Search Bar */}
          <View style={[styles.searchBarContainer, { backgroundColor: theme.backgroundElement }]}>
            <Ionicons name="search-outline" size={18} color={theme.textSecondary} style={{ marginRight: 8 }} />
            <TextInput
              style={[styles.searchInput, { color: theme.text, fontSize: getScaledSize(13) }]}
              placeholder="Buscar por nombre de equipo..."
              placeholderTextColor={theme.textSecondary}
              value={historySearchQuery}
              onChangeText={onSetHistorySearchQuery}
              clearButtonMode="while-editing"
            />
            {historySearchQuery.length > 0 && (
              <Pressable onPress={() => { triggerHaptic('light'); onSetHistorySearchQuery(''); }} style={{ padding: 4 }}>
                <Ionicons name="close-circle" size={16} color={theme.textSecondary} />
              </Pressable>
            )}
          </View>

          {(() => {
            const filteredMatches = savedMatches.filter((match) => {
              const query = historySearchQuery.toLowerCase().trim();
              if (!query) return true;
              return (
                match.homeName.toLowerCase().includes(query) ||
                match.awayName.toLowerCase().includes(query)
              );
            });

            if (filteredMatches.length === 0) {
              return (
                <View style={styles.emptyContainer}>
                  <Ionicons name="search-outline" size={48} color={theme.textSecondary} style={{ marginBottom: 16 }} />
                  <Text style={[styles.emptyTitle, { color: theme.text, fontSize: getScaledSize(16) }]}>
                    Sin resultados
                  </Text>
                  <Text style={[styles.emptySubtitle, { color: theme.textSecondary, fontSize: getScaledSize(13) }]}>
                    {`No encontramos ningún partido que coincida con "${historySearchQuery}".`}
                  </Text>
                </View>
              );
            }

            return (
              <View style={styles.savedMatchesList}>
                {filteredMatches.map((match) => {
                  const isExpanded = expandedMatchId === match.id;
                  const homeWinner = match.homeScore > match.awayScore;
                  const awayWinner = match.awayScore > match.homeScore;
                  const isTie = match.homeScore === match.awayScore;

                  return (
                    <View key={match.id} style={[styles.matchHistoryCard, { backgroundColor: theme.backgroundElement }]}>
                      <View style={styles.matchHistoryCardHeader}>
                        <Text style={[styles.matchHistoryDate, { color: theme.textSecondary, fontSize: getScaledSize(11) }]}>
                          {match.date}
                        </Text>
                        <Pressable
                          style={({ pressed }) => [styles.deleteMatchBtn, pressed && styles.pressed]}
                          onPress={() => onDeleteMatch(match.id)}
                        >
                          <Ionicons name="trash" size={16} color="#ef4444" />
                        </Pressable>
                      </View>

                      <View style={styles.matchHistoryScoresRow}>
                        <View style={styles.matchHistoryTeamCol}>
                          <Text
                            style={[styles.matchHistoryTeamName, { color: homeAccent, fontSize: getScaledSize(14) }, homeWinner && { fontWeight: '900' }]}
                            numberOfLines={1}
                          >
                            {match.homeName}
                          </Text>
                          <Text style={[styles.matchHistoryTeamScore, { color: theme.text, fontSize: getScaledSize(24) }]}>
                            {match.homeScore}
                          </Text>
                        </View>

                        <Text style={[styles.matchHistoryVs, { color: theme.textSecondary, fontSize: getScaledSize(12) }]}>vs</Text>

                        <View style={styles.matchHistoryTeamCol}>
                          <Text
                            style={[styles.matchHistoryTeamName, { color: awayAccent, fontSize: getScaledSize(14) }, awayWinner && { fontWeight: '900' }]}
                            numberOfLines={1}
                          >
                            {match.awayName}
                          </Text>
                          <Text style={[styles.matchHistoryTeamScore, { color: theme.text, fontSize: getScaledSize(24) }]}>
                            {match.awayScore}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.matchHistoryOutcomeRow}>
                        <Text style={[styles.matchOutcomeText, { color: theme.text, fontSize: getScaledSize(12) }]}>
                          {isTie ? '🤝 Empate reglamentario' : homeWinner ? `🏆 Ganador: ${match.homeName}` : `🏆 Ganador: ${match.awayName}`}
                        </Text>

                        <Pressable
                          style={({ pressed }) => [styles.expandDetailsBtn, { backgroundColor: theme.backgroundSelected }, pressed && styles.pressed]}
                          onPress={() => {
                            triggerHaptic('light');
                            onSetExpandedMatchId(isExpanded ? null : match.id);
                          }}
                        >
                          <Text style={[styles.expandDetailsText, { color: theme.text, fontSize: getScaledSize(11) }]}>
                            {isExpanded ? 'Ocultar jugadas' : 'Ver jugadas'}
                          </Text>
                          <Ionicons name={isExpanded ? 'chevron-up' : 'chevron-down'} size={12} color={theme.text} style={{ marginLeft: 4 }} />
                        </Pressable>
                      </View>

                      {isExpanded && (
                        <View style={[styles.matchHistoryDetailsPanel, { borderTopColor: theme.backgroundSelected }]}>
                          {match.history.length === 0 ? (
                            <Text style={[styles.emptyHistory, { color: theme.textSecondary, fontSize: getScaledSize(11) }]}>
                              No hay jugadas registradas en el acta.
                            </Text>
                          ) : (
                            match.history.map((log) => (
                              <View key={log.id} style={styles.historyLogItem}>
                                <Text style={[styles.historyLogTime, { color: theme.textSecondary, fontSize: getScaledSize(11) }]}>
                                  [{log.time}]
                                </Text>
                                <Text style={[styles.historyLogTeam, { color: log.team === 'home' ? homeAccent : awayAccent, fontSize: getScaledSize(11) }]}>
                                  {log.team === 'home' ? match.homeName : match.awayName}
                                </Text>
                                <Text style={[styles.historyLogAction, { color: theme.text, fontSize: getScaledSize(11) }]}>
                                  {log.type === 'TD' ? 'TOUCHDOWN (+6)' : log.type === 'PAT_1' ? 'XP (+1)' : 'XP/SF (+2)'}
                                  {log.playerNumber ? ` (Dorsal #${log.playerNumber})` : ''}
                                </Text>
                              </View>
                            ))
                          )}
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            );
          })()}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: { flex: 1, width: '100%' },
  scrollContent: {
    paddingHorizontal: Spacing.four, paddingTop: Spacing.four,
    paddingBottom: Spacing.six, maxWidth: MaxContentWidth,
    alignSelf: 'center', width: '100%', gap: Spacing.three,
  },
  tabHeader: { marginBottom: Spacing.two, gap: Spacing.half },
  tabTitle: { fontWeight: '900' },
  tabSubtitle: { lineHeight: 18 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.five, alignSelf: 'center', maxWidth: 400 },
  emptyTitle: { fontWeight: 'bold', marginBottom: Spacing.one, textAlign: 'center' },
  emptySubtitle: { textAlign: 'center', lineHeight: 18 },
  searchBarContainer: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, borderRadius: Spacing.two, borderWidth: 1, borderColor: 'rgba(156, 163, 175, 0.15)', marginBottom: Spacing.two },
  searchInput: { flex: 1, paddingVertical: 0 },
  savedMatchesList: { gap: Spacing.one },
  matchHistoryCard: { padding: Spacing.four, borderRadius: Spacing.three, borderWidth: 1, borderColor: 'rgba(156, 163, 175, 0.1)', gap: Spacing.two, marginBottom: Spacing.two },
  matchHistoryCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  matchHistoryDate: { fontWeight: '700' },
  deleteMatchBtn: { padding: Spacing.one },
  matchHistoryScoresRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.four },
  matchHistoryTeamCol: { flex: 1, alignItems: 'center' },
  matchHistoryTeamName: { textAlign: 'center', marginBottom: Spacing.half },
  matchHistoryTeamScore: { fontWeight: 'bold' },
  matchHistoryVs: { fontWeight: 'bold', fontStyle: 'italic', marginTop: Spacing.three },
  matchHistoryOutcomeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: 'rgba(156, 163, 175, 0.15)', paddingTop: Spacing.two, marginTop: Spacing.one },
  matchOutcomeText: { fontWeight: 'bold' },
  expandDetailsBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.half, paddingHorizontal: Spacing.two, borderRadius: Spacing.one },
  expandDetailsText: { fontWeight: '700' },
  matchHistoryDetailsPanel: { marginTop: Spacing.two, borderTopWidth: 1, paddingTop: Spacing.two, gap: Spacing.one },
  historyLogItem: { flexDirection: 'row', gap: Spacing.two, paddingVertical: Spacing.half },
  historyLogTime: { fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace', fontWeight: 'bold' },
  historyLogTeam: { fontWeight: 'bold' },
  historyLogAction: { flex: 1 },
  emptyHistory: { textAlign: 'center', paddingVertical: Spacing.two, fontStyle: 'italic' },
  pressed: { opacity: 0.75 },
});
