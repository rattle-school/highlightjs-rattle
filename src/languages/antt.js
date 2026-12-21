/*
Language: AnTT
Description: The proof assistant that Rattle's contracts and proofs are written in.
Website: https://github.com/anthropics/rattle/tree/main/antt
Category: scientific
*/

// Word lists and boundaries follow upstream's antt/editors/antt.tmLanguage.json and
// antt/tools/words/words.json (Apache-2.0, Copyright 2026 Anthropic PBC). See NOTICE.

// Almost anything can be part of an AnTT name: `a→b`, `get_elem?` and `in'` are one name each.
const DELIMITERS = '\\s"(),.;@{}«»⦃⦄';
const C = `[^${DELIMITERS}]`;
// Not followed by more of the same name.
const END = `(?!${C}|\\.${C})`;

const WORDS = [
  'data', 'record', 'where', 'module', 'mutual', 'deriving', 'use', 'mod', 'pub', 'package',
  'unfoldable', 'abbrev', 'axiom', 'unfold', 'open', 'unfolding', 'ruleset', 'let', 'in', 'do',
  'elim', 'as', 'infix', 'infixl', 'infixr', 'Type', 'coe', 'fcoe', 'tcoe', 'hcom', 'com', 'λ'
];
const SORTS = ['𝕀', '𝔽'];
const RESERVED = `(?:${[...WORDS, ...SORTS].join('|')}|[→×:=↦|_\\[\\]])${END}`;

const MARK = '(?:instance|pattern|unfoldable|abbrev|axiom|pub)';
const MARKS = `(?:${MARK}\\s+)*`;
const NAME = `(?:«[^${DELIMITERS}]+»|(?!--|[0-9?]|${RESERVED})${C}+${END})`;
const IMPLICITS = '(?:\\{[^{}]*\\}\\s*)?';
// `from` is a word only when a `use` follows on its line.
const FROM = `from(?=\\s(?:(?!\\s--|\\sopen\\s|")[^\\n])*\\suse${END})`;

const DIGITS = '(?:0x[0-9a-fA-F]+(?:_[0-9a-fA-F]+)*|0o[0-7]+(?:_[0-7]+)*|0b[01]+(?:_[01]+)*|[0-9]+(?:_[0-9]+)*)';

const KEYWORDS = {
  $pattern: `${C}+`,
  keyword: WORDS,
  type: SORTS,
  operator: ['_']
};

/**
 * What AnTT text is made of. The last mode takes a whole name, so no other mode
 * can start in the middle of one, and none needs a lookbehind.
 */
export function anttTerms(hljs, { clause = false } = {}) {
  const TYPE = { scope: 'type', match: `[A-Zℕℤℚℝ]${C}*`, relevance: 0 };
  // `result` and `self` come from the Rattle function that a clause is on.
  const FROM_HOST = { scope: 'variable.language', match: `(?:result|self)(?!${C})`, relevance: 0 };
  return [
    hljs.COMMENT('\\{-', '-\\}', { contains: ['self'] }),
    hljs.COMMENT('--', '$'),
    { scope: 'string', match: /"(?:[^"\\\n]|\\.)*"/ },
    { scope: 'variable', match: `«[^${DELIMITERS}]+»`, relevance: 0 },
    // `f.{!}` names a function's implicit argument. It is not a hole.
    { match: /\.\{!\}/, relevance: 0 },
    { scope: 'template-variable', match: /\{!|!\}/, relevance: 0 },
    { scope: 'template-variable', match: `\\?${C}*`, relevance: 0 },
    { scope: 'operator', match: `\\.\\.(?!${C})`, relevance: 0 },
    {
      scope: 'number',
      match: `b'(?:\\\\x[0-9a-fA-F]{2}|\\\\[\\\\"'nrt0]|[ -&\\(-\\[\\]-~])'(?!${C})`,
      relevance: 0
    },
    { scope: 'number', match: DIGITS + END, relevance: 0 },
    { scope: 'keyword', match: `package(?=\\.${C})` },
    { scope: 'keyword', match: /pattern(?=\s+(?:unfoldable\s+)?abbrev\s)/ },
    {
      begin: [/let/, /\s+/, `instance(?=\\s)(?!\\s*[:=]${END})`],
      beginScope: { 1: 'keyword', 3: 'keyword' }
    },
    // A path, piece by piece: `specs.IsAt`, `result.0`, `◌.now`
    {
      begin: `(?=${C}+\\.${C}|\\.${C})`,
      contains: [
        { match: /\./, relevance: 0 },
        ...(clause ? [FROM_HOST] : []),
        TYPE,
        { match: `${C}+`, relevance: 0 }
      ],
      relevance: 0
    },
    ...(clause ? [FROM_HOST] : []),
    // A sign, or a name with no letter or digit in it: `→`, `≡`, `++`, `◌<◌`, `⊥`
    {
      scope: 'operator',
      match: `(?![\\[\\]]${END})(?:(?!!\\})[^\\p{L}\\p{N}_'${DELIMITERS}])+${END}`,
      relevance: 0
    },
    { match: `Type${END}`, keywords: KEYWORDS, relevance: 0 },
    TYPE,
    { match: `${C}+`, keywords: KEYWORDS, relevance: 0 }
  ];
}

/** The AnTT between a Rattle clause's braces, with the braces. */
export function anttBlock(hljs) {
  return {
    begin: /\{/,
    end: /\}/,
    // 'self' is last, since `{-` and `{!` also start with a brace.
    contains: [{ scope: 'keyword', match: FROM }, ...anttTerms(hljs, { clause: true }), 'self'],
    relevance: 0
  };
}

export default function antt(hljs) {
  const SPACE = { match: /\s+/, relevance: 0 };
  const MARK_WORD = { scope: 'keyword', match: `${MARK}(?=\\s)` };
  return {
    name: 'AnTT',
    // Its words are too common to guess the language from.
    disableAutodetect: true,
    unicodeRegex: true,
    contains: [
      // pub from std.List use map
      {
        begin: `^[ \\t]*(?=${MARKS}${FROM})`,
        contains: [SPACE, { scope: 'keyword', match: FROM, endsParent: true }, MARK_WORD],
        relevance: 0
      },
      // abbrev pub larger : ℕ → ℕ → ℕ
      {
        begin: `^[ \\t]*(?=${MARKS}${NAME}\\s*${IMPLICITS}:${END})`,
        contains: [
          SPACE,
          { ...MARK_WORD, match: `${MARK}(?=\\s+${MARKS}${NAME})` },
          { scope: 'type', match: `[A-Zℕℤℚℝ]${C}*`, endsParent: true },
          { scope: 'title.function', match: NAME, endsParent: true }
        ],
        relevance: 0
      },
      { begin: [/^[ \t]*/, `instances(?=\\s+${C}+\\s+=\\s)`], beginScope: { 2: 'keyword' } },
      ...anttTerms(hljs)
    ]
  };
}
