/*
Language: Rattle
Description: A Rust-like language whose functions carry contracts, written in AnTT.
Website: https://github.com/anthropics/rattle
Category: system
*/

// The Rust half follows Highlight.js's own rust.js (BSD-3-Clause). See NOTICE.

import { anttBlock } from './antt.js';

// The compiler's own list, from rattle/compiler/syntax/src/keyword.rt.
const KEYWORDS = [
  'abstract', 'as', 'async', 'await', 'become', 'box', 'break', 'const', 'continue', 'crate', 'do',
  'dyn', 'else', 'ensures', 'enum', 'extern', 'final', 'fn', 'for', 'gen', 'ghost', 'if', 'impl',
  'in', 'let', 'loop', 'macro', 'match', 'mod', 'move', 'mut', 'override', 'priv', 'pub', 'ref',
  'requires', 'return', 'self', 'Self', 'static', 'struct', 'super', 'trait', 'try', 'type',
  'typeof', 'unsafe', 'unsized', 'use', 'virtual', 'where', 'while', 'yield'
];
const LITERALS = ['true', 'false', 'Some', 'None', 'Ok', 'Err'];
const TYPES = [
  'i8', 'i16', 'i32', 'i64', 'i128', 'isize', 'u8', 'u16', 'u32', 'u64', 'u128', 'usize',
  'f16', 'f32', 'f64', 'f128', 'str', 'char', 'bool', 'Box', 'Option', 'Result', 'String', 'Vec'
];
const TRAITS = [
  'Copy', 'Send', 'Sized', 'Sync', 'Drop', 'Fn', 'FnMut', 'FnOnce', 'ToOwned', 'Clone', 'Debug',
  'PartialEq', 'PartialOrd', 'Eq', 'Ord', 'AsRef', 'AsMut', 'Into', 'From', 'Default', 'Iterator',
  'Extend', 'IntoIterator', 'DoubleEndedIterator', 'ExactSizeIterator', 'ToString'
];
const CLAUSES = '(?:requires|ensures|always|canceled|total_if|panics_only_if|spec)';

