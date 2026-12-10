import { defineConfig } from 'vitest/config';
import { provideBaseConfig } from '../../../vitest.base.config.mjs';

export default defineConfig(
  provideBaseConfig({
    test: {
      clearMocks: false,
      mockReset: false,
      restoreMocks: false,
      setupFiles: ['./vitest.setup.mjs'],
      coverage: { exclude: ['src/shared/startup/migrations/**'] },
    },
  }),
);
