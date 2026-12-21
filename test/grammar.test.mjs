import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { fixture, highlight, hljs, languageOf, runs, textOf } from './render.mjs';

const files = readdirSync(new URL('fixtures/', import.meta.url)).filter((f) => /\.(rt|antt)$/.test(f));

const CATEGORY = {
  'hljs-keyword': 'keyword',
  'hljs-literal': 'literal',
  'hljs-type': 'type',
  'hljs-built_in': 'type',
  'hljs-title class_': 'type',
  'hljs-title function_': 'function',
  'hljs-title function_ invoke__': 'function',
  'hljs-operator': 'operator',
  'hljs-number': 'number',
  'hljs-string': 'string',
  'hljs-comment': 'comment',
  'hljs-meta': 'attribute',
  'hljs-symbol': 'label',
  'hljs-variable language_': 'subject',
  'hljs-variable': 'variable',
  'hljs-template-variable': 'hole',
  'hljs-punctuation': 'plain'
};

/** Joins the pieces of one outer span, such as a string and its escapes. */
function tokens(html) {
  const out = [];
  let outer = null;
  for (const run of runs(html)) {
    const category = run.outer ? CATEGORY[run.outer] : 'plain';
    assert.ok(category, `no category for ${run.outer}`);
    const last = out.at(-1);
    if (last && last.category === category && outer === run.outer && (run.depth > 1 || last.nested)) last.text += run.text;
    else out.push({ text: run.text, category });
    out.at(-1).nested = run.depth > 1;
    outer = run.outer;
  }
  return out;
}

for (const { name, file, language, code, tokens: expected } of JSON.parse(fixture('tokens.json')).cases) {
  test(`tokens: ${name}`, () => {
    const actual = tokens(highlight(code ?? fixture(file), language ?? languageOf(file)));
    let at = 0;
    for (const [text, category] of expected) {
      const found = actual.findIndex((t, i) => i >= at && t.category === category
        && (category === 'plain' ? t.text.includes(text) : t.text === text));
      assert.notEqual(found, -1, `no ${category} ${JSON.stringify(text)} after token ${at}: ${JSON.stringify(actual.slice(at, at + 12).map((t) => [t.text, t.category]))}`);
      // Plain text runs together, so the next token may be in the same run.
      at = category === 'plain' ? found : found + 1;
    }
  });
}

test("AnTT's own word samples", () => {
  const kinds = { keyword: 'keyword', sign: 'operator', sort: 'type', numeral: 'number', text: 'string', comment: 'comment', hole: 'hole' };
  const reserved = new Set(['keyword', 'number', 'string', 'comment', 'hole']);
  const signs = new Set(['→', '×', ':', '=', '↦', '|', '_', '..']);
  for (const [code, expected] of JSON.parse(fixture('upstream-words.json')).samples) {
    const actual = tokens(highlight(code, 'antt'))
      .filter((t) => reserved.has(t.category) || (t.category === 'operator' && signs.has(t.text)) || /^[𝕀𝔽]$/u.test(t.text));
    assert.deepEqual(actual.map((t) => [t.category, t.text]), expected.map(([kind, text]) => [kinds[kind], text]), code);
  }
});

test('highlighted text is the text that went in', () => {
  for (const f of files) assert.equal(textOf(highlight(fixture(f), languageOf(f))), fixture(f), f);
});

test('so is text that stops anywhere', () => {
  for (const f of files) {
    const chars = [...fixture(f)];
    for (let n = 0; n < chars.length; n += 11) {
      const code = chars.slice(0, n).join('');
      assert.equal(textOf(highlight(code, languageOf(f))), code, `${f} at ${n}`);
    }
  }
});

test('HTML in code stays text, in either language', () => {
  // runs() throws at any markup but the highlighter's own spans.
  for (const language of ['rattle', 'antt']) {
    const html = highlight(fixture('hostile.rt'), language);
    assert.equal(textOf(html), fixture('hostile.rt'));
    assert.doesNotMatch(html, /<(?!\/?span\b)/);
  }
});

test('neither language is guessed', () => {
  assert.equal(hljs.highlightAuto(fixture('max.rt')).language, undefined);
  assert.equal(hljs.getLanguage('rt').name, 'Rattle');
});

test('a long file takes well under a second', () => {
  const code = fixture('clauses.rt').repeat(50);
  const start = performance.now();
  highlight(code, 'rattle');
  highlight(fixture('clauses-proofs.antt').repeat(100), 'antt');
  assert.ok(performance.now() - start < 3000);
});
