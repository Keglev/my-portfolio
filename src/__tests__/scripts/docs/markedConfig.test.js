/**
 * @file markedConfig.test.js
 * @module src/__tests__/scripts/docs/markedConfig
 * @testing scripts/docs/lib/markedConfig.js
 * @description Contract tests for the configured markdown parser: it
 * resolves a usable parse function from marked, and its custom heading
 * renderer injects the slugified ids that tocBuilder and every in-page
 * anchor link depend on.
 *
 * Out of scope: marked's own markdown correctness, and the
 * process.exit(1) load-failure path (marked missing). It runs at module load
 * before any export exists, so exercising it would mean re-importing the
 * module under a mocked 'marked' -- which asserts that vi.mock works, not
 * that this module does. It is covered by the build failing loudly in CI if
 * marked is absent.
 */
import { markedFn, renderHeading, slugify } from '../../../../scripts/docs/lib/markedConfig.js';

describe('markedConfig', () => {
  describe('markedFn', () => {
    it('should expose a callable parse function when the module loads', () => {
      expect(typeof markedFn).toBe('function');
    });

    it('should render standard markdown to HTML when given a paragraph', () => {
      const html = markedFn('Hello **world**.');

      expect(html).toContain('<strong>world</strong>');
    });
  });

  describe('heading id injection', () => {
    it('should add a lowercased slug id when rendering a simple heading', () => {
      const html = markedFn('## Test Runner');

      expect(html).toContain('id="test-runner"');
    });

    it('should strip punctuation from the id when the heading contains it', () => {
      // Anchors must be URL-safe; punctuation in an id breaks the href.
      const html = markedFn("## What's tested, and what isn't?");

      expect(html).toMatch(/id="whats-tested-and-what-isnt"/);
    });

    it('should decode escaped entities before slugifying when a heading contains one, so no numeric residue reaches the id', () => {
      // Regression: marked escapes heading text before the renderer runs, so
      // an apostrophe arrives as "&#39;". Stripping punctuation first removed
      // only "&" and ";" and left "39" behind -- "What's" became "what39s".
      const apostrophe = markedFn("## What's next");
      const ampersand = markedFn('## Risks & Debt');

      expect(apostrophe).toContain('id="whats-next"');
      expect(ampersand).toContain('id="risks-debt"');
      expect(apostrophe).not.toMatch(/id="[^"]*\d/);
      expect(ampersand).not.toMatch(/id="[^"]*amp/);
    });

    it('should collapse whitespace runs into single dashes when slugifying', () => {
      const html = markedFn('## Spaced    Out   Heading');

      expect(html).toContain('id="spaced-out-heading"');
    });

    it('should preserve the heading level when injecting the id', () => {
      const h2 = markedFn('## Level Two');
      const h3 = markedFn('### Level Three');

      expect(h2).toContain('<h2 id="level-two"');
      expect(h3).toContain('<h3 id="level-three"');
    });

    it('should produce the same id as tocBuilder when both see the same heading', () => {
      // The contract between these two modules is the id string itself --
      // if slugify changes, every sidebar link silently 404s in-page.
      const html = markedFn('## Reading the coverage report\n\n## Troubleshooting');

      expect(html).toContain('id="reading-the-coverage-report"');
      expect(html).toContain('id="troubleshooting"');
    });
  });

  describe('heading content', () => {
    it('should keep special characters escaped in the visible text when a heading contains them', () => {
      // Regression guard for the marked 14+ token API: the token's raw text
      // is unescaped markdown, so rendering it directly published a bare "&".
      const html = markedFn('## Risks & Debt');

      expect(html).toContain('<h2 id="risks-debt">Risks &amp; Debt</h2>');
    });

    it('should render inline markdown, not show it literally, when a heading contains it', () => {
      const html = markedFn('## Using `vi.mock`');

      expect(html).toContain('<h2 id="using-vimock">Using <code>vi.mock</code></h2>');
    });
  });

  describe('renderHeading', () => {
    it('should wrap the inline HTML in a heading of the given level with a slug id when rendering', () => {
      const html = renderHeading('Section Title', 2);

      expect(html).toBe('<h2 id="section-title">Section Title</h2>\n');
    });

    it('should strip inline markup from the id but keep it in the visible text when a heading contains markup', () => {
      const html = renderHeading('Using <code>vi.mock</code>', 2);

      expect(html).toContain('id="using-vimock"');
      expect(html).toContain('<code>vi.mock</code></h2>');
    });
  });

  describe('slugify', () => {
    it.each([
      ['Simple Heading', 'simple-heading'],
      ['UPPER Case', 'upper-case'],
      ['Spaced    Out', 'spaced-out'],
      ['Trailing punctuation!', 'trailing-punctuation'],
      ['Hyphen-Keeping Words', 'hyphen-keeping-words'],
    ])('should slugify %j to %j', (input, expected) => {
      expect(slugify(input)).toBe(expected);
    });

    it.each([
      ['&#39;', "What&#39;s next", 'whats-next'],
      ['&amp;', 'Risks &amp; Debt', 'risks-debt'],
      ['&quot;', 'The &quot;good&quot; parts', 'the-good-parts'],
      ['hex &#x27;', 'It&#x27;s fine', 'its-fine'],
    ])('should decode the %s entity before stripping punctuation', (_label, input, expected) => {
      // Regression: stripping first removed only "&" and ";", leaving the
      // numeric body behind ("what39s-next").
      expect(slugify(input)).toBe(expected);
    });
  });
});
