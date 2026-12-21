import hljs from 'highlight.js/lib/core';
import { readFileSync } from 'node:fs';
import { rattle, antt } from '../src/index.js';

hljs.registerLanguage('rattle', rattle);
hljs.registerLanguage('antt', antt);
export { hljs };

export const fixture = (name) => readFileSync(new URL(`fixtures/${name}`, import.meta.url), 'utf8');
export const languageOf = (file) => (file.endsWith('.rt') ? 'rattle' : 'antt');

export function highlight(code, language) {
  const result = hljs.highlight(code, { language });
  if (result.errorRaised) throw result.errorRaised;
  if (result.illegal) throw new Error('gave up on the text');
  return result.value;
}

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#x27;': "'" };

/** Reads the HTML back as runs of text, each with its innermost scope. Refuses any other markup. */
export function runs(html) {
  const out = [];
  const open = [];
  let rest = html;
  while (rest) {
    const m = /^(?:<span class="([a-z_ -]+)">|(<\/span>)|(&(?:amp|lt|gt|quot|#x27);)|([^<>&"']+))/.exec(rest);
    if (!m) throw new Error('unexpected markup: ' + rest.slice(0, 60));
    rest = rest.slice(m[0].length);
    if (m[1]) open.push(m[1]);
    else if (m[2]) { if (!open.pop()) throw new Error('unbalanced span'); }
    else {
      const text = m[3] ? ENTITIES[m[3]] : m[4];
      const scope = open.at(-1) ?? null;
      const last = out.at(-1);
      if (last && last.depth === open.length && last.scope === scope && last.id === open.length + ':' + out.marks) last.text += text;
      else out.push({ text, scope, outer: open[0] ?? null, depth: open.length, id: open.length + ':' + out.marks });
      continue;
    }
    out.marks = (out.marks ?? 0) + 1;
  }
  if (open.length) throw new Error('unbalanced span');
  return out;
}

export const textOf = (html) => runs(html).map((r) => r.text).join('');
