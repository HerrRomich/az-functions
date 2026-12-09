import { readFileSync } from 'node:fs';
import { pathsToModuleNameMapper } from 'ts-jest';

const tsConfig = JSON.parse(readFileSync('./tsconfig.json').toString());
const tsConfigPaths = tsConfig.compilerOptions.paths;
const moduleNameMapper = tsConfigPaths
  ? {
      moduleNameMapper: {
        ...pathsToModuleNameMapper(tsConfigPaths, { prefix: '<rootDir>' }),
      },
    }
  : {};

export default {
  preset: 'ts-jest',
  coverageReporters: ['lcov', 'text', 'cobertura'],
  coveragePathIgnorePatterns: ['/src/shared/startup/migrations/'],
  ...moduleNameMapper,
  transformIgnorePatterns: ['/node_modules/\\.pnpm/(?!kysely|jwks-rsa|jose@)'],
  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      {
        tsconfig: '<rootDir>/tsconfig.test.json',
      },
    ],
    '^.+\\.[cm]?js$': 'babel-jest',
  },
  setupFilesAfterEnv: ['jest-extended/all', '<rootDir>/jest.setup.mjs'],
};
