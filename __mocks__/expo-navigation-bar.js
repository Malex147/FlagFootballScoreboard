/**
 * Mock for expo-navigation-bar
 * Prevents native Android navigation bar calls from crashing in the test environment.
 */
module.exports = {
  setBackgroundColorAsync: jest.fn().mockResolvedValue(undefined),
  setButtonStyleAsync: jest.fn().mockResolvedValue(undefined),
  setVisibilityAsync: jest.fn().mockResolvedValue(undefined),
  setBorderColorAsync: jest.fn().mockResolvedValue(undefined),
  getBackgroundColorAsync: jest.fn().mockResolvedValue('#000000'),
};
