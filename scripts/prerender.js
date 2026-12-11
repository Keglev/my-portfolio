/**
 * @file prerender.js
 * @module scripts/prerender
 * @summary Writes the server-rendered German page into dist/index.html after the production build.
 * @enterprise Without this step the deployed HTML holds an empty #root: a
 * crawler or a link preview that does not run JavaScript sees no name, no
 * project and no skill. The script runs as the last part of `npm run build`,
 * after `vite build` (client, dist/) and `vite build --ssr` (renderer,
 * dist-ssr/entry-server.mjs). It fails the build when the template no longer
 * holds exactly one empty #root or the renderer returns nothing, rather than
 * deploying a page that silently lost its content.
 *
 * Usage (from repo root, after both Vite builds): node scripts/prerender.js
 */
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ROOT_PLACEHOLDER = '<div id="root"></div>';

/**
 * Puts the rendered markup inside the template's empty #root.
 *
 * @param {string} html - The built index.html
 * @param {string} markup - The output of renderToString
 * @returns {string} The page with the markup inside #root
 * @throws {Error} When the placeholder is not found exactly once, or the markup is empty
 */
function injectMarkup(html, markup) {
  const occurrences = html.split(ROOT_PLACEHOLDER).length - 1;
  if (occurrences !== 1) {
    throw new Error(`expected exactly one ${ROOT_PLACEHOLDER} in index.html, found ${occurrences}`);
  }
  if (!markup) {
    throw new Error('the server renderer returned no markup');
  }
  return html.replace(ROOT_PLACEHOLDER, `<div id="root">${markup}</div>`);
}

/**
 * Loads the renderer the SSR build wrote. A file URL, not a path: import()
 * rejects a Windows drive path.
 *
 * @param {string} rendererPath - Path of the built entry-server.mjs
 * @returns {Promise<{render: Function}>}
 */
function loadBuiltRenderer(rendererPath) {
  return import(pathToFileURL(path.resolve(rendererPath)).href);
}

/**
 * Renders the page and rewrites dist/index.html in place.
 *
 * @param {Object} io
 * @param {string} io.distDir - Folder holding the client build's index.html
 * @param {Function} io.loadRenderer - Resolves to the renderer module ({ render })
 * @param {Function} io.log - Writer for the success line
 * @param {Function} io.error - Writer for the failure line
 * @param {Function} io.exit - Process exit
 * @returns {Promise<void>}
 */
async function run({ distDir, loadRenderer, log, error, exit }) {
  try {
    const htmlPath = path.join(distDir, 'index.html');
    const { render } = await loadRenderer();
    const page = injectMarkup(fs.readFileSync(htmlPath, 'utf8'), render());
    fs.writeFileSync(htmlPath, page);
    log(`[prerender] ${htmlPath}: ${Buffer.byteLength(page)} bytes`);
  } catch (err) {
    error(`[prerender] ${err.message}`);
    exit(1);
  }
}

// Started by Node (node scripts/prerender.js), not imported. Compares the
// script path instead of require.main === module, because the test can set
// process.argv but cannot make itself Node's main module.
if (path.resolve(process.argv[1]) === __filename) {
  run({
    distDir: path.resolve('dist'),
    loadRenderer: loadBuiltRenderer.bind(null, 'dist-ssr/entry-server.mjs'),
    log: console.log,
    error: console.error,
    exit: process.exit,
  });
}

module.exports = { injectMarkup, loadBuiltRenderer, run, ROOT_PLACEHOLDER };
