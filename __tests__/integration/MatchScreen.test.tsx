/**
 * Integration tests for MatchScreen
 * Covers: inactive state, active state rendering, scoreboard, timer display,
 * settings panel, and score button callbacks.
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import MatchScreen from '../../app/pages/MatchScreen';
import type { Theme } from '../../app/pages/_types';

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const mockTheme: Theme = {
  text: '#000000',
  background: '#ffffff',
  backgroundElement: '#f0f0f0',
  backgroundSelected: '#e0e0e0',
  textSecondary: '#666666',
};

/** Creates a complete set of default props for MatchScreen */
const createDefaultProps = () => ({
  theme: mockTheme,
  fontScale: 'medium' as const,
  isMatchActive: true,
  homeScore: 0,
  awayScore: 0,
  homeName: 'LOCAL',
  awayName: 'VISITANTE',
  possession: null as 'home' | 'away' | null,
  currentDown: 1,
  period: 1,
  defaultDuration: 1200,
  timeLeft: 1200,
  isRunning: false,
  history: [],
  showSettings: false,
  isEditingHome: false,
  isEditingAway: false,
  homeInputRef: React.createRef<any>(),
  awayInputRef: React.createRef<any>(),
  tieScore: null as number | null,
  currentOtRound: 1,
  homeOtResult: 'pending' as const,
  awayOtResult: 'pending' as const,
  onStartNewMatch: jest.fn(),
  onSetHomeName: jest.fn(),
  onSetAwayName: jest.fn(),
  onSetPossession: jest.fn(),
  onSetCurrentDown: jest.fn(),
  onSetIsRunning: jest.fn(),
  onSetTimeLeft: jest.fn(),
  onSetPeriod: jest.fn(),
  onSetTieScore: jest.fn(),
  onSetCurrentOtRound: jest.fn(),
  onSetHomeOtResult: jest.fn(),
  onSetAwayOtResult: jest.fn(),
  onSetShowSettings: jest.fn(),
  onSetIsEditingHome: jest.fn(),
  onSetIsEditingAway: jest.fn(),
  onScoreChange: jest.fn(),
  onUndoLast: jest.fn(),
  onUndoEvent: jest.fn(),
  onAdjustTimer: jest.fn(),
  onSetTimerDuration: jest.fn(),
  onOtTryResult: jest.fn(),
  onOtAdvanceRound: jest.fn(),
  onOtFinishShootout: jest.fn(),
  onResetMatch: jest.fn(),
});

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('MatchScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ── Sin partido activo ─────────────────────────────────────────────────────

  describe('Sin partido activo (isMatchActive=false)', () => {
    it('muestra "No hay ningún partido activo"', () => {
      const props = { ...createDefaultProps(), isMatchActive: false };
      render(<MatchScreen {...props} />);
      expect(screen.getByText('No hay ningún partido activo')).toBeTruthy();
    });

    it('muestra el botón "Iniciar Partido"', () => {
      const props = { ...createDefaultProps(), isMatchActive: false };
      render(<MatchScreen {...props} />);
      expect(screen.getByText('Iniciar Partido')).toBeTruthy();
    });

    it('llama a onStartNewMatch al pulsar "Iniciar Partido"', () => {
      const props = { ...createDefaultProps(), isMatchActive: false };
      render(<MatchScreen {...props} />);
      fireEvent.press(screen.getByText('Iniciar Partido'));
      expect(props.onStartNewMatch).toHaveBeenCalledTimes(1);
    });

    it('no muestra "PARTIDO ACTIVO" cuando no hay partido', () => {
      const props = { ...createDefaultProps(), isMatchActive: false };
      render(<MatchScreen {...props} />);
      expect(screen.queryByText('PARTIDO ACTIVO')).toBeNull();
    });
  });

  // ── Con partido activo ─────────────────────────────────────────────────────

  describe('Con partido activo (isMatchActive=true)', () => {
    it('muestra "PARTIDO ACTIVO" en el header', () => {
      render(<MatchScreen {...createDefaultProps()} />);
      expect(screen.getByText('PARTIDO ACTIVO')).toBeTruthy();
    });

    it('muestra los nombres de los equipos', () => {
      const props = { ...createDefaultProps(), homeName: 'RAVENS', awayName: 'PATRIOTS' };
      render(<MatchScreen {...props} />);
      expect(screen.getByDisplayValue('RAVENS')).toBeTruthy();
      expect(screen.getByDisplayValue('PATRIOTS')).toBeTruthy();
    });

    it('muestra el marcador del equipo local como "00" cuando homeScore=0', () => {
      render(<MatchScreen {...createDefaultProps()} homeScore={0} />);
      // Score is padded: homeScore.toString().padStart(2, '0')
      const zeros = screen.getAllByText('00');
      expect(zeros.length).toBeGreaterThanOrEqual(1);
    });

    it('muestra el marcador "14" cuando homeScore=14', () => {
      render(<MatchScreen {...createDefaultProps()} homeScore={14} />);
      expect(screen.getByText('14')).toBeTruthy();
    });

    it('muestra el cronómetro formateado (20:00 para 1200 segundos)', () => {
      render(<MatchScreen {...createDefaultProps()} timeLeft={1200} />);
      expect(screen.getByText('20:00')).toBeTruthy();
    });

    it('muestra el cronómetro formateado (10:00 para 600 segundos)', () => {
      render(<MatchScreen {...createDefaultProps()} timeLeft={600} />);
      expect(screen.getByText('10:00')).toBeTruthy();
    });

    it('muestra el periodo actual ("1ª MITAD" para period=1)', () => {
      render(<MatchScreen {...createDefaultProps()} period={1} />);
      expect(screen.getByText('1ª MITAD')).toBeTruthy();
    });

    it('muestra el botón "INICIAR" cuando el cronómetro está parado', () => {
      render(<MatchScreen {...createDefaultProps()} isRunning={false} />);
      expect(screen.getByText('INICIAR')).toBeTruthy();
    });

    it('muestra el botón "PAUSAR" cuando el cronómetro está corriendo', () => {
      render(<MatchScreen {...createDefaultProps()} isRunning={true} />);
      expect(screen.getByText('PAUSAR')).toBeTruthy();
    });
  });

  // ── Botones de marcador ────────────────────────────────────────────────────

  describe('Botones de marcador', () => {
    it('llama a onScoreChange("home", 6, "TD") al pulsar "+6 TD" del equipo local', () => {
      const props = createDefaultProps();
      render(<MatchScreen {...props} />);
      const tdButtons = screen.getAllByText('+6 TD');
      fireEvent.press(tdButtons[0]); // First is home
      expect(props.onScoreChange).toHaveBeenCalledWith('home', 6, 'TD');
    });

    it('llama a onScoreChange("away", 6, "TD") al pulsar "+6 TD" del equipo visitante', () => {
      const props = createDefaultProps();
      render(<MatchScreen {...props} />);
      const tdButtons = screen.getAllByText('+6 TD');
      fireEvent.press(tdButtons[1]); // Second is away
      expect(props.onScoreChange).toHaveBeenCalledWith('away', 6, 'TD');
    });

    it('llama a onScoreChange("home", 1, "PAT_1") al pulsar "+1 XP" local', () => {
      const props = createDefaultProps();
      render(<MatchScreen {...props} />);
      const xpButtons = screen.getAllByText('+1 XP');
      fireEvent.press(xpButtons[0]);
      expect(props.onScoreChange).toHaveBeenCalledWith('home', 1, 'PAT_1');
    });
  });

  // ── Panel de ajustes ───────────────────────────────────────────────────────

  describe('Panel de ajustes de sesión', () => {
    it('no muestra los ajustes cuando showSettings=false', () => {
      render(<MatchScreen {...createDefaultProps()} showSettings={false} />);
      expect(screen.queryByText('Ajustes de Sesión')).toBeNull();
    });

    it('muestra los ajustes cuando showSettings=true', () => {
      render(<MatchScreen {...createDefaultProps()} showSettings={true} />);
      expect(screen.getByText('Ajustes de Sesión')).toBeTruthy();
    });

    it('muestra las opciones de duración cuando showSettings=true', () => {
      render(<MatchScreen {...createDefaultProps()} showSettings={true} />);
      expect(screen.getByText('10 min')).toBeTruthy();
      expect(screen.getByText('20 min')).toBeTruthy();
    });

    it('llama a onSetTimerDuration al pulsar una opción de duración', () => {
      const props = createDefaultProps();
      render(<MatchScreen {...props} showSettings={true} />);
      fireEvent.press(screen.getByText('10 min'));
      expect(props.onSetTimerDuration).toHaveBeenCalledWith(10);
    });
  });

  // ── Cronómetro ─────────────────────────────────────────────────────────────

  describe('Control del cronómetro', () => {
    it('llama a onSetIsRunning al pulsar el botón INICIAR', () => {
      const props = createDefaultProps();
      render(<MatchScreen {...props} isRunning={false} />);
      fireEvent.press(screen.getByText('INICIAR'));
      expect(props.onSetIsRunning).toHaveBeenCalledWith(true);
    });

    it('llama a onSetIsRunning al pulsar el botón PAUSAR', () => {
      const props = createDefaultProps();
      render(<MatchScreen {...props} isRunning={true} />);
      fireEvent.press(screen.getByText('PAUSAR'));
      expect(props.onSetIsRunning).toHaveBeenCalledWith(false);
    });
  });
});
