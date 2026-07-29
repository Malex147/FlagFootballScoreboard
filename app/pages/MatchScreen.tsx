import React from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  TextInput,
  StyleSheet,
  Platform,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Theme,
  GameEvent,
  Spacing,
  MaxContentWidth,
  homeAccent,
  awayAccent,
  triggerHaptic,
} from './_types';

interface MatchScreenProps {
  theme: Theme;
  fontScale: 'small' | 'medium' | 'large';
  // match state
  isMatchActive: boolean;
  homeScore: number;
  awayScore: number;
  homeName: string;
  awayName: string;
  possession: 'home' | 'away' | null;
  currentDown: number;
  period: number;
  defaultDuration: number;
  timeLeft: number;
  isRunning: boolean;
  history: GameEvent[];
  showSettings: boolean;
  isEditingHome: boolean;
  isEditingAway: boolean;
  homeInputRef: React.RefObject<TextInput | null>;
  awayInputRef: React.RefObject<TextInput | null>;
  // OT state
  tieScore: number | null;
  currentOtRound: number;
  homeOtResult: 'pending' | 'success' | 'fail';
  awayOtResult: 'pending' | 'success' | 'fail';
  // handlers
  onStartNewMatch: () => void;
  onSetHomeName: (name: string) => void;
  onSetAwayName: (name: string) => void;
  onSetPossession: (team: 'home' | 'away') => void;
  onSetCurrentDown: (d: number) => void;
  onSetIsRunning: (v: boolean) => void;
  onSetTimeLeft: (v: number) => void;
  onSetPeriod: (p: number) => void;
  onSetTieScore: (s: number) => void;
  onSetCurrentOtRound: (r: number) => void;
  onSetHomeOtResult: (r: 'pending' | 'success' | 'fail') => void;
  onSetAwayOtResult: (r: 'pending' | 'success' | 'fail') => void;
  onSetShowSettings: (v: boolean) => void;
  onSetIsEditingHome: (v: boolean) => void;
  onSetIsEditingAway: (v: boolean) => void;
  onScoreChange: (team: 'home' | 'away', points: number, type: 'TD' | 'PAT_1' | 'PAT_2' | 'SAFETY') => void;
  onUndoLast: () => void;
  onUndoEvent: (id: string) => void;
  onAdjustTimer: (secs: number) => void;
  onSetTimerDuration: (mins: number) => void;
  onOtTryResult: (team: 'home' | 'away', outcome: 'success' | 'fail') => void;
  onOtAdvanceRound: () => void;
  onOtFinishShootout: (winner: 'home' | 'away') => void;
  onResetMatch: () => void;
}

