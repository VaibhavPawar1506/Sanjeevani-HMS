/**
 * Jest Configuration for React Native Mobile Testing
 * Enterprise-grade configuration for comprehensive mobile testing
 */

module.exports = {
  preset: 'react-native',
  setupFilesAfterEnv: [
    '@testing-library/jest-native/extend-expect',
    '<rootDir>/mobile-tests/setup/test-setup.js',
  ],
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|@react-navigation|react-navigation|@react-native-community|@react-native-async-storage|expo|@expo|react-native-reanimated|react-native-gesture-handler)/)',
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '\\.(jpg|jpeg|png|gif|svg)$': '<rootDir>/mobile-tests/mocks/fileMock.js',
  },
  testMatch: [
    '<rootDir>/mobile-tests/**/*.test.{js,jsx,ts,tsx}',
    '<rootDir>/mobile-tests/**/*.spec.{js,jsx,ts,tsx}',
  ],
  collectCoverageFrom: [
    'src/**/*.{js,jsx,ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.stories.{js,jsx,ts,tsx}',
    '!src/main.jsx',
    '!src/index.js',
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
  testEnvironment: 'node',
  globals: {
    __DEV__: true,
  },
  maxWorkers: '50%',
  testTimeout: 30000,
}
