export type TeamId = 'home' | 'away';

/** PAT_1 / PAT_2 / SAFETY / TD keep their names so older saved matches still load. */
export type ScoreType = 'TD' | 'PAT_1' | 'PAT_2' | 'SAFETY';
export type EventType = ScoreType | 'OT' | 'TIMEOUT';

export interface GameEvent {
  id: string;
  time: string; // clock shown when it happened, e.g. "12:34" or "OT"
  period: string; // human label, e.g. "1ª MITAD"
  team: TeamId;
  type: EventType;
  points: number;
  playerNumber?: string;
}

export interface SavedMatch {
  id: string;
  date: string;
  timestamp?: number;
  homeName: string;
  awayName: string;
  homeScore: number;
  awayScore: number;
  homeColor?: string;
  awayColor?: string;
  wentToOvertime?: boolean;
  history: GameEvent[];
}

export type Period = 1 | 2 | 3; // 3 = overtime
export type OtResult = 'pending' | 'success' | 'fail';

/**
 * playing        – normal play
 * halftime       – first half clock ran out (or ended manually)
 * regulation_end – second half over, decide OT / tie / final
 * finished       – match over, ready to save or discard
 */
export type MatchPhase = 'playing' | 'halftime' | 'regulation_end' | 'finished';

export interface TeamState {
  name: string;
  color: string;
  score: number;
  timeouts: number;
}

export interface ClockState {
  /** Remaining time at the moment the clock was last started/stopped. */
  remainingMs: number;
  /** Epoch ms when the clock was started; null when stopped. */
  runningSince: number | null;
}

export interface OvertimeState {
  round: number;
  baseScore: number;
  home: OtResult;
  away: OtResult;
}

export interface MatchState {
  id: string;
  createdAt: number;
  home: TeamState;
  away: TeamState;
  period: Period;
  phase: MatchPhase;
  halfDuration: number; // seconds
  timeoutsPerHalf: number;
  clock: ClockState;
  possession: TeamId | null;
  down: number;
  events: GameEvent[];
  ot: OvertimeState | null;
}

export interface MatchConfig {
  homeName: string;
  awayName: string;
  homeColor: string;
  awayColor: string;
  halfMinutes: number;
  timeoutsPerHalf: number;
}
