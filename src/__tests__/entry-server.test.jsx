/**
 * @file entry-server.test.jsx
 * @module src/__tests__/entry-server
 * @testing entry-server.jsx
 * @description Contract test for the build-time renderer: render() returns
 * the Root tree as an HTML string.
 *
 * Out of scope: the real page content (Root is stubbed) and writing it into
 * index.html (prerender.test.js).
 */
import { render } from '../entry-server';

vi.mock('../Root', () => ({
  default: function Root() { return <main><h1>Carlos Keglevich</h1></main>; },
}));

describe('entry-server', () => {
  it('should return the Root tree as HTML when the build calls render', () => {
    expect(render()).toBe('<main><h1>Carlos Keglevich</h1></main>');
  });
});
