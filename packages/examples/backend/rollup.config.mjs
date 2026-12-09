import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRollupConfig } from '../../../rollup.base.config.mjs';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

function backendAssetsAndOpenApi() {
  const swaggerUiDirectory = path.dirname(require.resolve('swagger-ui-dist'));

  return {
    name: 'backend-assets-and-openapi',
    async writeBundle(outputOptions) {
      const outputDirectory = path.dirname(outputOptions.file);
      await fs.mkdir(path.join(outputDirectory, 'assets'), { recursive: true });
      await fs.cp(swaggerUiDirectory, path.join(outputDirectory, 'assets/swagger-ui'), { recursive: true });

      await new Promise((resolve, reject) => {
        const child = spawn(process.execPath, [outputOptions.file], {
          cwd: __dirname,
          env: { ...process.env, PLATFORM_MODE: 'print-open-api' },
          stdio: 'inherit',
        });

        child.once('error', reject);
        child.once('close', code => {
          if (code === 0) {
            resolve();
          } else {
            reject(new Error(`OpenAPI definition generation process exited with code ${code}`));
          }
        });
      });
    },
  };
}

const requireIntro = [
  `import { createRequire as __rollupCreateRequire } from 'node:module';`,
  `const require = __rollupCreateRequire(import.meta.url);`,
].join('\n');

export default createRollupConfig({
  packageDir: __dirname,
  bundleAzureFunctions: true,
  externals: ['@azure/functions-core', '@node-rs/xxhash', 'pg-native'],
  outputs: [{ file: 'dist/index.mjs', format: 'es', intro: requireIntro }],
  declarations: false,
  plugins: [backendAssetsAndOpenApi()],
});
