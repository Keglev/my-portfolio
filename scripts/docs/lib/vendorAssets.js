/**
 * @file vendorAssets.js
 * @module scripts/docs/lib/vendorAssets
 * @summary Copies the docs site's fonts and the Mermaid bundle out of
 * node_modules into docs/_theme so the published site loads nothing from
 * third-party hosts.
 * @enterprise Loading Google Fonts or a CDN script sends every visitor's IP
 * address to that host without consent, which German courts have ruled a
 * GDPR violation (LG Muenchen I, 20.01.2022, 3 O 17493/20, on Google
 * Fonts). Copying from npm instead of committing the files keeps the
 * versions pinned in package.json and updated by Dependabot, and keeps
 * binaries out of git. The fontsource stylesheets are reused rather than
 * hand-written @font-face rules: they carry the unicode-range of every
 * subset, so a browser downloads only the subsets a page needs.
 */
const fs   = require('fs');
const path = require('path');

/**
 * Fontsource stylesheets the docs theme uses (tokens.css --font-sans and
 * --font-mono), one per weight.
 */
const FONT_STYLESHEETS = [
  '@fontsource/inter/400.css',
  '@fontsource/inter/500.css',
  '@fontsource/inter/600.css',
  '@fontsource/inter/700.css',
  '@fontsource/jetbrains-mono/400.css',
  '@fontsource/jetbrains-mono/500.css',
];

// Matches fontsource's relative font references: url(./files/<name>)
const FONT_URL = /url\(\.\/files\/([^)]+)\)/g;

/**
 * Copies the font files referenced by the given fontsource stylesheets into
 * fontsDir and returns the stylesheets with their url() references rewritten
 * to fontsUrl.
 *
 * @param {object} options
 * @param {string} options.fontsDir - Output directory for the font files
 * @param {string} options.fontsUrl - URL prefix the CSS uses to reach fontsDir
 * @param {string[]} [options.stylesheets] - Resolvable fontsource stylesheet ids
 * @param {(id: string) => string} [options.resolve] - Module resolver, for tests
 * @returns {string} The combined @font-face CSS
 */
function vendorFonts({ fontsDir, fontsUrl, stylesheets = FONT_STYLESHEETS, resolve = require.resolve }) {
  fs.mkdirSync(fontsDir, { recursive: true });

  return stylesheets.map((id) => {
    const cssPath = resolve(id);
    const filesDir = path.join(path.dirname(cssPath), 'files');
    const css = fs.readFileSync(cssPath, 'utf8');

    return css.replace(FONT_URL, (match, fileName) => {
      fs.copyFileSync(path.join(filesDir, fileName), path.join(fontsDir, fileName));
      return `url(${fontsUrl}/${fileName})`;
    });
  }).join('\n');
}

/**
 * Copies Mermaid's ESM build (entry module plus its lazily imported chunks)
 * into mermaidDir. Source maps are left out: they are only fetched by open
 * devtools and would add several megabytes to every publish.
 *
 * @param {object} options
 * @param {string} options.mermaidDir - Output directory
 * @param {string} [options.distDir] - Mermaid's dist directory, for tests
 * @returns {number} Number of files copied
 */
function vendorMermaid({ mermaidDir, distDir = path.join(path.dirname(require.resolve('mermaid/package.json')), 'dist') }) {
  const chunksRel = path.join('chunks', 'mermaid.esm.min');
  const chunkNames = fs.readdirSync(path.join(distDir, chunksRel)).filter((name) => name.endsWith('.mjs'));
  const files = ['mermaid.esm.min.mjs', ...chunkNames.map((name) => path.join(chunksRel, name))];

  fs.mkdirSync(path.join(mermaidDir, chunksRel), { recursive: true });
  for (const rel of files) {
    fs.copyFileSync(path.join(distDir, rel), path.join(mermaidDir, rel));
  }
  return files.length;
}

module.exports = { FONT_STYLESHEETS, vendorFonts, vendorMermaid };
