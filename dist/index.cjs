/*! highlightjs-rattle 0.1.1 | Apache-2.0, with parts BSD-3-Clause | see NOTICE */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/index.js
var index_exports = {};
__export(index_exports, {
  antt: () => antt,
  rattle: () => rattle
});
module.exports = __toCommonJS(index_exports);

// src/languages/antt.js
var DELIMITERS = '\\s"(),.;@{}«»⦃⦄';
var C = `[^${DELIMITERS}]`;
var END = `(?!${C}|\\.${C})`;
var WORDS = [
  "data",
  "record",
  "where",
  "module",
  "mutual",
  "deriving",
  "use",
  "mod",
  "pub",
  "package",
  "unfoldable",
  "abbrev",
  "axiom",
  "unfold",
  "open",
  "unfolding",
  "ruleset",
  "let",
  "in",
  "do",
  "elim",
  "as",
  "infix",
  "infixl",
  "infixr",
  "Type",
  "coe",
  "fcoe",
  "tcoe",
  "hcom",
  "com",
  "λ"
];
var SORTS = ["𝕀", "𝔽"];
var RESERVED = `(?:${[...WORDS, ...SORTS].join("|")}|[→×:=↦|_\\[\\]])${END}`;
var MARK = "(?:instance|pattern|unfoldable|abbrev|axiom|pub)";
var MARKS = `(?:${MARK}\\s+)*`;
var NAME = `(?:«[^${DELIMITERS}]+»|(?!--|[0-9?]|${RESERVED})${C}+${END})`;
var IMPLICITS = "(?:\\{[^{}]*\\}\\s*)?";
var FROM = `from(?=\\s(?:(?!\\s--|\\sopen\\s|")[^\\n])*\\suse${END})`;
var DIGITS = "(?:0x[0-9a-fA-F]+(?:_[0-9a-fA-F]+)*|0o[0-7]+(?:_[0-7]+)*|0b[01]+(?:_[01]+)*|[0-9]+(?:_[0-9]+)*)";
var KEYWORDS = {
  $pattern: `${C}+`,
  keyword: WORDS,
  type: SORTS,
  operator: ["_"]
};
function anttTerms(hljs, { clause = false } = {}) {
  const TYPE = { scope: "type", match: `[A-Zℕℤℚℝ]${C}*`, relevance: 0 };
  const FROM_HOST = { scope: "variable.language", match: `(?:result|self)(?!${C})`, relevance: 0 };
  return [
    hljs.COMMENT("\\{-", "-\\}", { contains: ["self"] }),
    hljs.COMMENT("--", "$"),
    { scope: "string", match: /"(?:[^"\\\n]|\\.)*"/ },
    { scope: "variable", match: `«[^${DELIMITERS}]+»`, relevance: 0 },
    // `f.{!}` names a function's implicit argument. It is not a hole.
    { match: /\.\{!\}/, relevance: 0 },
    { scope: "template-variable", match: /\{!|!\}/, relevance: 0 },
    { scope: "template-variable", match: `\\?${C}*`, relevance: 0 },
    { scope: "operator", match: `\\.\\.(?!${C})`, relevance: 0 },
    {
      scope: "number",
      match: `b'(?:\\\\x[0-9a-fA-F]{2}|\\\\[\\\\"'nrt0]|[ -&\\(-\\[\\]-~])'(?!${C})`,
      relevance: 0
    },
    { scope: "number", match: DIGITS + END, relevance: 0 },
    { scope: "keyword", match: `package(?=\\.${C})` },
    { scope: "keyword", match: /pattern(?=\s+(?:unfoldable\s+)?abbrev\s)/ },
    {
      begin: [/let/, /\s+/, `instance(?=\\s)(?!\\s*[:=]${END})`],
      beginScope: { 1: "keyword", 3: "keyword" }
    },
    // A path, piece by piece: `specs.IsAt`, `result.0`, `◌.now`
    {
      begin: `(?=${C}+\\.${C}|\\.${C})`,
      contains: [
        { match: /\./, relevance: 0 },
        ...clause ? [FROM_HOST] : [],
        TYPE,
        { match: `${C}+`, relevance: 0 }
      ],
      relevance: 0
    },
    ...clause ? [FROM_HOST] : [],
    // A sign, or a name with no letter or digit in it: `→`, `≡`, `++`, `◌<◌`, `⊥`
    {
      scope: "operator",
      match: `(?![\\[\\]]${END})(?:(?!!\\})[^\\p{L}\\p{N}_'${DELIMITERS}])+${END}`,
      relevance: 0
    },
    { match: `Type${END}`, keywords: KEYWORDS, relevance: 0 },
    TYPE,
    { match: `${C}+`, keywords: KEYWORDS, relevance: 0 }
  ];
}
function anttBlock(hljs) {
  return {
    begin: /\{/,
    end: /\}/,
    // 'self' is last, since `{-` and `{!` also start with a brace.
    contains: [{ scope: "keyword", match: FROM }, ...anttTerms(hljs, { clause: true }), "self"],
    relevance: 0
  };
}
function antt(hljs) {
  const SPACE = { match: /\s+/, relevance: 0 };
  const MARK_WORD = { scope: "keyword", match: `${MARK}(?=\\s)` };
  return {
    name: "AnTT",
    // Its words are too common to guess the language from.
    disableAutodetect: true,
    unicodeRegex: true,
    contains: [
      // pub from std.List use map
      {
        begin: `^[ \\t]*(?=${MARKS}${FROM})`,
        contains: [SPACE, { scope: "keyword", match: FROM, endsParent: true }, MARK_WORD],
        relevance: 0
      },
      // abbrev pub larger : ℕ → ℕ → ℕ
      {
        begin: `^[ \\t]*(?=${MARKS}${NAME}\\s*${IMPLICITS}:${END})`,
        contains: [
          SPACE,
          { ...MARK_WORD, match: `${MARK}(?=\\s+${MARKS}${NAME})` },
          { scope: "type", match: `[A-Zℕℤℚℝ]${C}*`, endsParent: true },
          { scope: "title.function", match: NAME, endsParent: true }
        ],
        relevance: 0
      },
      { begin: [/^[ \t]*/, `instances(?=\\s+${C}+\\s+=\\s)`], beginScope: { 2: "keyword" } },
      ...anttTerms(hljs)
    ]
  };
}

