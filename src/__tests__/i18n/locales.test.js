/**
 * @file locales.test.js
 * @module src/__tests__/i18n/locales
 * @testing i18n/locales/en.json, i18n/locales/de.json
 * @description Contract for locale lists that components render with the
 * entry text as the React key: each entry must be unique within its list,
 * in both languages. A duplicate only produces a console warning in React,
 * so this test turns it into a CI failure.
 */
import en from '../../i18n/locales/en.json';
import de from '../../i18n/locales/de.json';

// List keys rendered by CareerStrip with the line text as React key
const KEYED_LISTS = ['aboutSection.career', 'aboutSection.educationItems'];

const resolve = (bundle, dottedKey) =>
  dottedKey.split('.').reduce((node, part) => node[part], bundle);

describe('locale lists used as React keys', () => {
  it.each([
    ['en', en],
    ['de', de],
  ].flatMap(([lng, bundle]) => KEYED_LISTS.map((key) => [lng, key, bundle])))(
    'should hold unique entries in %s %s',
    (_lng, key, bundle) => {
      const list = resolve(bundle, key);

      expect(Array.isArray(list)).toBe(true);
      expect(new Set(list).size).toBe(list.length);
    },
  );
});
