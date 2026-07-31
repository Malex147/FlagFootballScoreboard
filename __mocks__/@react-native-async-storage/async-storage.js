/**
 * Mock for @react-native-async-storage/async-storage
 * In-memory implementation so tests can read/write storage without native modules.
 */
let store = {};

const AsyncStorage = {
  getItem: jest.fn(async (key) => store[key] ?? null),
  setItem: jest.fn(async (key, value) => {
    store[key] = String(value);
  }),
  removeItem: jest.fn(async (key) => {
    delete store[key];
  }),
  clear: jest.fn(async () => {
    store = {};
  }),
  getAllKeys: jest.fn(async () => Object.keys(store)),
  multiGet: jest.fn(async (keys) =>
    keys.map((key) => [key, store[key] ?? null]),
  ),
  multiSet: jest.fn(async (pairs) => {
    pairs.forEach(([key, value]) => {
      store[key] = String(value);
    });
  }),
  multiRemove: jest.fn(async (keys) => {
    keys.forEach((key) => {
      delete store[key];
    });
  }),
  mergeItem: jest.fn(async (key, value) => {
    store[key] = value;
  }),
  flushGetRequests: jest.fn(),
};

module.exports = AsyncStorage;
