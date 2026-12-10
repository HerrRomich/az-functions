import swc from 'unplugin-swc';
import tsconfigPaths from 'vite-tsconfig-paths';
import { defineConfig, mergeConfig } from 'vitest/config';

export function provideBaseConfig(overrides = {}) {
  return mergeConfig(
    defineConfig({
      // SWC (unlike esbuild) emits `emitDecoratorMetadata` output required by InversifyJS.
      plugins: [swc.vite({ tsconfigFile: 'tsconfig.test.json' }), tsconfigPaths({ projects: ['tsconfig.test.json'] })],
      test: {
        globals: true,
        environment: 'node',
        clearMocks: true,
        mockReset: true,
        restoreMocks: true,
        testTimeout: 30 * 1000,
        include: ['src/**/*.test.ts'],
        exclude: ['**/dist/**', '**/node_modules/**', '**/test/**'],
        setupFiles: ['jest-extended/all'],
        coverage: {
          provider: 'v8',
          reporter: ['lcov', 'text', 'cobertura'],
          include: ['src/**/*.ts'],
          exclude: ['**/*.test.ts', '**/*.d.ts', '**/test/**'],
        },
      },
    }),
    overrides,
  );
}
