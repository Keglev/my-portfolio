/**
 * @file projectsUtils.test.js
 * @module src/__tests__/components/projectsUtils
 * @testing components/Projects/projectsUtils.js
 * @description Contract tests for the project card helpers:
 * - generatePlaceholderSVGDataUrl produces a data URI whose payload is
 *   well-formed SVG with valid colours, escapes XML special characters in the
 *   title, and falls back to "Project" as the title when none is given;
 * - projectTitle picks the name for the active language;
 * - resolveImageSrc follows the fallback order theme + language, theme +
 *   English, dark + English, placeholder.
 */
import { generatePlaceholderSVGDataUrl, projectTitle, resolveImageSrc } from '../../components/Projects/projectsUtils';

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

  it('should give every fill a hex colour when the URI is decoded once, as a browser does', () => {
    const doc = parseSvg(generatePlaceholderSVGDataUrl('StockEase'));
    const fills = [...doc.querySelectorAll('[fill]')].map((el) => el.getAttribute('fill'));

    expect(fills).toEqual(['#0f2238', '#9ec7ef', '#7aa7d9']);
  });

  describe('projectTitle', () => {
    it('should return the German name when the locale is de and the English name otherwise', () => {
      const project = { displayNameEn: 'Maintenance Assistant', displayNameDe: 'Wartungsassistent' };

      expect(projectTitle(project, 'de')).toBe('Wartungsassistent');
      expect(projectTitle(project, 'en')).toBe('Maintenance Assistant');
    });
  });

  describe('resolveImageSrc', () => {
    const project = {
      displayNameEn: 'Demo',
      displayNameDe: 'Demo-DE',
      images: { dark: { en: '/d-en.webp', de: '/d-de.webp' }, light: { en: '/l-en.webp' } },
    };

    it('should return the image for the theme and language when it exists', () => {
      expect(resolveImageSrc(project, 'dark', 'de')).toBe('/d-de.webp');
    });

    it('should fall back to the English image of the theme when the language has none', () => {
      expect(resolveImageSrc(project, 'light', 'de')).toBe('/l-en.webp');
    });

    it('should fall back to the dark English image when the theme has no images', () => {
      const darkOnly = { ...project, images: { dark: project.images.dark } };

      expect(resolveImageSrc(darkOnly, 'light', 'en')).toBe('/d-en.webp');
    });

    // The placeholder carries the localized title, so the German name proves
    // the language reached the last step of the chain.
    it('should return the placeholder with the localized title when no image is configured', () => {
      const src = resolveImageSrc({ displayNameEn: 'Demo', displayNameDe: 'Demo-DE' }, 'dark', 'de');

      expect(src).toBe(generatePlaceholderSVGDataUrl('Demo-DE'));
    });
  });
});
