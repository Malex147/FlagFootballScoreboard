import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  Pressable,
  TextInput,
  Platform,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import * as NavigationBar from 'expo-navigation-bar';
import { useColorScheme as useDeviceColorScheme } from '@/hooks/use-color-scheme';

import {
  GameEvent,
  SavedMatch,
  AppTab,
  DEFAULT_TIME,
  Spacing,
  homeAccent,
  awayAccent,
  triggerHaptic,
} from './pages/_types';
import HomeScreen from './pages/HomeScreen';
import MatchScreen from './pages/MatchScreen';
import HistoryScreen from './pages/HistoryScreen';
import SettingsScreen from './pages/SettingsScreen';

export default function AppContainer() {
  const deviceColorScheme = useDeviceColorScheme() ?? 'light';

  // ─── Navigation ────────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState<AppTab>('home');

  // ─── Personalization ───────────────────────────────────────────────────────
  const [appTheme, setAppTheme] = useState<'light' | 'dark' | 'system'>('system');
  const [fontScale, setFontScale] = useState<'small' | 'medium' | 'large'>('medium');

  // ─── History ───────────────────────────────────────────────────────────────
  const [isMatchActive, setIsMatchActive] = useState<boolean>(false);
  const [savedMatches, setSavedMatches] = useState<SavedMatch[]>([]);
  const [expandedMatchId, setExpandedMatchId] = useState<string | null>(null);
  const [historySearchQuery, setHistorySearchQuery] = useState('');

  // ─── Scoreboard ────────────────────────────────────────────────────────────
  const [homeScore, setHomeScore] = useState(0);
  const [awayScore, setAwayScore] = useState(0);
  const [homeName, setHomeName] = useState('LOCAL');
  const [awayName, setAwayName] = useState('VISITANTE');
  const [possession, setPossession] = useState<'home' | 'away' | null>(null);
  const [currentDown, setCurrentDown] = useState<number>(1);
  const [period, setPeriod] = useState(1);
  const [defaultDuration, setDefaultDuration] = useState(DEFAULT_TIME);
  const [timeLeft, setTimeLeft] = useState(DEFAULT_TIME);
  const [isRunning, setIsRunning] = useState(false);
  const [history, setHistory] = useState<GameEvent[]>([]);
  const [showSettings, setShowSettings] = useState(false);

  // ─── Modal: Scorer ─────────────────────────────────────────────────────────
  const [pendingScore, setPendingScore] = useState<{
    team: 'home' | 'away';
    points: number;
    type: 'TD' | 'PAT_1' | 'PAT_2' | 'SAFETY';
  } | null>(null);
  const [scorerNumber, setScorerNumber] = useState('');
  const [isScorerModalVisible, setIsScorerModalVisible] = useState(false);

  // ─── Modal: Period End ─────────────────────────────────────────────────────
  const [isPeriodEndModalVisible, setIsPeriodEndModalVisible] = useState(false);
  const [endedPeriod, setEndedPeriod] = useState<number | null>(null);
  const [showTieOptions, setShowTieOptions] = useState(false);

  // ─── Overtime ──────────────────────────────────────────────────────────────
  const [tieScore, setTieScore] = useState<number | null>(null);
  const [currentOtRound, setCurrentOtRound] = useState(1);
  const [homeOtResult, setHomeOtResult] = useState<'pending' | 'success' | 'fail'>('pending');
  const [awayOtResult, setAwayOtResult] = useState<'pending' | 'success' | 'fail'>('pending');

  // ─── Editing ───────────────────────────────────────────────────────────────
  const [isEditingHome, setIsEditingHome] = useState(false);
  const [isEditingAway, setIsEditingAway] = useState(false);
  const homeInputRef = React.useRef<TextInput>(null);
  const awayInputRef = React.useRef<TextInput>(null);

  // ─── Load persistent settings ──────────────────────────────────────────────
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const storedTheme = await AsyncStorage.getItem('@ref_app_theme');
        if (storedTheme) setAppTheme(storedTheme as any);

        const storedScale = await AsyncStorage.getItem('@ref_font_scale');
        if (storedScale) setFontScale(storedScale as any);

        const storedMatches = await AsyncStorage.getItem('@ref_saved_matches');
        if (storedMatches) setSavedMatches(JSON.parse(storedMatches));
      } catch {
        // Safe fallback
      }
    };
    loadSettings();
  }, []);

  // ─── Theme ─────────────────────────────────────────────────────────────────
  const activeColorScheme = appTheme === 'system' ? deviceColorScheme : appTheme;
  const theme = {
    text: activeColorScheme === 'dark' ? '#ECEDEE' : '#11181C',
    background: activeColorScheme === 'dark' ? '#151718' : '#ffffff',
    backgroundElement: activeColorScheme === 'dark' ? '#212225' : '#F0F0F3',
    backgroundSelected: activeColorScheme === 'dark' ? '#2E3135' : '#E0E1E6',
    textSecondary: activeColorScheme === 'dark' ? '#9BA1A6' : '#687076',
  };

  // ─── Android Navigation Bar ────────────────────────────────────────────────
  useEffect(() => {
    if (Platform.OS === 'android') {
      const updateNavbar = async () => {
        try {
          await NavigationBar.setButtonStyleAsync(activeColorScheme === 'dark' ? 'light' : 'dark');
        } catch {
          // Safe catch
        }
      };
      updateNavbar();
    }
  }, [activeColorScheme]);

  // ─── Font scale helper ─────────────────────────────────────────────────────
  const getScaledSize = (base: number) => {
    const scaleFactor = fontScale === 'small' ? 0.85 : fontScale === 'large' ? 1.15 : 1.0;
    return Math.round(base * scaleFactor);
  };

  // ─── Settings handlers ─────────────────────────────────────────────────────
  const handleThemeChange = async (newTheme: 'light' | 'dark' | 'system') => {
    triggerHaptic('light');
    setAppTheme(newTheme);
    try { await AsyncStorage.setItem('@ref_app_theme', newTheme); } catch {}
  };

  const handleScaleChange = async (newScale: 'small' | 'medium' | 'large') => {
    triggerHaptic('light');
    setFontScale(newScale);
    try { await AsyncStorage.setItem('@ref_font_scale', newScale); } catch {}
  };

  // ─── Match lifecycle ───────────────────────────────────────────────────────
  const handleStartNewMatch = () => {
    triggerHaptic('success');
    setHomeScore(0); setAwayScore(0);
    setHomeName('LOCAL'); setAwayName('VISITANTE');
    setPossession(null); setCurrentDown(1);
    setTimeLeft(defaultDuration); setIsRunning(false);
    setPeriod(1); setHistory([]);
    setPendingScore(null); setScorerNumber('');
    setTieScore(null); setCurrentOtRound(1);
    setHomeOtResult('pending'); setAwayOtResult('pending');
    setIsMatchActive(true);
    setActiveTab('match');
  };

  const handleSaveFinishedMatch = async () => {
    triggerHaptic('success');
    const newSavedMatch: SavedMatch = {
      id: Math.random().toString(36).substring(2, 9),
      date: new Date().toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' }),
      homeName, awayName, homeScore, awayScore, history,
    };
    const updatedMatches = [newSavedMatch, ...savedMatches];
    setSavedMatches(updatedMatches);
    setIsMatchActive(false);
    try { await AsyncStorage.setItem('@ref_saved_matches', JSON.stringify(updatedMatches)); } catch {}
    setHomeScore(0); setAwayScore(0);
    setHomeName('LOCAL'); setAwayName('VISITANTE');
    setPossession(null); setCurrentDown(1);
    setTimeLeft(defaultDuration); setIsRunning(false);
    setPeriod(1); setHistory([]);
    setTieScore(null); setCurrentOtRound(1);
    setHomeOtResult('pending'); setAwayOtResult('pending');
    setActiveTab('history');
  };

  const handleDeleteMatch = async (matchId: string) => {
    triggerHaptic('medium');
    const updated = savedMatches.filter((m) => m.id !== matchId);
    setSavedMatches(updated);
    if (expandedMatchId === matchId) setExpandedMatchId(null);
    try { await AsyncStorage.setItem('@ref_saved_matches', JSON.stringify(updated)); } catch {}
  };

  const handleResetMatch = React.useCallback(() => {
    triggerHaptic('success');
    setHomeScore(0); setAwayScore(0);
    setHomeName('LOCAL'); setAwayName('VISITANTE');
    setPossession(null); setCurrentDown(1);
    setTimeLeft(defaultDuration); setIsRunning(false);
    setPeriod(1); setHistory([]);
    setShowSettings(false);
    setPendingScore(null); setScorerNumber('');
    setIsScorerModalVisible(false);
    setIsPeriodEndModalVisible(false);
    setEndedPeriod(null); setShowTieOptions(false);
    setTieScore(null); setCurrentOtRound(1);
    setHomeOtResult('pending'); setAwayOtResult('pending');
    setIsMatchActive(false);
  }, [defaultDuration]);

  // ─── Timer ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    const handlePeriodEnd = () => {
      setEndedPeriod(period);
      setIsPeriodEndModalVisible(true);
      if (period === 2 && homeScore === awayScore) {
        setShowTieOptions(true);
      } else {
        setShowTieOptions(false);
      }
    };

    let interval: ReturnType<typeof setInterval> | null = null;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            triggerHaptic('success');
            setTimeout(handlePeriodEnd, 100);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => { if (interval) clearInterval(interval); };
  }, [isRunning, timeLeft, period, defaultDuration, homeScore, awayScore]);

  // ─── Format helpers ────────────────────────────────────────────────────────
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getPeriodText = (p: number) => {
    switch (p) {
      case 1: return '1ª MITAD';
      case 2: return '2ª MITAD';
      case 3: return 'PRÓRROGA';
      default: return 'MITAD';
    }
  };

  // ─── Scoring ───────────────────────────────────────────────────────────────
  const handleScoreChange = (
    team: 'home' | 'away',
    points: number,
    type: 'TD' | 'PAT_1' | 'PAT_2' | 'SAFETY'
  ) => {
    triggerHaptic('light');
    setPendingScore({ team, points, type });
    setScorerNumber('');
    setIsScorerModalVisible(true);
  };

  const confirmScore = (playerNum: string | null) => {
    if (!pendingScore) return;
    const { team, points, type } = pendingScore;
    triggerHaptic(type === 'TD' ? 'success' : 'light');
    if (team === 'home') { setHomeScore((prev) => prev + points); }
    else { setAwayScore((prev) => prev + points); }
    const newEvent: GameEvent = {
      id: Math.random().toString(36).substring(2, 9),
      time: formatTime(timeLeft),
      period: getPeriodText(period),
      team, type, points,
      playerNumber: playerNum && playerNum.trim() !== '' ? playerNum.trim() : undefined,
    };
    setHistory((prev) => [newEvent, ...prev]);
    setIsScorerModalVisible(false);
    setPendingScore(null);
  };

  const handleUndoEvent = (eventId: string) => {
    triggerHaptic('medium');
    const eventToUndo = history.find((e) => e.id === eventId);
    if (!eventToUndo) return;
    if (eventToUndo.team === 'home') { setHomeScore((prev) => Math.max(0, prev - eventToUndo.points)); }
    else { setAwayScore((prev) => Math.max(0, prev - eventToUndo.points)); }
    setHistory((prev) => prev.filter((e) => e.id !== eventId));
  };

  const handleUndoLast = () => {
    if (history.length === 0) return;
    handleUndoEvent(history[0].id);
  };

  const adjustTimer = (seconds: number) => {
    triggerHaptic('light');
    setTimeLeft((prev) => Math.max(0, prev + seconds));
  };

  const handleSetTimerDuration = (mins: number) => {
    triggerHaptic('medium');
    const secs = mins * 60;
    setDefaultDuration(secs);
    setTimeLeft(secs);
    setIsRunning(false);
  };

  // ─── OT handlers ───────────────────────────────────────────────────────────
  const handleOtTryResult = (team: 'home' | 'away', outcome: 'success' | 'fail') => {
    triggerHaptic('medium');
    if (team === 'home') { setHomeOtResult(outcome); }
    else { setAwayOtResult(outcome); }
  };

  const handleOtAdvanceRound = () => {
    triggerHaptic('light');
    setCurrentOtRound((prev) => prev + 1);
    setHomeOtResult('pending');
    setAwayOtResult('pending');
  };

  const handleOtFinishShootout = (winner: 'home' | 'away') => {
    triggerHaptic('success');
    const baseScore = tieScore !== null ? tieScore : homeScore;
    if (winner === 'home') { setHomeScore(baseScore + 1); setAwayScore(baseScore); }
    else { setHomeScore(baseScore); setAwayScore(baseScore + 1); }
    const otEvent: GameEvent = {
      id: Math.random().toString(36).substring(2, 9),
      time: 'OT', period: 'PRÓRROGA',
      team: winner, type: 'PAT_1', points: 1,
    };
    setHistory((prev) => [otEvent, ...prev]);
    setEndedPeriod(3);
    setIsPeriodEndModalVisible(true);
  };

  // ─── Tab navigation helper ─────────────────────────────────────────────────
  const handleNavigate = (tab: AppTab) => {
    triggerHaptic('light');
    setActiveTab(tab);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar style={activeColorScheme === 'dark' ? 'light' : 'dark'} />
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.contentBody}>

          {/* ── Home Tab ── */}
          {activeTab === 'home' && (
            <HomeScreen
              theme={theme}
              fontScale={fontScale}
              isMatchActive={isMatchActive}
              homeName={homeName}
              awayName={awayName}
              homeScore={homeScore}
              awayScore={awayScore}
              period={period}
              timeLeft={timeLeft}
              savedMatches={savedMatches}
              onStartNewMatch={handleStartNewMatch}
              onNavigate={handleNavigate}
            />
          )}

          {/* ── Match Tab ── */}
          {activeTab === 'match' && (
            <MatchScreen
              theme={theme}
              fontScale={fontScale}
              isMatchActive={isMatchActive}
              homeScore={homeScore}
              awayScore={awayScore}
              homeName={homeName}
              awayName={awayName}
              possession={possession}
              currentDown={currentDown}
              period={period}
              defaultDuration={defaultDuration}
              timeLeft={timeLeft}
              isRunning={isRunning}
              history={history}
              showSettings={showSettings}
              isEditingHome={isEditingHome}
              isEditingAway={isEditingAway}
              homeInputRef={homeInputRef}
              awayInputRef={awayInputRef}
              tieScore={tieScore}
              currentOtRound={currentOtRound}
              homeOtResult={homeOtResult}
              awayOtResult={awayOtResult}
              onStartNewMatch={handleStartNewMatch}
              onSetHomeName={setHomeName}
              onSetAwayName={setAwayName}
              onSetPossession={setPossession}
              onSetCurrentDown={setCurrentDown}
              onSetIsRunning={setIsRunning}
              onSetTimeLeft={setTimeLeft}
              onSetPeriod={setPeriod}
              onSetTieScore={setTieScore}
              onSetCurrentOtRound={setCurrentOtRound}
              onSetHomeOtResult={setHomeOtResult}
              onSetAwayOtResult={setAwayOtResult}
              onSetShowSettings={setShowSettings}
              onSetIsEditingHome={setIsEditingHome}
              onSetIsEditingAway={setIsEditingAway}
              onScoreChange={handleScoreChange}
              onUndoLast={handleUndoLast}
              onUndoEvent={handleUndoEvent}
              onAdjustTimer={adjustTimer}
              onSetTimerDuration={handleSetTimerDuration}
              onOtTryResult={handleOtTryResult}
              onOtAdvanceRound={handleOtAdvanceRound}
              onOtFinishShootout={handleOtFinishShootout}
              onResetMatch={handleResetMatch}
            />
          )}

          {/* ── History Tab ── */}
          {activeTab === 'history' && (
            <HistoryScreen
              theme={theme}
              fontScale={fontScale}
              savedMatches={savedMatches}
              expandedMatchId={expandedMatchId}
              historySearchQuery={historySearchQuery}
              onSetHistorySearchQuery={setHistorySearchQuery}
              onSetExpandedMatchId={setExpandedMatchId}
              onDeleteMatch={handleDeleteMatch}
            />
          )}

          {/* ── Settings Tab ── */}
          {activeTab === 'settings' && (
            <SettingsScreen
              theme={theme}
              fontScale={fontScale}
              appTheme={appTheme}
              onThemeChange={handleThemeChange}
              onScaleChange={handleScaleChange}
            />
          )}

        </View>

        {/* ── Bottom Tab Bar ── */}
        <View style={[styles.bottomTabBar, { backgroundColor: theme.backgroundElement }]}>
          {/* Home */}
          <Pressable style={styles.tabBarItem} onPress={() => handleNavigate('home')}>
            <Ionicons name={activeTab === 'home' ? 'home' : 'home-outline'} size={22} color={activeTab === 'home' ? homeAccent : theme.textSecondary} />
            <Text style={[styles.tabBarText, { color: activeTab === 'home' ? homeAccent : theme.textSecondary, fontSize: getScaledSize(10) }, activeTab === 'home' && { fontWeight: 'bold' }]}>
              Inicio
            </Text>
          </Pressable>

          {/* Match */}
          <Pressable style={styles.tabBarItem} onPress={() => handleNavigate('match')}>
            <View>
              <Ionicons name={activeTab === 'match' ? 'american-football' : 'american-football-outline'} size={22} color={activeTab === 'match' ? homeAccent : theme.textSecondary} />
              {isMatchActive && <View style={styles.tabPulseIndicator} />}
            </View>
            <Text style={[styles.tabBarText, { color: activeTab === 'match' ? homeAccent : theme.textSecondary, fontSize: getScaledSize(10) }, activeTab === 'match' && { fontWeight: 'bold' }]}>
              Partido
            </Text>
          </Pressable>

          {/* History */}
          <Pressable style={styles.tabBarItem} onPress={() => handleNavigate('history')}>
            <Ionicons name={activeTab === 'history' ? 'list' : 'list-outline'} size={22} color={activeTab === 'history' ? homeAccent : theme.textSecondary} />
            <Text style={[styles.tabBarText, { color: activeTab === 'history' ? homeAccent : theme.textSecondary, fontSize: getScaledSize(10) }, activeTab === 'history' && { fontWeight: 'bold' }]}>
              Historial
            </Text>
          </Pressable>

          {/* Settings */}
          <Pressable style={styles.tabBarItem} onPress={() => handleNavigate('settings')}>
            <Ionicons name={activeTab === 'settings' ? 'settings' : 'settings-outline'} size={22} color={activeTab === 'settings' ? homeAccent : theme.textSecondary} />
            <Text style={[styles.tabBarText, { color: activeTab === 'settings' ? homeAccent : theme.textSecondary, fontSize: getScaledSize(10) }, activeTab === 'settings' && { fontWeight: 'bold' }]}>
              Ajustes
            </Text>
          </Pressable>
        </View>

      </SafeAreaView>

      {/* ── Modal: Scorer Number ── */}
      <Modal animationType="fade" transparent visible={isScorerModalVisible} onRequestClose={() => confirmScore(null)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.backgroundElement }]}>
            <Text style={[styles.modalTitle, { color: theme.text, fontSize: getScaledSize(18) }]}>
              ¿Quién ha anotado?
            </Text>
            <Text style={[styles.modalSubtitle, { color: theme.textSecondary, fontSize: getScaledSize(13) }]}>
              Introduce el dorsal para {pendingScore?.team === 'home' ? homeName : awayName}:
            </Text>
            <TextInput
              style={[styles.modalInput, { color: theme.text, borderColor: pendingScore?.team === 'home' ? homeAccent : awayAccent, fontSize: getScaledSize(24) }]}
              value={scorerNumber}
              onChangeText={setScorerNumber}
              placeholder="Ej: 12"
              placeholderTextColor="#9ca3af"
              keyboardType="numeric"
              maxLength={4}
              autoFocus
              selectTextOnFocus
            />
            <View style={styles.modalButtonsRow}>
              <Pressable style={({ pressed }) => [styles.modalCancelBtn, { backgroundColor: theme.background }, pressed && styles.pressed]} onPress={() => confirmScore(null)}>
                <Text style={[styles.modalCancelText, { color: theme.textSecondary, fontSize: getScaledSize(14) }]}>Saltar</Text>
              </Pressable>
              <Pressable style={({ pressed }) => [styles.modalConfirmBtn, { backgroundColor: pendingScore?.team === 'home' ? homeAccent : awayAccent }, pressed && styles.pressed]} onPress={() => confirmScore(scorerNumber)}>
                <Text style={[styles.modalConfirmText, { fontSize: getScaledSize(14) }]}>Guardar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* ── Modal: Period End / Game Over ── */}
      <Modal animationType="fade" transparent visible={isPeriodEndModalVisible} onRequestClose={() => setIsPeriodEndModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: theme.backgroundElement }]}>
            {endedPeriod === 1 ? (
              <>
                <View style={styles.modalIconContainer}>
                  <Ionicons name="time-outline" size={32} color="#eab308" />
                </View>
                <Text style={[styles.modalTitle, { color: theme.text, fontSize: getScaledSize(18) }]}>
                  Fin de la 1ª Mitad
                </Text>
                <Text style={[styles.modalSubtitle, { color: theme.textSecondary, fontSize: getScaledSize(13) }]}>
                  El tiempo ha concluido. ¿Quieres comenzar la 2ª Mitad ahora?
                </Text>
                <View style={styles.modalButtonsRow}>
                  <Pressable style={({ pressed }) => [styles.modalCancelBtn, { backgroundColor: theme.background }, pressed && styles.pressed]} onPress={() => setIsPeriodEndModalVisible(false)}>
                    <Text style={[styles.modalCancelText, { color: theme.textSecondary, fontSize: getScaledSize(14) }]}>Más tarde</Text>
                  </Pressable>
                  <Pressable
                    style={({ pressed }) => [styles.modalConfirmBtn, { backgroundColor: '#10b981' }, pressed && styles.pressed]}
                    onPress={() => { triggerHaptic('medium'); setPeriod(2); setTimeLeft(defaultDuration); setIsPeriodEndModalVisible(false); }}
                  >
                    <Text style={[styles.modalConfirmText, { fontSize: getScaledSize(14) }]}>Comenzar</Text>
                  </Pressable>
                </View>
              </>
            ) : showTieOptions ? (
              <>
                <View style={styles.modalIconContainer}>
                  <Ionicons name="git-branch-outline" size={32} color="#eab308" />
                </View>
                <Text style={[styles.modalTitle, { color: theme.text, fontSize: getScaledSize(18) }]}>
                  Empate Detectado
                </Text>
                <Text style={[styles.modalSubtitle, { color: theme.textSecondary, fontSize: getScaledSize(13) }]}>
                  El tiempo reglamentario ha finalizado con empate. ¿Cómo deseas continuar el partido?
                </Text>
                <View style={styles.modalScoreboardSummary}>
                  <View style={styles.modalSummaryTeam}>
                    <Text style={[styles.modalSummaryTeamName, { color: homeAccent, fontSize: getScaledSize(12) }]} numberOfLines={1}>{homeName}</Text>
                    <Text style={[styles.modalSummaryScore, { color: theme.text, fontSize: getScaledSize(28) }]}>{homeScore}</Text>
                  </View>
                  <Text style={[styles.modalSummaryVs, { color: theme.textSecondary, fontSize: getScaledSize(14) }]}>vs</Text>
                  <View style={styles.modalSummaryTeam}>
                    <Text style={[styles.modalSummaryTeamName, { color: awayAccent, fontSize: getScaledSize(12) }]} numberOfLines={1}>{awayName}</Text>
                    <Text style={[styles.modalSummaryScore, { color: theme.text, fontSize: getScaledSize(28) }]}>{awayScore}</Text>
                  </View>
                </View>
                <View style={styles.modalButtonsRow}>
                  <Pressable
                    style={({ pressed }) => [styles.modalCancelBtn, { backgroundColor: theme.background }, pressed && styles.pressed]}
                    onPress={() => { triggerHaptic('medium'); setShowTieOptions(false); }}
                  >
                    <Text style={[styles.modalCancelText, { color: theme.textSecondary, fontSize: getScaledSize(14) }]}>Empate</Text>
                  </Pressable>
                  <Pressable
                    style={({ pressed }) => [styles.modalConfirmBtn, { backgroundColor: '#eab308' }, pressed && styles.pressed]}
                    onPress={() => {
                      triggerHaptic('medium');
                      setTieScore(homeScore);
                      setCurrentOtRound(1);
                      setHomeOtResult('pending');
                      setAwayOtResult('pending');
                      setPeriod(3);
                      setTimeLeft(defaultDuration);
                      setIsPeriodEndModalVisible(false);
                      setShowTieOptions(false);
                      setEndedPeriod(null);
                    }}
                  >
                    <Text style={[styles.modalConfirmText, { color: '#000000', fontSize: getScaledSize(14) }]}>Overtime</Text>
                  </Pressable>
                </View>
              </>
            ) : (
              <>
                <View style={styles.modalIconContainer}>
                  <Ionicons name="trophy-outline" size={32} color="#eab308" />
                </View>
                <Text style={[styles.modalTitle, { color: theme.text, fontSize: getScaledSize(18) }]}>
                  {endedPeriod === 2 ? 'Fin del Partido' : 'Fin de la Prórroga'}
                </Text>
                <Text style={[styles.modalSubtitle, { color: theme.textSecondary, fontSize: getScaledSize(13) }]}>
                  El encuentro ha finalizado.
                </Text>
                <View style={styles.modalScoreboardSummary}>
                  <View style={styles.modalSummaryTeam}>
                    <Text style={[styles.modalSummaryTeamName, { color: homeAccent, fontSize: getScaledSize(12) }]} numberOfLines={1}>{homeName}</Text>
                    <Text style={[styles.modalSummaryScore, { color: theme.text, fontSize: getScaledSize(28) }]}>{homeScore}</Text>
                  </View>
                  <Text style={[styles.modalSummaryVs, { color: theme.textSecondary, fontSize: getScaledSize(14) }]}>vs</Text>
                  <View style={styles.modalSummaryTeam}>
                    <Text style={[styles.modalSummaryTeamName, { color: awayAccent, fontSize: getScaledSize(12) }]} numberOfLines={1}>{awayName}</Text>
                    <Text style={[styles.modalSummaryScore, { color: theme.text, fontSize: getScaledSize(28) }]}>{awayScore}</Text>
                  </View>
                </View>
                <View style={styles.modalButtonsRow}>
                  <Pressable
                    style={({ pressed }) => [styles.modalCancelBtn, { backgroundColor: theme.background }, pressed && styles.pressed]}
                    onPress={() => { setIsPeriodEndModalVisible(false); handleSaveFinishedMatch(); }}
                  >
                    <Text style={[styles.modalCancelText, { color: theme.textSecondary, fontSize: getScaledSize(14) }]}>Guardar Acta</Text>
                  </Pressable>
                  <Pressable
                    style={({ pressed }) => [styles.modalConfirmBtn, { backgroundColor: '#ef4444' }, pressed && styles.pressed]}
                    onPress={() => { setIsPeriodEndModalVisible(false); handleResetMatch(); }}
                  >
                    <Text style={[styles.modalConfirmText, { fontSize: getScaledSize(14) }]}>Descartar</Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  contentBody: { flex: 1 },
  bottomTabBar: {
    height: 64,
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: 'rgba(156, 163, 175, 0.15)',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: Spacing.one,
  },
  tabBarItem: { alignItems: 'center', justifyContent: 'center', flex: 1, gap: Spacing.half },
  tabBarText: { fontSize: 10, fontWeight: '600' },
  tabPulseIndicator: {
    position: 'absolute', top: -2, right: -2,
    width: 6, height: 6, borderRadius: 3, backgroundColor: '#10b981',
  },
  pressed: { opacity: 0.75 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.6)', justifyContent: 'center', alignItems: 'center', padding: Spacing.five },
  modalCard: { width: '100%', maxWidth: 320, borderRadius: Spacing.four, padding: Spacing.five, alignItems: 'center', gap: Spacing.three, elevation: 5 },
  modalTitle: { fontWeight: 'bold', textAlign: 'center' },
  modalSubtitle: { textAlign: 'center', lineHeight: 18 },
  modalInput: { width: 120, height: 50, borderWidth: 2, borderRadius: Spacing.two, textAlign: 'center', marginVertical: Spacing.two },
  modalButtonsRow: { flexDirection: 'row', gap: Spacing.three, width: '100%' },
  modalCancelBtn: { flex: 1, paddingVertical: Spacing.three, borderRadius: Spacing.two, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(156, 163, 175, 0.4)' },
  modalCancelText: { fontWeight: 'bold' },
  modalConfirmBtn: { flex: 1.3, paddingVertical: Spacing.three, borderRadius: Spacing.two, alignItems: 'center' },
  modalConfirmText: { color: '#ffffff', fontWeight: 'bold' },
  modalIconContainer: { marginBottom: Spacing.one },
  modalScoreboardSummary: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: Spacing.four, backgroundColor: 'rgba(156, 163, 175, 0.1)',
    paddingVertical: Spacing.three, paddingHorizontal: Spacing.five,
    borderRadius: Spacing.two, width: '100%', marginVertical: Spacing.one,
  },
  modalSummaryTeam: { alignItems: 'center', gap: Spacing.half, flex: 1 },
  modalSummaryTeamName: { fontWeight: '800', textAlign: 'center' },
  modalSummaryScore: { fontWeight: 'bold' },
  modalSummaryVs: { fontWeight: 'bold', fontStyle: 'italic' },
});
