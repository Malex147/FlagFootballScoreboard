/**
 * Integration tests for HomeScreen
 * Covers: render states, user interactions, pluralisation, navigation callbacks.
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import HomeScreen from '../../app/pages/HomeScreen';
import type { Theme, SavedMatch } from '../../app/pages/_types';

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const mockTheme: Theme = {
  text: '#000000',
  background: '#ffffff',
  backgroundElement: '#f0f0f0',
  backgroundSelected: '#e0e0e0',
  textSecondary: '#666666',
};

const makeSavedMatch = (id: string): SavedMatch => ({
  id,
  date: '31/07/2026',
  homeName: 'RAVENS',
  awayName: 'PATRIOTS',
  homeScore: 14,
  awayScore: 7,
  history: [],
});

const defaultProps = {
  theme: mockTheme,
  fontScale: 'medium' as const,
  isMatchActive: false,
  homeName: 'LOCAL',
  awayName: 'VISITANTE',
  homeScore: 0,
  awayScore: 0,
  period: 1,
  timeLeft: 1200,
  savedMatches: [],
  onStartNewMatch: jest.fn(),
  onNavigate: jest.fn(),
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('HomeScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ── Render básico ──────────────────────────────────────────────────────────

  describe('Render básico', () => {
    it('muestra el título "Bienvenido"', () => {
      render(<HomeScreen {...defaultProps} />);
      expect(screen.getByText('Bienvenido')).toBeTruthy();
    });

    it('muestra el subtítulo de la pantalla', () => {
      render(<HomeScreen {...defaultProps} />);
      expect(screen.getByText('Marcador oficial de Flag Football.')).toBeTruthy();
    });

    it('muestra el card de historial de partidos', () => {
      render(<HomeScreen {...defaultProps} />);
      expect(screen.getByText('Historial de Partidos')).toBeTruthy();
    });
  });

  // ── Sin partido activo ─────────────────────────────────────────────────────

  describe('Sin partido activo (isMatchActive=false)', () => {
    it('muestra "Listo para el Kickoff"', () => {
      render(<HomeScreen {...defaultProps} />);
      expect(screen.getByText('Listo para el Kickoff')).toBeTruthy();
    });

    it('muestra el botón "Nuevo Partido"', () => {
      render(<HomeScreen {...defaultProps} />);
      expect(screen.getByText('Nuevo Partido')).toBeTruthy();
    });

    it('llama a onStartNewMatch al pulsar "Nuevo Partido"', () => {
      render(<HomeScreen {...defaultProps} />);
      fireEvent.press(screen.getByText('Nuevo Partido'));
      expect(defaultProps.onStartNewMatch).toHaveBeenCalledTimes(1);
    });

    it('no muestra "PARTIDO EN CURSO"', () => {
      render(<HomeScreen {...defaultProps} />);
      expect(screen.queryByText('PARTIDO EN CURSO')).toBeNull();
    });
  });

  // ── Con partido activo ─────────────────────────────────────────────────────

  describe('Con partido activo (isMatchActive=true)', () => {
    const activeProps = {
      ...defaultProps,
      isMatchActive: true,
      homeName: 'RAVENS',
      awayName: 'PATRIOTS',
      homeScore: 14,
      awayScore: 7,
      period: 2,
      timeLeft: 600,
    };

    it('muestra "PARTIDO EN CURSO"', () => {
      render(<HomeScreen {...activeProps} />);
      expect(screen.getByText('PARTIDO EN CURSO')).toBeTruthy();
    });

    it('muestra los nombres de los equipos', () => {
      render(<HomeScreen {...activeProps} />);
      expect(screen.getByText('RAVENS vs PATRIOTS')).toBeTruthy();
    });

    it('muestra el marcador correcto', () => {
      render(<HomeScreen {...activeProps} />);
      expect(screen.getByText('14 - 7')).toBeTruthy();
    });

    it('muestra el periodo y el cronómetro', () => {
      render(<HomeScreen {...activeProps} />);
      // period=2 → "2ª MITAD", timeLeft=600 → "10:00"
      expect(screen.getByText(/2ª MITAD/)).toBeTruthy();
      expect(screen.getByText(/10:00/)).toBeTruthy();
    });

    it('muestra el botón "Reanudar Marcador"', () => {
      render(<HomeScreen {...activeProps} />);
      expect(screen.getByText('Reanudar Marcador')).toBeTruthy();
    });

    it('llama a onNavigate("match") al pulsar "Reanudar Marcador"', () => {
      render(<HomeScreen {...activeProps} />);
      fireEvent.press(screen.getByText('Reanudar Marcador'));
      expect(defaultProps.onNavigate).toHaveBeenCalledWith('match');
    });

    it('no muestra "Listo para el Kickoff"', () => {
      render(<HomeScreen {...activeProps} />);
      expect(screen.queryByText('Listo para el Kickoff')).toBeNull();
    });
  });

  // ── Pluralización del historial ────────────────────────────────────────────

  describe('Contador de partidos guardados', () => {
    it('muestra "0 partidos guardados" cuando no hay partidos', () => {
      render(<HomeScreen {...defaultProps} savedMatches={[]} />);
      expect(screen.getByText('0 partidos guardados')).toBeTruthy();
    });

    it('muestra "1 partido guardado" cuando hay exactamente un partido', () => {
      render(<HomeScreen {...defaultProps} savedMatches={[makeSavedMatch('1')]} />);
      expect(screen.getByText('1 partido guardado')).toBeTruthy();
    });

    it('muestra "2 partidos guardados" cuando hay dos partidos', () => {
      const matches = [makeSavedMatch('1'), makeSavedMatch('2')];
      render(<HomeScreen {...defaultProps} savedMatches={matches} />);
      expect(screen.getByText('2 partidos guardados')).toBeTruthy();
    });

    it('muestra "5 partidos guardados" cuando hay cinco partidos', () => {
      const matches = Array.from({ length: 5 }, (_, i) => makeSavedMatch(String(i)));
      render(<HomeScreen {...defaultProps} savedMatches={matches} />);
      expect(screen.getByText('5 partidos guardados')).toBeTruthy();
    });
  });

  // ── Navegación desde el card de historial ──────────────────────────────────

  describe('Navegación al historial', () => {
    it('llama a onNavigate("history") al pulsar el card de historial', () => {
      render(<HomeScreen {...defaultProps} />);
      fireEvent.press(screen.getByText('Historial de Partidos'));
      expect(defaultProps.onNavigate).toHaveBeenCalledWith('history');
    });
  });

  // ── Escala de fuente ───────────────────────────────────────────────────────

  describe('Escala de fuente', () => {
    it('renderiza correctamente con escala "small"', () => {
      render(<HomeScreen {...defaultProps} fontScale="small" />);
      expect(screen.getByText('Bienvenido')).toBeTruthy();
    });

    it('renderiza correctamente con escala "large"', () => {
      render(<HomeScreen {...defaultProps} fontScale="large" />);
      expect(screen.getByText('Bienvenido')).toBeTruthy();
    });
  });
});
