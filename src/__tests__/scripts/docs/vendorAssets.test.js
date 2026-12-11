/**
 * @file vendorAssets.test.js
 * @module src/__tests__/scripts/docs/vendorAssets
 * @testing scripts/docs/lib/vendorAssets.js
 * @description Contract tests for vendoring the docs site's fonts and
 * Mermaid: every font file a stylesheet references is copied and its url()
 * points at the copy, and Mermaid's entry module and chunks are copied
 * without source maps.
 *
 * Fixture packages in a temporary directory stand in for node_modules, so
 * the tests do not depend on the installed versions. One test runs against
 * the real FONT_STYLESHEETS list to prove every id still resolves.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { FONT_STYLESHEETS, vendorFonts, vendorMermaid } from '../../../../scripts/docs/lib/vendorAssets.js';

let tmpRoot;

beforeEach(() => {
  tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'vendorassets-'));
});

afterEach(() => {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
});

/** Writes a fontsource-shaped package: one stylesheet plus its font files. */
function fakeFontPackage(fileNames) {
  const pkgDir = path.join(tmpRoot, 'pkg');
  fs.mkdirSync(path.join(pkgDir, 'files'), { recursive: true });
  fileNames.forEach((name) => fs.writeFileSync(path.join(pkgDir, 'files', name), `font:${name}`));
  const css = `@font-face { src: url(./files/${fileNames[0]}) format('woff2'), url(./files/${fileNames[1]}) format('woff'); }`;
  fs.writeFileSync(path.join(pkgDir, '400.css'), css);
  return path.join(pkgDir, '400.css');
}

describe('vendorAssets', () => {
  describe('vendorFonts', () => {
    it('should copy every referenced font file and point url() at the copy when fonts are vendored', () => {
      const cssPath = fakeFontPackage(['a-400.woff2', 'a-400.woff']);
      const fontsDir = path.join(tmpRoot, 'out', 'fonts');

      const css = vendorFonts({ fontsDir, fontsUrl: '../fonts', stylesheets: ['fake'], resolve: () => cssPath });

      expect(css).toContain('url(../fonts/a-400.woff2)');
      expect(css).toContain('url(../fonts/a-400.woff)');
      expect(css).not.toContain('./files/');
      expect(fs.readFileSync(path.join(fontsDir, 'a-400.woff2'), 'utf8')).toBe('font:a-400.woff2');
    });

    it('should resolve every stylesheet the docs theme lists when run against the installed packages', () => {
      // Guards against a renamed weight file in a fontsource update: the
      // build would fail in CI instead of silently dropping a weight.
      const fontsDir = path.join(tmpRoot, 'fonts');

      const css = vendorFonts({ fontsDir, fontsUrl: '../fonts' });

      expect(css.match(/@font-face/g).length).toBeGreaterThanOrEqual(FONT_STYLESHEETS.length);
      expect(fs.readdirSync(fontsDir).length).toBeGreaterThan(0);
    });
  });

  describe('vendorMermaid', () => {
    it('should copy the entry module and its chunks but no source maps when Mermaid is vendored', () => {
      const distDir = path.join(tmpRoot, 'dist');
      const chunksDir = path.join(distDir, 'chunks', 'mermaid.esm.min');
      fs.mkdirSync(chunksDir, { recursive: true });
      fs.writeFileSync(path.join(distDir, 'mermaid.esm.min.mjs'), 'entry');
      fs.writeFileSync(path.join(chunksDir, 'chunk-1.mjs'), 'chunk');
      fs.writeFileSync(path.join(chunksDir, 'chunk-1.mjs.map'), 'map');
      const mermaidDir = path.join(tmpRoot, 'out');

      const count = vendorMermaid({ mermaidDir, distDir });

      expect(count).toBe(2);
      expect(fs.readFileSync(path.join(mermaidDir, 'mermaid.esm.min.mjs'), 'utf8')).toBe('entry');
      expect(fs.existsSync(path.join(mermaidDir, 'chunks', 'mermaid.esm.min', 'chunk-1.mjs'))).toBe(true);
      expect(fs.existsSync(path.join(mermaidDir, 'chunks', 'mermaid.esm.min', 'chunk-1.mjs.map'))).toBe(false);
    });

    it('should find the entry module and chunks when run against the installed mermaid package', () => {
      // Guards against a Mermaid release that moves its ESM build: the docs
      // build would fail in CI instead of publishing pages without diagrams.
      const mermaidDir = path.join(tmpRoot, 'out');

      const count = vendorMermaid({ mermaidDir });

      expect(count).toBeGreaterThan(1);
      expect(fs.existsSync(path.join(mermaidDir, 'mermaid.esm.min.mjs'))).toBe(true);
    });
  });
});
