/**
 * @file projectsUtils.test.js
 * @module src/__tests__/components/projectsUtils
 * @testing components/Projects/projectsUtils.js
 * @description Contract tests for generatePlaceholderSVGDataUrl: it
 * produces a data URI whose payload is well-formed SVG with valid colours,
 * escapes XML special characters in the title, and falls back to "Project"
 * as the title when none is given.
 */
import { generatePlaceholderSVGDataUrl } from '../../components/Projects/projectsUtils';

const PREFIX = 'data:image/svg+xml;charset=UTF-8,';

// A browser decodes the data URI exactly once; the test does the same.
const decodePayload = (url) => decodeURIComponent(url.replace(PREFIX, ''));

const parseSvg = (url) => new DOMParser().parseFromString(decodePayload(url), 'image/svg+xml');

describe('projectsUtils', () => {
  it('should encode a placeholder SVG and escape angle brackets when the title contains them', () => {
    const svgUrl = generatePlaceholderSVGDataUrl('My <Project>');
    const decoded = decodeURIComponent(svgUrl.replace('data:image/svg+xml;charset=UTF-8,', ''));

    expect(svgUrl.startsWith('data:image/svg+xml;charset=UTF-8,')).toBe(true);
    expect(decoded).toContain('My &lt;Project&gt;');
    expect(decoded).toContain('Image not available');
  });

  it('should use "Project" as the SVG title when the title argument is falsy', () => {
    const svgUrl = generatePlaceholderSVGDataUrl(null);
    const decoded = decodeURIComponent(svgUrl.replace('data:image/svg+xml;charset=UTF-8,', ''));

    expect(decoded).toContain('Project');
    expect(svgUrl.startsWith('data:image/svg+xml;charset=UTF-8,')).toBe(true);
  });

  it('should produce well-formed SVG when the title contains an ampersand or quotes', () => {
    const doc = parseSvg(generatePlaceholderSVGDataUrl(`R&D "Tool" it's`));

    // Absence of a parser error is only meaningful next to proof that the
    // title text actually made it into the parsed document.
    expect(doc.getElementsByTagName('parsererror')).toHaveLength(0);
    expect(doc.documentElement.textContent).toContain(`R&D "Tool" it's`);
  });

  it('should give every fill a hex colour after the single decode a browser performs', () => {
    const doc = parseSvg(generatePlaceholderSVGDataUrl('StockEase'));
    const fills = [...doc.querySelectorAll('[fill]')].map((el) => el.getAttribute('fill'));

    expect(fills).toEqual(['#0f2238', '#9ec7ef', '#7aa7d9']);
  });
});
