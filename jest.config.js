module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: [
    '**/*.(t|j)s',
    '!**/*.module.ts',
    '!**/node_modules/**',
    '!**/dist/**',
  ],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
  roots: ['<rootDir>'],
  moduleNameMapper: {
    '@/(.*)': '<rootDir>/$1',
    '@common/(.*)': '<rootDir>/common/$1',
    '@auth/(.*)': '<rootDir>/modules/auth/$1',
    '@library/(.*)': '<rootDir>/modules/library/$1',
    '@database/(.*)': '<rootDir>/database/$1',
  },
};
