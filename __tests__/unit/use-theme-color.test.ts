/**
 * Unit tests for the useThemeColor hook
 */
import { renderHook } from '@testing-library/react-native';

// Mock useColorScheme before importing the hook under test
jest.mock('../../hooks/use-color-scheme', () => ({
  useColorScheme: jest.fn(() => 'light'),
}));

import { useThemeColor } from '../../hooks/use-theme-color';
import { useColorScheme } from '../../hooks/use-color-scheme';

const mockUseColorScheme = useColorScheme as jest.Mock;

describe('useThemeColor', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Modo claro (light)', () => {
    beforeEach(() => {
      mockUseColorScheme.mockReturnValue('light');
    });

    it('devuelve el color del prop "light" cuando está disponible', () => {
      const { result } = renderHook(() =>
        useThemeColor({ light: '#custom-light', dark: '#custom-dark' }, 'text'),
      );
      expect(result.current).toBe('#custom-light');
    });

    it('devuelve el color de Colors.light cuando no se pasa prop', () => {
      const { result } = renderHook(() =>
        useThemeColor({}, 'text'),
      );
      // Colors.light.text = '#11181C'
      expect(result.current).toBe('#11181C');
    });

    it('devuelve Colors.light.background cuando se solicita "background"', () => {
      const { result } = renderHook(() =>
        useThemeColor({}, 'background'),
      );
      // Colors.light.background = '#fff'
      expect(result.current).toBe('#fff');
    });
  });

  describe('Modo oscuro (dark)', () => {
    beforeEach(() => {
      mockUseColorScheme.mockReturnValue('dark');
    });

    it('devuelve el color del prop "dark" cuando está disponible', () => {
      const { result } = renderHook(() =>
        useThemeColor({ light: '#custom-light', dark: '#custom-dark' }, 'text'),
      );
      expect(result.current).toBe('#custom-dark');
    });

    it('devuelve el color de Colors.dark cuando no se pasa prop', () => {
      const { result } = renderHook(() =>
        useThemeColor({}, 'text'),
      );
      // Colors.dark.text = '#ECEDEE'
      expect(result.current).toBe('#ECEDEE');
    });

    it('devuelve Colors.dark.background cuando se solicita "background"', () => {
      const { result } = renderHook(() =>
        useThemeColor({}, 'background'),
      );
      // Colors.dark.background = '#151718'
      expect(result.current).toBe('#151718');
    });
  });

  describe('Cuando useColorScheme devuelve null', () => {
    beforeEach(() => {
      mockUseColorScheme.mockReturnValue(null);
    });

    it('usa el modo "light" como fallback', () => {
      const { result } = renderHook(() =>
        useThemeColor({}, 'text'),
      );
      // Falls back to Colors.light.text
      expect(result.current).toBe('#11181C');
    });
  });
});
