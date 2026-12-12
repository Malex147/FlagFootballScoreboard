import { ClockState, EventType, Period } from './types';

export const uid = () => Math.random().toString(36).slice(2, 10);

export function remainingMs(clock: ClockState, now: number): number {
  if (clock.runningSince === null) return clock.remainingMs;
  return Math.max(0, clock.remainingMs - (now - clock.runningSince));
}

/** Rounds up so the display shows 00:01 until the last second actually ends. */
export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function periodLabel(p: Period): string {
  return p === 1 ? '1ª MITAD' : p === 2 ? '2ª MITAD' : 'PRÓRROGA';
}

export const POINTS: Record<EventType, number> = {
  TD: 6,
  PAT_1: 1,
  PAT_2: 2,
  SAFETY: 2,
  OT: 1,
  TIMEOUT: 0,
};

export function eventLabel(type: EventType): string {
  switch (type) {
    case 'TD': return 'Touchdown';
    case 'PAT_1': return 'Conversión de 1';
    case 'PAT_2': return 'Conversión de 2';
    case 'SAFETY': return 'Safety';
    case 'OT': return 'Gana la prórroga';
    case 'TIMEOUT': return 'Tiempo muerto';
  }
}

export function eventShort(type: EventType): string {
  switch (type) {
    case 'TD': return 'TD';
    case 'PAT_1': return 'PAT 1';
    case 'PAT_2': return 'PAT 2';
    case 'SAFETY': return 'SAF';
    case 'OT': return 'OT';
    case 'TIMEOUT': return 'TM';
  }
}

export function formatDate(d: Date): string {
  return d.toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' });
}
