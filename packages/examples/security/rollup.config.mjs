import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRollupConfig } from '../../../rollup.base.config.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default createRollupConfig({
  packageDir: __dirname,
  externals: ['@azure/functions-core'],
  outputs: [{ file: 'dist/index.mjs', format: 'es' }],
});
