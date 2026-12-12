import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { formatDate, uid } from '@/lib/format';
import { MatchConfig, MatchState, SavedMatch } from '@/lib/types';
import { MatchAction, matchReducer } from './match-reducer';

const ACTIVE_KEY = '@ref_active_match';
const SAVED_KEY = '@ref_saved_matches';

interface MatchContextValue {
  loaded: boolean;
  match: MatchState | null;
  dispatch: React.Dispatch<MatchAction>;
  startMatch: (config: MatchConfig) => void;
  /** Saves the current match to history and clears it. Returns the saved id. */
  saveMatch: () => string | null;
  discardMatch: () => void;
  saved: SavedMatch[];
  deleteSaved: (id: string) => void;
  clearSaved: () => void;
}

const MatchContext = createContext<MatchContextValue | null>(null);

export function MatchProvider({ children }: { children: React.ReactNode }) {
  const [match, dispatch] = useReducer(matchReducer, null);
  const [saved, setSaved] = useState<SavedMatch[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const [active, history] = await Promise.all([
          AsyncStorage.getItem(ACTIVE_KEY),
          AsyncStorage.getItem(SAVED_KEY),
        ]);
        if (active) dispatch({ type: 'RESTORE', state: JSON.parse(active) });
        if (history) setSaved(JSON.parse(history));
      } catch {
        // Start clean.
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  // Persist the live match so closing the app never loses it.
  useEffect(() => {
    if (!loaded) return;
    if (match) AsyncStorage.setItem(ACTIVE_KEY, JSON.stringify(match)).catch(() => {});
    else AsyncStorage.removeItem(ACTIVE_KEY).catch(() => {});
  }, [match, loaded]);

  const persistSaved = useCallback((next: SavedMatch[]) => {
    setSaved(next);
    AsyncStorage.setItem(SAVED_KEY, JSON.stringify(next)).catch(() => {});
  }, []);

  const startMatch = useCallback((config: MatchConfig) => {
    dispatch({ type: 'START', config, now: Date.now() });
  }, []);

  const saveMatch = useCallback(() => {
    const m = match;
    if (!m) return null;
    const now = new Date();
    const entry: SavedMatch = {
      id: uid(),
      date: formatDate(now),
      timestamp: now.getTime(),
      homeName: m.home.name,
      awayName: m.away.name,
      homeScore: m.home.score,
      awayScore: m.away.score,
      homeColor: m.home.color,
      awayColor: m.away.color,
      wentToOvertime: m.period === 3,
      history: m.events,
    };
    setSaved((prev) => {
      const next = [entry, ...prev];
      AsyncStorage.setItem(SAVED_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
    dispatch({ type: 'DISCARD' });
    return entry.id;
  }, [match]);

  const discardMatch = useCallback(() => dispatch({ type: 'DISCARD' }), []);

  const deleteSaved = useCallback(
    (id: string) => persistSaved(saved.filter((m) => m.id !== id)),
    [saved, persistSaved]
  );

  const clearSaved = useCallback(() => persistSaved([]), [persistSaved]);

  const value = useMemo(
    () => ({ loaded, match, dispatch, startMatch, saveMatch, discardMatch, saved, deleteSaved, clearSaved }),
    [loaded, match, startMatch, saveMatch, discardMatch, saved, deleteSaved, clearSaved]
  );

  return <MatchContext.Provider value={value}>{children}</MatchContext.Provider>;
}

export function useMatch() {
  const ctx = useContext(MatchContext);
  if (!ctx) throw new Error('useMatch must be used inside MatchProvider');
  return ctx;
}
