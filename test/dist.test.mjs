// Run `npm run build` first.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import core from 'highlight.js/lib/core';
import { fixture, highlight } from './render.mjs';

const samples = { rattle: fixture('clauses.rt'), antt: fixture('clauses-proofs.antt') };

test('the CommonJS build gives the same result', () => {
  const grammars = createRequire(import.meta.url)('../dist/index.cjs');
  const hljs = core.newInstance();
  for (const [language, code] of Object.entries(samples)) {
    hljs.registerLanguage(language, grammars[language]);
    assert.equal(hljs.highlight(code, { language }).value, highlight(code, language));
  }
});

test('each browser file registers its language by itself', () => {
  for (const [language, code] of Object.entries(samples)) {
    const hljs = core.newInstance();
    vm.runInNewContext(readFileSync(new URL(`../dist/${language}.min.js`, import.meta.url), 'utf8'), { hljs });
    assert.deepEqual(hljs.listLanguages(), [language]);
    assert.equal(hljs.highlight(code, { language }).value, highlight(code, language));
  }
});
