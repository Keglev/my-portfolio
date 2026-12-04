/**
 * @file markedConfig.js
 * @module scripts/docs/lib/markedConfig
 * @summary Bootstraps the marked markdown parser and configures heading-id
 * injection, exporting a ready-to-use parse function.
 * @enterprise Targets marked 18, which ships as ES modules only. This file
 * stays CommonJS because Node 22.12+ can require() an ES module directly, so
 * the docs build needs no loader or dynamic import. A private Marked instance
 * is used instead of the global `marked` object, so the heading renderer
 * cannot leak into any other code that loads marked. Exits the process on
 * load if marked isn't installed, matching build_docs.js's fail-fast
 * behavior -- this module is only ever required by that script's rendering
 * pipeline, never imported where a softer failure mode would be appropriate.
 */
let markedModule;
try {
  markedModule = require('marked');
} catch {
  console.error(
    '[build_docs] marked is not installed.\n' +
    'Run: npm install --save-dev marked'
  );
  process.exit(1);
}

function slugify(text) {
  return text
    .replace(/<[^>]+>/g, '')
    // Entities must be decoded BEFORE punctuation is stripped. marked escapes
    // heading text before the renderer sees it, so an apostrophe arrives as
    // "&#39;". Stripping punctuation first removes only the "&" and ";" and
    // leaves the digits behind, turning "What's tested" into "what39s-tested"
    // -- a silently broken anchor. Decoding first lets the strip below remove
    // the real character.
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&[a-z][a-z0-9]*;/gi, '')
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

/**
 * Renders a heading element with a slugified id.
 *
 * @param {string} html - Heading content, already rendered to escaped inline HTML
 * @param {number} depth - Heading level (1-6)
 * @returns {string}
 */
function renderHeading(html, depth) {
  const id = slugify(html);
  return `<h${depth} id="${id}">${html}</h${depth}>\n`;
}

const markedInstance = new markedModule.Marked({
  renderer: {
    // Since marked 14 a renderer receives the token object, whose `text` is
    // the raw markdown. It must be rendered through the inline parser first:
    // using token.text directly would publish "&" and quotes unescaped and
    // show inline markdown such as `code` as literal backticks.
    heading(token) {
      return renderHeading(this.parser.parseInline(token.tokens), token.depth);
    },
  },
});

/**
 * Parses markdown to HTML with heading ids injected.
 *
 * @param {string} src - Markdown source
 * @returns {string}
 */
function markedFn(src) {
  return markedInstance.parse(src);
}

module.exports = { markedFn, renderHeading, slugify };
