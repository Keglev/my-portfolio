/**
 * @file prerender.test.js
 * @module src/__tests__/scripts/prerender
 * @testing scripts/prerender.js
 * @description Contract tests for the build-time pre-render step: the
 * markup lands inside the single empty #root, the build fails when the
 * template has no or several placeholders or the renderer returns nothing,
 * and run() rewrites index.html in place or exits 1 with one error line.
 *
 * Out of scope: the real renderer (dist-ssr is a build output); run() is
 * driven with a temporary folder and a stand-in renderer; loadBuiltRenderer
 * with a fixture module.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { injectMarkup, loadBuiltRenderer, run, ROOT_PLACEHOLDER } from '../../../scripts/prerender.js';

const TEMPLATE = `<html><body><noscript>x</noscript>${ROOT_PLACEHOLDER}<script></script></body></html>`;

describe('injectMarkup', () => {
  it('should put the markup inside #root when the template holds one empty root', () => {
    const page = injectMarkup(TEMPLATE, '<main>Carlos</main>');

    expect(page).toContain('<div id="root"><main>Carlos</main></div>');
    expect(page).not.toContain(ROOT_PLACEHOLDER);
  });

  it('should throw when the template holds no empty root', () => {
    expect(() => injectMarkup('<html></html>', '<main/>')).toThrow(/found 0/);
  });

  it('should throw when the template holds two empty roots', () => {
    expect(() => injectMarkup(TEMPLATE + ROOT_PLACEHOLDER, '<main/>')).toThrow(/found 2/);
  });

  it('should throw when the renderer returns no markup', () => {
    expect(() => injectMarkup(TEMPLATE, '')).toThrow(/no markup/);
  });
});

describe('loadBuiltRenderer', () => {
  it('should load the render function when given the path of a built renderer', async () => {
    const { render } = await loadBuiltRenderer(path.join(__dirname, 'fixtures/renderer.mjs'));

    expect(render()).toBe('<main>fixture</main>');
  });
});

describe('run', () => {
  let dir;

  beforeEach(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prerender-'));
    fs.writeFileSync(path.join(dir, 'index.html'), TEMPLATE);
  });

  afterEach(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  const renderer = (markup) => async () => ({ render: () => markup });

  it('should rewrite index.html with the rendered page when both builds exist', async () => {
    const log = vi.fn();
    const exit = vi.fn();

    await run({
      distDir: dir,
      loadRenderer: renderer('<main>Carlos</main>'),
      log, error: vi.fn(), exit,
    });

    expect(fs.readFileSync(path.join(dir, 'index.html'), 'utf8')).toContain('<div id="root"><main>Carlos</main></div>');
    expect(log).toHaveBeenCalledTimes(1);
    expect(exit).not.toHaveBeenCalled();
  });

  it('should exit 1 and leave index.html untouched when the page cannot be rendered', async () => {
    const error = vi.fn();
    const exit = vi.fn();

    await run({
      distDir: dir,
      loadRenderer: renderer(''),
      log: vi.fn(), error, exit,
    });

    expect(exit).toHaveBeenCalledWith(1);
    expect(error).toHaveBeenCalledWith(expect.stringContaining('no markup'));
    expect(fs.readFileSync(path.join(dir, 'index.html'), 'utf8')).toBe(TEMPLATE);
  });
});