export default function rattle(hljs) {
  const IDENT = /(?:r#)?[a-zA-Z_]\w*/;
  const ANTT = anttBlock(hljs);
  const COMMENTS = [
    hljs.C_LINE_COMMENT_MODE,
    hljs.COMMENT('/\\*', '\\*/', { contains: ['self'] })
  ];
  const STRINGS = [
    hljs.inherit(hljs.QUOTE_STRING_MODE, { begin: /b?"/, illegal: null }),
    hljs.END_SAME_AS_BEGIN({ scope: 'string', begin: /b?r(#{0,255})"/, end: /"(#{0,255})/ })
  ];
  const CHARACTER = {
    scope: 'string',
    match: /b?'(?:\\(?:x[0-9a-fA-F]{2}|u\{[0-9a-fA-F_]+\}|.)|[^'\\\n])'/
  };
  const SUFFIX = '(?:[ui](?:8|16|32|64|128|size)|f(?:16|32|64|128))?';

  return {
    name: 'Rattle',
    aliases: ['rt'],
    // Most Rattle is also Rust, so guessing would take Rust's code.
    disableAutodetect: true,
    // For the AnTT inside it.
    unicodeRegex: true,
    keywords: {
      $pattern: '[a-zA-Z]\\w*!?',
      keyword: KEYWORDS,
      literal: LITERALS,
      type: TYPES,
      built_in: TRAITS
    },
    contains: [
      ...COMMENTS,
      ...STRINGS,
      CHARACTER,
      { scope: 'symbol', match: /'[a-zA-Z_]\w*/ },
      {
        scope: 'number',
        variants: [
          { match: `\\b0b[01_]+${SUFFIX}` },
          { match: `\\b0o[0-7_]+${SUFFIX}` },
          { match: `\\b0x[A-Fa-f0-9_]+${SUFFIX}` },
          { match: `\\b\\d[\\d_]*(?:\\.[0-9][0-9_]*)?(?:[eE][+\\-]?[0-9_]+)?${SUFFIX}` }
        ],
        relevance: 0
      },
      {
        scope: 'meta',
        begin: /#!?\[/,
        end: /\]/,
        contains: [
          ...COMMENTS,
          ...STRINGS,
          { begin: /\[/, end: /\]/, contains: ['self', ...COMMENTS, ...STRINGS] }
        ]
      },

      // `match spec {` reads a variable that is named like a clause.
      {
        begin: [/\b(?:match|if|while|in)/, /\s+/, `!?${CLAUSES}(?=\\s*\\{)`],
        beginScope: { 1: 'keyword' }
      },
      // ensures sum { result.0 + result.1 ≡ n }
      {
        begin: [`\\b${CLAUSES}\\*?`, /\s+/, IDENT, /\s*(?=\{)/],
        beginScope: { 1: 'keyword', 3: 'symbol' },
        contains: [ANTT],
        relevance: 10
      },
      {
        begin: [`\\b${CLAUSES}\\*?`, /\s*(?=\{)/],
        beginScope: { 1: 'keyword' },
        contains: [ANTT],
        relevance: 10
      },
      // for "x86-64-v3" { machine_code [ ret ] }
      {
        begin: [/\bfor/, /\s*/, /"[^"\n]*"/, /\s*(?=\{)/],
        beginScope: { 1: 'keyword', 3: 'string' },
        contains: [ANTT],
        relevance: 10
      },
      // ghost { from std.List use map };
      { begin: [/\b(?:ghost|prove!)/, /\s*(?=\{)/], beginScope: { 1: 'keyword' }, contains: [ANTT], relevance: 10 },
      // ghost size: { ℕ } = { 13 };
      {
        begin: [/\bghost/, /\s+/, IDENT, /\s*[:=]\s*(?=\{)/],
        beginScope: { 1: 'keyword', 3: 'symbol' },
        contains: [ANTT, { match: /\s*=\s*(?=\{)/ }],
        relevance: 10
      },

      { begin: [/\bfn/, /\s+/, IDENT], beginScope: { 1: 'keyword', 3: 'title.function' } },
      {
        begin: [/\blet/, /\s+/, /(?:pin\s+)?(?:mut\s+)?/, IDENT],
        beginScope: { 1: 'keyword', 3: 'keyword', 4: 'variable' }
      },
      {
        begin: [/\bfor/, /\s+/, IDENT, /\s+/, /in\b/],
        beginScope: { 1: 'keyword', 3: 'variable', 5: 'keyword' }
      },
      {
        begin: [/\b(?:type|trait|enum|struct|union|impl|for)/, /\s+/, IDENT],
        beginScope: { 1: 'keyword', 3: 'title.class' }
      },
      { begin: [/&\s*/, /raw(?=\s+(?:const|mut)\b)/], beginScope: { 2: 'keyword' }, relevance: 0 },
      { scope: 'keyword', match: /\bsafe(?=\s+(?:extern|fn|static)\b)/ },
      { scope: 'keyword', match: /\basm(?=\s+fn\b)/ },
      // `&pin mut x`, `struct S(pin T)` and `<level l>`, but not `std::pin::pin` or `level as u8`
      { scope: 'keyword', match: /\b(?:pin|level|logic)(?=\s+(?!(?:as|else|for|if|in|where)\b)[a-zA-Z_$])/ },
      { scope: 'punctuation', match: /->/, relevance: 0 },
      { scope: 'built_in', match: /\b[a-zA-Z_]\w*!(?!=)/, relevance: 0 },
      {
        scope: 'title.function.invoke',
        match: /\b(?!(?:let|for|while|if|else|match|in|return|fn|move|as|mut|ref|pub|crate|super|self|Self|Some|Ok|Err|Fn|FnMut|FnOnce)\b)(?:r#)?[a-zA-Z_]\w*(?=\s*\()/,
        relevance: 0
      }
    ]
  };
}
