import { POINTS, formatClock, periodLabel, remainingMs, uid } from '@/lib/format';
import { GameEvent, MatchConfig, MatchState, OtResult, ScoreType, TeamId } from '@/lib/types';

export type MatchAction =
  | { type: 'START'; config: MatchConfig; now: number }
  | { type: 'RESTORE'; state: MatchState | null }
  | { type: 'DISCARD' }
  | { type: 'TOGGLE_CLOCK'; now: number }
  | { type: 'ADJUST_CLOCK'; seconds: number; now: number }
  | { type: 'SET_CLOCK'; seconds: number }
  | { type: 'END_PERIOD'; now: number }
  | { type: 'START_SECOND_HALF' }
  | { type: 'START_OVERTIME' }
  | { type: 'FINISH' }
  | { type: 'SCORE'; team: TeamId; scoreType: ScoreType; now: number; eventId: string }
  | { type: 'TIMEOUT'; team: TeamId; now: number }
  | { type: 'SET_PLAYER'; eventId: string; playerNumber: string }
  | { type: 'REMOVE_EVENT'; eventId: string }
  | { type: 'SET_POSSESSION'; team: TeamId }
  | { type: 'SET_DOWN'; down: number }
  | { type: 'EDIT_TEAM'; team: TeamId; name: string; color: string }
  | { type: 'OT_RESULT'; team: TeamId; result: OtResult }
  | { type: 'OT_NEXT_ROUND' }
  | { type: 'OT_FINISH'; winner: TeamId };

const stopClock = (s: MatchState, now: number): MatchState => ({
  ...s,
  clock: { remainingMs: remainingMs(s.clock, now), runningSince: null },
});

const clockLabel = (s: MatchState, now: number) =>
  s.period === 3 ? 'OT' : formatClock(remainingMs(s.clock, now));

export function createMatch(config: MatchConfig, now: number): MatchState {
  const halfDuration = config.halfMinutes * 60;
  return {
    id: uid(),
    createdAt: now,
    home: { name: config.homeName, color: config.homeColor, score: 0, timeouts: config.timeoutsPerHalf },
    away: { name: config.awayName, color: config.awayColor, score: 0, timeouts: config.timeoutsPerHalf },
    period: 1,
    phase: 'playing',
    halfDuration,
    timeoutsPerHalf: config.timeoutsPerHalf,
    clock: { remainingMs: halfDuration * 1000, runningSince: null },
    possession: null,
    down: 1,
    events: [],
    ot: null,
  };
}

export function matchReducer(state: MatchState | null, action: MatchAction): MatchState | null {
  if (action.type === 'START') return createMatch(action.config, action.now);
  if (action.type === 'RESTORE') return action.state;
  if (action.type === 'DISCARD') return null;
  if (!state) return state;
  const s = state;

  switch (action.type) {
    case 'TOGGLE_CLOCK': {
      if (s.phase !== 'playing' || s.period === 3) return s;
      if (s.clock.runningSince !== null) return stopClock(s, action.now);
      if (s.clock.remainingMs <= 0) return s;
      return { ...s, clock: { ...s.clock, runningSince: action.now } };
    }

    case 'ADJUST_CLOCK': {
      const current = remainingMs(s.clock, action.now);
      const next = Math.max(0, current + action.seconds * 1000);
      return {
        ...s,
        clock: { remainingMs: next, runningSince: s.clock.runningSince !== null ? action.now : null },
      };
    }

    case 'SET_CLOCK':
      return { ...s, clock: { remainingMs: Math.max(0, action.seconds * 1000), runningSince: null } };

    case 'END_PERIOD': {
      if (s.phase !== 'playing' || s.period === 3) return s;
      const stopped = { ...s, clock: { remainingMs: 0, runningSince: null } };
      return { ...stopped, phase: s.period === 1 ? 'halftime' : 'regulation_end' };
    }

    case 'START_SECOND_HALF':
      return {
        ...s,
        period: 2,
        phase: 'playing',
        clock: { remainingMs: s.halfDuration * 1000, runningSince: null },
        home: { ...s.home, timeouts: s.timeoutsPerHalf },
        away: { ...s.away, timeouts: s.timeoutsPerHalf },
        possession: null,
        down: 1,
      };

    case 'START_OVERTIME':
      return {
        ...s,
        period: 3,
        phase: 'playing',
        possession: null,
        down: 1,
        ot: { round: 1, baseScore: s.home.score, home: 'pending', away: 'pending' },
      };

    case 'FINISH':
      return { ...stopClock(s, Date.now()), phase: 'finished' };

    case 'SCORE': {
      const points = POINTS[action.scoreType];
      const event: GameEvent = {
        id: action.eventId,
        time: clockLabel(s, action.now),
        period: periodLabel(s.period),
        team: action.team,
        type: action.scoreType,
        points,
      };
      return {
        ...s,
        [action.team]: { ...s[action.team], score: s[action.team].score + points },
        events: [event, ...s.events],
      };
    }

    case 'TIMEOUT': {
      const team = s[action.team];
      if (team.timeouts <= 0) return s;
      const stopped = stopClock(s, action.now);
      const event: GameEvent = {
        id: uid(),
        time: clockLabel(s, action.now),
        period: periodLabel(s.period),
        team: action.team,
        type: 'TIMEOUT',
        points: 0,
      };
      return {
        ...stopped,
        [action.team]: { ...team, timeouts: team.timeouts - 1 },
        events: [event, ...s.events],
      };
    }

    case 'SET_PLAYER':
      return {
        ...s,
        events: s.events.map((e) =>
          e.id === action.eventId ? { ...e, playerNumber: action.playerNumber.trim() || undefined } : e
        ),
      };

    case 'REMOVE_EVENT': {
      const ev = s.events.find((e) => e.id === action.eventId);
      if (!ev) return s;
      const team = s[ev.team];
      const restoredTeam =
        ev.type === 'TIMEOUT'
          ? { ...team, timeouts: Math.min(s.timeoutsPerHalf, team.timeouts + 1) }
          : { ...team, score: Math.max(0, team.score - ev.points) };
      return {
        ...s,
        [ev.team]: restoredTeam,
        events: s.events.filter((e) => e.id !== action.eventId),
      };
    }

    case 'SET_POSSESSION':
      return s.possession === action.team ? s : { ...s, possession: action.team, down: 1 };

    case 'SET_DOWN':
      return { ...s, down: action.down };

    case 'EDIT_TEAM':
      return { ...s, [action.team]: { ...s[action.team], name: action.name, color: action.color } };

    case 'OT_RESULT':
      return s.ot ? { ...s, ot: { ...s.ot, [action.team]: action.result } } : s;

    case 'OT_NEXT_ROUND':
      return s.ot ? { ...s, ot: { ...s.ot, round: s.ot.round + 1, home: 'pending', away: 'pending' } } : s;

    case 'OT_FINISH': {
      const base = s.ot?.baseScore ?? s.home.score;
      const event: GameEvent = {
        id: uid(),
        time: 'OT',
        period: periodLabel(3),
        team: action.winner,
        type: 'OT',
        points: 1,
      };
      return {
        ...s,
        home: { ...s.home, score: base + (action.winner === 'home' ? 1 : 0) },
        away: { ...s.away, score: base + (action.winner === 'away' ? 1 : 0) },
        events: [event, ...s.events],
        phase: 'finished',
      };
    }
  }
}
