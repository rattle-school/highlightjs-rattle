// Writes dist/: one self-registering file per language for a <script> tag, and a CommonJS build.
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';

const { version } = JSON.parse(readFileSync(new URL('package.json', import.meta.url), 'utf8'));
const shared = {
  absWorkingDir: import.meta.dirname,
  bundle: true,
  charset: 'utf8',
  target: 'es2020',
  banner: { js: `/*! highlightjs-rattle ${version} | Apache-2.0, with parts BSD-3-Clause | see NOTICE */` },
  legalComments: 'none'
};
await build({ ...shared, entryPoints: ['src/index.js'], format: 'cjs', outfile: 'dist/index.cjs' });
for (const name of ['rattle', 'antt']) {
  await build({
    ...shared,
    stdin: { contents: `import grammar from './src/languages/${name}.js'; hljs.registerLanguage('${name}', grammar);`, resolveDir: import.meta.dirname },
    format: 'iife',
    minify: true,
    outfile: `dist/${name}.min.js`
  });
}
