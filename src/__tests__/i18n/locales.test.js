/**
 * @file locales.test.js
 * @module src/__tests__/i18n/locales
 * @testing i18n/locales/en.json, i18n/locales/de.json
 * @description Contract for locale lists that components render with the
 * entry text as the React key: each entry line must be unique within its
 * list, and each detail text within its entry, in both languages. A
 * duplicate only produces a console warning in React, so this test turns
 * it into a CI failure.
 */
import en from '../../i18n/locales/en.json';
import de from '../../i18n/locales/de.json';

// Lists rendered by Timeline: entry.line and each entry.details text are keys
const KEYED_LISTS = ['careerSection.items', 'educationSection.items'];

const resolve = (bundle, dottedKey) =>
  dottedKey.split('.').reduce((node, part) => node[part], bundle);

describe('locale lists used as React keys', () => {
  it.each([
    ['en', en],
    ['de', de],
  ].flatMap(([lng, bundle]) => KEYED_LISTS.map((key) => [lng, key, bundle])))(
    'should hold unique lines and details when %s %s is rendered',
    (_lng, key, bundle) => {
      const list = resolve(bundle, key);
      const lines = list.map(({ line }) => line);

      expect(lines.every((line) => typeof line === 'string' && line.length > 0)).toBe(true);
      expect(new Set(lines).size).toBe(lines.length);
      list.forEach(({ details = [] }) => {
        expect(new Set(details).size).toBe(details.length);
      });
    },
  );
});