// src/languages/rattle.js
var KEYWORDS2 = [
  "abstract",
  "as",
  "async",
  "await",
  "become",
  "box",
  "break",
  "const",
  "continue",
  "crate",
  "do",
  "dyn",
  "else",
  "ensures",
  "enum",
  "extern",
  "final",
  "fn",
  "for",
  "gen",
  "ghost",
  "if",
  "impl",
  "in",
  "let",
  "loop",
  "macro",
  "match",
  "mod",
  "move",
  "mut",
  "override",
  "priv",
  "pub",
  "ref",
  "requires",
  "return",
  "self",
  "Self",
  "static",
  "struct",
  "super",
  "trait",
  "try",
  "type",
  "typeof",
  "unsafe",
  "unsized",
  "use",
  "virtual",
  "where",
  "while",
  "yield"
];
var LITERALS = ["true", "false", "Some", "None", "Ok", "Err"];
var TYPES = [
  "i8",
  "i16",
  "i32",
  "i64",
  "i128",
  "isize",
  "u8",
  "u16",
  "u32",
  "u64",
  "u128",
  "usize",
  "f16",
  "f32",
  "f64",
  "f128",
  "str",
  "char",
  "bool",
  "Box",
  "Option",
  "Result",
  "String",
  "Vec"
];
var TRAITS = [
  "Copy",
  "Send",
  "Sized",
  "Sync",
  "Drop",
  "Fn",
  "FnMut",
  "FnOnce",
  "ToOwned",
  "Clone",
  "Debug",
  "PartialEq",
  "PartialOrd",
  "Eq",
  "Ord",
  "AsRef",
  "AsMut",
  "Into",
  "From",
  "Default",
  "Iterator",
  "Extend",
  "IntoIterator",
  "DoubleEndedIterator",
  "ExactSizeIterator",
  "ToString"
];
var CLAUSES = "(?:requires|ensures|always|canceled|total_if|panics_only_if|spec)";
function rattle(hljs) {
  const IDENT = /(?:r#)?[a-zA-Z_]\w*/;
  const ANTT = anttBlock(hljs);
  const COMMENTS = [
    hljs.C_LINE_COMMENT_MODE,
    hljs.COMMENT("/\\*", "\\*/", { contains: ["self"] })
  ];
  const STRINGS = [
    hljs.inherit(hljs.QUOTE_STRING_MODE, { begin: /b?"/, illegal: null }),
    hljs.END_SAME_AS_BEGIN({ scope: "string", begin: /b?r(#{0,255})"/, end: /"(#{0,255})/ })
  ];
  const CHARACTER = {
    scope: "string",
    match: /b?'(?:\\(?:x[0-9a-fA-F]{2}|u\{[0-9a-fA-F_]+\}|.)|[^'\\\n])'/
  };
  const SUFFIX = "(?:[ui](?:8|16|32|64|128|size)|f(?:16|32|64|128))?";
  return {
    name: "Rattle",
    aliases: ["rt"],
    // Most Rattle is also Rust, so guessing would take Rust's code.
    disableAutodetect: true,
    // For the AnTT inside it.
    unicodeRegex: true,
    keywords: {
      $pattern: "[a-zA-Z]\\w*!?",
      keyword: KEYWORDS2,
      literal: LITERALS,
      type: TYPES,
      built_in: TRAITS
    },
    contains: [
      ...COMMENTS,
      ...STRINGS,
      CHARACTER,
      { scope: "symbol", match: /'[a-zA-Z_]\w*/ },
      {
        scope: "number",
        variants: [
          { match: `\\b0b[01_]+${SUFFIX}` },
          { match: `\\b0o[0-7_]+${SUFFIX}` },
          { match: `\\b0x[A-Fa-f0-9_]+${SUFFIX}` },
          { match: `\\b\\d[\\d_]*(?:\\.[0-9][0-9_]*)?(?:[eE][+\\-]?[0-9_]+)?${SUFFIX}` }
        ],
        relevance: 0
      },
      {
        scope: "meta",
        begin: /#!?\[/,
        end: /\]/,
        contains: [
          ...COMMENTS,
          ...STRINGS,
          { begin: /\[/, end: /\]/, contains: ["self", ...COMMENTS, ...STRINGS] }
        ]
      },
      // `match spec {` reads a variable that is named like a clause.
      {
        begin: [/\b(?:match|if|while|in)/, /\s+/, `!?${CLAUSES}(?=\\s*\\{)`],
        beginScope: { 1: "keyword" }
      },
      // ensures sum { result.0 + result.1 ≡ n }
      {
        begin: [`\\b${CLAUSES}\\*?`, /\s+/, IDENT, /\s*(?=\{)/],
        beginScope: { 1: "keyword", 3: "symbol" },
        contains: [ANTT],
        relevance: 10
      },
      {
        begin: [`\\b${CLAUSES}\\*?`, /\s*(?=\{)/],
        beginScope: { 1: "keyword" },
        contains: [ANTT],
        relevance: 10
      },
      // for "x86-64-v3" { machine_code [ ret ] }
      {
        begin: [/\bfor/, /\s*/, /"[^"\n]*"/, /\s*(?=\{)/],
        beginScope: { 1: "keyword", 3: "string" },
        contains: [ANTT],
        relevance: 10
      },
      // ghost { from std.List use map };
      { begin: [/\b(?:ghost|prove!)/, /\s*(?=\{)/], beginScope: { 1: "keyword" }, contains: [ANTT], relevance: 10 },
      // ghost size: { ℕ } = { 13 };
      {
        begin: [/\bghost/, /\s+/, IDENT, /\s*[:=]\s*(?=\{)/],
        beginScope: { 1: "keyword", 3: "symbol" },
        contains: [ANTT, { match: /\s*=\s*(?=\{)/ }],
        relevance: 10
      },
      { begin: [/\bfn/, /\s+/, IDENT], beginScope: { 1: "keyword", 3: "title.function" } },
      {
        begin: [/\blet/, /\s+/, /(?:pin\s+)?(?:mut\s+)?/, IDENT],
        beginScope: { 1: "keyword", 3: "keyword", 4: "variable" }
      },
      {
        begin: [/\bfor/, /\s+/, IDENT, /\s+/, /in\b/],
        beginScope: { 1: "keyword", 3: "variable", 5: "keyword" }
      },
      {
        begin: [/\b(?:type|trait|enum|struct|union|impl|for)/, /\s+/, IDENT],
        beginScope: { 1: "keyword", 3: "title.class" }
      },
      { begin: [/&\s*/, /raw(?=\s+(?:const|mut)\b)/], beginScope: { 2: "keyword" }, relevance: 0 },
      { scope: "keyword", match: /\bsafe(?=\s+(?:extern|fn|static)\b)/ },
      { scope: "keyword", match: /\basm(?=\s+fn\b)/ },
      // `&pin mut x`, `struct S(pin T)` and `<level l>`, but not `std::pin::pin` or `level as u8`
      { scope: "keyword", match: /\b(?:pin|level|logic)(?=\s+(?!(?:as|else|for|if|in|where)\b)[a-zA-Z_$])/ },
      { scope: "punctuation", match: /->/, relevance: 0 },
      { scope: "built_in", match: /\b[a-zA-Z_]\w*!(?!=)/, relevance: 0 },
      {
        scope: "title.function.invoke",
        match: /\b(?!(?:let|for|while|if|else|match|in|return|fn|move|as|mut|ref|pub|crate|super|self|Self|Some|Ok|Err|Fn|FnMut|FnOnce)\b)(?:r#)?[a-zA-Z_]\w*(?=\s*\()/,
        relevance: 0
      }
    ]
  };
}
