import commonjs from '@rollup/plugin-commonjs';
import json from '@rollup/plugin-json';
import { nodeResolve } from '@rollup/plugin-node-resolve';
import terser from '@rollup/plugin-terser';
import typescript from '@rollup/plugin-typescript';
import { readFileSync } from 'node:fs';
import { createRequire, isBuiltin } from 'node:module';
import path from 'node:path';
import dts from 'rollup-plugin-dts';

const azureFunctionsInteropId = '\0azure-functions-interop';

// Node cannot statically detect the named exports of the CJS `@azure/functions`, so the ESM output
// re-exports every runtime key discovered from the installed package at build time.
function createAzureFunctionsInteropPlugin(packageDir) {
  return {
    name: 'azure-functions-cjs-interop',
    resolveId: source => (source === '@azure/functions' ? azureFunctionsInteropId : null),
    load(id) {
      if (id !== azureFunctionsInteropId) {
        return null;
      }

      const functions = createRequire(path.join(packageDir, 'package.json'))('@azure/functions');
      const names = Object.keys(functions).filter(name => name !== 'default' && /^[A-Za-z_$][\w$]*$/.test(name));

      return [
        `import { createRequire } from 'node:module';`,
        `const functions = createRequire(import.meta.url)('@azure/functions');`,
        ...names.map(name => `export const ${name} = functions.${name};`),
        `export default functions;`,
      ].join('\n');
    },
  };
}

// Libraries built with the shim above call `createRequire(import.meta.url)('@azure/functions')` at runtime. When such
// a library is bundled, that call is swapped for a regular import so `@azure/functions` gets bundled too.
const azureFunctionsRequireInlinePlugin = {
  name: 'azure-functions-require-inline',
  transform(code) {
    const inlined = code.replace(/\b[\w$]+\(import\.meta\.url\)\((['"])@azure\/functions\1\)/g, '__azureFunctions');
    if (inlined === code) {
      return null;
    }

    return { code: `import __azureFunctions from '@azure/functions';\n${inlined}`, map: null };
  },
};

function matchesExternal(id, externals) {
  return externals.some(name => id === name || id.startsWith(`${name}/`));
}

function readPackageDependencies(packageDir) {
  const pkg = JSON.parse(readFileSync(path.join(packageDir, 'package.json'), 'utf8'));
  return [...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.peerDependencies ?? {})];
}

export function createRollupConfig({
  packageDir,
  input = path.resolve(packageDir, 'src/index.ts'),
  tsconfig = path.resolve(packageDir, 'tsconfig.json'),
  externals = [],
  outputs,
  declarations = true,
  plugins = [],
  bundleAzureFunctions = false,
  externalizeDependencies = false,
}) {
  const externalNames = externalizeDependencies ? [...externals, ...readPackageDependencies(packageDir)] : externals;

  // `@azure/functions` is never external: it is either bundled or routed through the interop shim.
  const external = id => id !== '@azure/functions' && (isBuiltin(id) || matchesExternal(id, externalNames));

  return ({ watch }) => {
    const minify = watch !== true || bundleAzureFunctions;

    const jsConfig = {
      input,
      external,
      plugins: [
        bundleAzureFunctions ? azureFunctionsRequireInlinePlugin : createAzureFunctionsInteropPlugin(packageDir),
        nodeResolve(),
        json(),
        commonjs({ transformMixedEsModules: true, ignore: ['@azure/functions-core'] }),
        typescript({ tsconfig, compilerOptions: { declaration: false } }),
        ...plugins,
        ...(minify ? [terser({ keep_classnames: true })] : []),
      ],
      output: outputs.map(({ file, ...output }) => ({
        ...output,
        file: path.resolve(packageDir, file),
        sourcemap: 'inline',
        sourcemapExcludeSources: true,
        inlineDynamicImports: true,
      })),
    };

    if (!declarations) {
      return jsConfig;
    }

    return [
      jsConfig,
      {
        input,
        external,
        // rollup-plugin-dts defaults to `preserveSymlinks: true`, which breaks resolution of pnpm-nested
        // transitive types (e.g. inversify -> @inversifyjs/common) and leaks unresolved generics like
        // `ServiceIdentifier<T>` into the emitted declarations.
        plugins: [dts({ tsconfig, compilerOptions: { preserveSymlinks: false } })],
        output: [
          { file: path.resolve(packageDir, 'dist/index.d.mts'), format: 'es' },
          { file: path.resolve(packageDir, 'dist/index.d.cts'), format: 'cjs' },
        ],
      },
    ];
  };
}
