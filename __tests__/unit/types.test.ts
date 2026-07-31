/**
 * Unit tests for utility functions and constants in _types.ts
 */
import {
  DEFAULT_TIME,
  Spacing,
  MaxContentWidth,
  homeAccent,
  awayAccent,
  triggerHaptic,
} from '../../app/pages/_types';

// ─── Constants ────────────────────────────────────────────────────────────────

describe('Constants', () => {
  it('DEFAULT_TIME debe ser 1200 segundos (20 minutos)', () => {
    expect(DEFAULT_TIME).toBe(1200);
  });

  it('Spacing debe tener todos los valores correctos', () => {
    expect(Spacing.half).toBe(2);
    expect(Spacing.one).toBe(4);
    expect(Spacing.two).toBe(8);
    expect(Spacing.three).toBe(12);
    expect(Spacing.four).toBe(16);
    expect(Spacing.five).toBe(24);
    expect(Spacing.six).toBe(32);
  });

  it('MaxContentWidth debe ser 800', () => {
    expect(MaxContentWidth).toBe(800);
  });

  it('homeAccent debe ser el azul del equipo local', () => {
    expect(homeAccent).toBe('#3b82f6');
  });

  it('awayAccent debe ser el rojo del equipo visitante', () => {
    expect(awayAccent).toBe('#ef4444');
  });
});

// ─── triggerHaptic ────────────────────────────────────────────────────────────

describe('triggerHaptic', () => {
  it('no lanza ningún error con tipo "light"', () => {
    expect(() => triggerHaptic('light')).not.toThrow();
  });

  it('no lanza ningún error con tipo "medium"', () => {
    expect(() => triggerHaptic('medium')).not.toThrow();
  });

  it('no lanza ningún error con tipo "success"', () => {
    expect(() => triggerHaptic('success')).not.toThrow();
  });
});

// ─── Utility functions (tested indirectly via known logic) ───────────────────

describe('formatTime (lógica equivalente)', () => {
  // These functions are local to the screen components, so we test the logic directly.
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  it('formatea 0 segundos como "00:00"', () => {
    expect(formatTime(0)).toBe('00:00');
  });

  it('formatea 75 segundos como "01:15"', () => {
    expect(formatTime(75)).toBe('01:15');
  });

  it('formatea 1200 segundos (20 min) como "20:00"', () => {
    expect(formatTime(1200)).toBe('20:00');
  });

  it('formatea 65 segundos como "01:05"', () => {
    expect(formatTime(65)).toBe('01:05');
  });

  it('formatea 599 segundos como "09:59"', () => {
    expect(formatTime(599)).toBe('09:59');
  });
});

describe('getPeriodText (lógica equivalente)', () => {
  const getPeriodText = (p: number) => {
    switch (p) {
      case 1: return '1ª MITAD';
      case 2: return '2ª MITAD';
      case 3: return 'PRÓRROGA';
      default: return 'MITAD';
    }
  };

  it('devuelve "1ª MITAD" para el periodo 1', () => {
    expect(getPeriodText(1)).toBe('1ª MITAD');
  });

  it('devuelve "2ª MITAD" para el periodo 2', () => {
    expect(getPeriodText(2)).toBe('2ª MITAD');
  });

  it('devuelve "PRÓRROGA" para el periodo 3', () => {
    expect(getPeriodText(3)).toBe('PRÓRROGA');
  });

  it('devuelve "MITAD" para valores desconocidos', () => {
    expect(getPeriodText(0)).toBe('MITAD');
    expect(getPeriodText(99)).toBe('MITAD');
  });
});