const getPeriodText = (p: number) => {
  switch (p) {
    case 1: return '1ª MITAD';
    case 2: return '2ª MITAD';
    case 3: return 'PRÓRROGA';
    default: return 'MITAD';
  }
};

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export default function MatchScreen({
  theme, fontScale, isMatchActive,
  homeScore, awayScore, homeName, awayName,
  possession, currentDown, period, defaultDuration, timeLeft, isRunning,
  history, showSettings, isEditingHome, isEditingAway,
  homeInputRef, awayInputRef,
  tieScore, currentOtRound, homeOtResult, awayOtResult,
  onStartNewMatch,
  onSetHomeName, onSetAwayName, onSetPossession, onSetCurrentDown,
  onSetIsRunning, onSetTimeLeft, onSetPeriod,
  onSetTieScore, onSetCurrentOtRound, onSetHomeOtResult, onSetAwayOtResult,
  onSetShowSettings, onSetIsEditingHome, onSetIsEditingAway,
  onScoreChange, onUndoLast, onUndoEvent,
  onAdjustTimer, onSetTimerDuration,
  onOtTryResult, onOtAdvanceRound, onOtFinishShootout, onResetMatch,
}: MatchScreenProps) {
  const getScaledSize = (base: number) => {
    const scaleFactor = fontScale === 'small' ? 0.85 : fontScale === 'large' ? 1.15 : 1.0;
    return Math.round(base * scaleFactor);
  };

  const screenWidth = Dimensions.get('window').width;
  const isLandscape = screenWidth > 600;
  const timerColor = timeLeft === 0 ? '#ef4444' : '#10b981';

  if (!isMatchActive) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="clipboard-outline" size={64} color={theme.textSecondary} style={{ marginBottom: 16 }} />
        <Text style={[styles.emptyTitle, { color: theme.text, fontSize: getScaledSize(18) }]}>
          No hay ningún partido activo
        </Text>
        <Text style={[styles.emptySubtitle, { color: theme.textSecondary, fontSize: getScaledSize(13) }]}>
          Para activar el marcador de anotación en tiempo real, inicia un nuevo partido.
        </Text>
        <Pressable
          style={({ pressed }) => [styles.primaryBtn, { marginTop: 24 }, pressed && styles.pressed]}
          onPress={onStartNewMatch}
        >
          <Ionicons name="play" size={16} color="#ffffff" style={{ marginRight: 8 }} />
          <Text style={[styles.primaryBtnText, { fontSize: getScaledSize(14) }]}>Iniciar Partido</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.text, fontSize: getScaledSize(16) }]}>
          PARTIDO ACTIVO
        </Text>
        <Pressable
          style={({ pressed }) => [styles.iconButton, { backgroundColor: theme.backgroundElement }, pressed && styles.pressed]}
          onPress={() => { triggerHaptic('light'); onSetShowSettings(!showSettings); }}
        >
          <Ionicons name="settings-outline" size={20} color={theme.text} />
        </Pressable>
      </View>

      {/* Settings panel */}
      {showSettings && (
        <View style={[styles.settingsCard, { backgroundColor: theme.backgroundElement }]}>
          <Text style={[styles.sectionTitle, { color: theme.text, fontSize: getScaledSize(14) }]}>Ajustes de Sesión</Text>

          <Text style={[styles.settingsLabel, { color: theme.textSecondary, fontSize: getScaledSize(12) }]}>Tiempo de duración:</Text>
          <View style={styles.settingsRow}>
            {[10, 12, 15, 20, 25].map((m) => (
              <Pressable
                key={m}
                style={[styles.settingsButton, { backgroundColor: theme.background }, defaultDuration === m * 60 && { borderColor: homeAccent, borderWidth: 1.5 }]}
                onPress={() => onSetTimerDuration(m)}
              >
                <Text style={{ color: theme.text, fontWeight: 'bold', fontSize: getScaledSize(12) }}>{m} min</Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.settingsLabel, { color: theme.textSecondary, marginTop: Spacing.two, fontSize: getScaledSize(12) }]}>
            Periodo Actual:
          </Text>
          <View style={styles.settingsRow}>
            {[1, 2, 3].map((p) => (
              <Pressable
                key={p}
                style={[styles.settingsButton, { backgroundColor: theme.background }, period === p && { borderColor: homeAccent, borderWidth: 1.5 }]}
                onPress={() => {
                  triggerHaptic('light');
                  onSetPeriod(p);
                  if (p === 3) {
                    onSetTieScore(homeScore);
                    onSetCurrentOtRound(1);
                    onSetHomeOtResult('pending');
                    onSetAwayOtResult('pending');
                  }
                }}
              >
                <Text style={{ color: theme.text, fontWeight: 'bold', fontSize: getScaledSize(12) }}>{getPeriodText(p)}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={[styles.settingsLabel, { color: theme.textSecondary, marginTop: Spacing.two, fontSize: getScaledSize(12) }]}>
            Pruebas / Test:
          </Text>
          <View style={styles.settingsRow}>
            <Pressable
              style={[styles.settingsButton, { backgroundColor: theme.background }]}
              onPress={() => { triggerHaptic('light'); onSetTimeLeft(1); onSetIsRunning(false); }}
            >
              <Text style={{ color: '#eab308', fontWeight: 'bold', fontSize: getScaledSize(12) }}>Poner 1 seg</Text>
            </Pressable>
            <Pressable
              style={[styles.settingsButton, { backgroundColor: theme.background }]}
              onPress={() => { triggerHaptic('light'); onSetTimeLeft(10); onSetIsRunning(false); }}
            >
              <Text style={{ color: theme.text, fontWeight: 'bold', fontSize: getScaledSize(12) }}>Poner 10 seg</Text>
            </Pressable>
            <View style={styles.inlineTimeInputRow}>
              <TextInput
                style={[styles.settingsInlineInput, { color: theme.text, borderColor: theme.backgroundSelected, fontSize: getScaledSize(12) }]}
                placeholder="Min"
                placeholderTextColor="#9ca3af"
                keyboardType="numeric"
                maxLength={2}
                onSubmitEditing={(e) => {
                  const mins = parseInt(e.nativeEvent.text, 10);
                  if (!isNaN(mins)) { triggerHaptic('medium'); onSetTimeLeft(mins * 60); }
                }}
              />
              <Text style={{ color: theme.textSecondary, fontSize: getScaledSize(12) }}>min</Text>
            </View>
          </View>

          <Pressable
            style={[styles.resetButton, { backgroundColor: '#ef4444' }]}
            onLongPress={onResetMatch}
            delayLongPress={1200}
          >
            <Text style={[styles.resetButtonText, { fontSize: getScaledSize(13) }]}>Mantén pulsado para reiniciar todo</Text>
          </Pressable>
        </View>
      )}

      {period !== 3 ? (
        <>
          {/* Timer card */}
          <View style={[styles.timerCard, { backgroundColor: theme.backgroundElement }]}>
            <Text style={[styles.periodText, { fontSize: getScaledSize(11) }]}>{getPeriodText(period)}</Text>
            <View style={styles.clockRow}>
              <Pressable style={({ pressed }) => [styles.timerAdjustBtn, pressed && styles.pressed]} onPress={() => onAdjustTimer(-60)}>
                <Ionicons name="remove-circle-outline" size={20} color={theme.textSecondary} />
              </Pressable>
              <Pressable onPress={() => { triggerHaptic('medium'); onSetIsRunning(!isRunning); }} style={styles.clockDisplay}>
                <Text style={[styles.clockText, { color: timerColor, fontSize: getScaledSize(38) }]}>{formatTime(timeLeft)}</Text>
              </Pressable>
              <Pressable style={({ pressed }) => [styles.timerAdjustBtn, pressed && styles.pressed]} onPress={() => onAdjustTimer(60)}>
                <Ionicons name="add-circle-outline" size={20} color={theme.textSecondary} />
              </Pressable>
            </View>
            <View style={styles.timerControls}>
              <Pressable
                style={({ pressed }) => [styles.controlPlayBtn, { backgroundColor: isRunning ? '#eab308' : '#10b981' }, pressed && styles.pressed]}
                onPress={() => { triggerHaptic('medium'); onSetIsRunning(!isRunning); }}
              >
                <View style={styles.rowCentered}>
                  <Ionicons name={isRunning ? 'pause' : 'play'} size={14} color="#ffffff" style={{ marginRight: 6 }} />
                  <Text style={[styles.controlBtnText, { fontSize: getScaledSize(14) }]}>{isRunning ? 'PAUSAR' : 'INICIAR'}</Text>
                </View>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.controlResetBtn, { backgroundColor: theme.background }, pressed && styles.pressed]}
                onPress={() => { triggerHaptic('medium'); onSetIsRunning(false); onSetTimeLeft(defaultDuration); }}
              >
                <View style={styles.rowCentered}>
                  <Ionicons name="refresh" size={14} color={theme.text} style={{ marginRight: 6 }} />
                  <Text style={[styles.controlResetText, { color: theme.text, fontSize: getScaledSize(14) }]}>REINICIAR</Text>
                </View>
              </Pressable>
            </View>
          </View>

          {/* Team cards */}
          <View style={[styles.scoreboardContainer, isLandscape && styles.rowLayout]}>
            {/* HOME */}
            <View style={[styles.teamCard, { backgroundColor: theme.backgroundElement }, isLandscape ? styles.flex1 : styles.fullWidth, possession === 'home' && { borderColor: homeAccent, borderWidth: 2 }]}>
              <Pressable
                style={[styles.possessionToggle, possession === 'home' && { backgroundColor: homeAccent, borderRadius: 12 }]}
                onPress={() => { triggerHaptic('light'); onSetPossession('home'); }}
              >
                <Ionicons name="american-football" size={12} color={possession === 'home' ? '#ffffff' : theme.textSecondary} style={{ marginRight: 4 }} />
                <Text style={[styles.possessionText, { color: possession === 'home' ? '#ffffff' : theme.textSecondary, fontSize: getScaledSize(12) }]}>
                  {possession === 'home' ? 'ATACANDO' : 'Posesión'}
                </Text>
              </Pressable>
              <View style={styles.teamNameContainer}>
                <TextInput
                  ref={homeInputRef}
                  style={[styles.teamNameInput, { color: homeAccent, fontSize: getScaledSize(18) }]}
                  value={homeName} onChangeText={onSetHomeName}
                  placeholder="LOCAL" placeholderTextColor="#9ca3af"
                  maxLength={24} selectTextOnFocus
                  editable={isEditingHome}
                  onBlur={() => onSetIsEditingHome(false)}
                  onSubmitEditing={() => onSetIsEditingHome(false)}
                />
                <Pressable onPress={() => { triggerHaptic('light'); onSetIsEditingHome(!isEditingHome); if (!isEditingHome) { setTimeout(() => homeInputRef.current?.focus(), 50); } }} style={styles.editButton}>
                  <Ionicons name={isEditingHome ? 'checkmark-sharp' : 'pencil'} size={14} color={homeAccent} />
                </Pressable>
              </View>
              <Text style={[styles.scoreDisplay, { color: theme.text, fontSize: getScaledSize(60) }]}>{homeScore.toString().padStart(2, '0')}</Text>
              <Pressable style={({ pressed }) => [styles.scoreMainButton, { backgroundColor: homeAccent }, pressed && styles.pressed]} onPress={() => onScoreChange('home', 6, 'TD')}>
                <Text style={[styles.scoreMainButtonText, { fontSize: getScaledSize(18) }]}>+6 TD</Text>
              </Pressable>
              <View style={styles.extraPointsRow}>
                <Pressable style={({ pressed }) => [styles.scoreExtraButton, { backgroundColor: theme.background }, pressed && styles.pressed]} onPress={() => onScoreChange('home', 1, 'PAT_1')}>
                  <Text style={[styles.extraBtnText, { color: theme.text, fontSize: getScaledSize(13) }]}>+1 XP</Text>
                </Pressable>
                <Pressable style={({ pressed }) => [styles.scoreExtraButton, { backgroundColor: theme.background }, pressed && styles.pressed]} onPress={() => onScoreChange('home', 2, 'PAT_2')}>
                  <Text style={[styles.extraBtnText, { color: theme.text, fontSize: getScaledSize(13) }]}>+2 XP/SF</Text>
                </Pressable>
              </View>
            </View>

            {/* AWAY */}
            <View style={[styles.teamCard, { backgroundColor: theme.backgroundElement }, isLandscape ? styles.flex1 : styles.fullWidth, possession === 'away' && { borderColor: awayAccent, borderWidth: 2 }]}>
              <Pressable
                style={[styles.possessionToggle, possession === 'away' && { backgroundColor: awayAccent, borderRadius: 12 }]}
                onPress={() => { triggerHaptic('light'); onSetPossession('away'); }}
              >
                <Ionicons name="american-football" size={12} color={possession === 'away' ? '#ffffff' : theme.textSecondary} style={{ marginRight: 4 }} />
                <Text style={[styles.possessionText, { color: possession === 'away' ? '#ffffff' : theme.textSecondary, fontSize: getScaledSize(12) }]}>
                  {possession === 'away' ? 'ATACANDO' : 'Posesión'}
                </Text>
              </Pressable>
              <View style={styles.teamNameContainer}>
                <TextInput
                  ref={awayInputRef}
                  style={[styles.teamNameInput, { color: awayAccent, fontSize: getScaledSize(18) }]}
                  value={awayName} onChangeText={onSetAwayName}
                  placeholder="VISITANTE" placeholderTextColor="#9ca3af"
                  maxLength={24} selectTextOnFocus
                  editable={isEditingAway}
                  onBlur={() => onSetIsEditingAway(false)}
                  onSubmitEditing={() => onSetIsEditingAway(false)}
                />
                <Pressable onPress={() => { triggerHaptic('light'); onSetIsEditingAway(!isEditingAway); if (!isEditingAway) { setTimeout(() => awayInputRef.current?.focus(), 50); } }} style={styles.editButton}>
                  <Ionicons name={isEditingAway ? 'checkmark-sharp' : 'pencil'} size={14} color={awayAccent} />
                </Pressable>
              </View>
              <Text style={[styles.scoreDisplay, { color: theme.text, fontSize: getScaledSize(60) }]}>{awayScore.toString().padStart(2, '0')}</Text>
              <Pressable style={({ pressed }) => [styles.scoreMainButton, { backgroundColor: awayAccent }, pressed && styles.pressed]} onPress={() => onScoreChange('away', 6, 'TD')}>
                <Text style={[styles.scoreMainButtonText, { fontSize: getScaledSize(18) }]}>+6 TD</Text>
              </Pressable>
              <View style={styles.extraPointsRow}>
                <Pressable style={({ pressed }) => [styles.scoreExtraButton, { backgroundColor: theme.background }, pressed && styles.pressed]} onPress={() => onScoreChange('away', 1, 'PAT_1')}>
                  <Text style={[styles.extraBtnText, { color: theme.text, fontSize: getScaledSize(13) }]}>+1 XP</Text>
                </Pressable>
                <Pressable style={({ pressed }) => [styles.scoreExtraButton, { backgroundColor: theme.background }, pressed && styles.pressed]} onPress={() => onScoreChange('away', 2, 'PAT_2')}>
                  <Text style={[styles.extraBtnText, { color: theme.text, fontSize: getScaledSize(13) }]}>+2 XP/SF</Text>
                </Pressable>
              </View>
            </View>
          </View>

          {/* Downs */}
          <View style={[styles.downsContainer, { backgroundColor: theme.backgroundElement }]}>
            <Text style={[styles.downsLabel, { color: theme.textSecondary, fontSize: getScaledSize(12) }]}>DOWN:</Text>
            <View style={styles.downsButtons}>
              {[1, 2, 3, 4].map((d) => (
                <Pressable
                  key={d}
                  style={[styles.downChip, currentDown === d ? { backgroundColor: '#eab308' } : { backgroundColor: theme.background }]}
                  onPress={() => { triggerHaptic('light'); onSetCurrentDown(d); }}
                >
                  <Text style={[styles.downChipText, { color: currentDown === d ? '#000000' : theme.text, fontWeight: 'bold', fontSize: getScaledSize(14) }]}>{d}º</Text>
                </Pressable>
              ))}
            </View>
          </View>
        </>
      ) : (
        // OT Shootout
        <View style={styles.otContainer}>
          <View style={[styles.otHeaderCard, { backgroundColor: theme.backgroundElement }]}>
            <Text style={[styles.otHeaderLabel, { fontSize: getScaledSize(10) }]}>TANDA DE DESEMPATE (OVERTIME)</Text>
            <Text style={[styles.otHeaderScore, { color: theme.text, fontSize: getScaledSize(18) }]}>
              Reglamentario: {tieScore !== null ? tieScore : homeScore} - {tieScore !== null ? tieScore : homeScore}
            </Text>
          </View>

          <View style={[styles.otRoundCard, { backgroundColor: theme.backgroundElement }]}>
            <Text style={[styles.otRoundTitle, { color: theme.text, fontSize: getScaledSize(20) }]}>RONDA {currentOtRound}</Text>

            <View style={styles.otStatusRow}>
              <View style={styles.otStatusCol}>
                <Text style={[styles.otTeamNameLabel, { color: homeAccent, fontSize: getScaledSize(13) }]}>{homeName}</Text>
                <View style={[styles.otStatusChip, homeOtResult === 'pending' && { borderColor: theme.textSecondary }, homeOtResult === 'success' && { backgroundColor: '#10b981', borderColor: '#10b981' }, homeOtResult === 'fail' && { backgroundColor: '#ef4444', borderColor: '#ef4444' }]}>
                  <Text style={[styles.otStatusChipText, { color: homeOtResult === 'pending' ? theme.textSecondary : '#ffffff', fontSize: getScaledSize(12) }]}>
                    {homeOtResult === 'pending' ? 'Pendiente' : homeOtResult === 'success' ? 'Anotado (+1)' : 'Fallo (0)'}
                  </Text>
                </View>
              </View>
              <Text style={[styles.otVsText, { color: theme.textSecondary, fontSize: getScaledSize(14) }]}>vs</Text>
              <View style={styles.otStatusCol}>
                <Text style={[styles.otTeamNameLabel, { color: awayAccent, fontSize: getScaledSize(13) }]}>{awayName}</Text>
                <View style={[styles.otStatusChip, awayOtResult === 'pending' && { borderColor: theme.textSecondary }, awayOtResult === 'success' && { backgroundColor: '#10b981', borderColor: '#10b981' }, awayOtResult === 'fail' && { backgroundColor: '#ef4444', borderColor: '#ef4444' }]}>
                  <Text style={[styles.otStatusChipText, { color: awayOtResult === 'pending' ? theme.textSecondary : '#ffffff', fontSize: getScaledSize(12) }]}>
                    {awayOtResult === 'pending' ? 'Pendiente' : awayOtResult === 'success' ? 'Anotado (+1)' : 'Fallo (0)'}
                  </Text>
                </View>
              </View>
            </View>

            {homeOtResult === 'pending' ? (
              <View style={styles.otControlPanel}>
                <Text style={[styles.otTurnLabel, { color: theme.text, fontSize: getScaledSize(13) }]}>Intento de {homeName}:</Text>
                <View style={styles.otButtonsRow}>
                  <Pressable style={({ pressed }) => [styles.otButton, { backgroundColor: '#10b981' }, pressed && styles.pressed]} onPress={() => onOtTryResult('home', 'success')}>
                    <Text style={[styles.otButtonText, { fontSize: getScaledSize(12) }]}>Anotado (+1)</Text>
                  </Pressable>
                  <Pressable style={({ pressed }) => [styles.otButton, { backgroundColor: '#ef4444' }, pressed && styles.pressed]} onPress={() => onOtTryResult('home', 'fail')}>
                    <Text style={[styles.otButtonText, { fontSize: getScaledSize(12) }]}>Fallado (0)</Text>
                  </Pressable>
                </View>
              </View>
            ) : awayOtResult === 'pending' ? (
              <View style={styles.otControlPanel}>
                <Text style={[styles.otTurnLabel, { color: theme.text, fontSize: getScaledSize(13) }]}>Intento de {awayName}:</Text>
                <View style={styles.otButtonsRow}>
                  <Pressable style={({ pressed }) => [styles.otButton, { backgroundColor: '#10b981' }, pressed && styles.pressed]} onPress={() => onOtTryResult('away', 'success')}>
                    <Text style={[styles.otButtonText, { fontSize: getScaledSize(12) }]}>Anotado (+1)</Text>
                  </Pressable>
                  <Pressable style={({ pressed }) => [styles.otButton, { backgroundColor: '#ef4444' }, pressed && styles.pressed]} onPress={() => onOtTryResult('away', 'fail')}>
                    <Text style={[styles.otButtonText, { fontSize: getScaledSize(12) }]}>Fallado (0)</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View style={styles.otResolutionPanel}>
                {(() => {
                  const homePts = homeOtResult === 'success' ? 1 : 0;
                  const awayPts = awayOtResult === 'success' ? 1 : 0;
                  if (homePts !== awayPts) {
                    const winner = homePts > awayPts ? 'home' : 'away';
                    const winnerName = winner === 'home' ? homeName : awayName;
                    const winnerColor = winner === 'home' ? homeAccent : awayAccent;
                    return (
                      <>
                        <Text style={[styles.otWinnerText, { color: winnerColor, fontSize: getScaledSize(15) }]}>
                          🏆 ¡{winnerName} gana el desempate!
                        </Text>
                        <Text style={[styles.otWinnerSubText, { color: theme.textSecondary, fontSize: getScaledSize(11) }]}>
                          Se aplicará la regla de (+1 punto) de diferencia al marcador reglamentario.
                        </Text>
                        <Pressable style={({ pressed }) => [styles.otResolutionBtn, { backgroundColor: winnerColor }, pressed && styles.pressed]} onPress={() => onOtFinishShootout(winner)}>
                          <Text style={[styles.otResolutionBtnText, { fontSize: getScaledSize(13) }]}>Finalizar y Guardar</Text>
                        </Pressable>
                      </>
                    );
                  } else {
                    return (
                      <>
                        <Text style={[styles.otTieText, { color: theme.text, fontSize: getScaledSize(15) }]}>
                          🤝 Ronda empatada ({homePts} - {awayPts})
                        </Text>
                        <Text style={[styles.otTieSubText, { color: theme.textSecondary, fontSize: getScaledSize(11) }]}>
                          Se debe jugar otra ronda para romper el empate.
                        </Text>
                        <Pressable style={({ pressed }) => [styles.otResolutionBtn, { backgroundColor: '#eab308' }, pressed && styles.pressed]} onPress={onOtAdvanceRound}>
                          <Text style={[styles.otResolutionBtnText, { color: '#000', fontSize: getScaledSize(13) }]}>
                            Iniciar Ronda {currentOtRound + 1}
                          </Text>
                        </Pressable>
                      </>
                    );
                  }
                })()}
              </View>
            )}
          </View>
        </View>
      )}

      {/* Undo bar */}
      {history.length > 0 && (
        <View style={styles.quickBar}>
          <Text style={[styles.quickText, { color: theme.textSecondary, fontSize: getScaledSize(11) }]}>
            Última: {history[0].team === 'home' ? homeName : awayName} +{history[0].points} ({history[0].type})
          </Text>
          <Pressable style={({ pressed }) => [styles.quickUndoBtn, { backgroundColor: theme.backgroundSelected }, pressed && styles.pressed]} onPress={onUndoLast}>
            <View style={styles.rowCentered}>
              <Ionicons name="arrow-undo-outline" size={14} color={theme.text} style={{ marginRight: 4 }} />
              <Text style={[styles.quickUndoText, { color: theme.text, fontSize: getScaledSize(11) }]}>Deshacer</Text>
            </View>
          </Pressable>
        </View>
      )}

      {/* History log */}
      <View style={[styles.historyCard, { backgroundColor: theme.backgroundElement }]}>
        <Text style={[styles.sectionTitle, { color: theme.text, fontSize: getScaledSize(14) }]}>Historial de Anotaciones</Text>
        {history.length === 0 ? (
          <Text style={[styles.emptyHistory, { color: theme.textSecondary, fontSize: getScaledSize(12) }]}>
            No hay anotaciones registradas todavía.
          </Text>
        ) : (
          <View style={styles.historyList}>
            {history.map((event) => (
              <View key={event.id} style={styles.historyItem}>
                <View style={styles.historyItemLeft}>
                  <Text style={[styles.historyTime, { color: theme.textSecondary, fontSize: getScaledSize(11) }]}>[{event.time}]</Text>
                  <Text style={[styles.historyTeam, { color: event.team === 'home' ? homeAccent : awayAccent, fontWeight: 'bold', fontSize: getScaledSize(12) }]}>
                    {event.team === 'home' ? homeName : awayName}
                  </Text>
                  <Text style={[styles.historyAction, { color: theme.text, fontSize: getScaledSize(12) }]}>
                    {event.type === 'TD' ? 'TOUCHDOWN (+6)' : event.type === 'PAT_1' ? 'Extra Point (+1)' : event.type === 'PAT_2' ? 'Extra/Safety (+2)' : 'Punto (+1)'}
                    {event.playerNumber ? ` [Dorsal #${event.playerNumber}]` : ''}
                  </Text>
                </View>
                <Pressable style={({ pressed }) => [styles.deleteBtn, pressed && styles.pressed]} onPress={() => onUndoEvent(event.id)}>
                  <Ionicons name="trash-outline" size={16} color="#ef4444" />
                </Pressable>
              </View>
            ))}
          </View>
        )}
      </View>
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
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: Spacing.five, alignSelf: 'center', maxWidth: 400 },
  emptyTitle: { fontWeight: 'bold', marginBottom: Spacing.one, textAlign: 'center' },
  emptySubtitle: { textAlign: 'center', lineHeight: 18 },
  primaryBtn: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#3b82f6',
    paddingVertical: Spacing.three, paddingHorizontal: Spacing.five,
    borderRadius: Spacing.two, justifyContent: 'center',
  },
  primaryBtnText: { color: '#ffffff', fontWeight: 'bold' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.half },
  headerTitle: { fontWeight: '900', letterSpacing: 1.5 },
  iconButton: { padding: Spacing.two, borderRadius: Spacing.three, justifyContent: 'center', alignItems: 'center' },
  settingsCard: { padding: Spacing.three, borderRadius: Spacing.three, borderWidth: 1, borderColor: 'rgba(156, 163, 175, 0.2)', gap: Spacing.two },
  sectionTitle: { fontWeight: 'bold', marginBottom: Spacing.half },
  settingsLabel: { fontWeight: '600' },
  settingsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  settingsButton: { paddingVertical: Spacing.one, paddingHorizontal: Spacing.two, borderRadius: Spacing.two, borderWidth: 1, borderColor: 'rgba(156, 163, 175, 0.3)' },
  resetButton: { paddingVertical: Spacing.two, borderRadius: Spacing.two, marginTop: Spacing.two, alignItems: 'center' },
  resetButtonText: { color: '#ffffff', fontWeight: 'bold' },
  inlineTimeInputRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one, marginLeft: Spacing.two },
  settingsInlineInput: { width: 50, height: 28, borderWidth: 1, borderRadius: Spacing.one, fontWeight: 'bold', textAlign: 'center', paddingVertical: 0 },
  timerCard: { paddingVertical: Spacing.two, paddingHorizontal: Spacing.three, borderRadius: Spacing.three, alignItems: 'center', gap: Spacing.one, elevation: 2 },
  periodText: { fontWeight: '800', letterSpacing: 1.5, color: '#9ca3af' },
  clockRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '100%' },
  timerAdjustBtn: { padding: Spacing.one, minWidth: 36, alignItems: 'center' },
  clockDisplay: { paddingHorizontal: Spacing.four, paddingVertical: 0, borderRadius: Spacing.two },
  clockText: { fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace', fontWeight: 'bold', textAlign: 'center', letterSpacing: 1.5 },
  timerControls: { flexDirection: 'row', gap: Spacing.two, width: '100%', justifyContent: 'center' },
  controlPlayBtn: { flex: 1.2, paddingVertical: Spacing.three, borderRadius: Spacing.two, alignItems: 'center' },
  controlResetBtn: { flex: 1, paddingVertical: Spacing.three, borderRadius: Spacing.two, borderWidth: 1, borderColor: 'rgba(156, 163, 175, 0.4)', alignItems: 'center' },
  controlBtnText: { color: '#ffffff', fontWeight: 'bold' },
  controlResetText: { fontWeight: 'bold' },
  rowCentered: { flexDirection: 'row', alignItems: 'center' },
  scoreboardContainer: { gap: Spacing.two },
  rowLayout: { flexDirection: 'row' },
  flex1: { flex: 1 },
  fullWidth: { width: '100%' },
  teamCard: { paddingVertical: Spacing.two, paddingHorizontal: Spacing.three, borderRadius: Spacing.three, alignItems: 'center', borderColor: 'rgba(156, 163, 175, 0.1)', borderWidth: 1.5, gap: Spacing.one },
  possessionToggle: { flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch', justifyContent: 'center', paddingVertical: Spacing.one, paddingHorizontal: Spacing.three },
  possessionText: { fontWeight: '800' },
  teamNameContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch', paddingHorizontal: Spacing.two },
  teamNameInput: { fontWeight: '900', textAlign: 'center', paddingVertical: Spacing.half, width: '100%' },
  editButton: { padding: Spacing.one, marginLeft: Spacing.half },
  scoreDisplay: { fontWeight: 'bold', fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace', textAlign: 'center', lineHeight: 64 },
  scoreMainButton: { alignSelf: 'stretch', paddingVertical: Spacing.three, borderRadius: Spacing.two, alignItems: 'center' },
  scoreMainButtonText: { color: '#ffffff', fontWeight: '900' },
  extraPointsRow: { flexDirection: 'row', gap: Spacing.one, alignSelf: 'stretch' },
  scoreExtraButton: { flex: 1, paddingVertical: Spacing.two, borderRadius: Spacing.two, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(156, 163, 175, 0.4)' },
  extraBtnText: { fontWeight: '700' },
  downsContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: Spacing.two, paddingHorizontal: Spacing.three, borderRadius: Spacing.three, width: '100%', elevation: 1 },
  downsLabel: { fontWeight: '800', letterSpacing: 1 },
  downsButtons: { flexDirection: 'row', gap: Spacing.two },
  downChip: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(156, 163, 175, 0.2)' },
  downChipText: {},
  quickBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.half },
  quickText: { fontWeight: '600', flex: 1 },
  quickUndoBtn: { paddingVertical: Spacing.half, paddingHorizontal: Spacing.two, borderRadius: Spacing.one },
  quickUndoText: { fontWeight: '700' },
  historyCard: { padding: Spacing.three, borderRadius: Spacing.three, borderWidth: 1, borderColor: 'rgba(156, 163, 175, 0.1)' },
  emptyHistory: { textAlign: 'center', paddingVertical: Spacing.two, fontStyle: 'italic' },
  historyList: { marginTop: Spacing.one, gap: Spacing.one },
  historyItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: Spacing.one, borderBottomWidth: 1, borderBottomColor: 'rgba(156, 163, 175, 0.15)' },
  historyItemLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, flexWrap: 'wrap', flex: 1 },
  historyTime: { fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace' },
  historyTeam: {},
  historyAction: {},
  deleteBtn: { padding: Spacing.one },
  otContainer: { gap: Spacing.three, width: '100%' },
  otHeaderCard: { padding: Spacing.three, borderRadius: Spacing.three, alignItems: 'center', gap: Spacing.half },
  otHeaderLabel: { fontWeight: '800', letterSpacing: 1.5, color: '#9ca3af' },
  otHeaderScore: { fontWeight: 'bold' },
  otRoundCard: { padding: Spacing.four, borderRadius: Spacing.three, alignItems: 'center', gap: Spacing.three, borderWidth: 1, borderColor: 'rgba(156, 163, 175, 0.1)' },
  otRoundTitle: { fontWeight: '900', letterSpacing: 1 },
  otStatusRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', width: '100%', gap: Spacing.three, marginVertical: Spacing.one },
  otStatusCol: { flex: 1, alignItems: 'center', gap: Spacing.one },
  otTeamNameLabel: { fontWeight: '900', textAlign: 'center' },
  otStatusChip: { width: '100%', paddingVertical: Spacing.one + 2, borderRadius: Spacing.two, alignItems: 'center', borderWidth: 1.5 },
  otStatusChipText: { fontWeight: 'bold' },
  otVsText: { fontWeight: 'bold', fontStyle: 'italic', marginTop: Spacing.three },
  otControlPanel: { width: '100%', alignItems: 'center', gap: Spacing.two, borderTopWidth: 1, borderTopColor: 'rgba(156, 163, 175, 0.15)', paddingTop: Spacing.three },
  otTurnLabel: { fontWeight: 'bold', marginBottom: Spacing.half },
  otButtonsRow: { flexDirection: 'row', gap: Spacing.two, width: '100%' },
  otButton: { flex: 1, paddingVertical: Spacing.two + 2, borderRadius: Spacing.two, alignItems: 'center', justifyContent: 'center' },
  otButtonText: { color: '#ffffff', fontWeight: 'bold' },
  otResolutionPanel: { width: '100%', alignItems: 'center', gap: Spacing.two, borderTopWidth: 1, borderTopColor: 'rgba(156, 163, 175, 0.15)', paddingTop: Spacing.three },
  otWinnerText: { fontWeight: 'bold', textAlign: 'center' },
  otWinnerSubText: { textAlign: 'center', lineHeight: 16, paddingHorizontal: Spacing.two },
  otResolutionBtn: { width: '100%', paddingVertical: Spacing.three, borderRadius: Spacing.two, alignItems: 'center', marginTop: Spacing.one },
  otResolutionBtnText: { color: '#ffffff', fontWeight: 'bold' },
  otTieText: { fontWeight: 'bold', textAlign: 'center' },
  otTieSubText: { textAlign: 'center' },
  pressed: { opacity: 0.75 },
});
