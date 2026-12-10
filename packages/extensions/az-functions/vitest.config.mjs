import { defineConfig } from 'vitest/config';
import { provideBaseConfig } from '../../../vitest.base.config.mjs';

export default defineConfig(
  provideBaseConfig({
    test: {
      setupFiles: ['./vitest.setup.mjs'],
      exclude: ['src/test-utilities/**'],
      coverage: { exclude: ['src/test-utilities/**'] },
    },
  }),
);
