/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS entry point for the Node test tooling. */
// Node's built-in test runner, using the repository's already-installed TypeScript.
const { registerHooks } = require('node:module');
const { readFileSync, existsSync } = require('node:fs');
const { resolve, extname } = require('node:path');
const { fileURLToPath, pathToFileURL } = require('node:url');
const ts = require('typescript');
const root = resolve(__dirname, '..');
const sourceRoot = pathToFileURL(`${root}/src/`).href;

registerHooks({
  resolve(specifier, context, nextResolve) {
    const alias = specifier.startsWith('@/');
    if (alias || (specifier.startsWith('.') && context.parentURL?.startsWith(sourceRoot))) {
      let path = alias ? resolve(root, 'src', specifier.slice(2)) : fileURLToPath(new URL(specifier, context.parentURL));
      if (!extname(path)) {
        const extension = ['.ts', '.tsx'].find(extension => existsSync(path + extension));
        if (extension) path += extension;
      }
      if (existsSync(path)) return { url: pathToFileURL(path).href, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.startsWith(sourceRoot) && /\.tsx?$/.test(url)) {
      const path = fileURLToPath(url);
      const result = ts.transpileModule(readFileSync(path, 'utf8'), {
        fileName: path,
        compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
      });
      return { format: 'commonjs', source: result.outputText, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});
