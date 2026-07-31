/**
 * Integration tests for HistoryScreen
 * Covers: empty state, match list, search/filter, delete callback.
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import HistoryScreen from '../../app/pages/HistoryScreen';
import type { Theme, SavedMatch, GameEvent } from '../../app/pages/_types';

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const mockTheme: Theme = {
  text: '#000000',
  background: '#ffffff',
  backgroundElement: '#f0f0f0',
  backgroundSelected: '#e0e0e0',
  textSecondary: '#666666',
};

const makeTdEvent = (id: string): GameEvent => ({
  id,
  time: '05:30',
  period: '1ª MITAD',
  team: 'home',
  type: 'TD',
  points: 6,
  playerNumber: '12',
});

const makeMatch = (
  id: string,
  homeName: string,
  awayName: string,
  homeScore = 14,
  awayScore = 7,
): SavedMatch => ({
  id,
  date: '31/07/2026',
  homeName,
  awayName,
  homeScore,
  awayScore,
  history: [makeTdEvent(`evt-${id}`)],
});

const defaultProps = {
  theme: mockTheme,
  fontScale: 'medium' as const,
  savedMatches: [],
  expandedMatchId: null,
  historySearchQuery: '',
  onSetHistorySearchQuery: jest.fn(),
  onSetExpandedMatchId: jest.fn(),
  onDeleteMatch: jest.fn(),
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('HistoryScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ── Render básico ──────────────────────────────────────────────────────────

  describe('Render básico', () => {
    it('muestra el título "Partidos Guardados"', () => {
      render(<HistoryScreen {...defaultProps} />);
      expect(screen.getByText('Partidos Guardados')).toBeTruthy();
    });

    it('muestra el subtítulo de la pantalla', () => {
      render(<HistoryScreen {...defaultProps} />);
      expect(screen.getByText('Lista de encuentros finalizados.')).toBeTruthy();
    });
  });

  // ── Estado vacío ───────────────────────────────────────────────────────────

  describe('Estado vacío (sin partidos)', () => {
    it('muestra "Historial vacío"', () => {
      render(<HistoryScreen {...defaultProps} />);
      expect(screen.getByText('Historial vacío')).toBeTruthy();
    });

    it('no muestra el campo de búsqueda', () => {
      render(<HistoryScreen {...defaultProps} />);
      expect(
        screen.queryByPlaceholderText('Buscar por nombre de equipo...'),
      ).toBeNull();
    });
  });

  // ── Lista de partidos ──────────────────────────────────────────────────────

  describe('Lista de partidos', () => {
    const matches = [
      makeMatch('1', 'RAVENS', 'PATRIOTS'),
      makeMatch('2', 'BEARS', 'GIANTS'),
    ];

    it('muestra los nombres de los equipos de todos los partidos', () => {
      render(<HistoryScreen {...defaultProps} savedMatches={matches} />);
      expect(screen.getByText('RAVENS')).toBeTruthy();
      expect(screen.getByText('PATRIOTS')).toBeTruthy();
      expect(screen.getByText('BEARS')).toBeTruthy();
      expect(screen.getByText('GIANTS')).toBeTruthy();
    });

    it('muestra los marcadores de cada partido', () => {
      render(<HistoryScreen {...defaultProps} savedMatches={matches} />);
      // Both matches have homeScore=14, awayScore=7
      const fourteens = screen.getAllByText('14');
      const sevens = screen.getAllByText('7');
      expect(fourteens.length).toBeGreaterThanOrEqual(2);
      expect(sevens.length).toBeGreaterThanOrEqual(2);
    });

    it('muestra el campo de búsqueda cuando hay partidos', () => {
      render(<HistoryScreen {...defaultProps} savedMatches={matches} />);
      expect(
        screen.getByPlaceholderText('Buscar por nombre de equipo...'),
      ).toBeTruthy();
    });

    it('muestra las fechas de los partidos', () => {
      render(<HistoryScreen {...defaultProps} savedMatches={matches} />);
      const dates = screen.getAllByText('31/07/2026');
      expect(dates.length).toBe(2);
    });
  });

  // ── Borrar partido ─────────────────────────────────────────────────────────

  describe('Borrar partido', () => {
    const matches = [
      makeMatch('match-a', 'RAVENS', 'PATRIOTS'),
      makeMatch('match-b', 'BEARS', 'GIANTS'),
    ];

    it('llama a onDeleteMatch al pulsar el botón de borrar del primer partido', () => {
      render(<HistoryScreen {...defaultProps} savedMatches={matches} />);
      // The trash icon renders as a Text with testID="icon-trash"
      const trashIcons = screen.getAllByTestId('icon-trash');
      fireEvent.press(trashIcons[0]);
      expect(defaultProps.onDeleteMatch).toHaveBeenCalledWith('match-a');
      expect(defaultProps.onDeleteMatch).toHaveBeenCalledTimes(1);
    });

    it('llama a onDeleteMatch al pulsar el botón de borrar del segundo partido', () => {
      render(<HistoryScreen {...defaultProps} savedMatches={matches} />);
      const trashIcons = screen.getAllByTestId('icon-trash');
      fireEvent.press(trashIcons[1]);
      expect(defaultProps.onDeleteMatch).toHaveBeenCalledWith('match-b');
    });
  });

  // ── Búsqueda / filtrado ────────────────────────────────────────────────────

  describe('Búsqueda', () => {
    const matches = [
      makeMatch('1', 'RAVENS', 'PATRIOTS'),
      makeMatch('2', 'BEARS', 'GIANTS'),
    ];

    it('llama a onSetHistorySearchQuery al escribir en el buscador', () => {
      render(<HistoryScreen {...defaultProps} savedMatches={matches} />);
      const input = screen.getByPlaceholderText('Buscar por nombre de equipo...');
      fireEvent.changeText(input, 'RAVENS');
      expect(defaultProps.onSetHistorySearchQuery).toHaveBeenCalledWith('RAVENS');
    });

    it('filtra por nombre del equipo local (homeName)', () => {
      render(
        <HistoryScreen
          {...defaultProps}
          savedMatches={matches}
          historySearchQuery="ravens"
        />,
      );
      expect(screen.getByText('RAVENS')).toBeTruthy();
      expect(screen.queryByText('BEARS')).toBeNull();
    });

    it('filtra por nombre del equipo visitante (awayName)', () => {
      render(
        <HistoryScreen
          {...defaultProps}
          savedMatches={matches}
          historySearchQuery="giants"
        />,
      );
      expect(screen.getByText('GIANTS')).toBeTruthy();
      expect(screen.queryByText('PATRIOTS')).toBeNull();
    });

    it('muestra "Sin resultados" cuando no hay coincidencias', () => {
      render(
        <HistoryScreen
          {...defaultProps}
          savedMatches={matches}
          historySearchQuery="EQUIPOQUENOEXISTE"
        />,
      );
      expect(screen.getByText('Sin resultados')).toBeTruthy();
    });

    it('muestra todos los partidos cuando la búsqueda está vacía', () => {
      render(
        <HistoryScreen
          {...defaultProps}
          savedMatches={matches}
          historySearchQuery=""
        />,
      );
      expect(screen.getByText('RAVENS')).toBeTruthy();
      expect(screen.getByText('BEARS')).toBeTruthy();
    });

    it('la búsqueda es insensible a mayúsculas', () => {
      render(
        <HistoryScreen
          {...defaultProps}
          savedMatches={matches}
          historySearchQuery="rave"
        />,
      );
      expect(screen.getByText('RAVENS')).toBeTruthy();
      expect(screen.queryByText('BEARS')).toBeNull();
    });
  });
});
