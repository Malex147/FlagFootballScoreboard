/**
 * Integration tests for SettingsScreen
 * Covers: render, theme selection, font scale selection, info card.
 */
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react-native';
import SettingsScreen from '../../app/pages/SettingsScreen';
import type { Theme } from '../../app/pages/_types';

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const mockTheme: Theme = {
  text: '#000000',
  background: '#ffffff',
  backgroundElement: '#f0f0f0',
  backgroundSelected: '#e0e0e0',
  textSecondary: '#666666',
};

const defaultProps = {
  theme: mockTheme,
  fontScale: 'medium' as const,
  appTheme: 'system' as const,
  onThemeChange: jest.fn(),
  onScaleChange: jest.fn(),
};

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('SettingsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ── Render básico ──────────────────────────────────────────────────────────

  describe('Render básico', () => {
    it('muestra el título "Ajustes"', () => {
      render(<SettingsScreen {...defaultProps} />);
      expect(screen.getByText('Ajustes')).toBeTruthy();
    });

    it('muestra el subtítulo de personalización', () => {
      render(<SettingsScreen {...defaultProps} />);
      expect(screen.getByText('Personaliza temas y tamaños de texto.')).toBeTruthy();
    });

    it('muestra la sección de Tema Visual', () => {
      render(<SettingsScreen {...defaultProps} />);
      expect(screen.getByText('Tema Visual')).toBeTruthy();
    });

    it('muestra la sección de Escala de Texto', () => {
      render(<SettingsScreen {...defaultProps} />);
      expect(screen.getByText('Escala de Texto')).toBeTruthy();
    });
  });

  // ── Selector de tema ───────────────────────────────────────────────────────

  describe('Selector de tema', () => {
    it('muestra los tres botones de tema', () => {
      render(<SettingsScreen {...defaultProps} />);
      expect(screen.getByText('Claro')).toBeTruthy();
      expect(screen.getByText('Oscuro')).toBeTruthy();
      expect(screen.getByText('Sistema')).toBeTruthy();
    });

    it('llama a onThemeChange("light") al pulsar "Claro"', () => {
      render(<SettingsScreen {...defaultProps} />);
      fireEvent.press(screen.getByText('Claro'));
      expect(defaultProps.onThemeChange).toHaveBeenCalledWith('light');
      expect(defaultProps.onThemeChange).toHaveBeenCalledTimes(1);
    });

    it('llama a onThemeChange("dark") al pulsar "Oscuro"', () => {
      render(<SettingsScreen {...defaultProps} />);
      fireEvent.press(screen.getByText('Oscuro'));
      expect(defaultProps.onThemeChange).toHaveBeenCalledWith('dark');
    });

    it('llama a onThemeChange("system") al pulsar "Sistema"', () => {
      render(<SettingsScreen {...defaultProps} />);
      fireEvent.press(screen.getByText('Sistema'));
      expect(defaultProps.onThemeChange).toHaveBeenCalledWith('system');
    });

    it('no llama a onScaleChange al cambiar el tema', () => {
      render(<SettingsScreen {...defaultProps} />);
      fireEvent.press(screen.getByText('Claro'));
      expect(defaultProps.onScaleChange).not.toHaveBeenCalled();
    });
  });

  // ── Selector de escala ─────────────────────────────────────────────────────

  describe('Selector de escala de texto', () => {
    it('muestra los tres botones de escala', () => {
      render(<SettingsScreen {...defaultProps} />);
      expect(screen.getByText('Pequeño')).toBeTruthy();
      expect(screen.getByText('Normal')).toBeTruthy();
      expect(screen.getByText('Grande')).toBeTruthy();
    });

    it('llama a onScaleChange("small") al pulsar "Pequeño"', () => {
      render(<SettingsScreen {...defaultProps} />);
      fireEvent.press(screen.getByText('Pequeño'));
      expect(defaultProps.onScaleChange).toHaveBeenCalledWith('small');
      expect(defaultProps.onScaleChange).toHaveBeenCalledTimes(1);
    });

    it('llama a onScaleChange("medium") al pulsar "Normal"', () => {
      render(<SettingsScreen {...defaultProps} />);
      fireEvent.press(screen.getByText('Normal'));
      expect(defaultProps.onScaleChange).toHaveBeenCalledWith('medium');
    });

    it('llama a onScaleChange("large") al pulsar "Grande"', () => {
      render(<SettingsScreen {...defaultProps} />);
      fireEvent.press(screen.getByText('Grande'));
      expect(defaultProps.onScaleChange).toHaveBeenCalledWith('large');
    });

    it('no llama a onThemeChange al cambiar la escala', () => {
      render(<SettingsScreen {...defaultProps} />);
      fireEvent.press(screen.getByText('Grande'));
      expect(defaultProps.onThemeChange).not.toHaveBeenCalled();
    });
  });

  // ── Card de información ────────────────────────────────────────────────────

  describe('Card de información', () => {
    it('muestra la versión de la aplicación', () => {
      render(<SettingsScreen {...defaultProps} />);
      expect(screen.getByText('FlagScore v2.0.0')).toBeTruthy();
    });

    it('muestra el link al reglamento oficial IFAF', () => {
      render(<SettingsScreen {...defaultProps} />);
      expect(screen.getByText('Ver Reglamento Oficial IFAF')).toBeTruthy();
    });

    it('muestra la descripción de la app', () => {
      render(<SettingsScreen {...defaultProps} />);
      expect(screen.getByText('Marcador digital para Flag Football.')).toBeTruthy();
    });
  });

  // ── Diferentes escalas de fuente ───────────────────────────────────────────

  describe('Escalas de fuente', () => {
    it('renderiza correctamente con escala "small"', () => {
      render(<SettingsScreen {...defaultProps} fontScale="small" />);
      expect(screen.getByText('Ajustes')).toBeTruthy();
    });

    it('renderiza correctamente con escala "large"', () => {
      render(<SettingsScreen {...defaultProps} fontScale="large" />);
      expect(screen.getByText('Ajustes')).toBeTruthy();
    });
  });
});
