import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import copy from 'rollup-plugin-copy';
import { createRollupConfig } from '../../../rollup.base.config.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const dirnameIntro = [
  `import { dirname as __rollupDirname } from 'node:path';`,
  `import { fileURLToPath as __rollupFileURLToPath } from 'node:url';`,
  `const __dirname = __rollupDirname(__rollupFileURLToPath(import.meta.url));`,
].join('\n');

export default createRollupConfig({
  packageDir: __dirname,
  externalizeDependencies: true,
  externals: [
    '@asteasolutions/zod-to-openapi',
    '@azure/functions',
    '@azure/functions-core',
    'inversify',
    'reflect-metadata',
    'zod',
  ],
  plugins: [
    copy({
      targets: [{ src: path.resolve(require.resolve('swagger-ui-dist'), '../*'), dest: 'dist/assets/swagger-ui' }],
      hook: 'buildEnd',
      copyOnce: true,
    }),
  ],
  outputs: [
    { file: 'dist/index.mjs', format: 'es', intro: dirnameIntro },
    { file: 'dist/index.cjs', format: 'cjs' },
  ],
});
