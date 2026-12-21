# highlightjs-rattle

[Highlight.js](https://highlightjs.org/) grammars for [Rattle](https://github.com/anthropics/rattle) (`.rt`) and AnTT (`.antt`), the language of its contracts and proofs. Contracts inside Rattle code are colored as AnTT.

From [Rattle School](https://rattle.school/), an independent project. Not made or endorsed by Anthropic.

> Not on npm yet. Until it is, install from GitHub: `npm install highlight.js github:rattle-school/highlightjs-rattle`

## Use

```bash
npm install highlight.js highlightjs-rattle
```

```js
import hljs from 'highlight.js/lib/core';
import { rattle, antt } from 'highlightjs-rattle';

hljs.registerLanguage('rattle', rattle);
hljs.registerLanguage('antt', antt);

hljs.highlight(code, { language: 'rattle' }).value;
```

**Name the language.** Neither one is auto-detected, because most Rattle is also valid Rust. Use `rattle` or `rt`, and `antt`.

In Markdown, label the fence:

````markdown
```rattle
fn max(x: u8, y: u8) -> u8
    ensures { result ≡ specs.larger x y }
{
    if x < y { y } else { x }
}
```
````

With `rehype-highlight`:

```js
import { common } from 'lowlight';

rehype().use(rehypeHighlight, { languages: { ...common, rattle, antt } });
```

In a page, load Highlight.js first. Each file registers its own language:

```html
<script src="highlight.min.js"></script>
<script src="dist/rattle.min.js"></script>
<script src="dist/antt.min.js"></script>
<script>hljs.highlightAll();</script>
```

## What gets colored

| Text | Class |
|---|---|
| `requires`, `ensures`, `ghost`, `prove!` and the other clauses | `hljs-keyword` |
| A clause's or ghost member's name, as in `ensures sum { .. }` | `hljs-symbol` |
| `result` and `self` in a clause | `hljs-variable language_` |
| `≡`, `→`, `∷` and other names made of symbols | `hljs-operator` |
| `ℕ` and capitalized AnTT names | `hljs-type` |
| Holes in a proof: `?`, `?name`, `{! !}` | `hljs-template-variable` |

All of these are standard Highlight.js classes, so existing themes work.

## Limits

- Colors show how text reads. They don't check a proof, or that code compiles.
- It goes by spelling and position, not by a full parse. A capitalized AnTT name is colored as a type even if it is a constructor.
- Contracts that a macro builds from `$name` parts are colored as plain AnTT.
- Rattle is a research preview, and its contract syntax is still changing. This follows commit `3237c14`.

Found a snippet that it gets wrong? Please open an issue with it.

## Develop

```bash
npm install
npm run build
npm test
npm run demo
```

`test/fixtures/tokens.json` lists expected tokens with neutral category names, so that other highlighters can use it too. `test/fixtures/upstream-words.json` holds AnTT's own samples for its highlighters.

## License

Apache-2.0. Parts follow Rattle (Apache-2.0) and Highlight.js (BSD-3-Clause). See [NOTICE](NOTICE).
