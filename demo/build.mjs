// Renders max.md with markdown-it into demo/out/index.html. Run: npm run demo
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import hljs from 'highlight.js/lib/core';
import MarkdownIt from 'markdown-it';
import { rattle, antt } from '../src/index.js';

hljs.registerLanguage('rattle', rattle);
hljs.registerLanguage('antt', antt);

const md = new MarkdownIt({
  highlight: (code, language) => (hljs.getLanguage(language) ? hljs.highlight(code, { language }).value : '')
});

const here = (path) => new URL(path, import.meta.url);
const styles = createRequire(import.meta.url).resolve('highlight.js/styles/github.css').replace(/github\.css$/, '');
mkdirSync(here('out/'), { recursive: true });
for (const name of ['github', 'github-dark']) copyFileSync(`${styles}${name}.css`, here(`out/${name}.css`));
writeFileSync(here('out/index.html'), `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<title>Rattle in Markdown</title>
<link rel="stylesheet" href="github.css" media="(prefers-color-scheme: light)">
<link rel="stylesheet" href="github-dark.css" media="(prefers-color-scheme: dark)">
<style>
  :root { color-scheme: light dark; }
  body { max-width: 42rem; margin: 2rem auto; padding: 0 1rem; font: 1rem/1.6 system-ui, sans-serif; }
  pre { padding: 1rem; overflow-x: auto; border: 1px solid #8884; border-radius: 6px; }
</style>
${md.render(readFileSync(here('max.md'), 'utf8'))}</html>
`);
console.log('Wrote demo/out/index.html');
