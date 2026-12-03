/**
 * @file language.test.js
 * @module src/__tests__/i18n/language
 * @testing i18n/language.js
 * @description Contract tests for the shared language detection helpers.
 * Every component that branches on the active locale must use these
 * functions so that regional variants like 'de-DE' are handled
 * consistently across the codebase.
 */
import { isGerman, getLocale } from '../../i18n/language';

describe('language helpers', () => {
  describe('isGerman', () => {
    it.each(['de', 'de-DE', 'de-AT', 'de-CH', 'DE'])(
      'should return true for the German variant %s',
      (lang) => expect(isGerman(lang)).toBe(true),
    );

    it.each(['en', 'en-US', 'en-GB', 'pt-BR', 'fr'])(
      'should return false for the non-German locale %s',
      (lang) => expect(isGerman(lang)).toBe(false),
    );

    it.each([undefined, null, ''])(
      'should return false when the language is %p',
      (lang) => expect(isGerman(lang)).toBe(false),
    );
  });

  describe('getLocale', () => {
    it.each(['de', 'de-DE', 'de-AT', 'DE'])(
      'should return "de" for the German variant %s',
      (lang) => expect(getLocale(lang)).toBe('de'),
    );

    it.each(['en', 'en-US', 'fr', 'pt-BR'])(
      'should return "en" for the non-German locale %s',
      (lang) => expect(getLocale(lang)).toBe('en'),
    );

    it.each([undefined, null, ''])(
      'should return "en" when the language is %p',
      (lang) => expect(getLocale(lang)).toBe('en'),
    );
  });
});
